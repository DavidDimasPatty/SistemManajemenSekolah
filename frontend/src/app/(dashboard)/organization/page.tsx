"use client";

import { useState, useEffect } from "react";
import { Network, Plus, Trash2, Edit2, UserSquare2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function OrganizationPage() {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    position: "",
    level: 2,
    parentId: ""
  });

  const fetchOrgs = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/organization');
      setOrgs(data);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, []);

  const handleOpenModal = (node: any = null) => {
    if (node) {
      setEditingNode(node);
      setFormData({
        name: node.name,
        position: node.position,
        level: node.level,
        parentId: node.parentId?._id || node.parentId || ""
      });
    } else {
      setEditingNode(null);
      setFormData({
        name: "",
        position: "",
        level: 2,
        parentId: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, pos: string) => {
    if (window.confirm(`Hapus jabatan ${pos}? Bawahan akan kehilangan relasi atasan.`)) {
      try {
        await apiCall(`/organization/${id}`, { method: 'DELETE' });
        fetchOrgs();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...formData, parentId: formData.parentId || null };
      if (editingNode) {
        await apiCall(`/organization/${editingNode._id || editingNode.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiCall('/organization', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      setIsModalOpen(false);
      fetchOrgs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const renderTree = (levelFilter: number) => {
    const nodes = orgs.filter(org => org.level === levelFilter);
    if (nodes.length === 0) return null;

    return nodes.map((node, i) => (
      <motion.div 
        key={node._id || node.id}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.1 }}
        className="relative"
      >
        <div className={`p-5 rounded-2xl border flex items-center justify-between group transition-all duration-300 ${
          levelFilter === 1 
            ? 'bg-primary text-primary-foreground border-transparent shadow-lg shadow-primary/30' 
            : levelFilter === 2
            ? 'glass border-primary/20 hover:border-primary/50'
            : 'bg-background border-border hover:border-muted-foreground/30'
        }`}>
          <div className="flex flex-col gap-1 text-left">
             <div className="flex items-center gap-2">
                {levelFilter === 1 && <UserSquare2 className="w-5 h-5 opacity-80" />}
                <h3 className={`font-bold ${levelFilter === 1 ? 'text-lg' : 'text-md text-foreground'}`}>{node.position}</h3>
             </div>
             <p className={`${levelFilter === 1 ? 'text-primary-foreground/80' : 'text-muted-foreground'} text-sm font-medium`}>{node.name}</p>
          </div>
          
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => handleOpenModal(node)}
              className={`p-2 rounded-lg transition-colors ${levelFilter === 1 ? 'hover:bg-white/20' : 'hover:bg-primary/10 text-primary'}`}
            >
                <Edit2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => handleDelete(node._id || node.id, node.position)}
              className={`p-2 rounded-lg transition-colors ${levelFilter === 1 ? 'hover:bg-red-500/20 text-red-200' : 'hover:bg-destructive/10 text-destructive'}`}
            >
                <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    ));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-foreground font-title">Struktur Organisasi</h1>
           <p className="text-muted-foreground mt-1">Hierarki kepengurusan dan manajerial sekolah.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 outline-none text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5"
        >
           <Plus className="w-5 h-5" />
           <span>Tambah Jabatan</span>
        </button>
      </div>

      <div className="glass p-8 rounded-3xl min-h-[60vh] flex flex-col items-center">
        {isLoading ? (
           <div className="py-20 text-muted-foreground italic">Menyusun struktur...</div>
        ) : (
          <>
            {/* Tier 1 */}
            <div className="w-full max-w-md mx-auto relative z-10 text-center">
               <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Level 1 (Pimpinan)</div>
               {renderTree(1) || <p className="text-sm text-muted-foreground italic">Ketua belum ditentukan</p>}
            </div>
            
            <div className="w-px h-16 bg-gradient-to-b from-primary to-transparent opacity-50 my-2"></div>
            
            {/* Tier 2 */}
            <div className="w-full text-center">
               <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Level 2 (Wakil Kepala / Manajer)</div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto align-top">
                 {renderTree(2)}
               </div>
            </div>
            
            <div className="w-px h-16 bg-gradient-to-b from-border to-transparent opacity-50 my-2"></div>

            {/* Tier 3 */}
            <div className="w-full text-center pb-12">
               <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Level 3 (Staf / Ketua Unit)</div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full align-top">
                 {renderTree(3)}
               </div>
            </div>
          </>
        )}
      </div>

      {/* Organization Modal */}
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
                  {editingNode ? "Edit Jabatan" : "Tambah Jabatan"}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Nama Pejabat</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Contoh: Bpk. Haryanto"
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Nama Jabatan</label>
                  <input 
                    required
                    type="text" 
                    value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                    placeholder="Contoh: Wakil Kesiswaan"
                    className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Hirarki Level</label>
                    <select 
                      value={formData.level}
                      onChange={(e) => setFormData({...formData, level: parseInt(e.target.value)})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value={1}>1 (Pimpinan Tertinggi)</option>
                      <option value={2}>2 (Manajer/Wakil)</option>
                      <option value={3}>3 (Staf Luar/Unit)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Atasan Langsung</label>
                    <select 
                      value={formData.parentId}
                      onChange={(e) => setFormData({...formData, parentId: e.target.value})}
                      className="w-full bg-background/50 border border-border px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="">Tanpa Atasan</option>
                      {orgs.filter(o => o.level < formData.level && o._id !== editingNode?._id).map(o => (
                        <option key={o._id} value={o._id}>{o.position}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-500/25 transition-all"
                  >
                    Simpan Perubahan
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
