"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Card, SectionHead, Toast } from "@/components/ui/primitives";
import { ShieldCheck, Database, GraduationCap, Globe, ChevronRight, Lock } from "lucide-react";

interface ConsentItem {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  legalBasis: string;
}

const CONSENT_ITEMS: ConsentItem[] = [
  {
    id: "periwell_ml",
    icon: <Database size={16} />,
    title: "Periwell model improvement",
    description: "Your anonymised symptom patterns help us improve the stage detection engine and personalised recommendations for all users.",
    legalBasis: "GDPR Art. 6(1)(a) — Explicit consent",
  },
  {
    id: "academic",
    icon: <GraduationCap size={16} />,
    title: "Academic research",
    description: "Aggregated, anonymised data shared with partnered universities and research centres. Perimenopause is critically under-researched.",
    legalBasis: "GDPR Art. 89 — Scientific research exemption",
  },
  {
    id: "eu_commission",
    icon: <Globe size={16} />,
    title: "EU public health initiatives",
    description: "Contribution to the European Health Data Space and EU women's health policy frameworks.",
    legalBasis: "GDPR Art. 9(2)(i) — Public health",
  },
];

const COMPLIANCE_BADGES = [
  { label: "HIPAA", desc: "BAA with all subprocessors" },
  { label: "GDPR", desc: "EU data residency" },
  { label: "Multi-tenant", desc: "Row-level security" },
  { label: "AES-256", desc: "Encryption at rest" },
];

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <motion.button
      onClick={() => onChange(!on)}
      className="w-11 h-6 rounded-full relative flex-shrink-0 transition-colors duration-200"
      style={{ background: on ? "#ddbcc3" : "#ddbcc3" }}
      whileTap={{ scale: 0.92 }}
    >
      <motion.div
        animate={{ x: on ? 22 : 2 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
      />
    </motion.button>
  );
}

export default function LearnFeature() {
  const [consent, setConsent] = useState<Record<string, boolean>>({
    periwell_ml: false, academic: false, eu_commission: false,
  });
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState("");
  const [showToast, setShowToast] = useState(false);

  const anyOn = Object.values(consent).some(Boolean);

  const save = () => {
    setSaved(true);
    setToast("Privacy preferences saved");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-5 stagger-children">
      <SectionHead title="Privacy & data" subtitle="Your health data belongs to you — always" />

      {/* Hero trust banner */}
      <Card className="p-5" style={{ background: "linear-gradient(135deg, #f2f6f2, #f5e6ea)", borderColor: "#ddbcc3" }}>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#f27373" }}>
            <Lock size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold" style={{ color: "#593254" }}>Architecturally private</h3>
            <p className="text-xs font-body mt-1 leading-relaxed" style={{ color: "#593254" }}>
              Your health data is encrypted at rest with AES-256 and protected by row-level security at the database level — not just in our app code. Even our engineers cannot read your data.
            </p>
          </div>
        </div>
      </Card>

      {/* Compliance badges */}
      <div className="grid grid-cols-2 gap-2">
        {COMPLIANCE_BADGES.map(b => (
          <Card key={b.label} className="p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} style={{ color: "#ddbcc3" }} />
              <div>
                <p className="text-xs font-semibold font-body text-[#593254]">{b.label}</p>
                <p className="text-[10px] text-[#9a7090] font-body">{b.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Data sharing consent */}
      <div>
        <div className="px-1 mb-3">
          <h3 className="font-display text-lg font-semibold text-[#593254]">Contribute to women&apos;s health research</h3>
          <p className="text-xs text-[#9a7090] font-body mt-1">All off by default. Opt in only. Revocable at any time. Data is anonymised before it ever leaves your device.</p>
        </div>
        <div className="space-y-3">
          {CONSENT_ITEMS.map(item => (
            <Card key={item.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#f2f6f2", color: "#ddbcc3" }}>
                  {item.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-[#593254] font-body">{item.title}</p>
                    <Toggle on={consent[item.id]} onChange={v => setConsent(c => ({ ...c, [item.id]: v }))} />
                  </div>
                  <p className="text-xs text-[#9a7090] font-body mt-1 leading-relaxed">{item.description}</p>
                  <p className="text-[10px] text-[#e4a695] font-body mt-2 flex items-center gap-1">
                    <ShieldCheck size={9} /> {item.legalBasis}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Save button */}
      <motion.button
        onClick={save}
        whileTap={{ scale: 0.97 }}
        className="w-full py-3.5 rounded-2xl font-body font-semibold text-sm btn-haptic transition-all"
        style={{
          background: anyOn ? "#ddbcc3" : "#f7e9e6",
          color: anyOn ? "#fff" : "#9a7090",
        }}
      >
        {saved ? "Preferences saved ✓" : "Save privacy preferences"}
      </motion.button>

      {/* Your rights */}
      <Card className="p-4 space-y-3">
        <h4 className="font-display text-base font-semibold text-[#593254]">Your data rights</h4>
        {[
          ["Right to access", "Download all your data as JSON any time"],
          ["Right to erasure", "Delete your account and all data within 30 days"],
          ["Right to portability", "Export your symptom history as PDF or CSV"],
          ["Right to withdraw consent", "Turn off data sharing in settings any time"],
        ].map(([right, desc]) => (
          <div key={right} className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#593254] font-body">{right}</p>
              <p className="text-xs text-[#9a7090] font-body">{desc}</p>
            </div>
            <ChevronRight size={14} className="text-[#ddbcc3] flex-shrink-0 mt-0.5" />
          </div>
        ))}
      </Card>

      <Toast message={toast} visible={showToast} />
    </div>
  );
}
