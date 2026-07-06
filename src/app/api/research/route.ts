import { NextResponse } from 'next/server';
import { researchApp } from '@/lib/agents/researchAgent';

export async function POST(req: Request) {
  try {
    const { company } = await req.json();

    if (!company) {
      return NextResponse.json({ error: "Company name is required" }, { status: 400 });
    }

    const initialState = {
      companyName: company,
      financialData: null,
      news: [],
      tavilyData: null,
      analysis: null,
      error: null,
    };

    const finalState = await researchApp.invoke(initialState);

    return NextResponse.json(finalState);
  } catch (error: any) {
    console.error("Research API Error:", error);
    return NextResponse.json({ error: error.message || "An error occurred during research." }, { status: 500 });
  }
}
