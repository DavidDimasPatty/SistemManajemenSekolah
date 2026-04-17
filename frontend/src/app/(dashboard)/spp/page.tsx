"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Search, Calendar, Receipt, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiCall } from "@/lib/api";

const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export default function SPPPage() {
  const [filterMonth, setFilterMonth] = useState<number>(4); // April as default for 2026 example
  const [sppData, setSppData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // New Payment Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const date = new Date();
  const tanggal = date.getDate();
  const year = date.getFullYear();
  const month = date.getMonth();
  const [formData, setFormData] = useState({
    nis: "",
    month: month,
    year: year,
    amount: 250000,
    date: tanggal,
    status: "lunas"
  });

  const getLastDateOfMonth = (years: number, months: number) => {
    return new Date(years, months, 0).getDate();
  };

  const fetchSpp = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall(`/spp?month=${filterMonth}&year=2026`);
      setSppData(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSpp();
  }, [filterMonth]);

  const handlePayNow = async (id: string) => {
    if (window.confirm("Konfirmasi pembayaran SPP?")) {
      try {
        await apiCall(`/spp/${id}`, {
          method: 'PUT',
          body: JSON.stringify({ status: 'lunas' })
        });
        fetchSpp();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Find student by NIS first to get studentId
      const students = await apiCall('/students');
      const student = students.find((s: any) => s.nis === formData.nis);

      if (!student) {
        alert("Siswa dengan NIS tersebut tidak ditemukan!");
        return;
      }

      await apiCall('/spp', {
        method: 'POST',
        body: JSON.stringify({
          studentId: student._id || student.id,
          month: formData.month,
          year: formData.year,
          amount: formData.amount,
          status: formData.status
        })
      });

      setIsModalOpen(false);
      fetchSpp();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredData = sppData.filter(spp =>
    spp.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    spp.student?.nis?.includes(searchTerm)
  );

  // Stats calculation
  const totalLunasAmount = sppData.filter(s => s.status === 'lunas').reduce((acc, curr) => acc + curr.amount, 0);
  const totalLunasCount = sppData.filter(s => s.status === 'lunas').length;
  const totalPendingCount = sppData.filter(s => s.status !== 'lunas').length;

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pembayaran SPP</h1>
          <p className="text-muted-foreground mt-1">Catat dan pantau transaksi setoran bulanan siswa.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5"
        >
          <Receipt className="w-5 h-5" />
          <span>Input Pembayaran</span>
        </button>
      </div>

      {/* Grid Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-5 rounded-2xl border-l-[6px] border-l-primary flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Penerimaan Bulan Ini</p>
            <h3 className="text-2xl font-bold mt-1 text-foreground">Rp {totalLunasAmount.toLocaleString('id-ID')}</h3>
          </div>
          <div className="p-3 bg-primary/10 text-primary rounded-xl"><WalletIcon /></div>
        </div>
        <div className="glass p-5 rounded-2xl border-l-[6px] border-l-emerald-500 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Siswa Lunas</p>
            <h3 className="text-2xl font-bold mt-1 text-foreground">{totalLunasCount} Siswa</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl"><CheckCircle2 className="w-6 h-6" /></div>
        </div>
        <div className="glass p-5 rounded-2xl border-l-[6px] border-l-destructive flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Belum Membayar</p>
            <h3 className="text-2xl font-bold mt-1 text-foreground">{totalPendingCount} Siswa</h3>
          </div>
          <div className="p-3 bg-destructive/10 text-destructive rounded-xl"><XCircle className="w-6 h-6" /></div>
        </div>
      </div>

      {/* Main Glass Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass rounded-2xl overflow-hidden flex flex-col"
      >
        {/* Toolbar */}
        <div className="p-5 border-b border-white/10 dark:border-white/5 flex flex-wrap items-center justify-between gap-4 bg-card/40">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari nama atau nomor NIS..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background/50 border border-border pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground font-medium flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> Filter Bulan:
            </span>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(parseInt(e.target.value))}
              className="bg-background border border-border px-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground font-medium cursor-pointer"
            >
              {months.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/30">
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Siswa</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nominal SPP</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tgl Pembayaran</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">Memuat tagihan...</td></tr>
              ) : filteredData.map((spp, i) => (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={spp._id || spp.id}
                  className="hover:bg-muted/40 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <p className="font-medium text-foreground">{spp.student?.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">NIS: {spp.student?.nis} | Kls: {spp.student?.class}</p>
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    Rp {spp.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground text-sm">
                    {spp.paymentDate ? new Date(spp.paymentDate).toLocaleDateString('id-ID') : '-'}
                  </td>
                  <td className="px-6 py-4">
                    {spp.status === "lunas" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Lunas
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        <XCircle className="w-3.5 h-3.5" /> Belum Dibayar
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {spp.status !== "lunas" && (
                      <button
                        onClick={() => handlePayNow(spp._id || spp.id)}
                        className="text-xs font-medium text-primary bg-primary/10 hover:bg-primary hover:text-primary-foreground px-3 py-1.5 rounded-lg transition-all duration-300"
                      >
                        Bayar Sekarang
                      </button>
                    )}
                    {spp.status === "lunas" && (
                      <button
                        onClick={() => window.print()}
                        className="text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-1.5 rounded-lg transition-all duration-300 border border-transparent hover:border-border"
                      >
                        Cetak Struk
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
              {!isLoading && filteredData.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    Belum ada tagihan SPP untuk bulan ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Input Payment Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass p-8 rounded-3xl shadow-2xl border border-white/10"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground font-title">Input Pembayaran</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePayment} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">NIS Siswa</label>
                  <input
                    required
                    type="text"
                    value={formData.nis}
                    onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                    placeholder="Contoh: 100123"
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Tanggal</label>
                    <select
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: parseInt(e.target.value) })}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      {
                        Array.from({ length: getLastDateOfMonth(formData.year, formData.month) }, (_, i) => (
                          <option key={i} value={i + 1}>{i + 1}</option>
                        ))
                      }
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Bulan</label>
                    <select
                      value={formData.month}
                      onChange={(e) => {
                        const newMonth = parseInt(e.target.value);
                        const year = formData.year;
                        getLastDateOfMonth(year, newMonth);

                        setFormData({
                          ...formData,
                          month: newMonth,
                        });
                      }}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      {months.map((m, i) => (
                        <option key={i} value={i + 1}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Tahun</label>
                    <input
                      required
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Nominal (Rp)</label>
                  <input
                    required
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) })}
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/25 transition-all"
                  >
                    Simpan Pembayaran
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function WalletIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>
  );
}
