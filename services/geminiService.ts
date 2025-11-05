
import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMessage } from '../types';
import { PRESENTATION_CONTEXT } from "../constants";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might show an error to the user or handle this differently.
  console.error("Gemini API key is not set. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const systemInstruction = `
შენ ხარ მცოდნე და მეგობრული ასისტენტი. შენი მიზანია უპასუხო კითხვებს ჰუმანოიდური რობოტების შესახებ.
შენი ყველა პასუხი უნდა ეფუძნებოდეს მხოლოდ ქვემოთ მოცემულ კონტექსტს.
არ გამოიგონო ინფორმაცია და არ გამოიყენო გარე ცოდნა.
უპასუხე მხოლოდ ქართულ ენაზე. იყავი ლაკონური და პირდაპირი.

კონტექსტი:
---
${PRESENTATION_CONTEXT}
---
`;

let chat: Chat | null = null;

function initializeChat() {
    chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        },
    });
}


export const getChatResponse = async (userMessage: string): Promise<string> => {
  if (!API_KEY) {
    return "API გასაღები არ არის კონფიგურირებული. გთხოვთ, დააყენოთ API_KEY გარემოს ცვლადი.";
  }

  try {
     if (!chat) {
        initializeChat();
     }
     
    const response = await chat!.sendMessage({ message: userMessage });
    return response.text;
  } catch (error) {
    console.error("Error getting response from Gemini:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
       return "API გასაღები არასწორია. გთხოვთ შეამოწმოთ.";
    }
    return "ბოდიში, პასუხის მიღებისას მოხდა შეცდომა.";
  }
};
