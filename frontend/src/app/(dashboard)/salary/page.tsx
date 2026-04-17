"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, AlertCircle, Clock, ShieldCheck, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function SalaryPage() {
  const [salaries, setSalaries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchSalaries = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/salary/records?month=4&year=2026');
      setSalaries(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaries();
  }, []);

  const handleApprove = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await apiCall(`/salary/records/${id}/approve`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      fetchSalaries();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handlePay = async (id: string) => {
    if (window.confirm("Cairkan gaji sekarang? Transaksi pengeluaran akan otomatis dicatat.")) {
      try {
        await apiCall(`/salary/records/${id}/pay`, { method: 'PUT' });
        fetchSalaries();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      await apiCall('/salary/records', {
        method: 'POST',
        body: JSON.stringify({ month: 4, year: 2026 })
      });
      fetchSalaries();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-foreground font-title">Penggajian Guru</h1>
           <p className="text-muted-foreground mt-1">Sistem approval dan validasi pengeluaran gaji karyawan.</p>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm disabled:opacity-50"
        >
           {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
           <span>Generate Gaji Bulan Ini</span>
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass rounded-3xl overflow-hidden flex flex-col mt-4"
      >
        <div className="p-6 border-b border-border/40 flex items-center justify-between bg-card/40">
           <h3 className="font-semibold text-lg text-foreground">Tabel Approval Gaji (April 2026)</h3>
           <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 px-3 py-1 rounded-lg">Payroll Status</div>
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
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">Menghitung gaji...</td></tr>
              ) : salaries.map((item, i) => (
                <tr key={item._id || item.id} className="hover:bg-muted/20 transition-colors border-b border-border/20 last:border-0 group">
                  <td className="px-6 py-5">
                    <p className="font-bold text-[14px] text-foreground">{item.teacher?.name}</p>
                    <p className="text-xs font-medium text-muted-foreground">{item.teacher?.position}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="font-bold text-foreground">Rp {item.totalSalary?.toLocaleString('id-ID')}</p>
                  </td>
                  <td className="px-6 py-5 text-center">
                    {item.approvalStatus === 'pending' && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-500"><Clock className="w-3.5 h-3.5"/> Menunggu</span>}
                    {item.approvalStatus === 'approved' && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="w-3.5 h-3.5"/> Disetujui</span>}
                    {item.approvalStatus === 'rejected' && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-destructive/10 text-destructive"><AlertCircle className="w-3.5 h-3.5"/> Ditolak</span>}
                  </td>
                  <td className="px-6 py-5 text-center">
                     {item.paymentStatus === 'paid' ? (
                        <span className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/30 px-2 py-0.5 rounded-md">LUNAS</span>
                     ) : (
                        <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest border border-border px-2 py-0.5 rounded-md">BELUM</span>
                     )}
                  </td>
                  <td className="px-6 py-5 text-right">
                     {item.approvalStatus === 'pending' && (
                       <div className="flex gap-2 justify-end">
                         <button 
                          onClick={() => handleApprove(item._id || item.id, 'approved')}
                          className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-lg text-xs font-semibold transition-colors"
                         >
                            Tarik / Acc
                         </button>
                         <button 
                          onClick={() => handleApprove(item._id || item.id, 'rejected')}
                          className="px-3 py-1.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded-lg text-xs font-semibold transition-colors"
                         >
                            Tolak
                         </button>
                       </div>
                     )}
                     {item.approvalStatus === 'approved' && item.paymentStatus === 'unpaid' && (
                       <button 
                        onClick={() => handlePay(item._id || item.id)}
                        className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg text-xs font-bold transition-all shadow-md shadow-primary/20"
                       >
                          Cairkan Gaji
                       </button>
                     )}
                     {item.paymentStatus === 'paid' && (
                        <span className="text-xs text-muted-foreground italic">Dibayar {new Date(item.paymentDate).toLocaleDateString('id-ID')}</span>
                     )}
                  </td>
                </tr>
              ))}
              {!isLoading && salaries.length === 0 && (
                <tr>
                   <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                     Belum ada data gaji untuk periode ini. Silakan generate data terlebih dahulu.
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
