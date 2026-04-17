"use client";

import { motion } from "framer-motion";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

const data = [
  { name: 'Jan', pemasukan: 4000, pengeluaran: 2400 },
  { name: 'Feb', pemasukan: 3000, pengeluaran: 1398 },
  { name: 'Mar', pemasukan: 2000, pengeluaran: 9800 },
  { name: 'Apr', pemasukan: 2780, pengeluaran: 3908 },
  { name: 'Mei', pemasukan: 1890, pengeluaran: 4800 },
  { name: 'Jun', pemasukan: 2390, pengeluaran: 3800 },
  { name: 'Jul', pemasukan: 5490, pengeluaran: 4300 },
];

export function FinanceChart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="glass p-6 rounded-3xl w-full"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Statistik Arus Kas</h2>
          <p className="text-sm text-muted-foreground mt-1">Pemasukan VS Pengeluaran Tahun Ini</p>
        </div>
        <div className="flex gap-4 text-sm font-medium">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
            <span>Pemasukan</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
            <span>Pengeluaran</span>
          </div>
        </div>
      </div>

      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorPemasukan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" className="opacity-40" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{fill: 'var(--color-muted-foreground)', fontSize: 12}}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{fill: 'var(--color-muted-foreground)', fontSize: 12}}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                backdropFilter: 'blur(8px)',
                border: '1px solid var(--color-border)',
                borderRadius: '12px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                color: 'var(--color-foreground)'
              }}
              itemStyle={{ fontWeight: 600 }}
            />
            <Area 
              type="monotone" 
              dataKey="pemasukan" 
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPemasukan)" 
            />
            <Area 
              type="monotone" 
              dataKey="pengeluaran" 
              stroke="hsl(var(--destructive))" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPengeluaran)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
