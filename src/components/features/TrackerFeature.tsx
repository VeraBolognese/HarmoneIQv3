"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Pill, ScaleSlider, ScoreRing, SectionHead, Toast, AnimatedNumber } from "@/components/ui/primitives";
import {
  SYMPTOMS_LIST, MOCK_SCORES, calcPeriScore, getScoreLevel, SCORE_COLOURS,
  type DailyLog,
} from "@/lib/data";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import { CheckCircle, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";

const STEPS = ["Vasomotor", "Mind + mood", "Body", "Cycle"];

export default function TrackerFeature() {
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(0);
  const [toast, setToast] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [logged, setLogged] = useState(false);

  const [form, setForm] = useState<Partial<DailyLog>>({
    hotFlashes: 0, nightSweats: 2,
    brainFog: 3, anxiety: 2, mood: 3,
    sleep: 3, symptoms: [],
    cycleStatus: "none",
  });

  const todayScore = logged ? calcPeriScore(form) : 52;
  const level = getScoreLevel(todayScore);
  const levelInfo = SCORE_COLOURS[level];
  const chartData = [...MOCK_SCORES, todayScore].map((s, i) => ({ day: i + 1, score: s }));

  const toggleSymptom = (s: string) => {
    setForm(f => ({
      ...f,
      symptoms: f.symptoms?.includes(s)
        ? f.symptoms.filter(x => x !== s)
        : [...(f.symptoms ?? []), s],
    }));
  };

  const complete = () => {
    setLogged(true);
    setShowModal(false);
    setStep(0);
    setToast("Today's check-in saved ✓");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-5 stagger-children">
      {/* Score hero */}
      <Card className="p-5">
        <div className="flex items-center gap-5">
          <div className="relative flex items-center justify-center">
            <ScoreRing score={todayScore} size={88} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AnimatedNumber value={todayScore} className="font-mono text-xl font-medium text-[#593254]" />
              <span className="text-[10px] text-[#9a7090] font-body">/ 100</span>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-xs text-[#9a7090] uppercase tracking-widest font-body mb-1">Peri score today</p>
            <span
              className="inline-block px-3 py-1 rounded-full text-sm font-medium mb-2"
              style={{ background: levelInfo.bg, color: levelInfo.text }}
            >
              {levelInfo.label}
            </span>
            <p className="text-sm text-[#9a7090] font-body leading-relaxed">
              {level === "mild" && "Symptoms are manageable today. Great pattern emerging."}
              {level === "moderate" && "Some symptoms present. Tracking is helping you spot the pattern."}
              {level === "significant" && "Several symptoms active. Consider logging for your GP report."}
              {level === "severe" && "High symptom burden today. Rest if you can — this fluctuates."}
            </p>
          </div>
        </div>

        {/* Sparkline */}
        <div className="mt-4 h-16">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f27373" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f27373" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="score" stroke="#f27373" strokeWidth={2} fill="url(#scoreGrad)" dot={false} />
              <Tooltip
                contentStyle={{ background: "#593254", border: "none", borderRadius: 8, color: "#f7e9e6", fontSize: 12 }}
                formatter={(v: number) => [`${v}`, "Score"]}
                labelFormatter={l => `Day ${l}`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-[#e4a695] text-center mt-1 font-body">14-day trend</p>
      </Card>

      {/* Check-in CTA */}
      <motion.button
        onClick={() => setShowModal(true)}
        whileTap={{ scale: 0.97 }}
        whileHover={{ scale: 1.01 }}
        transition={{ type: "spring", stiffness: 380, damping: 22 }}
        className="w-full flex items-center justify-between p-4 rounded-2xl font-body font-medium text-white shadow-md"
        style={{ background: logged ? "#ddbcc3" : "linear-gradient(135deg, #f27373, #e45a5a)" }}
      >
        <div className="flex items-center gap-3">
          {logged ? <CheckCircle size={20} /> : <Sparkles size={20} />}
          <div className="text-left">
            <p className="text-sm font-semibold">{logged ? "Check-in complete" : "Log today's symptoms"}</p>
            <p className="text-xs opacity-75">{logged ? "Tap to update" : "Takes about 90 seconds"}</p>
          </div>
        </div>
        <ChevronRight size={18} className="opacity-70" />
      </motion.button>

      {/* AI insight card */}
      <Card className="p-5 border-l-4" style={{ borderLeftColor: "#e4a695" }}>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold" style={{ background: "#593254" }}>
            AI
          </div>
          <div>
            <p className="text-xs text-[#9a7090] mb-1 font-body">Your AI companion</p>
            <p className="text-sm text-[#593254] font-body leading-relaxed">
              Your sleep quality has dipped over the last 5 days — this often correlates with the late luteal-equivalent phase in perimenopause.{" "}
              <strong>Try 300mg magnesium glycinate tonight</strong> — it&apos;s one of the best evidence-backed options for peri-related sleep disruption.
            </p>
          </div>
        </div>
      </Card>

      {/* Check-in modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end"
            style={{ background: "rgba(42,35,32,0.6)", backdropFilter: "blur(4px)" }}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="w-full bg-white rounded-t-3xl max-h-[90vh] overflow-y-auto"
            >
              {/* Handle + header */}
              <div className="sticky top-0 bg-white pt-4 pb-3 px-6 border-b border-[#f2dbd6] z-10">
                <div className="w-10 h-1 bg-[#ddbcc3] rounded-full mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#593254]">Daily check-in</h3>
                    <p className="text-xs text-[#9a7090] font-body mt-0.5">{STEPS[step]} · Step {step + 1} of {STEPS.length}</p>
                  </div>
                  <button onClick={() => setShowModal(false)} className="text-[#e4a695] text-sm press-scale">Cancel</button>
                </div>
                {/* Progress bar */}
                <div className="mt-3 h-1 bg-[#f2dbd6] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: "#f27373" }}
                    animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  />
                </div>
              </div>

              <div className="p-6 space-y-6">
                <AnimatePresence mode="wait">
                  {step === 0 && (
                    <motion.div key="s0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                      <div>
                        <p className="text-sm font-medium text-[#593254] mb-3 font-body">Hot flashes today</p>
                        <div className="flex gap-2 flex-wrap">
                          {[0, 1, 2, 3, 5, 8, "10+"].map(n => (
                            <motion.button
                              key={n}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setForm(f => ({ ...f, hotFlashes: Number(n) }))}
                              className={`w-12 h-12 rounded-xl text-sm font-medium border transition-all ${
                                form.hotFlashes === Number(n)
                                  ? "bg-[#f27373] text-white border-[#f27373]"
                                  : "bg-[#f7e9e6] text-[#593254] border-[#e4c4bb]"
                              }`}
                            >{n}</motion.button>
                          ))}
                        </div>
                      </div>
                      <ScaleSlider label="Night sweats last night" value={form.nightSweats ?? 1} onChange={v => setForm(f => ({ ...f, nightSweats: v }))} lowLabel="None" highLabel="Severe" />
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                      <ScaleSlider label="Brain fog" value={form.brainFog ?? 1} onChange={v => setForm(f => ({ ...f, brainFog: v }))} lowLabel="Clear" highLabel="Very foggy" />
                      <ScaleSlider label="Anxiety" value={form.anxiety ?? 1} onChange={v => setForm(f => ({ ...f, anxiety: v }))} lowLabel="Calm" highLabel="Very anxious" />
                      <ScaleSlider label="Mood" value={form.mood ?? 3} onChange={v => setForm(f => ({ ...f, mood: v }))} lowLabel="Very low" highLabel="Great" />
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                      <ScaleSlider label="Sleep quality last night" value={form.sleep ?? 3} onChange={v => setForm(f => ({ ...f, sleep: v }))} lowLabel="Terrible" highLabel="Excellent" />
                      <div>
                        <p className="text-sm font-medium text-[#593254] mb-3 font-body">Any other symptoms? (tap all that apply)</p>
                        <div className="flex flex-wrap gap-2">
                          {SYMPTOMS_LIST.map(s => (
                            <Pill
                              key={s}
                              label={s}
                              selected={form.symptoms?.includes(s) ?? false}
                              onClick={() => toggleSymptom(s)}
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div key="s3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-4">
                      <p className="text-sm font-medium text-[#593254] font-body">Did you bleed today?</p>
                      <div className="grid grid-cols-2 gap-3">
                        {(["none", "spotting", "light", "normal", "heavy", "flooding"] as const).map(o => (
                          <motion.button
                            key={o}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setForm(f => ({ ...f, cycleStatus: o }))}
                            className={`py-3 px-4 rounded-xl text-sm font-medium border transition-all capitalize ${
                              form.cycleStatus === o
                                ? "bg-[#f27373] text-white border-[#f27373]"
                                : "bg-[#f7e9e6] text-[#593254] border-[#e4c4bb]"
                            }`}
                          >{o === "none" ? "No bleeding" : o}</motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Nav */}
                <div className="flex gap-3 pt-2">
                  {step > 0 && (
                    <button onClick={() => setStep(s => s - 1)} className="flex items-center gap-1 px-4 py-3 rounded-xl border border-[#e4c4bb] text-[#593254] text-sm press-scale font-body">
                      <ChevronLeft size={16} /> Back
                    </button>
                  )}
                  <motion.button
                    onClick={() => step < STEPS.length - 1 ? setStep(s => s + 1) : complete()}
                    whileTap={{ scale: 0.96 }}
                    className="flex-1 py-3 rounded-xl text-white text-sm font-semibold font-body btn-haptic"
                    style={{ background: "linear-gradient(135deg, #f27373, #e45a5a)" }}
                  >
                    {step < STEPS.length - 1 ? "Continue" : "Save check-in"}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast message={toast} visible={showToast} />
    </div>
  );
}
