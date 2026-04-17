"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Wallet, 
  Network, 
  Banknote,
  LogOut,
  Settings
} from "lucide-react";
import { motion } from "framer-motion";

const routes = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Siswa", icon: Users, href: "/students" },
  { label: "Pembayaran SPP", icon: CreditCard, href: "/spp" },
  { label: "Kas Keuangan", icon: Wallet, href: "/finance" },
  { label: "Struktur Organisasi", icon: Network, href: "/organization" },
  { label: "Data Guru", icon: Banknote, href: "/teachers" },
];

import { useRouter } from "next/navigation";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="flex flex-col h-full bg-card/60 backdrop-blur-md border-r border-border text-foreground w-64 p-4 shadow-sm relative z-20">
      <div className="flex items-center gap-3 px-3 py-6 mb-4 mt-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <span className="text-white font-bold text-xl leading-none">SE</span>
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-500">
          SekolahKu
        </h1>
      </div>

      <nav className="flex-1 space-y-1.5 flex flex-col pt-4">
        {routes.map((route) => {
          const isActive = pathname === route.href || pathname.startsWith(route.href + "/");
          return (
            <Link key={route.href} href={route.href}>
              <motion.div
                whileHover={{ scale: 1.02, x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group overflow-hidden cursor-pointer",
                  isActive ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav"
                    className="absolute inset-0 bg-primary/10 rounded-xl"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                
                <route.icon className={cn("w-5 h-5 relative z-10 transition-colors", isActive ? "text-primary" : "group-hover:text-primary/70")} />
                <span className="relative z-10">{route.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-border space-y-1.5">
        <Link href="/settings">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer text-muted-foreground hover:text-foreground">
            <Settings className="w-5 h-5" />
            <span>Pengaturan</span>
          </div>
        </Link>
        <div 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-destructive/10 text-destructive transition-colors cursor-pointer hover:font-medium"
        >
          <LogOut className="w-5 h-5" />
          <span>Keluar</span>
        </div>
      </div>
    </div>
  );
}
