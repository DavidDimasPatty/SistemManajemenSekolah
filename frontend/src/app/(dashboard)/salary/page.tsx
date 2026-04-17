"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, AlertCircle, Clock, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function SalaryPage() {
  const [salaries, setSalaries] = useState<any[]>([]);

  useEffect(() => {
    const fetchSalaries = async () => {
      try {
        const data = await apiCall('/salary/records');
        setSalaries(data);
      } catch (err: any) {
        console.error(err.message);
      }
    };
    fetchSalaries();
  }, []);
  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-foreground">Penggajian Guru</h1>
           <p className="text-muted-foreground mt-1">Sistem approval dan validasi pengeluaran gaji.</p>
        </div>
        <button className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm">
           <ShieldCheck className="w-5 h-5" />
           <span>Generate Gaji Bulan Ini</span>
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass rounded-3xl overflow-hidden flex flex-col mt-4"
      >
        <div className="p-6 border-b border-border/40 flex items-center justify-between">
           <h3 className="font-semibold text-lg text-foreground">Tabel Approval Gaji (April 2026)</h3>
        </div>
        <div className="overflow-x-auto p-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border/40 text-muted-foreground">
                <th className="font-semibold text-[13px] px-6 py-4 uppercase tracking-wider">Informasi Guru</th>
                <th className="font-semibold text-[13px] px-6 py-4 uppercase tracking-wider">Total Gaji Netto</th>
                <th className="font-semibold text-[13px] px-6 py-4 uppercase tracking-wider text-center">Validasi Kepsek</th>
                <th className="font-semibold text-[13px] px-6 py-4 uppercase tracking-wider text-center">Status Pencairan</th>
                <th className="font-semibold text-[13px] px-6 py-4 uppercase tracking-wider text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((item, i) => (
                <tr key={item._id || item.id} className="hover:bg-muted/20 transition-colors border-b border-border/20 last:border-0 group">
                  <td className="px-6 py-5">
                    <p className="font-bold text-[14px] text-foreground">{item.teacher?.name || item.name}</p>
                    <p className="text-xs font-medium text-muted-foreground">{item.teacher?.position || item.pos}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="font-bold text-foreground">Rp {item.salary.toLocaleString('id-ID')}</p>
                  </td>
                  <td className="px-6 py-5 text-center">
                    {item.approval === 'pending' && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-500"><Clock className="w-3.5 h-3.5"/> Menunggu</span>}
                    {item.approval === 'approved' && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="w-3.5 h-3.5"/> Disetujui</span>}
                    {item.approval === 'rejected' && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-destructive/10 text-destructive"><AlertCircle className="w-3.5 h-3.5"/> Ditolak</span>}
                  </td>
                  <td className="px-6 py-5 text-center">
                     {item.payment === 'paid' ? (
                        <span className="text-emerald-500 text-xs font-bold uppercase tracking-wider">Selesai Dibayar</span>
                     ) : (
                        <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Belum</span>
                     )}
                  </td>
                  <td className="px-6 py-5 text-right">
                     {item.approval === 'pending' && (
                       <div className="flex gap-2 justify-end">
                         <button className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-lg text-xs font-semibold transition-colors">Tarik / Acc</button>
                         <button className="px-3 py-1.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded-lg text-xs font-semibold transition-colors">Tolak</button>
                       </div>
                     )}
                     {item.approval === 'approved' && item.payment === 'unpaid' && (
                       <button className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg text-xs font-bold transition-all shadow-md">
                          Cairkan Gaji
                       </button>
                     )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
