'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { useThemeContext, BRANDS } from '@/context/ThemeContext';

// Color dictionaries for pie cell rendering
const CATEGORY_COLORS: Record<string, string> = {
  'Food & Coffee': '#f43f5e', // rose
  'Travel': '#3b82f6',        // blue
  'Shopping': '#a855f7',      // purple
  'Rent': '#f97316',          // orange
  'Utilities': '#eab308',     // yellow
  'Entertainment': '#ec4899', // pink
  'Salary': '#10b981',        // emerald
  'Refunds': '#14b8a6',       // teal
  'Healthcare': '#ef4444',    // red
  'Fitness': '#06b6d4',       // cyan
  'Investments': '#84cc16',   // lime
  'Miscellaneous': '#64748b'  // slate
};

const DEFAULT_PALETTE = ['#a855f7', '#3b82f6', '#10b981', '#f97316', '#f43f5e', '#ec4899', '#64748b'];

interface ChartDataPoint {
  name: string;
  value: number;
}

interface AreaChartProps {
  data: { date: string; amount: number }[];
}

export const AreaSpendChart: React.FC<AreaChartProps> = ({ data }) => {
  const { brand } = useThemeContext();
  
  // Decide stroke/fill colors based on brand
  let strokeColor = '#6366f1'; // indigo
  let fillColor = '#818cf8';
  if (brand === 'MoneyMind') {
    strokeColor = '#10b981'; // emerald
    fillColor = '#34d399';
  } else if (brand === 'ExpenseFlow') {
    strokeColor = '#71717a'; // zinc
    fillColor = '#a1a1aa';
  } else if (brand === 'LedgerAI') {
    strokeColor = '#18181b'; // black
    fillColor = '#27272a';
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={fillColor} stopOpacity={0.4} />
              <stop offset="95%" stopColor={fillColor} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '12px'
            }}
            formatter={(value: any) => [`₹${value}`, 'Spent']}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="amount" 
            stroke={strokeColor} 
            strokeWidth={2.5} 
            fillOpacity={1} 
            fill="url(#spendGrad)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

interface DonutChartProps {
  data: ChartDataPoint[];
}

export const DonutCategoryChart: React.FC<DonutChartProps> = ({ data }) => {
  return (
    <div className="w-full h-64 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={CATEGORY_COLORS[entry.name] || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length]} 
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '12px'
            }}
            formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle" 
            iconSize={8}
            wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

interface CashflowChartProps {
  data: { name: string; Income: number; Expense: number }[];
}

export const IncomeVsExpenseChart: React.FC<CashflowChartProps> = ({ data }) => {
  const { brand } = useThemeContext();

  let incomeColor = '#10b981'; // emerald
  let expenseColor = '#f43f5e'; // rose

  if (brand === 'LedgerAI') {
    incomeColor = '#27272a'; // dark zinc
    expenseColor = '#71717a'; // mid zinc
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '12px'
            }}
            formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`]}
          />
          <Legend 
            verticalAlign="top" 
            height={36} 
            iconType="rect"
            wrapperStyle={{ fontSize: '11px' }}
          />
          <Bar dataKey="Income" fill={incomeColor} radius={[4, 4, 0, 0]} />
          <Bar dataKey="Expense" fill={expenseColor} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
