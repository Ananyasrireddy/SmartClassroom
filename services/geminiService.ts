
import { GoogleGenAI, Type } from "@google/genai";
import type { TimetableData, TimetableResponse } from '../types';

// =================================================================
// IMPORTANT: REPLACE "YOUR_API_KEY_HERE" WITH YOUR ACTUAL API KEY
// =================================================================
const API_KEY = process.env.API_KEY; // For real deployment, use environment variables. For local testing, you can hardcode it: const API_KEY = "YOUR_API_KEY_HERE";

if (!API_KEY) {
  // In a real app, you might show a user-friendly message on the UI.
  // For this project, we'll alert the developer in the console.
  alert("CRITICAL ERROR: Google Gemini API key is not set. Please add your API key to services/geminiService.ts");
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const timetableSchema = {
    type: Type.ARRAY,
    description: "List of all scheduled class sessions for the week. Ensure every time slot from 8 AM to 5 PM, Monday to Friday, is accounted for. Lunch break is from 12 PM to 1 PM.",
    items: {
        type: Type.OBJECT,
        properties: {
            day: { type: Type.STRING, description: "Day of the week (e.g., Monday, Tuesday)" },
            time: { type: Type.STRING, description: "Time slot (e.g., 9:00 AM - 10:00 AM)" },
            batch: { type: Type.STRING, description: "Name of the student batch" },
            subject: { type: Type.STRING, description: "Name of the subject being taught. Can be 'Free' or 'Lunch Break'." },
            faculty: { type: Type.STRING, description: "Name of the faculty member. Can be 'N/A' for free slots or breaks." },
            classroom: { type: Type.STRING, description: "Classroom number or name. Can be 'N/A'." },
        },
        required: ["day", "time", "batch", "subject", "faculty", "classroom"],
    },
};

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        timetableOptions: {
            type: Type.ARRAY,
            description: "A list of 2-3 different, optimized timetable options for comparison.",
            items: timetableSchema,
        },
        suggestions: {
            type: Type.ARRAY,
            description: "Suggestions or unresolved conflicts if a perfect timetable could not be generated.",
            items: {
                type: Type.STRING,
            },
        },
    },
    required: ["timetableOptions", "suggestions"],
};

export const generateTimetable = async (data: TimetableData): Promise<TimetableResponse> => {
  try {
    const prompt = `
      You are an AI assistant specialized in creating optimized academic timetables for higher education institutions.
      Your task is to generate a few distinct, viable weekly class schedule options based on the provided constraints.
      The goal is to avoid conflicts, respect faculty availability, and efficiently utilize classroom resources.

      **Constraints & Data:**
      - Working Days: Monday to Friday
      - Time Slots: 8-9 AM, 9-10 AM, 10-11 AM, 11-12 PM, 1-2 PM, 2-3 PM, 3-4 PM, 4-5 PM.
      - Lunch Break: 12 PM to 1 PM for all batches.
      - Classrooms: ${JSON.stringify(data.classrooms)}
      - Batches: ${JSON.stringify(data.batches)}
      - Subjects: ${JSON.stringify(data.subjects)}
      - Faculties: ${JSON.stringify(data.faculties)}
      - Additional Constraints: ${data.constraints.join('. ')}

      Please generate 2 to 3 complete and conflict-free timetable options.
      If a fully optimal solution cannot be found, provide the best possible schedules along with a list of remaining conflicts or suggestions for resolution.
      The output must be a valid JSON object matching the provided schema.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    return result as TimetableResponse;
  } catch (error) {
    console.error("Error generating timetable:", error);
    throw new Error("Failed to generate timetable. The AI model might be overloaded or the request is invalid.");
  }
};
