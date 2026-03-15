// src/api/food-log/services/gemini.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "node:fs";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const analyzeImage = async (filePath: string) => {
  try {
    // Try using the standard string first, but inside the getGenerativeModel
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const fileBuffer = fs.readFileSync(filePath);
    const base64Data = fileBuffer.toString("base64");

    const prompt = "Identify the food in this image and estimate its calories. Return only a JSON object with 'name' and 'calories' keys.";

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg", // or "image/png"
        },
      },
      prompt,
    ]);

    const response = await result.response;
    const text = response.text().replace(/```json|```/g, "").trim();
    return JSON.parse(text);
  } catch (error: any) {
    console.error("AI Service Error:", error.message);
    throw error;
  }
};