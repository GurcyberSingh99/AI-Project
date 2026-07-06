import React from 'react';
import { DollarSign, Activity, PieChart, Landmark } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { FinancialChart } from './FinancialChart';
import { RecommendationCard } from './RecommendationCard';

interface DashboardProps {
  data: {
    companyName: string;
    financialData: any;
    news: any[];
    tavilyData?: any;
    analysis: any;
  };
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const { financialData, news, tavilyData, analysis } = data;

  if (!financialData || !analysis) return null;

  const currentPrice = financialData.currentPrice || 0;
  const firstPrice = financialData.historicalPrices?.[0]?.price || currentPrice;
  const priceChange = firstPrice ? ((currentPrice - firstPrice) / firstPrice) * 100 : 0;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <RecommendationCard analysis={analysis} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Current Price" 
          value={`$${currentPrice}`} 
          icon={DollarSign}
          trend={currentPrice >= firstPrice ? 'up' : 'down'}
          trendValue={`${Math.abs(priceChange).toFixed(2)}%`}
        />
        <MetricCard 
          title="Market Cap" 
          value={financialData.marketCap} 
          icon={PieChart} 
        />
        <MetricCard 
          title="P/E Ratio" 
          value={financialData.peRatio?.toString() || 'N/A'} 
          icon={Activity} 
        />
        <MetricCard 
          title="Revenue" 
          value={financialData.revenue} 
          icon={Landmark} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {financialData.historicalPrices && financialData.historicalPrices.length > 0 ? (
            <FinancialChart data={financialData.historicalPrices} />
          ) : (
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 w-full h-80 flex items-center justify-center text-zinc-500">
              No historical data available
            </div>
          )}
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-md">
          <h3 className="text-lg font-medium text-white mb-6">Recent Headlines</h3>
          <div className="space-y-4 overflow-y-auto flex-1 pr-2">
            {news && news.length > 0 ? news.map((item, i) => (
              <div key={i} className="pb-4 border-b border-white/10 last:border-0 last:pb-0">
                <a href="#" className="block group">
                  <h4 className="text-sm font-medium text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {item.title}
                  </h4>
                  <div className="flex justify-between items-center mt-2 text-xs text-zinc-500">
                    <span>{item.source}</span>
                    {item.sentiment && (
                      <span className={
                        item.sentiment === 'Positive' ? 'text-emerald-500/80' : 
                        item.sentiment === 'Negative' ? 'text-rose-500/80' : 'text-zinc-400'
                      }>
                        {item.sentiment}
                      </span>
                    )}
                  </div>
                </a>
              </div>
            )) : (
              <div className="text-zinc-500 text-sm">No recent news found.</div>
            )}
          </div>
        </div>
      </div>

      {tavilyData && tavilyData.answer && (
        <div className="bg-white/5 border border-emerald-500/20 rounded-2xl p-6 md:p-8 flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none" />
          <h3 className="text-lg font-medium text-emerald-400 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" /> Web Search Summary
          </h3>
          <p className="text-zinc-300 leading-relaxed relative z-10">
            {tavilyData.answer}
          </p>
        </div>
      )}
    </div>
  );
};
