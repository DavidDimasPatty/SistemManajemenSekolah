"use client";

import { useState, useEffect } from "react";
import { User, Mail, Lock, Shield, Save, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { apiCall } from "@/lib/api";

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiCall('/auth/me');
        setUser(data);
        setFormData({
          name: data.name,
          email: data.email,
          password: "",
          confirmPassword: ""
        });
      } catch (err: any) {
        console.error(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      setMessage({ type: "error", text: "Password tidak cocok!" });
      return;
    }

    try {
      setIsSaving(true);
      const data = await apiCall('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password || undefined
        })
      });
      
      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));
      setMessage({ type: "success", text: "Profil berhasil diperbarui!" });
      setFormData(prev => ({ ...prev, password: "", confirmPassword: "" }));
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-8">Memuat pengaturan...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Pengaturan Akun</h1>
        <p className="text-muted-foreground mt-1">Kelola informasi profil dan keamanan akun Anda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-1 space-y-6"
        >
          <div className="glass p-6 rounded-3xl text-center space-y-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-indigo-600 mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-primary/20">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">{user?.name}</h3>
              <p className="text-sm text-muted-foreground capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
            <div className="pt-4 border-t border-border mt-4">
               <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>Akun Terverifikasi</span>
               </div>
            </div>
          </div>
        </motion.div>

        {/* Form Settings */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-2"
        >
          <div className="glass p-8 rounded-3xl border border-white/10 dark:border-white/5">
            <form onSubmit={handleSubmit} className="space-y-6">
              {message.text && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-xl text-sm font-medium flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}
                >
                  {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : null}
                  {message.text}
                </motion.div>
              )}

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest pl-1">Informasi Dasar</h4>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground ml-1">Nama Lengkap</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-background/50 border border-border pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground ml-1">Email Sekolah</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-background/50 border border-border pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest pl-1">Keamanan Password</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Password Baru</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
                      <input 
                        type="password" 
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        placeholder="********"
                        className="w-full bg-background/50 border border-border pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground ml-1">Konfirmasi</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
                      <input 
                        type="password" 
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                        placeholder="********"
                        className="w-full bg-background/50 border border-border pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground italic px-1">*Kosongkan jika tidak ingin mengubah password.</p>
              </div>

              <div className="pt-6">
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="w-full bg-primary hover:bg-primary/90 text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5"
                >
                  {isSaving ? "Menyimpan..." : (
                    <>
                      <Save className="w-5 h-5" />
                      Simpan Pengaturan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
