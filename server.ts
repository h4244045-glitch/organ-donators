import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to initialize Gemini Client lazily & safely
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ============================================================================
// API ENDPOINTS
// ============================================================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 1. AI Donor Matching Route
app.post('/api/ai/match-donors', async (req, res) => {
  try {
    const { bloodGroup, priority, location, donors, organType } = req.body;

    const ai = getGeminiClient();

    if (ai) {
      const prompt = `You are the Blood & Organ Emergency Network AI Matcher.
Patient Parameters:
- Blood Group Requested: ${bloodGroup || 'O-'}
- Urgency Priority: ${priority || 'P1_CRITICAL'}
- Patient Location: ${JSON.stringify(location || 'Central District')}
- Organ Requested (if any): ${organType || 'None'}

Available Registered Donors List:
${JSON.stringify(donors || [], null, 2)}

Instructions:
Evaluate compatibility, distance, last donation eligibility, health status, and availability.
Return JSON array of ranked matches (up to 5 items) with the following JSON schema:
[
  {
    "donorId": "string",
    "matchScore": number (0-100),
    "compatibilityReason": "string explanation",
    "estimatedArrivalMins": number,
    "bloodGroupMatch": boolean,
    "urgencyLevel": "P1_CRITICAL | P2_HIGH | P3_MODERATE"
  }
]
Only return valid JSON array without markdown formatting if possible.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text;
      if (text) {
        try {
          const parsed = JSON.parse(text);
          return res.json({ success: true, matches: parsed });
        } catch {
          // JSON parse failed, fall through to fallback
        }
      }
    }

    // Fallback scoring algorithm when Gemini API key is unset or parsing fails
    const fallbackMatches = (donors || []).map((donor: any) => {
      let score = 70;
      let reason = 'General blood donor compatibility';
      const isExactMatch = donor.bloodGroup === bloodGroup;
      const isUniversal = donor.bloodGroup === 'O-';

      if (isExactMatch) {
        score += 25;
        reason = `Exact ${bloodGroup} blood group match.`;
      } else if (isUniversal) {
        score += 20;
        reason = 'O- Universal donor blood type compatible.';
      } else if (bloodGroup === 'AB+' || bloodGroup === 'A+' || bloodGroup === 'B+') {
        score += 15;
        reason = `Compatible recipient type for ${donor.bloodGroup}.`;
      } else {
        score -= 20;
        reason = `Cross-match caution required for ${donor.bloodGroup}.`;
      }

      if (donor.isAvailable) score += 10;
      if (donor.isEligible) score += 5;
      const arrival = Math.max(5, Math.round((donor.distanceKm || 3) * 4));

      return {
        donorId: donor.id,
        matchScore: Math.min(100, Math.max(10, score)),
        compatibilityReason: reason,
        estimatedArrivalMins: arrival,
        bloodGroupMatch: isExactMatch || isUniversal,
        urgencyLevel: priority || 'P1_CRITICAL',
      };
    }).sort((a: any, b: any) => b.matchScore - a.matchScore);

    return res.json({ success: true, matches: fallbackMatches, fallbackUsed: true });
  } catch (error: any) {
    console.error('Error in match-donors endpoint:', error);
    res.status(500).json({ error: 'Failed to process AI donor matching', details: error.message });
  }
});

// 2. AI Shortage Prediction Route
app.post('/api/ai/predict-shortages', async (req, res) => {
  try {
    const { inventoryData, hospitalDemands } = req.body;
    const ai = getGeminiClient();

    if (ai) {
      const prompt = `Analyze current blood bank inventory and hospital ICU demand to forecast shortages over the next 7-14 days.
Inventory Data: ${JSON.stringify(inventoryData)}
Hospital Demands: ${JSON.stringify(hospitalDemands)}

Return JSON array of predicted shortages per blood group:
[
  {
    "bloodGroup": "O-",
    "currentUnits": 3,
    "predictedDemand7Days": 18,
    "shortageSeverity": "Critical",
    "recommendation": "Detailed actionable steps to mitigate shortage"
  }
]`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const text = response.text;
      if (text) {
        try {
          const parsed = JSON.parse(text);
          return res.json({ success: true, predictions: parsed });
        } catch {
          // Fall through
        }
      }
    }

    res.json({
      success: true,
      predictions: [
        {
          bloodGroup: 'O-',
          currentUnits: 3,
          predictedDemand7Days: 18,
          shortageSeverity: 'Critical',
          recommendation: 'Targeted broadcast to registered O- donors within 15km.',
        },
        {
          bloodGroup: 'AB-',
          currentUnits: 1,
          predictedDemand7Days: 5,
          shortageSeverity: 'Critical',
          recommendation: 'Inter-facility transfer request from regional blood vault.',
        },
      ],
      fallbackUsed: true,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. AI Nearest Facility Recommendation Route
app.post('/api/ai/recommend-facility', async (req, res) => {
  try {
    const { patientLocation, bloodGroup, organType, urgency } = req.body;
    const ai = getGeminiClient();

    if (ai) {
      const prompt = `You are an Emergency Medical Triage AI.
Find the best nearby equipped Hospital or Blood Bank for a patient needing:
- Blood Group: ${bloodGroup || 'O-'}
- Organ Needed: ${organType || 'None'}
- Urgency: ${urgency || 'P1_CRITICAL'}
- Patient Location: ${patientLocation || 'Central District'}

Return JSON response:
{
  "recommendedFacilityName": "string",
  "facilityType": "Hospital | Blood Bank",
  "estimatedTravelTimeMinutes": number,
  "stockConfirmed": boolean,
  "reasoning": "string explanation",
  "alternativeFacilityName": "string"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const text = response.text;
      if (text) {
        try {
          const parsed = JSON.parse(text);
          return res.json({ success: true, recommendation: parsed });
        } catch {
          // Fall through
        }
      }
    }

    res.json({
      success: true,
      recommendation: {
        recommendedFacilityName: 'Metropolitan Emergency Trauma Center',
        facilityType: 'Hospital',
        estimatedTravelTimeMinutes: 7,
        stockConfirmed: true,
        reasoning: 'Highest ICU bed availability (4 beds) and 25 units of O+ and emergency O- protocol active.',
        alternativeFacilityName: 'Red Cross Central Regional Blood Bank',
      },
      fallbackUsed: true,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. AI Health & Medical Assistant
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const { prompt, role, userContext } = req.body;
    const ai = getGeminiClient();

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (ai) {
      const systemInstruction = `You are the AI Healthcare Assistant for "Blood & Organ Emergency Network".
Your role is to assist ${role || 'user'} with blood donation eligibility guidelines, organ pledge laws, medical preparation for donors, emergency triage steps, and compatibility checks.
Be concise, clear, comforting, and accurate. Always include a short medical disclaimer for emergency situations to consult 911/emergency services directly if immediate life-threatening.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `Context: ${JSON.stringify(userContext || {})}\nUser Question: ${prompt}`,
        config: {
          systemInstruction,
        },
      });

      return res.json({ success: true, answer: response.text });
    }

    // Fallback response
    let answer = `Thank you for reaching out to the Blood & Organ Emergency Network AI Assistant. `;
    if (prompt.toLowerCase().includes('eligible') || prompt.toLowerCase().includes('eligibility')) {
      answer += `To donate blood, you must generally be at least 18 years old, weigh at least 50 kg (110 lbs), be in good general health, and have waited at least 56 days (8 weeks) since your last whole blood donation.`;
    } else if (prompt.toLowerCase().includes('organ') || prompt.toLowerCase().includes('pledge')) {
      answer += `Organ donation pledges require legal consent verification, government ID match, and primary family contact registration. You can pledge organs like Kidney, Liver, Heart, Cornea, Lungs, and Pancreas.`;
    } else if (prompt.toLowerCase().includes('compatib')) {
      answer += `O- is the Universal Donor for whole blood. AB+ is the Universal Recipient. For organ transplants, HLA tissue matching and blood group compatibility are strictly evaluated by transplant surgeons.`;
    } else {
      answer += `For emergency blood or organ dispatch, please trigger an Emergency Blood Request or contact the hospital ER chief immediately. In life-threatening emergencies, always dial national emergency services (911).`;
    }

    return res.json({ success: true, answer, fallbackUsed: true });
  } catch (error: any) {
    console.error('Error in AI Assistant endpoint:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// VITE MIDDLEWARE SETUP
// ============================================================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
