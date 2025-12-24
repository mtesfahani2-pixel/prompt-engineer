
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { PromptResult } from "../types";

export const generateEngineeredPrompt = async (
  userInput: string,
  category: string
): Promise<PromptResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `بر اساس استانداردهای پیشرفته مهندسی پرامپت، این درخواست را مهندسی کن:
    حوزه: ${category}
    درخواست: ${userInput}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          engineeredPrompt: { type: Type.STRING },
          analysis: { type: Type.STRING },
          tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          sources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                web: {
                  type: Type.OBJECT,
                  properties: {
                    uri: { type: Type.STRING },
                    title: { type: Type.STRING }
                  }
                }
              }
            }
          }
        },
        required: ["engineeredPrompt", "analysis", "tips"]
      }
    }
  });

  try {
    const text = response.text || "{}";
    const data = JSON.parse(text);
    
    // Supplement with grounding metadata if available from the API response structure directly
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks && !data.sources) {
      data.sources = groundingChunks;
    }

    return data as PromptResult;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("خطا در دریافت پاسخ از هوش مصنوعی. لطفاً دوباره تلاش کنید.");
  }
};
