import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { cn } from '../../lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  trend: string;
  trendUp?: boolean;
  icon: React.ReactNode;
  accentColor: string;
  iconBg: string;
  sparkData?: number[];
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  trend,
  trendUp = true,
  icon,
  accentColor,
  iconBg,
  sparkData = [35, 42, 38, 55, 51, 68, 74],
}) => {
  const chartData = sparkData.map((v, idx) => ({ idx, v }));

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 sm:p-5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={cn(
            'w-12 h-12 rounded-[12px] flex items-center justify-center shrink-0 text-white',
            iconBg
          )}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#64748B] truncate">{title}</p>
          <p className="text-lg sm:text-xl font-extrabold text-[#17251C] tabular-nums truncate mt-0.5">
            {value}
          </p>
          <p
            className={cn(
              'inline-flex items-center gap-1 text-xs font-semibold tabular-nums mt-0.5',
              trendUp ? 'text-[#16A34A]' : 'text-[#DC2626]'
            )}
          >
            {trendUp ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>{trend}</span>
          </p>
        </div>
      </div>

      <div className="w-20 h-12 shrink-0 hidden sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <Area
              type="monotone"
              dataKey="v"
              stroke={accentColor}
              fill={accentColor}
              fillOpacity={0.14}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
