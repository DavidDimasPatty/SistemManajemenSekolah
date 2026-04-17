"use client";

import { useState, useEffect } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight, Search, SlidersHorizontal, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState<"semua" | "pemasukan" | "pengeluaran">("semua");
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalPemasukan: 0, totalPengeluaran: 0, saldo: 0 });

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        const [txData, sumData] = await Promise.all([
          apiCall('/finance'),
          apiCall('/finance/summary')
        ]);
        setTransactions(txData);
        setSummary(sumData);
      } catch (err: any) {
        console.error(err.message);
      }
    };
    fetchFinance();
  }, []);

  const filteredData = activeTab === "semua" ? transactions : transactions.filter(tx => tx.type === activeTab);

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-foreground">Kas Keuangan</h1>
           <p className="text-muted-foreground mt-1">Lacak pencatatan masuk dan keluarnya dana operasional.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5">
           <Plus className="w-5 h-5" />
           <span>Catat Transaksi</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-primary to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
          <div className="relative z-10 flex flex-col h-full justify-between gap-6">
            <h3 className="font-medium text-white/80">Saldo Kas Saat Ini</h3>
            <h2 className="text-4xl font-bold tracking-tight">Rp 124.5M</h2>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-10 scale-150 transform translate-x-4">
             <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col justify-between gap-6">
           <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                 <ArrowDownLeft className="w-5 h-5" />
              </div>
              <h3 className="font-medium text-muted-foreground">Pemasukan (April)</h3>
           </div>
           <h2 className="text-3xl font-bold text-foreground">Rp 30.000.000</h2>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col justify-between gap-6">
           <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-destructive/10 text-destructive">
                 <ArrowUpRight className="w-5 h-5" />
              </div>
              <h3 className="font-medium text-muted-foreground">Pengeluaran (April)</h3>
           </div>
           <h2 className="text-3xl font-bold text-foreground">Rp 16.200.000</h2>
        </div>
      </div>

      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass rounded-3xl overflow-hidden flex flex-col"
      >
        <div className="p-5 border-b border-white/10 dark:border-white/5 flex flex-wrap items-center justify-between gap-6 bg-card/40">
           <div className="flex bg-muted/60 p-1 rounded-xl w-max">
              {['semua', 'pemasukan', 'pengeluaran'].map((tab) => (
                 <button 
                   key={tab}
                   onClick={() => setActiveTab(tab as any)}
                   className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                 >
                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
                 </button>
              ))}
           </div>
           <div className="flex items-center gap-3">
              <div className="relative max-w-[200px] w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input type="text" placeholder="Cari..." className="w-full bg-background border border-border pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <button className="p-2 border border-border rounded-xl hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground">
                 <Filter className="w-4 h-4" />
              </button>
           </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto p-2">
          <table className="w-full text-left border-collapse">
             <tbody>
               {filteredData.map((tx, i) => (
                 <motion.tr 
                   initial={{ opacity: 0, x: -10 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: i * 0.05 }}
                   key={tx.id} 
                   className="hover:bg-muted/40 transition-colors border-b border-border/40 last:border-0 group relative"
                 >
                   <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                         <div className={`p-3 rounded-2xl ${tx.type === 'pemasukan' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'} shadow-sm`}>
                            {tx.type === 'pemasukan' ? <ArrowDownLeft className="w-5 h-5"/> : <ArrowUpRight className="w-5 h-5"/>}
                         </div>
                         <div>
                            <p className="font-semibold text-foreground text-[15px]">{tx.desc}</p>
                            <p className="text-xs font-medium text-muted-foreground mt-0.5">{tx.category} • {tx.by}</p>
                         </div>
                      </div>
                   </td>
                   <td className="px-6 py-5 text-right w-48">
                      <p className={`font-bold text-[15px] ${tx.type === 'pemasukan' ? 'text-emerald-500' : 'text-foreground'}`}>
                         {tx.type === 'pemasukan' ? '+' : '-'} Rp {tx.amount.toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 font-medium">{tx.date}</p>
                   </td>
                   <td className="pr-6 py-5 w-10 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground transition-all">
                         <SlidersHorizontal className="w-4 h-4" />
                      </button>
                   </td>
                 </motion.tr>
               ))}
               {filteredData.length === 0 && (
                 <tr>
                   <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground">
                     Tidak ada riwayat transaksi yang diemukan.
                   </td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
