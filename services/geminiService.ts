import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data URL prefix (e.g., "data:audio/mp3;base64,")
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const analyzeAudio = async (file: File): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  const base64Audio = await fileToBase64(file);

  // Define the schema for structured output
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      transcript: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            speaker: { type: Type.STRING, description: "Name of the speaker (e.g., Sales Rep, Prospect)" },
            text: { type: Type.STRING, description: "The content spoken" },
            timestamp: { type: Type.STRING, description: "Time of speech (e.g. 00:15)" },
          },
          required: ["speaker", "text", "timestamp"],
        },
      },
      sentiment: {
        type: Type.ARRAY,
        description: "Sentiment analysis over the duration of the call.",
        items: {
          type: Type.OBJECT,
          properties: {
            segment: { type: Type.INTEGER, description: "Sequential index of the segment" },
            timeLabel: { type: Type.STRING, description: "Time label for the graph (e.g. '2m')" },
            score: { type: Type.INTEGER, description: "Engagement/Sentiment score from 0 (negative) to 100 (positive)" },
          },
          required: ["segment", "timeLabel", "score"],
        },
      },
      coaching: {
        type: Type.OBJECT,
        properties: {
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 3 things the salesperson did well",
          },
          missedOpportunities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 3 missed opportunities or improvements",
          },
        },
        required: ["strengths", "missedOpportunities"],
      },
      meetingMinutes: {
        type: Type.STRING,
        description: "A professional summary/meeting minutes of the call in markdown format.",
      },
      overallScore: {
        type: Type.INTEGER,
        description: "An overall rating of the sales call from 1-100",
      }
    },
    required: ["transcript", "sentiment", "coaching", "meetingMinutes", "overallScore"],
  };

  const model = "gemini-2.5-flash"; // Efficient for audio processing

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type, // e.g., 'audio/mpeg' or 'audio/wav'
              data: base64Audio,
            },
          },
          {
            text: `Analyze this sales call audio. It may be in English, Malay (Bahasa Melayu), or a mix. Analyze in the primary language of the call.

            1. Generate a diarized transcript (distinguish between Sales Rep and Prospect).
            2. Analyze the sentiment/engagement level throughout the call for a graph. Break it down into roughly 10-15 data points distributed evenly across the duration.
            3. Create a coaching card with exactly 3 distinct strengths and 3 missed opportunities/areas for improvement.
            4. Write concise meeting minutes summarizing the key points, agreements, and next steps.
            5. Give an overall performance score (0-100).
            
            CRITICAL INSTRUCTIONS FOR SILENCE OR NO CONVERSATION:
            If the audio contains mostly silence, background noise, or no discernible conversation:
            - Return an empty array [] for 'transcript'.
            - Return an empty array [] for 'sentiment'.
            - Return empty arrays [] for 'strengths' and 'missedOpportunities'.
            - Set 'meetingMinutes' to "No conversation detected."
            - Set 'overallScore' to 0.

            Return ONLY the raw JSON object matching the schema.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};