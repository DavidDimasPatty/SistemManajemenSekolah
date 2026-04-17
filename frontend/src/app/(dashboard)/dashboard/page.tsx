"use client";

import { useState, useEffect } from "react";
import { StatCard } from "@/components/dashboard/StatCard";
import { FinanceChart } from "@/components/dashboard/FinanceChart";
import { Users, Wallet, TrendingUp, CreditCard } from "lucide-react";
import { apiCall } from "@/lib/api";

export default function Dashboard() {
  const [summary, setSummary] = useState({
    saldo: 0,
    pemasukanBulanIni: 0,
    totalStudents: 0,
    pendingSpp: 0
  });

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await apiCall('/dashboard/summary');
        setSummary(data);
      } catch (err: any) {
        console.error(err.message);
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto w-full h-full space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Selamat datang kembali! Ini ringkasan operasional sekolah saat ini.</p>
        </div>
        
        <div className="flex -space-x-4">
          {/* Decorative avatars representing recent active users/teachers */}
          {[1,2,3,4].map((i) => (
             <div key={i} className={`w-10 h-10 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground shadow-sm z-[${10-i}] relative`}>
               {`U${i}`}
             </div>
          ))}
          <div className="w-10 h-10 rounded-full border-2 border-background bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground shadow-sm z-0 relative">
            +12
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Saldo Kas" 
          value={`Rp ${summary.saldo.toLocaleString('id-ID')}`} 
          icon={Wallet} 
          trend="+" 
          isPositive={summary.saldo >= 0} 
          delay={0.0} 
        />
        <StatCard 
          title="Pemasukan Bulan Ini" 
          value={`Rp ${summary.pemasukanBulanIni.toLocaleString('id-ID')}`} 
          icon={TrendingUp} 
          trend="+" 
          isPositive={summary.pemasukanBulanIni > 0} 
          delay={0.1} 
        />
        <StatCard 
          title="Siswa Aktif" 
          value={summary.totalStudents.toString()} 
          icon={Users} 
          trend="+" 
          isPositive={true} 
          delay={0.2} 
        />
        <StatCard 
          title="Tunggakan SPP" 
          value={`${summary.pendingSpp} Siswa`} 
          icon={CreditCard} 
          trend="-" 
          isPositive={summary.pendingSpp === 0} 
          delay={0.3} 
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 rounded-3xl">
          <FinanceChart />
        </div>
        
        {/* Recent Activities Section */}
        <div className="glass p-6 rounded-3xl w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-foreground">Aktivitas Terbaru</h2>
            <button className="text-sm text-primary hover:underline font-medium">Buka Semua</button>
          </div>
          
          <div className="space-y-6">
            {[
              { title: "Pembayaran SPP Lunas", desc: "Andi - Kelas 10A", time: "10 menit lalu", type: "in" },
              { title: "Pembelian ATK", desc: "Dana BOS", time: "2 jam lalu", type: "out" },
              { title: "Gaji Guru", desc: "Bulan April 2026", time: "5 jam lalu", type: "out" },
              { title: "Pembayaran SPP Lunas", desc: "Siti - Kelas 11B", time: "1 hari lalu", type: "in" },
            ].map((activity, i) => (
              <div key={i} className="flex gap-4 items-start group">
                <div className={`mt-0.5 p-2 rounded-full ${activity.type === 'in' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'} group-hover:scale-110 transition-transform`}>
                  {activity.type === 'in' ? <TrendingUp className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-foreground">{activity.title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{activity.desc}</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
