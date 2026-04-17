"use client";

import { useState, useEffect } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight, Search, Filter, X, Download, FileSpreadsheet, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiCall } from "@/lib/api";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState<"semua" | "pemasukan" | "pengeluaran">("semua");
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalPemasukan: 0, totalPengeluaran: 0, saldo: 0 });
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: "pemasukan",
    amount: 0,
    category: "Operasional",
    description: "",
    date: new Date().toISOString().split('T')[0]
  });

  const fetchFinance = async () => {
    try {
      setIsLoading(true);
      const [txData, sumData] = await Promise.all([
        apiCall('/finance'),
        apiCall('/finance/summary')
      ]);
      setTransactions(txData);
      setSummary(sumData);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/finance', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      setIsModalOpen(false);
      fetchFinance();
      // Reset form
      setFormData({
        type: "pemasukan",
        amount: 0,
        category: "Operasional",
        description: "",
        date: new Date().toISOString().split('T')[0]
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredData = (activeTab === "semua" ? transactions : transactions.filter(tx => tx.type === activeTab))
    .filter(tx => tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  tx.category.toLowerCase().includes(searchTerm.toLowerCase()));

  const exportToExcel = () => {
    const data = filteredData.map(tx => ({
      Tanggal: new Date(tx.date).toLocaleDateString('id-ID'),
      Keterangan: tx.description,
      Kategori: tx.category,
      Tipe: tx.type.toUpperCase(),
      Nominal: tx.amount,
      Pencatat: tx.createdBy?.name || "Sistem"
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Keuangan");
    XLSX.writeFile(workbook, `Laporan_Keuangan_${new Date().toLocaleDateString()}.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text("Laporan Kas Keuangan Sekolah", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 14, 30);
    doc.text(`Total Pemasukan: Rp ${summary.totalPemasukan.toLocaleString('id-ID')}`, 14, 38);
    doc.text(`Total Pengeluaran: Rp ${summary.totalPengeluaran.toLocaleString('id-ID')}`, 14, 44);
    doc.text(`Saldo Akhir: Rp ${summary.saldo.toLocaleString('id-ID')}`, 14, 50);

    const tableData = filteredData.map(tx => [
      new Date(tx.date).toLocaleDateString('id-ID'),
      tx.description,
      tx.category,
      tx.type.toUpperCase(),
      `Rp ${tx.amount.toLocaleString('id-ID')}`
    ]);

    autoTable(doc, {
      startY: 58,
      head: [["Tanggal", "Keterangan", "Kategori", "Tipe", "Nominal"]],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo primary color
    });

    doc.save(`Laporan_Keuangan_${new Date().toLocaleDateString()}.pdf`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-foreground font-title">Kas Keuangan</h1>
           <p className="text-muted-foreground mt-1">Lacak pencatatan masuk dan keluarnya dana operasional.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-muted/50 p-1 rounded-xl border border-border">
             <button 
               onClick={exportToExcel}
               title="Export ke Excel"
               className="p-2 hover:bg-background rounded-lg text-emerald-500 transition-all flex items-center gap-2 px-3"
             >
                <FileSpreadsheet className="w-5 h-5" />
                <span className="text-xs font-bold">Excel</span>
             </button>
             <div className="w-px bg-border mx-1"></div>
             <button 
               onClick={exportToPDF}
               title="Export ke PDF"
               className="p-2 hover:bg-background rounded-lg text-red-500 transition-all flex items-center gap-2 px-3"
             >
                <FileText className="w-5 h-5" />
                <span className="text-xs font-bold">PDF</span>
             </button>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
          >
             <Plus className="w-5 h-5" />
             <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-primary to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
          <div className="relative z-10 flex flex-col h-full justify-between gap-6">
            <h3 className="font-medium text-white/80">Saldo Kas Saat Ini</h3>
            <h2 className="text-4xl font-bold tracking-tight">Rp {summary.saldo.toLocaleString('id-ID')}</h2>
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
              <h3 className="font-medium text-muted-foreground">Total Pemasukan</h3>
           </div>
           <h2 className="text-3xl font-bold text-foreground">Rp {summary.totalPemasukan.toLocaleString('id-ID')}</h2>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col justify-between gap-6">
           <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-destructive/10 text-destructive">
                 <ArrowUpRight className="w-5 h-5" />
              </div>
              <h3 className="font-medium text-muted-foreground">Total Pengeluaran</h3>
           </div>
           <h2 className="text-3xl font-bold text-foreground">Rp {summary.totalPengeluaran.toLocaleString('id-ID')}</h2>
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
                <input 
                  type="text" 
                  placeholder="Cari transaksi..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-background border border-border pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" 
                />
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
               {isLoading ? (
                  <tr><td colSpan={2} className="px-6 py-12 text-center text-muted-foreground">Memuat data kas...</td></tr>
               ) : filteredData.map((tx, i) => (
                 <motion.tr 
                   initial={{ opacity: 0, x: -10 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: i * 0.05 }}
                   key={tx._id || tx.id} 
                   className="hover:bg-muted/40 transition-colors border-b border-border/40 last:border-0 group relative"
                 >
                   <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                         <div className={`p-3 rounded-2xl ${tx.type === 'pemasukan' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'} shadow-sm`}>
                            {tx.type === 'pemasukan' ? <ArrowDownLeft className="w-5 h-5"/> : <ArrowUpRight className="w-5 h-5"/>}
                         </div>
                         <div>
                            <p className="font-semibold text-foreground text-[15px]">{tx.description}</p>
                            <p className="text-xs font-medium text-muted-foreground mt-0.5">{tx.category} • oleh {tx.createdBy?.name || "Sistem"}</p>
                         </div>
                      </div>
                   </td>
                   <td className="px-6 py-5 text-right w-48">
                      <p className={`font-bold text-[15px] ${tx.type === 'pemasukan' ? 'text-emerald-500' : 'text-foreground'}`}>
                         {tx.type === 'pemasukan' ? '+' : '-'} Rp {tx.amount.toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 font-medium">
                        {new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                   </td>
                 </motion.tr>
               ))}
               {!isLoading && filteredData.length === 0 && (
                 <tr>
                   <td colSpan={2} className="px-6 py-12 text-center text-muted-foreground">
                     Tidak ada riwayat transaksi yang ditemukan.
                   </td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </motion.div>

      {/* Transaction Modal */}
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
                <h2 className="text-2xl font-bold text-foreground">Catat Transaksi Baru</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Jenis Transaksi</label>
                  <div className="flex bg-muted/50 p-1 rounded-xl">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, type: "pemasukan"})}
                      className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${formData.type === 'pemasukan' ? 'bg-background text-emerald-500 shadow-sm' : 'text-muted-foreground'}`}
                    >
                      Pemasukan
                    </button>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, type: "pengeluaran"})}
                      className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${formData.type === 'pengeluaran' ? 'bg-background text-destructive shadow-sm' : 'text-muted-foreground'}`}
                    >
                      Pengeluaran
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Keterangan / Deskripsi</label>
                  <input 
                    required
                    type="text" 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Contoh: Operasional ATK"
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Kategori</label>
                    <select 
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="Operasional">Operasional</option>
                      <option value="Dana BOS">Dana BOS</option>
                      <option value="SPP">SPP</option>
                      <option value="Gaji">Gaji</option>
                      <option value="Listrik/Air">Listrik/Air</option>
                      <option value="Lainnya">Lainnya</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Noimal (Rp)</label>
                    <input 
                      required
                      type="number" 
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: parseInt(e.target.value) || 0})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Tanggal</label>
                  <input 
                    type="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all"
                  >
                    Simpan Transaksi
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
