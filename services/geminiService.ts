import { GoogleGenAI } from "@google/genai";
import { Transaction, TransactionType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialInsights = async (transactions: Transaction[]): Promise<string> => {
  try {
    const recentTransactions = transactions.slice(0, 50).map(t => ({
      date: t.date,
      type: t.type,
      category: t.category,
      amount: t.amount,
      note: t.note,
      tags: t.tags
    }));

    if (recentTransactions.length === 0) {
      return "No transactions recorded yet. Add some income or expenses to get insights!";
    }

    const prompt = `
      You are a helpful personal finance assistant.
      Analyze the following list of recent transactions for a user.
      Provide a brief, encouraging summary (max 3 bullet points) of their spending habits or financial health for the current month.
      Focus on observations like "You're spending a lot on food this month" or "Great job keeping expenses low".
      Be concise.
      
      Transactions data:
      ${JSON.stringify(recentTransactions)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate insights at this time.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Unable to load AI insights. Please check your network connection or API key.";
  }
};

export const parseTransactionFromMedia = async (
  base64Data: string, 
  mimeType: string
): Promise<Partial<Transaction> | null> => {
  try {
    const prompt = `
      Analyze this input (audio recording or receipt image) and extract transaction details.
      Return ONLY a JSON object with the following properties:
      - amount (number)
      - date (string, YYYY-MM-DD format, default to today if not found)
      - category (string, try to match one of: Food, Transport, Housing, Utilities, Entertainment, Health, Shopping, Salary, Freelance, Other)
      - type (string, either 'INCOME' or 'EXPENSE')
      - note (string, brief description)
      - tags (array of strings, e.g. ['coffee', 'work'])
      
      If you cannot find specific values, make a reasonable guess or omit them.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as Partial<Transaction>;
  } catch (error) {
    console.error("Error parsing media with Gemini:", error);
    return null;
  }
};