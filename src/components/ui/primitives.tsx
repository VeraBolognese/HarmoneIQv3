"use client";
import { motion } from "framer-motion";
import { clsx } from "clsx";

// ── Card ──────────────────────────────────────────────────────────────────
export function Card({
  children,
  className,
  onClick,
  hoverable = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        "bg-white rounded-2xl border border-[#e4c4bb] shadow-sm",
        hoverable && "cursor-pointer hover-lift press-scale",
        className
      )}
    >
      {children}
    </div>
  );
}

// ── Pill button ────────────────────────────────────────────────────────────
export function Pill({
  label,
  selected,
  onClick,
  colour = "terra",
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  colour?: "terra" | "plum" | "sage";
}) {
  const colours = {
    terra: selected ? "bg-[#f27373] text-white border-[#f27373]" : "bg-[#f7e9e6] text-[#593254] border-[#e4c4bb] hover:border-[#f27373]",
    plum:  selected ? "bg-[#593254] text-white border-[#593254]"   : "bg-[#f7e9e6] text-[#593254] border-[#e4c4bb] hover:border-[#593254]",
    sage:  selected ? "bg-[#ddbcc3] text-white border-[#ddbcc3]"   : "bg-[#f7e9e6] text-[#593254] border-[#e4c4bb] hover:border-[#ddbcc3]",
  };
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={clsx(
        "px-4 py-2 rounded-full text-sm font-body font-medium border transition-all duration-150 select-none",
        colours[colour]
      )}
    >
      {label}
    </motion.button>
  );
}

// ── Slider with micro-feedback ─────────────────────────────────────────────
export function ScaleSlider({
  label,
  value,
  onChange,
  min = 1,
  max = 5,
  lowLabel = "None",
  highLabel = "Severe",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  lowLabel?: string;
  highLabel?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const colour = pct < 33 ? "#ddbcc3" : pct < 66 ? "#f27373" : "#593254";
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-[#593254]">{label}</span>
        <span className="font-mono text-sm font-medium" style={{ color: colour }}>{value}/{max}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ accentColor: colour }}
      />
      <div className="flex justify-between text-xs text-[#9a7090]">
        <span>{lowLabel}</span><span>{highLabel}</span>
      </div>
    </div>
  );
}

// ── Score ring ─────────────────────────────────────────────────────────────
export function ScoreRing({
  score,
  size = 96,
  strokeWidth = 7,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
}) {
  const r = (size - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - score / 100);
  const colour = score <= 25 ? "#ddbcc3" : score <= 50 ? "#f27373" : score <= 75 ? "#f27373" : "#593254";

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f7e9e6" strokeWidth={strokeWidth} />
      <motion.circle
        cx={size/2} cy={size/2} r={r}
        fill="none"
        stroke={colour}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: dash }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
      />
    </svg>
  );
}

// ── Evidence badge ─────────────────────────────────────────────────────────
export function EvidenceBadge({ grade }: { grade: "A" | "B" | "C" }) {
  const map = {
    A: { bg: "#f5e6ea", text: "#593254", label: "Grade A — Strong evidence" },
    B: { bg: "#faeeda", text: "#593254", label: "Grade B — Good evidence" },
    C: { bg: "#e8dcf3", text: "#593254", label: "Grade C — Emerging evidence" },
  };
  const s = map[grade];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: s.bg, color: s.text }}
      title={s.label}
    >
      {grade}
    </span>
  );
}

// ── Section header ─────────────────────────────────────────────────────────
export function SectionHead({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-display text-2xl font-semibold text-[#593254] leading-tight">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-[#9a7090] font-body">{subtitle}</p>}
    </div>
  );
}

// ── Toast notification ─────────────────────────────────────────────────────
export function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : { y: 80, opacity: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#593254] text-white text-sm px-5 py-3 rounded-2xl shadow-lg font-body max-w-xs text-center"
    >
      {message}
    </motion.div>
  );
}

// ── Animated counter ───────────────────────────────────────────────────────
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={className}
    >
      {value}
    </motion.span>
  );
}
