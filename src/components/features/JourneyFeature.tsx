"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, SectionHead, Toast } from "@/components/ui/primitives";
import { STAGES, type Stage } from "@/lib/data";
import { useDB } from "@/contexts/DBContext";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronRight, ChevronLeft, FileText, Activity, FlaskConical, Download } from "lucide-react";

const QUIZ = [
  { q: "How regular are your periods right now?", opts: ["Very regular (same length ±2 days)", "Somewhat variable (±7 days)", "Quite irregular, missing months", "No periods in past 6 months", "No periods in past 12+ months"] },
  { q: "How many days since your last period?", opts: ["Less than 35 days", "35–60 days", "60–90 days", "90–180 days", "More than 180 days"] },
  { q: "How often do you experience hot flashes?", opts: ["Rarely or never", "Occasionally (few per week)", "Daily", "Several times a day", "Constant and disruptive"] },
  { q: "How is your sleep quality?", opts: ["Generally good", "Occasional disturbances", "Waking most nights", "Significantly disrupted", "Severely impacted"] },
  { q: "How is your memory and concentration?", opts: ["Normal for me", "Occasionally foggy", "Noticeable brain fog most days", "Significantly impaired", "Very difficult to function"] },
];

const BIOMARKER_REFS = [
  { name: "FSH", unit: "IU/L", periHigh: 25, hint: "Follicle Stimulating Hormone — rises in perimenopause. >10 IU/L may indicate peri beginning; >25 is consistent with late peri." },
  { name: "Oestradiol (E2)", unit: "pmol/L", periLow: 100, hint: "Primary oestrogen. Fluctuates widely in peri. <100 pmol/L often associated with vasomotor symptoms." },
  { name: "AMH", unit: "pmol/L", periLow: 5, hint: "Anti-Müllerian hormone — best marker of ovarian reserve. Declining AMH predicts proximity to menopause." },
  { name: "TSH", unit: "mIU/L", hint: "Thyroid hormone — symptoms overlap heavily with perimenopause. Normal range 0.4–4.0. Abnormal TSH may explain fatigue and mood." },
  { name: "Testosterone (total)", unit: "nmol/L", periLow: 0.5, hint: "Affects libido, energy, cognition and muscle mass. Often low in peri but rarely tested. Worth requesting." },
  { name: "Ferritin", unit: "mcg/L", periLow: 30, hint: "Iron store marker. Ferritin <30 mcg/L causes fatigue even without anaemia — very common with heavy peri bleeding." },
];

function stageFromAnswers(answers: number[]): { stage: Stage; confidence: "low" | "medium" | "high" } {
  const score = answers.reduce((a, b) => a + b, 0);
  if (answers[4] >= 4) return { stage: 5, confidence: "high" };
  if (answers[4] >= 3 || answers[1] >= 3) return { stage: 4, confidence: answers[1] >= 4 ? "high" : "medium" };
  if (score >= 10) return { stage: 3, confidence: score >= 14 ? "high" : "medium" };
  if (score >= 5) return { stage: 2, confidence: score >= 8 ? "medium" : "low" };
  return { stage: 1, confidence: "medium" };
}

function buildGPReportHTML(report: ReturnType<ReturnType<typeof useDB>["generateGPReport"]>, userName: string): string {
  const stageName = report.stage ? STAGES[report.stage - 1].label : "Not yet assessed";
  const stageDesc = report.stage ? STAGES[report.stage - 1].description : "";
  const avgScore = report.periScores.length
    ? Math.round(report.periScores.reduce((a, b) => a + b, 0) / report.periScores.length)
    : null;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"/>
<title>HormoneIQ GP Report — ${userName}</title>
<style>
body{font-family:Georgia,serif;color:#333;max-width:800px;margin:0 auto;padding:40px;line-height:1.6}
h1{color:#593254;font-size:26px;margin-bottom:4px}
h2{color:#593254;font-size:17px;border-bottom:2px solid #ddbcc3;padding-bottom:6px;margin-top:32px}
.meta{color:#9a7090;font-size:13px;margin-top:4px}
.stage-box{background:#f7e9e6;border:1px solid #ddbcc3;border-radius:12px;padding:16px;margin:12px 0}
.stage-box h3{margin:0 0 6px;color:#593254;font-size:16px}
.stage-box p{margin:0;color:#7a5070;font-size:13px}
table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}
th{background:#f7e9e6;color:#593254;text-align:left;padding:8px 12px;font-weight:600}
td{padding:8px 12px;border-bottom:1px solid #edd5d0;vertical-align:top}
.pill{display:inline-block;padding:3px 10px;border-radius:20px;font-size:13px}
.score{background:#fde0e0;color:#c04040}
.flag{color:#c04040;font-size:12px}
.ok{color:#5a8a5a;font-size:12px}
.symptom{display:inline-block;background:#f7e9e6;border:1px solid #ddbcc3;border-radius:16px;padding:3px 10px;font-size:12px;color:#593254;margin:2px}
.disclaimer{margin-top:40px;padding:16px;background:#fdf5f5;border-radius:8px;font-size:11px;color:#9a7090;line-height:1.7}
</style></head>
<body>
<div style="border-bottom:3px solid #f27373;padding-bottom:16px;margin-bottom:24px">
<h1>HormoneIQ — GP Preparation Report</h1>
<p class="meta">Patient: <strong>${userName}</strong> &nbsp;|&nbsp; Generated: ${new Date(report.generatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
<p style="color:#c04040;font-size:12px;margin-top:6px">⚠ For discussion with your healthcare provider only. Not a diagnosis.</p>
</div>

<h2>Hormonal Stage Assessment</h2>
<div class="stage-box">
<h3>Estimated stage: ${stageName}</h3>
<p>${stageDesc || "No assessment completed yet."}</p>
</div>

${avgScore !== null ? `
<h2>Peri Score — Symptom Burden</h2>
<p>Average over tracked period: <span class="pill score">${avgScore} / 100</span></p>
<p style="font-size:13px;color:#9a7090;margin-top:8px">0–25 = mild &nbsp;·&nbsp; 26–50 = moderate &nbsp;·&nbsp; 51–75 = significant &nbsp;·&nbsp; 76–100 = severe</p>
` : ""}

${report.recentSymptoms.length > 0 ? `
<h2>Frequently Logged Symptoms</h2>
<div style="margin-top:8px">${report.recentSymptoms.map(s => `<span class="symptom">${s}</span>`).join("")}</div>
` : ""}

${report.biomarkers.length > 0 ? `
<h2>Blood Test Results</h2>
<table>
<tr><th>Test</th><th>Result</th><th>Date Tested</th><th>Note</th></tr>
${report.biomarkers.map(b => `<tr><td>${b.name}</td><td><strong>${b.value} ${b.unit}</strong></td><td>${b.testedAt}</td><td class="${b.flag ? "flag" : "ok"}">${b.flag || "Within expected range"}</td></tr>`).join("")}
</table>` : ""}

${report.checkedTests.length > 0 ? `
<h2>Tests I Would Like to Discuss</h2>
<table>
<tr><th>Test</th><th>Reason</th></tr>
${report.checkedTests.map(t => `<tr><td>${t}</td><td>Patient requests this test based on current symptoms</td></tr>`).join("")}
</table>` : ""}

<div class="disclaimer">
<strong>Important:</strong> This report was prepared using HormoneIQ and is intended solely as a structured aid for discussions with a qualified healthcare provider. It does not constitute medical advice, diagnosis, or treatment. Stage assessments use the STRAW+10 framework based on self-reported symptoms and cannot replace clinical evaluation. Always consult a GP, gynaecologist, or menopause specialist before starting, stopping, or changing any treatment.
</div>
</body></html>`;
}

export default function JourneyFeature() {
  const { currentStage, stageHistory, saveStageAssessment, saveBiomarker, biomarkers, generateGPReport } = useDB();
  const { user } = useAuth();

  const [showQuiz, setShowQuiz] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<Stage | null>(null);
  const [toast, setToast] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [showBiomarkers, setShowBiomarkers] = useState(false);
  const [bioValues, setBioValues] = useState<Record<string, string>>({});
  const [bioDate, setBioDate] = useState(new Date().toISOString().split("T")[0]);

  const showMsg = (msg: string) => { setToast(msg); setShowToast(true); setTimeout(() => setShowToast(false), 3500); };

  const finish = (allAnswers: number[]) => {
    const { stage, confidence } = stageFromAnswers(allAnswers);
    saveStageAssessment({ id: crypto.randomUUID(), stage, assessedAt: new Date().toISOString(), quizAnswers: allAnswers, confidence });
    setShowQuiz(false); setQuizStep(0); setAnswers([]);
    showMsg(`Stage updated: ${STAGES[stage - 1].label}`);
  };

  const pick = (idx: number) => {
    const next = [...answers, idx];
    if (quizStep < QUIZ.length - 1) { setAnswers(next); setQuizStep(s => s + 1); }
    else finish(next);
  };

  const saveBios = () => {
    Object.entries(bioValues).forEach(([name, value]) => {
      if (!value) return;
      const ref = BIOMARKER_REFS.find(b => b.name === name);
      const num = parseFloat(value);
      let flag = "";
      if (ref?.periHigh && num > ref.periHigh) flag = `Elevated (>${ref.periHigh} ${ref.unit}) — discuss with GP`;
      else if (ref?.periLow && num < ref.periLow) flag = `Low (<${ref.periLow} ${ref.unit}) — worth discussing`;
      saveBiomarker({ id: crypto.randomUUID(), name, value, unit: ref?.unit || "", testedAt: bioDate, loggedAt: new Date().toISOString(), flag, inRange: !flag });
    });
    setBioValues({}); setShowBiomarkers(false);
    showMsg("Results saved — GP report updated");
  };

  const downloadReport = () => {
    const report = generateGPReport();
    const html = buildGPReportHTML(report, user?.name || "Patient");
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `HormoneIQ_GP_Report_${new Date().toISOString().split("T")[0]}.html`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    showMsg("Report downloaded — open in browser, then File → Print → Save as PDF");
  };

  const displayStage = selected ?? currentStage;
  const viewStage = displayStage ? STAGES[displayStage - 1] : null;

  return (
    <div className="space-y-5 stagger-children">
      <SectionHead title="Your hormonal journey" subtitle="Understanding where you are in the transition" />

      <Card className="p-5">
        <p className="text-xs uppercase tracking-widest mb-4 font-body" style={{ color: "#9a7090" }}>Transition timeline</p>
        <div className="relative">
          <div className="absolute top-5 left-5 right-5 h-0.5 rounded-full" style={{ background: "#e4c4bb" }} />
          <div className="absolute top-5 left-5 h-0.5 rounded-full transition-all duration-700"
            style={{ background: "linear-gradient(90deg, #ddbcc3, #f27373)", width: currentStage ? `${((currentStage - 1) / 4) * 88}%` : "0%" }} />
          <div className="relative flex justify-between">
            {STAGES.map(s => {
              const active = currentStage !== null && s.stage <= currentStage;
              const isCurrent = s.stage === currentStage;
              return (
                <button key={s.stage} onClick={() => setSelected(selected === s.stage ? null : s.stage)} className="flex flex-col items-center gap-2">
                  <motion.div whileTap={{ scale: 0.88 }} whileHover={{ scale: 1.12 }}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-mono font-medium border-2 transition-all relative"
                    style={{ background: active ? s.colour : "#f7e9e6", borderColor: isCurrent ? s.textColour : active ? s.colour : "#ddbcc3", color: active ? s.textColour : "#c4a0b8", boxShadow: isCurrent ? `0 0 0 3px ${s.colour}` : "none" }}
                  >
                    {s.stage}
                    {isCurrent && <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 rounded-full" style={{ background: s.colour, opacity: 0.3 }} />}
                  </motion.div>
                  <span className="text-[9px] text-center leading-tight max-w-[56px] font-body hidden sm:block" style={{ color: "#9a7090" }}>{s.label.split(" ").slice(-1)[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!currentStage && <p className="mt-5 text-center text-sm font-body" style={{ color: "#9a7090" }}>Run your assessment to place yourself on the timeline</p>}

        <AnimatePresence mode="wait">
          {viewStage && (
            <motion.div key={viewStage.stage} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mt-6 rounded-2xl p-4" style={{ background: viewStage.colour }}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider mb-0.5 font-body" style={{ color: viewStage.textColour, opacity: 0.7 }}>
                    {viewStage.stage === currentStage ? "Your current stage" : `Stage ${viewStage.stage}`}
                  </p>
                  <h3 className="font-display text-lg font-semibold" style={{ color: viewStage.textColour }}>{viewStage.label}</h3>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-body" style={{ background: "rgba(255,255,255,0.4)", color: viewStage.textColour }}>{viewStage.typicalDuration}</span>
              </div>
              <p className="text-sm leading-relaxed font-body" style={{ color: viewStage.textColour }}>{viewStage.description}</p>
              <div className="mt-3 pt-3 border-t" style={{ borderColor: `${viewStage.textColour}22` }}>
                <p className="text-xs font-medium font-body mb-1" style={{ color: viewStage.textColour }}>Hormones</p>
                <p className="text-xs opacity-80 font-body" style={{ color: viewStage.textColour }}>{viewStage.keyHormones}</p>
              </div>
              {viewStage.nextSignals.length > 0 && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: `${viewStage.textColour}22` }}>
                  <p className="text-xs font-medium font-body mb-2" style={{ color: viewStage.textColour }}>Signs of transition forward</p>
                  {viewStage.nextSignals.map(sig => <p key={sig} className="text-xs opacity-80 font-body flex gap-2" style={{ color: viewStage.textColour }}><span>·</span>{sig}</p>)}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {stageHistory.length > 1 && (
          <div className="mt-4 pt-4 border-t" style={{ borderColor: "#e4c4bb" }}>
            <p className="text-xs font-medium font-body mb-2" style={{ color: "#9a7090" }}>Assessment history</p>
            {stageHistory.slice(-3).reverse().map(h => (
              <div key={h.id} className="flex justify-between py-1">
                <span className="text-xs font-body" style={{ color: "#593254" }}>{STAGES[h.stage - 1].label}</span>
                <span className="text-xs font-body" style={{ color: "#9a7090" }}>{new Date(h.assessedAt).toLocaleDateString("en-GB")}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <motion.button onClick={() => setShowQuiz(true)} whileTap={{ scale: 0.97 }}
        className="w-full flex items-center justify-between p-4 rounded-2xl text-white"
        style={{ background: "linear-gradient(135deg, #593254, #7a4070)" }}>
        <div className="flex items-center gap-3">
          <Activity size={20} />
          <div className="text-left">
            <p className="text-sm font-semibold font-body">{currentStage ? "Re-run stage assessment" : "Discover your stage"}</p>
            <p className="text-xs opacity-75 font-body">5 questions · STRAW+10 criteria</p>
          </div>
        </div>
        <ChevronRight size={18} className="opacity-70" />
      </motion.button>

      <motion.button onClick={() => setShowBiomarkers(true)} whileTap={{ scale: 0.97 }}
        className="w-full flex items-center justify-between p-4 rounded-2xl border"
        style={{ background: "#fdf5f5", borderColor: "#ddbcc3" }}>
        <div className="flex items-center gap-3">
          <FlaskConical size={20} style={{ color: "#f27373" }} />
          <div className="text-left">
            <p className="text-sm font-semibold font-body" style={{ color: "#593254" }}>Add blood test results</p>
            <p className="text-xs font-body" style={{ color: "#9a7090" }}>{biomarkers.length > 0 ? `${biomarkers.length} result${biomarkers.length > 1 ? "s" : ""} logged` : "FSH, AMH, oestradiol, TSH and more"}</p>
          </div>
        </div>
        <ChevronRight size={18} style={{ color: "#9a7090" }} />
      </motion.button>

      {biomarkers.length > 0 && (
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-widest mb-3 font-body" style={{ color: "#9a7090" }}>Your logged results</p>
          <div className="space-y-3">
            {biomarkers.map(b => (
              <div key={b.name} className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium font-body" style={{ color: "#593254" }}>{b.name}</p>
                  {b.flag && <p className="text-xs font-body mt-0.5" style={{ color: "#c04040" }}>{b.flag}</p>}
                  {!b.flag && <p className="text-xs font-body mt-0.5" style={{ color: "#5a8a5a" }}>Within expected range</p>}
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-medium" style={{ color: b.flag ? "#c04040" : "#5a8a5a" }}>{b.value} {b.unit}</p>
                  <p className="text-[10px] font-body" style={{ color: "#9a7090" }}>{b.testedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <motion.button onClick={downloadReport} whileTap={{ scale: 0.97 }}
        className="w-full flex items-center justify-between p-4 rounded-2xl text-white"
        style={{ background: "linear-gradient(135deg, #f27373, #d45a5a)" }}>
        <div className="flex items-center gap-3">
          <Download size={20} />
          <div className="text-left">
            <p className="text-sm font-semibold font-body">Download GP prep report</p>
            <p className="text-xs opacity-75 font-body">Stage · Scores · Biomarkers · Tests checklist</p>
          </div>
        </div>
        <FileText size={18} className="opacity-70" />
      </motion.button>

      {/* Quiz modal */}
      <AnimatePresence>
        {showQuiz && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end" style={{ background: "rgba(89,50,84,0.6)", backdropFilter: "blur(4px)" }}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="w-full bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto">
              <div className="sticky top-0 bg-white pt-4 pb-3 px-6 border-b" style={{ borderColor: "#e4c4bb" }}>
                <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ background: "#ddbcc3" }} />
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-display text-xl font-semibold" style={{ color: "#593254" }}>Stage assessment</h3>
                    <p className="text-xs font-body" style={{ color: "#9a7090" }}>Question {quizStep + 1} of {QUIZ.length}</p>
                  </div>
                  <button onClick={() => { setShowQuiz(false); setQuizStep(0); setAnswers([]); }} className="text-sm font-body" style={{ color: "#9a7090" }}>Cancel</button>
                </div>
                <div className="mt-3 h-1 rounded-full overflow-hidden" style={{ background: "#f7e9e6" }}>
                  <motion.div className="h-full rounded-full" style={{ background: "#593254" }}
                    animate={{ width: `${((quizStep + 1) / QUIZ.length) * 100}%` }} />
                </div>
              </div>
              <div className="p-6">
                <AnimatePresence mode="wait">
                  <motion.div key={quizStep} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-4">
                    <p className="font-display text-xl font-medium leading-snug" style={{ color: "#593254" }}>{QUIZ[quizStep].q}</p>
                    <div className="space-y-2">
                      {QUIZ[quizStep].opts.map((opt, i) => (
                        <motion.button key={opt} whileTap={{ scale: 0.98 }} onClick={() => pick(i)}
                          className="w-full text-left px-4 py-3.5 rounded-xl border text-sm font-body transition-all"
                          style={{ borderColor: "#ddbcc3", color: "#593254", background: "#fdf5f5" }}>{opt}</motion.button>
                      ))}
                    </div>
                    {quizStep > 0 && (
                      <button onClick={() => { setQuizStep(s => s - 1); setAnswers(a => a.slice(0, -1)); }}
                        className="flex items-center gap-1 text-sm font-body mt-2" style={{ color: "#9a7090" }}>
                        <ChevronLeft size={14} /> Previous
                      </button>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Biomarker modal */}
      <AnimatePresence>
        {showBiomarkers && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end" style={{ background: "rgba(89,50,84,0.6)", backdropFilter: "blur(4px)" }}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="w-full bg-white rounded-t-3xl max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white pt-4 pb-3 px-6 border-b" style={{ borderColor: "#e4c4bb" }}>
                <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ background: "#ddbcc3" }} />
                <div className="flex justify-between items-center">
                  <h3 className="font-display text-xl font-semibold" style={{ color: "#593254" }}>Add blood test results</h3>
                  <button onClick={() => setShowBiomarkers(false)} className="text-sm font-body" style={{ color: "#9a7090" }}>Cancel</button>
                </div>
                <p className="text-xs font-body mt-1" style={{ color: "#9a7090" }}>Enter values from your lab report. Leave blank if not tested.</p>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="text-xs font-medium font-body block mb-1.5" style={{ color: "#9a7090" }}>Date of blood test</label>
                  <input type="date" value={bioDate} onChange={e => setBioDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm font-body outline-none"
                    style={{ borderColor: "#ddbcc3", color: "#593254", background: "#fdf5f5" }} />
                </div>
                {BIOMARKER_REFS.map(ref => (
                  <div key={ref.name} className="space-y-1">
                    <div className="flex justify-between items-start">
                      <label className="text-sm font-medium font-body" style={{ color: "#593254" }}>{ref.name}</label>
                      <span className="text-xs font-body" style={{ color: "#9a7090" }}>{ref.unit}</span>
                    </div>
                    <input type="number" step="0.1" placeholder="Enter value"
                      value={bioValues[ref.name] || ""}
                      onChange={e => setBioValues(v => ({ ...v, [ref.name]: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border text-sm font-body outline-none"
                      style={{ borderColor: "#ddbcc3", color: "#593254", background: "#fdf5f5" }} />
                    <p className="text-xs font-body leading-relaxed" style={{ color: "#9a7090" }}>{ref.hint}</p>
                  </div>
                ))}
                <motion.button onClick={saveBios} whileTap={{ scale: 0.97 }}
                  className="w-full py-4 rounded-2xl text-white font-body font-semibold text-sm"
                  style={{ background: "linear-gradient(135deg, #f27373, #d45a5a)" }}>
                  Save results
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast message={toast} visible={showToast} />
    </div>
  );
}
