import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, TrendingUp, TrendingDown, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from './MetricCard';

interface RecommendationCardProps {
  analysis: {
    recommendation: 'INVEST' | 'PASS';
    confidenceScore: number;
    pros: string[];
    risks: string[];
    reasoning: string;
  };
  className?: string;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ analysis, className }) => {
  const isInvest = analysis.recommendation === 'INVEST';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "p-8 rounded-3xl border backdrop-blur-xl relative overflow-hidden",
        "flex flex-col shadow-[0_20px_50px_rgb(0,0,0,0.3)]",
        isInvest 
          ? "bg-gradient-to-br from-emerald-900/40 to-black border-emerald-500/30" 
          : "bg-gradient-to-br from-rose-900/40 to-black border-rose-500/30",
        className
      )}
    >
      {/* Background glow */}
      <div className={cn(
        "absolute -top-24 -right-24 w-64 h-64 rounded-full blur-[100px] opacity-20 pointer-events-none",
        isInvest ? "bg-emerald-500" : "bg-rose-500"
      )} />

      <div className="flex items-start justify-between mb-8 z-10">
        <div>
          <h2 className="text-sm font-semibold tracking-widest text-zinc-400 uppercase mb-2">
            AI Verdict
          </h2>
          <div className="flex items-center gap-3">
            {isInvest ? (
              <TrendingUp className="w-8 h-8 text-emerald-400" />
            ) : (
              <TrendingDown className="w-8 h-8 text-rose-400" />
            )}
            <span className={cn(
              "text-4xl font-bold tracking-tight",
              isInvest ? "text-emerald-400" : "text-rose-400"
            )}>
              {analysis.recommendation}
            </span>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-sm font-semibold tracking-widest text-zinc-400 uppercase mb-2">
            Confidence
          </div>
          <div className="text-4xl font-bold text-white tracking-tight">
            {analysis.confidenceScore}%
          </div>
        </div>
      </div>

      <div className="z-10 mb-8">
        <p className="text-lg leading-relaxed text-zinc-300">
          {analysis.reasoning}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 z-10 mt-auto">
        <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
          <h3 className="flex items-center gap-2 text-emerald-400 font-semibold mb-4">
            <CheckCircle2 className="w-5 h-5" /> Positive Drivers
          </h3>
          <ul className="space-y-3">
            {analysis.pros.map((pro, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                <span className="text-emerald-500/50 mt-1">•</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
          <h3 className="flex items-center gap-2 text-rose-400 font-semibold mb-4">
            <XCircle className="w-5 h-5" /> Key Risks
          </h3>
          <ul className="space-y-3">
            {analysis.risks.map((risk, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                <span className="text-rose-500/50 mt-1">•</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
};
