import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { fetchFinancialData, fetchNewsAPI, searchTavily, FinancialData, NewsArticle, TavilySearchResult } from "../services/apiServices";

export const ResearchStateAnnotation = Annotation.Root({
  companyName: Annotation<string>(),
  financialData: Annotation<FinancialData | null>(),
  news: Annotation<NewsArticle[]>(),
  tavilyData: Annotation<TavilySearchResult | null>(),
  analysis: Annotation<any>(),
  error: Annotation<string | null>(),
});

async function fetchDataNode(state: typeof ResearchStateAnnotation.State) {
  try {
    const [financialData, news, tavilyData] = await Promise.all([
      fetchFinancialData(state.companyName),
      fetchNewsAPI(state.companyName),
      searchTavily(state.companyName)
    ]);

    if (!financialData) {
      return { error: "Failed to fetch financial data. Please check if the company name is correct and FMP_API_KEY is set." };
    }

    return { financialData, news, tavilyData };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch data." };
  }
}

async function analyzeDataNode(state: typeof ResearchStateAnnotation.State) {
  if (state.error) {
    return {
      analysis: {
        recommendation: "PASS",
        confidenceScore: 0,
        pros: [],
        risks: [state.error],
        reasoning: "Analysis halted due to data fetching error."
      }
    };
  }

  if (!process.env.GOOGLE_API_KEY || process.env.GOOGLE_API_KEY === 'your_google_api_key_here') {
    return {
      error: "GOOGLE_API_KEY is missing. Please add it to .env.local to enable AI analysis."
    };
  }

  const llm = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    maxOutputTokens: 8192,
  });

  const prompt = `You are an expert AI Investment Analyst.
Analyze the following data for ${state.companyName}.
Your goal is to provide a final recommendation: either "INVEST" or "PASS".

Financial Data:
${JSON.stringify(state.financialData, null, 2)}

Recent News:
${JSON.stringify(state.news, null, 2)}

AI Web Search Context (Tavily):
Answer: ${state.tavilyData?.answer || "N/A"}
Sources: ${JSON.stringify(state.tavilyData?.results || [], null, 2)}

Provide your response in raw JSON format with the exact following structure:
{
  "recommendation": "INVEST" | "PASS",
  "confidenceScore": number (0 to 100),
  "pros": [string, string, ...],
  "risks": [string, string, ...],
  "reasoning": string
}

CRITICAL: Your entire response must be a single, perfectly valid JSON object. Do NOT include markdown blocks (\`\`\`json). Do NOT use literal newlines inside string values (use \\n). Ensure all double quotes inside string values are properly escaped.
`;

  try {
    const response = await llm.invoke([
      new SystemMessage("You are a financial analyst AI. Always respond in perfectly valid JSON format."),
      new HumanMessage(prompt)
    ]);
    
    let content = response.content as string;
    
    // Attempt to extract just the JSON object in case the LLM ignored instructions and added preamble/postamble
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON object found in response");
    content = jsonMatch[0];
    
    const analysis = JSON.parse(content);
    return { analysis };
  } catch (error: any) {
    console.error("LLM Analysis Error:", error);
    return { 
      analysis: {
        recommendation: "PASS",
        confidenceScore: 0,
        pros: [],
        risks: ["Failed to analyze data due to an LLM error.", error.message],
        reasoning: "System error during AI analysis."
      }
    };
  }
}

const workflow = new StateGraph(ResearchStateAnnotation)
  .addNode("fetchData", fetchDataNode)
  .addNode("analyzeData", analyzeDataNode)
  .addEdge(START, "fetchData")
  .addEdge("fetchData", "analyzeData")
  .addEdge("analyzeData", END);

export const researchApp = workflow.compile();
