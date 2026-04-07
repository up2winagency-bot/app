"use client";

import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Courier_Prime } from 'next/font/google';

const courier = Courier_Prime({ subsets: ["latin"], weight: ["400"] });

const data = [
  { name: 'Mon', revenue: 4000, spend: 2400 },
  { name: 'Tue', revenue: 3000, spend: 1398 },
  { name: 'Wed', revenue: 2000, spend: 9800 },
  { name: 'Thu', revenue: 2780, spend: 3908 },
  { name: 'Fri', revenue: 1890, spend: 4800 },
  { name: 'Sat', revenue: 2390, spend: 3800 },
  { name: 'Sun', revenue: 3490, spend: 4300 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#511020] border border-[#6D162B] p-3 rounded-lg shadow-xl">
        <p className={`${courier.className} text-[10px] text-[#A0C9E0] uppercase font-black mb-2`}>{label}</p>
        <div className="space-y-1">
          <p className="text-xs text-[#E9EBC3] flex justify-between gap-4">
            Revenue: <span className="font-bold">€{payload[0].value}</span>
          </p>
          <p className="text-xs text-[#ED6C2E] flex justify-between gap-4">
            Ad Spend: <span className="font-bold">€{payload[1].value}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export function PerformanceChart() {
  return (
    <div className="w-full h-full pb-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E9EBC3" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#E9EBC3" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ED6C2E" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#ED6C2E" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#6D162B" opacity={0.2} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#A0C9E0', fontSize: 10, fontWeight: 700 }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#A0C9E0', fontSize: 10, fontWeight: 700 }}
            tickFormatter={(value) => `€${value}`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ED6C2E', strokeWidth: 1 }} />
          <Area 
            type="monotone" 
            dataKey="revenue" 
            stroke="#E9EBC3" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorRev)" 
          />
          <Area 
            type="monotone" 
            dataKey="spend" 
            stroke="#ED6C2E" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorSpend)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
