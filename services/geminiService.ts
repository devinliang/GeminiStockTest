
import { GoogleGenAI } from "@google/genai";
import { SearchResult, GroundingSource } from "../types";

const fetchFromGemini = async (prompt: string): Promise<SearchResult> => {
  // Always use this pattern to initialize the Gemini client
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    // Directly access the .text property from the response
    const markdown = response.text || "No data available.";
    const sources: GroundingSource[] = [];

    // Extract grounding chunks for Google Search links
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || "Source",
            uri: chunk.web.uri
          });
        }
      });
    }

    return { markdown, sources };
  } catch (error) {
    console.error("Error fetching from Gemini:", error);
    throw error;
  }
};

export const fetchTopStocks = async (): Promise<SearchResult> => {
  const today = new Date().toISOString().split('T')[0];
  const prompt = `Search for the top 10 stocks by trading volume (成交量) in the Taiwan Stock Market (TWSE/TPEx) for today (${today}). 
  Please present the data in a clear Markdown table with the following columns:
  1. Stock Code (代號)
  2. Name (名稱)
  3. Trading Volume (成交張數)
  4. Trading Value (成交金額 in TWD)
  5. Closing Price (收盤價)
  6. Change % (漲跌幅)
  
  After the table, provide a brief 2-3 sentence analysis of why these stocks are active.`;

  return fetchFromGemini(prompt);
};

export const fetchTopForeignStocks = async (): Promise<SearchResult> => {
  const today = new Date().toISOString().split('T')[0];
  const prompt = `Search for the top 10 stocks by Foreign Institutional Investors (外資) trading volume or net buy/sell (買賣超) in the Taiwan Stock Market (TWSE/TPEx) for today (${today}). 
  Please present the data in a clear Markdown table with the following columns:
  1. Stock Code (代號)
  2. Name (名稱)
  3. Foreign Buy Volume (外資買進張數)
  4. Foreign Sell Volume (外資賣出張數)
  5. Net Buy/Sell (買賣超張數)
  6. Closing Price (收盤價)
  
  After the table, provide a brief 2-3 sentence summary of foreign investor sentiment today.`;

  return fetchFromGemini(prompt);
};

export const fetchStockAnalysis = async (code: string, name: string): Promise<SearchResult> => {
  const prompt = `Provide a detailed analysis for the Taiwan stock "${name} (${code})". 
  Include:
  1. Recent news and events affecting this stock.
  2. Technical outlook based on recent price action.
  3. Institutional investor sentiment (Foreign, Trust, Dealers).
  4. Summary of analyst expectations if available.
  
  Use professional investment terminology and search for the most recent data from today.`;

  return fetchFromGemini(prompt);
};
