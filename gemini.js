// gemini.js
// Gemini API Integration for Dynamic Mock Interviews

const GEMINI_MODEL = "gemini-2.5-flash";

/**
 * Helper to fetch content from Gemini API
 */
async function callGemini(apiKey, prompt, systemInstruction = "", responseSchema = null) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  
  const contents = [{
    parts: [{ text: prompt }]
  }];

  const body = {
    contents: contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1500,
    }
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  if (responseSchema) {
    body.generationConfig.responseMimeType = "application/json";
    body.generationConfig.responseSchema = responseSchema;
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Failed to contact Gemini API");
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return text;
}

/**
 * Validates if the provided API Key is functional
 */
async function validateApiKey(apiKey) {
  try {
    const result = await callGemini(apiKey, "Say 'OK' if you receive this.", "You are a validator.");
    return result.trim().toUpperCase().includes("OK");
  } catch (e) {
    console.error("API Key validation error:", e);
    return false;
  }
}

/**
 * Dynamic Question Generator
 * Generates the next question based on interview parameters and dialogue history.
 */
async function generateNextQuestion(apiKey, { role, difficulty, focus, history }) {
  const systemInstruction = `You are a professional, elite interviewer conducting a live mock interview.
Your role: ${role.replace('_', ' ')}
Target level: ${difficulty}
Focus area: ${focus}
Tone: Polite, professional, observant, encouraging yet challenging.

Conduct the interview as if it's live: ask ONE clear, realistic question at a time. Do not output anything else (no pleasantries, no ratings, no introductions after the first prompt).`;

  let prompt = `We are conducting a mock interview.
Job Role: ${role}
Difficulty Level: ${difficulty}
Focus Area: ${focus}

Dialogue history so far:
${history.map(turn => `Interviewer: ${turn.question}\nCandidate: ${turn.answer}`).join("\n\n")}

Based on the dialogue history, generate the NEXT interview question. 
- If this is the start (no history), generate an opening question relevant to the focus and role.
- If we are in the middle, you may follow up on their previous answer or ask a new relevant question.
- Do not repeat questions already asked.
- Keep the question concise and realistic for a real-time voice interview.`;

  const question = await callGemini(apiKey, prompt, systemInstruction);
  return question.trim();
}

/**
 * Dynamic Feedback Generator
 * Sends the entire interview history to Gemini to generate detailed ratings, strengths, and improvements in a structured JSON format.
 */
async function generateFeedback(apiKey, { role, difficulty, focus, history, speechStats }) {
  const systemInstruction = `You are an expert technical recruiter and communications coach. 
Analyze the candidate's responses in this mock interview. Be constructive, precise, and rigorous. 
You must output feedback in strict JSON format matching the schema provided.`;

  const prompt = `Please review this full mock interview transcript and provide comprehensive ratings and actionable feedback.

Job Role: ${role.replace('_', ' ')}
Difficulty: ${difficulty}
Focus: ${focus}

Transcript:
${history.map((turn, index) => `[Question ${index + 1}]: ${turn.question}\n[Candidate Answer]: ${turn.answer || "(No Answer)"}\n[Time Spent]: ${turn.timeSpent}s`).join("\n\n")}

Vocal metrics detected by the app:
- Overall speech rate average: ${speechStats.wpm} words per minute.
- Total filler words count (like "um", "ah", "like"): ${speechStats.fillerCount}.

Perform a detailed analysis:
1. Grade the Overall rating, Technical Accuracy, Communication Clarity, and Confidence on a scale of 0 to 100.
2. For each question:
   - Assess candidate's response accuracy.
   - Point out specific strengths (what details they got right, their structure, etc.).
   - Point out actionable improvements (what technical points they missed, how to frame it better).
   - Provide a concise 'model answer' representing a stellar response for a ${difficulty}-level candidate.
3. Summarize overall themes of strength and areas of growth.`;

  const responseSchema = {
    type: "OBJECT",
    properties: {
      overallScore: { type: "INTEGER", description: "Overall interview performance rating (0-100)" },
      accuracyScore: { type: "INTEGER", description: "Technical accuracy and depth (0-100)" },
      clarityScore: { type: "INTEGER", description: "Communication clarity and vocabulary (0-100)" },
      confidenceScore: { type: "INTEGER", description: "Confidence, flow, and pacing (0-100)" },
      questionsFeedback: {
        type: "ARRAY",
        description: "Detailed critique for each question asked during the interview",
        items: {
          type: "OBJECT",
          properties: {
            question: { type: "STRING" },
            response: { type: "STRING" },
            accuracy: { type: "INTEGER", description: "Score for this specific answer (0-100)" },
            clarity: { type: "INTEGER", description: "Clarity score for this answer (0-100)" },
            strengths: { type: "ARRAY", items: { type: "STRING" }, description: "Specific strengths in the answer" },
            improvements: { type: "ARRAY", items: { type: "STRING" }, description: "Specific improvements for this answer" },
            modelAnswer: { type: "STRING", description: "A high-quality model response to the question" }
          },
          required: ["question", "response", "accuracy", "clarity", "strengths", "improvements", "modelAnswer"]
        }
      },
      generalStrengths: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "3 general high-level strengths from the candidate's performance"
      },
      generalImprovements: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "3 general high-level actionable improvement items"
      }
    },
    required: ["overallScore", "accuracyScore", "clarityScore", "confidenceScore", "questionsFeedback", "generalStrengths", "generalImprovements"]
  };

  const responseText = await callGemini(apiKey, prompt, systemInstruction, responseSchema);
  return JSON.parse(responseText);
}

// Export modules if running under Node, otherwise attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { validateApiKey, generateNextQuestion, generateFeedback };
} else {
  window.validateApiKey = validateApiKey;
  window.generateNextQuestion = generateNextQuestion;
  window.generateFeedback = generateFeedback;
}
