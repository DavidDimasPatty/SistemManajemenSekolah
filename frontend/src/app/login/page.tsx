"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

import { apiCall } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    try {
      const data = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Gagal masuk. Periksa email & kata sandi.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-slate-50 dark:bg-slate-900">
      
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/30 rounded-full blur-3xl mix-blend-multiply opacity-70 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-3xl mix-blend-multiply opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-10%] left-[20%] w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl mix-blend-multiply opacity-70 animate-blob animation-delay-4000"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-lg relative z-10"
      >
        <div className="glass shadow-2xl shadow-primary/10 rounded-3xl p-10 flex flex-col items-center">
          
          {/* Logo / Branding */}
          <motion.div 
             initial={{ scale: 0.8 }}
             animate={{ scale: 1 }}
             transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
             className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6"
          >
            <span className="text-white font-bold text-3xl leading-none">SE</span>
          </motion.div>
          
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-500 text-center">
            SekolahKu
          </h1>
          <p className="text-center text-muted-foreground mt-2 mb-8 font-medium">
            Sistem Manajemen Administrasi & Keuangan
          </p>

          {/* Form Login */}
          <form onSubmit={handleLogin} className="w-full space-y-5">
             <div className="space-y-4">
                {/* Email Input */}
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                    <Mail className="h-5 w-5" />
                  </div>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-background/50 border border-border/80 focus:border-primary/50 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                    placeholder="Masukkan Email Anda"
                  />
                </div>

                {/* Password Input */}
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-background/50 border border-border/80 focus:border-primary/50 rounded-xl py-3.5 pl-11 pr-12 text-sm focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                    placeholder="Masukkan Kata Sandi"
                  />
                  <div 
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </div>
                </div>
             </div>
             
             {error && (
               <div className="text-destructive text-sm font-medium mt-2 bg-destructive/10 p-2 rounded-lg text-center">
                 {error}
               </div>
             )}

             <div className="flex items-center justify-between mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded bg-background border-border text-primary focus:ring-primary shadow-sm" />
                  <span className="text-xs text-muted-foreground font-medium">Ingat Saya</span>
                </label>
                <a href="#" className="text-xs font-semibold text-primary hover:underline">
                  Lupa Sandi?
                </a>
             </div>

             <button
               type="submit"
               disabled={isLoading}
               className="w-full mt-6 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
             >
               {isLoading ? (
                  <span className="flex items-center gap-2">
                     <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                     Memproses...
                  </span>
               ) : (
                  <>
                    <span>Masuk ke Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
               )}
             </button>
          </form>
          
        </div>

        <p className="text-center text-xs text-muted-foreground font-medium mt-6">
          © 2026 Sistem SekolahKu. Hak Cipta Dilindungi.
        </p>
      </motion.div>
    </div>
  );
}
