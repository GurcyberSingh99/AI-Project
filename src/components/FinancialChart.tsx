"use client";

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { cn } from './MetricCard';

interface FinancialChartProps {
  data: { date: string; price: number }[];
  className?: string;
}

export const FinancialChart: React.FC<FinancialChartProps> = ({ data, className }) => {
  // Add a nice gradient color
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={cn(
        "p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md",
        "w-full h-80 flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.12)]",
        className
      )}
    >
      <h3 className="text-lg font-medium text-white mb-6">Historical Price (7 Days)</h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              tick={{ fill: '#71717a', fontSize: 12 }}
              tickFormatter={(val) => {
                const d = new Date(val);
                return `${d.getMonth() + 1}/${d.getDate()}`;
              }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#71717a', fontSize: 12 }} 
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => `$${val}`}
              domain={['dataMin - 10', 'auto']}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
              itemStyle={{ color: '#10b981' }}
              labelStyle={{ color: '#a1a1aa' }}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#10b981" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};
