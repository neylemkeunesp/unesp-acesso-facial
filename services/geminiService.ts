
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

import { CONFIG } from "../config";

const ai = new GoogleGenAI({ apiKey: CONFIG.GEMINI_API_KEY });

export const analyzePhotoQuality = async (base64Image: string, angle: 'front' | 'side'): Promise<AnalysisResult> => {
  try {
    const prompt = `Analise esta foto para um sistema de reconhecimento facial de catraca eletrônica da Unesp.
    O ângulo solicitado é: ${angle === 'front' ? 'frente direta' : 'perfil/lateral'}.
    Verifique:
    1. Se há um rosto claramente visível.
    2. Se a iluminação está adequada (não muito escuro ou estourado).
    3. Se o enquadramento está centralizado.
    4. Se o ângulo corresponde ao solicitado (${angle}).
    
    Responda apenas em JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: {
              type: Type.BOOLEAN,
              description: 'Se a foto é aceitável para uso em biometria.',
            },
            feedback: {
              type: Type.STRING,
              description: 'Feedback curto em português para o usuário.',
            },
          },
          required: ["isValid", "feedback"],
        },
      },
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    // Fallback if API fails or quota exceeded
    return { isValid: true, feedback: "Análise automática indisponível, mas prosseguindo." };
  }
};
