"use client";

import { useState } from "react";
import { Search, Loader2, BarChart2 } from "lucide-react";
import { Dashboard } from "@/components/Dashboard";
import { Radar } from "@/components/ui/Radar";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: query }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch research data");
      }
      
      if (data.error) {
        throw new Error(data.error);
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 flex justify-center items-center pointer-events-none overflow-hidden bg-black">
        <Radar
          speed={0.6}
          scale={0.9}
          ringCount={10}
          spokeCount={12}
          ringThickness={0.04}
          spokeThickness={0.01}
          sweepSpeed={1}
          sweepWidth={4}
          sweepLobes={1}
          color="#277a1d"
          backgroundColor="#000000"
          falloff={1.2}
          brightness={1.3}
          enableMouseInteraction={false}
          mouseInfluence={0.1}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80" />
        <div className="absolute w-[1200px] h-[1200px] md:w-[1500px] md:h-[1500px] bg-emerald-900/10 rounded-full blur-[160px] mix-blend-screen opacity-50" />
      </div>

      <main className="relative z-10 flex flex-col items-center min-h-screen px-6 py-12 md:py-24">
        {/* Header / Hero */}
        <motion.div 
          layout
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center max-w-3xl w-full mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-emerald-400 mb-6 backdrop-blur-sm">
            <BarChart2 className="w-3.5 h-3.5" />
            <span>AI Research Agent</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50 mb-6">
            Institutional Grade Analysis,<br />
            <span className="italic font-light">in Seconds.</span>
          </h1>
          <p className="text-lg text-zinc-400 max-w-xl mb-10">
            Enter a company name or ticker to generate a comprehensive AI investment thesis using real-time data synthesis.
          </p>

          <form onSubmit={handleSearch} className="w-full max-w-xl relative group">
            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative flex items-center w-full bg-white/5 border border-white/10 rounded-full backdrop-blur-md overflow-hidden transition-colors focus-within:bg-white/10 focus-within:border-emerald-500/50 shadow-2xl">
              <div className="pl-6 text-zinc-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a company (e.g., Apple, TSLA)..."
                className="w-full bg-transparent border-none text-white px-4 py-4 md:py-5 outline-none placeholder:text-zinc-500 text-lg"
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="absolute right-2 px-6 py-2.5 bg-white text-black rounded-full font-medium hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Research"
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* State Management (Error & Loading) */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-6 py-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm mb-12 backdrop-blur-md"
            >
              {error}
            </motion.div>
          )}

          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-zinc-400 mt-12"
            >
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
              <p className="animate-pulse">Synthesizing market data...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Dashboard */}
        {!isLoading && result && (
          <Dashboard data={result} />
        )}
      </main>
    </div>
  );
}
