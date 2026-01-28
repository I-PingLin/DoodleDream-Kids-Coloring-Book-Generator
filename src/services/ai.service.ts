
import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";

@Injectable({ providedIn: 'root' })
export class AIService {
  private ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || '' });

  async generateImagePrompts(theme: string, childName: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 5 specific image descriptions for a children's coloring book based on the theme: "${theme}". 
      The child's name is "${childName}".
      One prompt should be for a cover page, and the other 5 should be for coloring pages.
      Make them simple, fun, and varied. 
      Return the result as a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coverTitle: { type: Type.STRING },
            coverPrompt: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse AI response", e);
      return null;
    }
  }

  async generateColoringImage(prompt: string, size: '1K' | '2K' | '4K' = '1K') {
    // Note: size parameter mapped to resolution where applicable. 
    // imagen-4.0-generate-001 default is 1024x1024 (approx 1K).
    const response = await this.ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `Coloring book page for children, ${prompt}. Thick black outlines, solid white background, high contrast, clean line art, no shading, no colors, simple shapes, 2D vector style.`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });

    return `data:image/jpeg;base64,${response.generatedImages[0].image.imageBytes}`;
  }

  async chatWithGemini(userMessage: string, context: string = '') {
    const chat = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: `You are a helpful assistant for "DoodleDream", a kids' coloring book generator. 
        You help parents and kids come up with fun themes and answer questions about the coloring books. 
        Keep your tone playful, encouraging, and brief. 
        Current Context: ${context}`,
      }
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text;
  }
}
