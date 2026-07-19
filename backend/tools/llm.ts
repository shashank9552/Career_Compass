import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

/**
 * Reusable OpenAI client configured to connect to Groq
 */
export const groqClient = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

/**
 * Base function to call the LLM and get text content or structured JSON.
 * @param prompt The main user prompt.
 * @param systemInstruction The optional system instruction to set model behavior.
 * @param jsonMode If true, forces the model to return valid JSON.
 */
export async function callLLM(
  prompt: string,
  systemInstruction?: string,
  jsonMode: boolean = false
): Promise<string> {
  try {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
    
    if (systemInstruction) {
      messages.push({
        role: "system",
        content: systemInstruction,
      });
    }

    messages.push({
      role: "user",
      content: prompt,
    });

    const completion = await groqClient.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      messages,
      response_format: jsonMode ? { type: "json_object" } : undefined,
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) {
      throw new Error("Groq API returned an empty completion response.");
    }

    return text.trim();
  } catch (error: any) {
    console.error("Error in LLM call:", error);
    throw new Error(`LLM Call Failed: ${error.message || String(error)}`);
  }
}
