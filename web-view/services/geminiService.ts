import { GoogleGenAI, Type } from "@google/genai";

// FIX: Per coding guidelines, initialize GoogleGenAI directly with the API key
// from environment variables. Fallbacks and checks for the key are not needed.
let ai: GoogleGenAI | null = null;

const getAI = () => {
    if (!ai) {
        const apiKey = process.env.API_KEY || "dummy_key"; // Prevent crash on init
        ai = new GoogleGenAI({ apiKey });
    }
    return ai;
};

export const generateAnalystReport = async (characterName: string): Promise<string> => {
  try {
    const prompt = `
      As a Fandom Analyst for the "One Piece Stonkx Market", write a brief, dramatic, and insightful stock report for the character ${characterName}.
      Analyze their recent actions in the story and predict whether their "stock" is a 'BUY', 'SELL', or 'HOLD'.
      Use stock market jargon like 'bullish', 'bearish', 'volatility', 'market sentiment', 'price target', etc.
      Keep it under 100 words and format it as a single paragraph. Be creative and engaging.
    `;

    const response = await getAI().models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating analyst report:", error);
    return "Failed to generate analyst report. The market analysts are currently on break.";
  }
};

export const generateChapterSummary = async (characterNames: string[]): Promise<{ summary: string; characters: string[] }> => {
  try {
    const prompt = `
      You are an analyst for the "One Piece Stonkx Market". Your task is to generate a fictional, recent One Piece chapter summary and identify the key characters involved.
      
      Respond with a JSON object that strictly follows this schema:
      {
        "summary": "A dramatic and insightful summary of the fictional chapter, including market impact analysis. Use markdown headings '### Chapter Summary' and '### Market Impact'. Total length under 200 words.",
        "characters": ["An array of names of characters who were significantly featured in this fictional chapter. Choose between 3 to 5 characters from the provided list."]
      }
      
      Only select character names from this exact list: ${characterNames.join(', ')}.
      Do not invent new characters.
    `;

    const response = await getAI().models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              characters: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ['summary', 'characters'],
          }
        }
    });

    const result = JSON.parse(response.text);
    return result;

  } catch (error) {
    console.error("Error generating chapter summary:", error);
    return { 
        summary: "### Error\nFailed to generate chapter summary. The historians are currently deciphering the Poneglyphs.", 
        characters: [] 
    };
  }
};


export const generateMarketSentimentReport = async (votingResults: { stonkName: string; finalVote: number }[]): Promise<string> => {
  try {
      if (votingResults.length === 0) {
          return "The market is quiet as there was no voting in the previous chapter.";
      }

      const formattedResults = votingResults.map(r => `${r.stonkName} (${r.finalVote > 0 ? '+' : ''}${r.finalVote}%)`).join(', ');

      const prompt = `
      As a Fandom Analyst for the "One Piece Stonkx Market", write a brief, one-paragraph market sentiment report based on the results of the previous chapter's voting.
      Summarize the community's overall feeling. Mention a few key characters and their final vote tallies to illustrate the sentiment.
      The voting results were: ${formattedResults}.
      Keep it under 75 words.
      `;

      const response = await getAI().models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
      });
      
      return response.text;
  } catch (error) {
      console.error("Error generating market sentiment report:", error);
      return "Failed to generate market sentiment report.";
  }
};