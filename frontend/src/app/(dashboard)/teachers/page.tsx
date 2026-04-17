"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, Banknote, UserCheck, UserX, X, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    position: "Guru Matapelajaran",
    baseSalary: 0,
    allowance: 0,
    bpjsDeduction: 0,
    koperasiDeduction: 0,
    status: "aktif"
  });

  const fetchTeachers = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/salary/teachers');
      setTeachers(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleOpenModal = (teacher: any = null) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData({
        name: teacher.name,
        position: teacher.position,
        baseSalary: teacher.baseSalary,
        allowance: teacher.allowance,
        bpjsDeduction: teacher.bpjsDeduction,
        koperasiDeduction: teacher.koperasiDeduction,
        status: teacher.status
      });
    } else {
      setEditingTeacher(null);
      setFormData({
        name: "",
        position: "Guru Matapelajaran",
        baseSalary: 2500000,
        allowance: 500000,
        bpjsDeduction: 50000,
        koperasiDeduction: 20000,
        status: "aktif"
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Hapus data guru ${name}? Tindakan ini permanen.`)) {
      try {
        await apiCall(`/salary/teachers/${id}`, { method: 'DELETE' });
        fetchTeachers();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTeacher) {
        await apiCall(`/salary/teachers/${editingTeacher._id || editingTeacher.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
      } else {
        await apiCall('/salary/teachers', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
      }
      setIsModalOpen(false);
      fetchTeachers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateNetSalary = (t: any) => {
    return t.baseSalary + t.allowance - t.bpjsDeduction - t.koperasiDeduction;
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Data Guru & Staff</h1>
          <p className="text-muted-foreground mt-1">Kelola biodata dan rincian komponen gaji pendidik.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Guru</span>
        </button>
      </div>

      {/* Main Glass Table Container */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl overflow-hidden flex flex-col"
      >
        {/* Toolbar */}
        <div className="p-5 border-b border-white/10 dark:border-white/5 flex items-center justify-between bg-card/40">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari guru atau jabatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background/50 border border-border pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/30">
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nama & Jabatan</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Gaji Pokok</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Tunjangan</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right text-red-400">Potongan</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Total Netto</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">Memuat data guru...</td></tr>
              ) : filteredTeachers.map((teacher, i) => (
                <motion.tr 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={teacher._id || teacher.id}
                  className="hover:bg-muted/40 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <p className="font-bold text-foreground">{teacher.name}</p>
                    <p className="text-xs text-muted-foreground">{teacher.position}</p>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-foreground">
                    Rp {teacher.baseSalary.toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-emerald-500">
                    +Rp {teacher.allowance.toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4 text-right text-destructive text-sm font-medium">
                    -Rp {(teacher.bpjsDeduction + teacher.koperasiDeduction).toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-primary">
                    Rp {calculateNetSalary(teacher).toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4">
                    {teacher.status === 'aktif' ? (
                       <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded uppercase border border-emerald-500/20"><UserCheck className="w-3 h-3"/>Aktif</span>
                    ) : (
                       <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground bg-muted/20 px-2 py-0.5 rounded uppercase border border-border"><UserX className="w-3 h-3"/>Nonaktif</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenModal(teacher)}
                        className="p-2 hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(teacher._id || teacher.id, teacher.name)}
                        className="p-2 hover:bg-destructive/10 hover:text-destructive text-muted-foreground rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Teacher Modal */}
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
              className="relative w-full max-w-lg glass p-8 rounded-3xl shadow-2xl border border-white/10"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">
                  {editingTeacher ? "Edit Data Guru" : "Tambah Guru Baru"}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Nama Lengkap</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Contoh: Bpk. Junaedi"
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Jabatan / Mengajar</label>
                    <input 
                      required
                      type="text" 
                      value={formData.position}
                      onChange={(e) => setFormData({...formData, position: e.target.value})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Gaji Pokok (Rp)</label>
                    <input 
                      required
                      type="number" 
                      value={formData.baseSalary}
                      onChange={(e) => setFormData({...formData, baseSalary: parseInt(e.target.value) || 0})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Tunjangan (Rp)</label>
                    <input 
                      required
                      type="number" 
                      value={formData.allowance}
                      onChange={(e) => setFormData({...formData, allowance: parseInt(e.target.value) || 0})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>

                  <div className="space-y-2 text-red-500">
                    <label className="text-sm font-medium ml-1">Potongan BPJS (Rp)</label>
                    <input 
                      required
                      type="number" 
                      value={formData.bpjsDeduction}
                      onChange={(e) => setFormData({...formData, bpjsDeduction: parseInt(e.target.value) || 0})}
                      className="w-full bg-destructive/5 border border-destructive/20 px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-destructive/40"
                    />
                  </div>
                  <div className="space-y-2 text-red-500">
                    <label className="text-sm font-medium ml-1">Potongan Koperasi (Rp)</label>
                    <input 
                      required
                      type="number" 
                      value={formData.koperasiDeduction}
                      onChange={(e) => setFormData({...formData, koperasiDeduction: parseInt(e.target.value) || 0})}
                      className="w-full bg-destructive/5 border border-destructive/20 px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-destructive/40"
                    />
                  </div>

                  <div className="space-y-2 col-span-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Status Karyawan</label>
                    <div className="flex bg-muted/50 p-1 rounded-xl">
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, status: "aktif"})}
                        className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${formData.status === 'aktif' ? 'bg-background text-emerald-500 shadow-sm' : 'text-muted-foreground'}`}
                      >
                        AKTIF
                      </button>
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, status: "nonaktif"})}
                        className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${formData.status === 'nonaktif' ? 'bg-background text-destructive shadow-sm' : 'text-muted-foreground'}`}
                      >
                        NONAKTIF
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <div className="bg-primary/10 p-4 rounded-2xl mb-6 flex items-center justify-between border border-primary/20">
                     <span className="text-sm font-bold text-primary">Estimasi Gaji Bersih:</span>
                     <span className="text-xl font-bold text-primary">Rp {(formData.baseSalary + formData.allowance - formData.bpjsDeduction - formData.koperasiDeduction).toLocaleString('id-ID')}</span>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    Simpan Data Guru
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
