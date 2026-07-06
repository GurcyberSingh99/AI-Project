export interface FinancialData {
  ticker: string;
  marketCap: string;
  peRatio: number | null;
  revenue: string;
  debtToEquity: number | null;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  currentPrice: number;
  historicalPrices: { date: string; price: number }[];
}

export interface NewsArticle {
  title: string;
  source: string;
  date: string;
  sentiment?: 'Positive' | 'Negative' | 'Neutral';
}

export interface TavilySearchResult {
  answer: string;
  results: { title: string; content: string }[];
}

function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

async function safeFetchJson(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    ...options,
    headers: { "User-Agent": "AI-Research-Agent/1.0", ...options?.headers }
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    if (!res.ok) throw new Error(`API Error ${res.status}: ${text.substring(0, 100)}`);
    throw new Error(`Invalid JSON from API: ${text.substring(0, 100)}`);
  }
}

export async function fetchFinancialData(companyName: string): Promise<FinancialData | null> {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey || apiKey === "your_finnhub_api_key_here") return null;

  // 1. Search for ticker
  const searchData = await safeFetchJson(`https://finnhub.io/api/v1/search?q=${encodeURIComponent(companyName)}&token=${apiKey}`);
  const results = searchData.result;
  if (!results || results.length === 0) throw new Error("Ticker not found for this company on Finnhub.");
  const ticker = results[0].symbol;

  // 2. Profile 2 (Market Cap in millions)
  const profile = await safeFetchJson(`https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${apiKey}`);
  
  // 3. Quote (Current Price, High, Low)
  const quote = await safeFetchJson(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${apiKey}`);
  if (quote.c === 0 && quote.d === null) throw new Error("No pricing data found for this ticker.");

  // 4. Basic Financials (Metrics)
  const metricsData = await safeFetchJson(`https://finnhub.io/api/v1/stock/metric?symbol=${ticker}&metric=all&token=${apiKey}`);
  const metric = metricsData.metric || {};

  // 5. Candles for Historical Prices (last 10 days to get 7 trading days)
  const to = Math.floor(Date.now() / 1000);
  const from = to - (10 * 24 * 60 * 60); 
  let histData;
  try {
    histData = await safeFetchJson(`https://finnhub.io/api/v1/stock/candle?symbol=${ticker}&resolution=D&from=${from}&to=${to}&token=${apiKey}`);
  } catch (e) {
    histData = {};
  }
  
  const historicalPrices = [];
  if (histData.s === "ok" && histData.t && histData.c) {
    for (let i = 0; i < histData.t.length; i++) {
      const date = new Date(histData.t[i] * 1000).toISOString().split('T')[0];
      historicalPrices.push({ date, price: histData.c[i] });
    }
  }

  // Finnhub marketCapitalization is in millions
  const marketCapValue = profile.marketCapitalization ? profile.marketCapitalization * 1e6 : null;

  return {
    ticker,
    marketCap: marketCapValue ? formatLargeNumber(marketCapValue) : "N/A",
    peRatio: metric.peBasicExclExtraTTM ? parseFloat(metric.peBasicExclExtraTTM) : null,
    revenue: "N/A", // Not easily available in free Finnhub profile
    debtToEquity: metric.totalDebtToEquityAnnual ? parseFloat(metric.totalDebtToEquityAnnual) : null,
    fiftyTwoWeekHigh: metric['52WeekHigh'] ? parseFloat(metric['52WeekHigh']) : (quote.h || 0),
    fiftyTwoWeekLow: metric['52WeekLow'] ? parseFloat(metric['52WeekLow']) : (quote.l || 0),
    currentPrice: quote.c || 0,
    historicalPrices: historicalPrices.reverse().slice(0, 7),
  };
}

export async function fetchNewsAPI(company: string): Promise<NewsArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey || apiKey === "your_news_api_key_here") return [];

  try {
    const data = await safeFetchJson(`https://newsapi.org/v2/everything?q=${encodeURIComponent(company)}&sortBy=publishedAt&language=en&pageSize=5&apiKey=${apiKey}`);

    if (data.status !== "ok") {
      console.error("NewsAPI Error:", data.message);
      return [];
    }

    return (data.articles || []).map((article: any) => ({
      title: article.title,
      source: article.source?.name || "Unknown",
      date: article.publishedAt,
    }));
  } catch (error) {
    console.error("NewsAPI Error:", error);
    return [];
  }
}

export async function searchTavily(query: string): Promise<TavilySearchResult | null> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey || apiKey === "your_tavily_api_key_here") return null;

  try {
    const data = await safeFetchJson("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query: `Recent financial news and analysis for ${query}`,
        search_depth: "basic",
        include_answer: true,
        max_results: 3
      }),
    });
    
    return {
      answer: data.answer || "No AI summary available.",
      results: data.results?.map((r: any) => ({ title: r.title, content: r.content })) || []
    };
  } catch (error) {
    console.error("Tavily API Error:", error);
    return null;
  }
}
