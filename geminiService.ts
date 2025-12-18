
import { GoogleGenAI } from "@google/genai";

export const optimizeDescription = async (rawText: string): Promise<string> => {
  if (!rawText || rawText.length < 5) return rawText;

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Melhore e formalize a seguinte descrição de um serviço para um orçamento profissional. Torne-a clara, detalhada e polida em português: "${rawText}"`,
      config: {
        systemInstruction: "Você é um assistente profissional de negócios. Sua tarefa é transformar anotações simples de prestadores de serviço em descrições formais, profissionais e atraentes para orçamentos.",
        temperature: 0.7,
      },
    });

    return response.text || rawText;
  } catch (error) {
    console.error("Erro ao otimizar descrição:", error);
    return rawText;
  }
};
