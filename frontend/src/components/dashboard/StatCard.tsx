"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  isPositive?: boolean;
  delay?: number;
}

export function StatCard({ title, value, icon: Icon, trend, isPositive, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="glass p-6 rounded-2xl relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
        <Icon className="w-24 h-24" />
      </div>
      
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300 shadow-sm">
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="font-medium text-muted-foreground">{title}</h3>
        </div>
        
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground mb-1">{value}</h2>
          {trend && (
            <p className={cn("text-sm font-medium", isPositive ? "text-emerald-500" : "text-destructive")}>
              {trend} bulan ini
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
