"use client";

import { useState, useEffect } from "react";
import { Network, Plus, Trash2, Edit2, UserSquare2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function OrganizationPage() {
  const [orgs, setOrgs] = useState<any[]>([]);

  useEffect(() => {
    const fetchOrgs = async () => {
      try {
        const data = await apiCall('/organization');
        setOrgs(data);
      } catch (err: any) {
        console.error(err.message);
      }
    };
    fetchOrgs();
  }, []);

  // Helper render hierarchical list
  const renderTree = (levelFilter: number) => {
    return orgs.filter(org => org.level === levelFilter).map((node, i) => (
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
          <div className="flex flex-col gap-1">
             <div className="flex items-center gap-2">
                {levelFilter === 1 && <UserSquare2 className="w-5 h-5 opacity-80" />}
                <h3 className={`font-bold ${levelFilter === 1 ? 'text-lg' : 'text-md text-foreground'}`}>{node.posisi}</h3>
             </div>
             <p className={`${levelFilter === 1 ? 'text-primary-foreground/80' : 'text-muted-foreground'} text-sm font-medium`}>{node.name}</p>
          </div>
          
          {/* Action buttons appear on hover for level 2 and 3 */}
          {levelFilter > 1 && (
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 hover:bg-primary/10 rounded-lg text-primary transition-colors">
                 <Edit2 className="w-4 h-4" />
              </button>
              <button className="p-2 hover:bg-destructive/10 rounded-lg text-destructive transition-colors">
                 <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    ));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-foreground">Struktur Organisasi</h1>
           <p className="text-muted-foreground mt-1">Hierarki kepengurusan dan manajerial sekolah.</p>
        </div>
        <button className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 outline-none text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5">
           <Plus className="w-5 h-5" />
           <span>Tambah Jabatan</span>
        </button>
      </div>

      <div className="glass p-8 rounded-3xl min-h-[60vh] flex flex-col items-center">
        
        {/* Tier 1 / Level 1 */}
        <div className="w-full max-w-md mx-auto relative z-10 text-center">
           <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Level 1 (Pimpinan)</div>
           {renderTree(1)}
        </div>
        
        <div className="w-px h-16 bg-gradient-to-b from-primary to-transparent opacity-50 my-2"></div>
        
        {/* Tier 2 / Level 2 */}
        <div className="w-full text-center">
           <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Level 2 (Wakil Kepala / Manajer)</div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto align-top">
             {renderTree(2)}
           </div>
        </div>
        
        <div className="w-px h-16 bg-gradient-to-b from-border to-transparent opacity-50 my-2"></div>

        {/* Tier 3 / Level 3 */}
        <div className="w-full text-center pb-12">
           <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Level 3 (Staf Eksekutor / Ketua Unit)</div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full align-top">
             {renderTree(3)}
           </div>
        </div>

      </div>
    </div>
  );
}
