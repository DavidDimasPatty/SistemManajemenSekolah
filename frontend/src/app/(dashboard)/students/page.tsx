"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    nis: "",
    class: "10A",
    phone: "",
    status: "aktif"
  });

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/students');
      setStudents(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Hapus data siswa ${name}?`)) {
      try {
        await apiCall(`/students/${id}`, { method: 'DELETE' });
        fetchStudents();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleOpenModal = (student: any = null) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        name: student.name,
        nis: student.nis,
        class: student.class,
        phone: student.phone || "",
        status: student.status
      });
    } else {
      setEditingStudent(null);
      setFormData({
        name: "",
        nis: "",
        class: "10A",
        phone: "",
        status: "aktif"
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await apiCall(`/students/${editingStudent._id || editingStudent.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
      } else {
        await apiCall('/students', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
      }
      setIsModalOpen(false);
      fetchStudents();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredStudents = students.filter(
    (student) => {
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || student.nis.includes(searchTerm);
      const matchesClass = selectedClass === "" || student.class === selectedClass;
      return matchesSearch && matchesClass;
    }
  );

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Data Siswa</h1>
          <p className="text-muted-foreground mt-1">Kelola informasi riwayat dan status siswa.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Siswa</span>
        </button>
      </div>

      {/* Main Glass Container */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass rounded-2xl overflow-hidden flex flex-col"
      >
        {/* Toolbar */}
        <div className="p-5 border-b border-white/10 dark:border-white/5 flex items-center justify-between bg-card/40">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari nama atau NIS..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background/50 border border-border pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
            />
          </div>
          <div className="flex gap-2">
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-background/50 border border-border px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground cursor-pointer appearance-none"
            >
              <option value="">Semua Kelas</option>
              <option value="10A">10A</option>
              <option value="10B">10B</option>
              <option value="11A">11A</option>
              <option value="12C">12C</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
             <thead>
               <tr className="bg-muted/30">
                 <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nama Siswa</th>
                 <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">NIS</th>
                 <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Kelas</th>
                 <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Kontak</th>
                 <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                 <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Aksi</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-border/50">
               {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">Memuat data...</td></tr>
               ) : filteredStudents.map((student, i) => (
                 <motion.tr 
                   initial={{ opacity: 0, x: -10 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: i * 0.05 }}
                   key={student._id || student.id} 
                   className="hover:bg-muted/40 transition-colors group"
                 >
                   <td className="px-6 py-4 font-medium text-foreground">{student.name}</td>
                   <td className="px-6 py-4 text-muted-foreground text-sm">{student.nis}</td>
                   <td className="px-6 py-4 text-foreground text-sm">{student.class}</td>
                   <td className="px-6 py-4 text-muted-foreground text-sm">{student.phone}</td>
                   <td className="px-6 py-4">
                     <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                       student.status === 'aktif' 
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                        : 'bg-destructive/10 text-destructive border border-destructive/20'
                     }`}>
                       {student.status.toUpperCase()}
                     </span>
                   </td>
                   <td className="px-6 py-4 text-right">
                     <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button 
                        onClick={() => handleOpenModal(student)}
                        className="p-2 hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-lg transition-colors"
                       >
                         <Edit className="w-4 h-4" />
                       </button>
                       <button 
                        onClick={() => handleDelete(student._id || student.id, student.name)}
                        className="p-2 hover:bg-destructive/10 hover:text-destructive text-muted-foreground rounded-lg transition-colors"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                     </div>
                   </td>
                 </motion.tr>
               ))}
               {!isLoading && filteredStudents.length === 0 && (
                 <tr>
                   <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                     Tidak ada data siswa yang ditemukan.
                   </td>
                 </tr>
               )}
             </tbody>
          </table>
        </div>
      </motion.div>

      {/* Student Modal */}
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
                <h2 className="text-2xl font-bold text-foreground">
                  {editingStudent ? "Edit Data Siswa" : "Tambah Siswa Baru"}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Nama Lengkap</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Contoh: Andi Saputra"
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">NIS</label>
                    <input 
                      required
                      type="text" 
                      value={formData.nis}
                      onChange={(e) => setFormData({...formData, nis: e.target.value})}
                      placeholder="100123"
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Kelas</label>
                    <select 
                      value={formData.class}
                      onChange={(e) => setFormData({...formData, class: e.target.value})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="10A">10A</option>
                      <option value="10B">10B</option>
                      <option value="11A">11A</option>
                      <option value="12C">12C</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">No. Telepon / WhatsApp</label>
                  <input 
                    type="text" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="0812..."
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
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

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all"
                  >
                    {editingStudent ? "Simpan Perubahan" : "Simpan Data Siswa"}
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
