import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue,
  className 
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md",
        "flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.12)]",
        className
      )}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-medium text-zinc-400">{title}</h3>
        <div className="p-2 bg-white/5 rounded-lg">
          <Icon className="w-4 h-4 text-zinc-300" />
        </div>
      </div>
      <div className="flex items-end gap-3 mt-auto">
        <div className="text-2xl font-semibold text-white tracking-tight">
          {value}
        </div>
        {trend && trendValue && (
          <div className={cn(
            "text-sm font-medium mb-1",
            trend === 'up' ? "text-emerald-400" : trend === 'down' ? "text-rose-400" : "text-zinc-400"
          )}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
          </div>
        )}
      </div>
    </motion.div>
  );
};
