"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Map, Pill, Users, Shield, LogOut } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import TrackerFeature from "@/components/features/TrackerFeature";
import JourneyFeature from "@/components/features/JourneyFeature";
import SupportFeature from "@/components/features/SupportFeature";
import CommunityFeature from "@/components/features/CommunityFeature";
import LearnFeature from "@/components/features/LearnFeature";
import type { Tab } from "@/lib/data";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "tracker",   label: "Tracker",   icon: <Activity size={20} /> },
  { id: "journey",   label: "Journey",   icon: <Map size={20} /> },
  { id: "support",   label: "Support",   icon: <Pill size={20} /> },
  { id: "community", label: "Community", icon: <Users size={20} /> },
  { id: "learn",     label: "Privacy",   icon: <Shield size={20} /> },
];

export default function HomePage() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("tracker");
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f7e9e6" }}>
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <Image src="/logo.png" alt="HormoneIQ" width={56} height={56} className="rounded-2xl" />
        </motion.div>
      </div>
    );
  }

  const initials = user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto relative" style={{ background: "#f7e9e6" }}>
      <header className="sticky top-0 z-30 backdrop-blur-md px-5 pt-4 pb-3 border-b"
        style={{ background: "rgba(247,233,230,0.92)", borderColor: "#e4c4bb" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="HormoneIQ" width={36} height={36} className="rounded-xl" />
            <div>
              <h1 className="font-display text-xl font-semibold leading-none" style={{ color: "#593254" }}>HormoneIQ</h1>
              <p className="text-[11px] font-body mt-0.5" style={{ color: "#9a7090" }}>Welcome back, {user.name.split(" ")[0]}</p>
            </div>
          </div>
          <div className="relative">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowMenu(v => !v)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold font-body cursor-pointer"
              style={{ background: "#ddbcc3", color: "#593254" }}>
              {initials}
            </motion.button>
            <AnimatePresence>
              {showMenu && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  className="absolute right-0 top-11 bg-white rounded-2xl shadow-lg border p-2 w-40 z-50"
                  style={{ borderColor: "#e4c4bb" }}>
                  <p className="text-xs font-body px-3 py-1.5 truncate" style={{ color: "#9a7090" }}>{user.email}</p>
                  <hr style={{ borderColor: "#f2dbd6", margin: "4px 0" }} />
                  <button onClick={() => { logout(); setShowMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-body text-left"
                    style={{ color: "#c04040" }}>
                    <LogOut size={14} /> Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5 pb-28" onClick={() => setShowMenu(false)}>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}>
            {tab === "tracker"   && <TrackerFeature />}
            {tab === "journey"   && <JourneyFeature />}
            {tab === "support"   && <SupportFeature />}
            {tab === "community" && <CommunityFeature />}
            {tab === "learn"     && <LearnFeature />}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 border-t px-2 pb-6"
        style={{ background: "rgba(247,233,230,0.97)", backdropFilter: "blur(12px)", borderColor: "#e4c4bb" }}>
        <div className="flex">
          {TABS.map(t => {
            const active = t.id === tab;
            return (
              <motion.button key={t.id} onClick={() => setTab(t.id)} whileTap={{ scale: 0.88 }}
                className="flex-1 flex flex-col items-center gap-1 py-3 relative transition-colors">
                {active && (
                  <motion.div layoutId="navIndicator" className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                    style={{ background: "#f27373" }} transition={{ type: "spring", stiffness: 440, damping: 30 }} />
                )}
                <motion.div animate={{ scale: active ? 1 : 0.9 }} style={{ color: active ? "#f27373" : "#c4a0b8" }}>
                  {t.icon}
                </motion.div>
                <span className="text-[10px] font-body font-medium" style={{ color: active ? "#f27373" : "#c4a0b8" }}>{t.label}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
