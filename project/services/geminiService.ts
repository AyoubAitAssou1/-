import { GoogleGenAI, Type, GenerateContentResponse, Chat } from "@google/genai";
import { UserLocation, Article, GroundingChunk, ChatMessage } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const chat: Chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'أنت دليل سياحي خبير ومساعد لمدينة بني انصار وفرخانة. كن ودودًا ومفيدًا. أجب على الأسئلة المتعلقة بالمدينة فقط. إذا سُئلت عن أي شيء آخر، أجب بلطف أنك متخصص فقط في بني انصار.',
    },
});

export const streamChat = (history: ChatMessage[], newMessage: string) => {
    // Note: The Gemini SDK's `Chat` object manages its own history.
    // We pass the new message to `sendMessageStream`.
    return chat.sendMessageStream({ message: newMessage });
};


export const findPlacesNearby = async (query: string, location: UserLocation): Promise<GroundingChunk[]> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `ابحث عن "${query}" بالقرب مني في منطقة بني انصار أو فرخانة.`,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.latitude,
                            longitude: location.longitude
                        }
                    }
                }
            },
        });

        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata?.groundingChunks) {
            return groundingMetadata.groundingChunks as GroundingChunk[];
        }
        return [];
    } catch (error) {
        console.error("Error finding places:", error);
        throw new Error("فشل في البحث عن الأماكن. يرجى المحاولة مرة أخرى.");
    }
};

export const generateBeniAnsarArticles = async (): Promise<Article[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "اكتب 3 مقالات قصيرة حول تاريخ وأهم معالم مدينة بني انصار وفرخانة. يجب أن تكون المقالات جذابة وغنية بالمعلومات.",
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        articles: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING, description: "عنوان المقال" },
                                    content: { type: Type.STRING, description: "محتوى المقال" }
                                },
                                required: ['title', 'content']
                            }
                        }
                    },
                    required: ['articles']
                },
            },
        });

        const jsonString = response.text;
        const parsed = JSON.parse(jsonString);
        return parsed.articles || [];
    } catch (error) {
        console.error("Error generating articles:", error);
        throw new Error("فشل في إنشاء المقالات. يرجى المحاولة مرة أخرى.");
    }
};