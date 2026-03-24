// ── Types ──────────────────────────────────────────────────────────────────

export type Stage = 1 | 2 | 3 | 4 | 5;
export type Tab = "tracker" | "journey" | "support" | "community" | "learn";
export type ScoreLevel = "mild" | "moderate" | "significant" | "severe";

export interface DailyLog {
  date: string;
  hotFlashes: number;
  nightSweats: number;
  brainFog: number;
  anxiety: number;
  mood: number;
  sleep: number;
  symptoms: string[];
  cycleStatus: "none" | "light" | "normal" | "heavy" | "flooding" | "spotting";
  periScore: number;
}

export interface StageInfo {
  stage: Stage;
  label: string;
  subtitle: string;
  colour: string;
  textColour: string;
  description: string;
  typicalDuration: string;
  keyHormones: string;
  nextSignals: string[];
}

export interface Supplement {
  name: string;
  benefit: string;
  evidence: "A" | "B" | "C";
  dose: string;
  category: "vasomotor" | "sleep" | "mood" | "cognition" | "bone" | "general";
  note?: string;
}

export interface BloodTest {
  name: string;
  why: string;
  timing?: string;
  flag?: string;
}

// ── Static data ─────────────────────────────────────────────────────────────

export const STAGES: StageInfo[] = [
  {
    stage: 1,
    label: "Reproductive",
    subtitle: "Regular cycles",
    colour: "#daeada",
    textColour: "#3d5c41",
    description: "Cycles are regular (21–35 days). Hormones fluctuate normally. You may notice subtle mood or energy shifts in the week before your period.",
    typicalDuration: "Reproductive years",
    keyHormones: "Oestrogen + progesterone cycling normally. FSH low.",
    nextSignals: ["Cycles becoming variable (>7 days different)", "New sleep disturbances", "Occasional hot flashes"],
  },
  {
    stage: 2,
    label: "Early perimenopause",
    subtitle: "Variable cycles beginning",
    colour: "#fae6de",
    textColour: "#8a3d28",
    description: "Cycle length starts varying by more than 7 days. Progesterone begins declining. You may notice PMS intensifying, sleep changes, and early hot flashes.",
    typicalDuration: "2–8 years",
    keyHormones: "Progesterone declining. Oestrogen fluctuating. FSH beginning to rise.",
    nextSignals: ["Cycles >60 days apart", "Significant hot flashes or night sweats", "FSH consistently elevated"],
  },
  {
    stage: 3,
    label: "Late perimenopause",
    subtitle: "Irregular, longer gaps",
    colour: "#e8dcf3",
    textColour: "#432f5a",
    description: "Cycles become very irregular with gaps over 60 days. Oestrogen declining significantly. Vasomotor symptoms often peak here. Many people find this stage most challenging.",
    typicalDuration: "1–3 years",
    keyHormones: "Oestrogen declining sharply. FSH elevated. Progesterone very low.",
    nextSignals: ["12 consecutive months with no period", "Hot flash frequency decreasing"],
  },
  {
    stage: 4,
    label: "Final menstrual period zone",
    subtitle: "Within 12 months of last period",
    colour: "#faeeda",
    textColour: "#633806",
    description: "You are close to or at your final menstrual period. This transition is only confirmed retrospectively (after 12 months of no periods).",
    typicalDuration: "6–18 months",
    keyHormones: "Oestrogen at lowest fluctuating levels. FSH significantly elevated.",
    nextSignals: ["12 full months with no bleeding"],
  },
  {
    stage: 5,
    label: "Postmenopause",
    subtitle: "12+ months no period",
    colour: "#daeada",
    textColour: "#3d5c41",
    description: "You have reached menopause (confirmed 12 months after last period). Hormones stabilise at lower levels. Many symptoms ease; bone and cardiovascular health become priorities.",
    typicalDuration: "Lifelong",
    keyHormones: "Oestrogen stable at low level. FSH elevated and stable.",
    nextSignals: [],
  },
];

export const SUPPLEMENTS: Supplement[] = [
  { name: "Magnesium glycinate", benefit: "Sleep quality, anxiety, muscle cramps", evidence: "A", dose: "300–400mg before bed", category: "sleep" },
  { name: "Vitamin D3 + K2", benefit: "Bone density, mood, immune function", evidence: "A", dose: "2000–4000 IU D3 + 100mcg K2 daily", category: "bone" },
  { name: "Omega-3 (DHA/EPA)", benefit: "Brain fog, cardiovascular, hot flash reduction", evidence: "B", dose: "2g daily with food", category: "cognition" },
  { name: "Ashwagandha (KSM-66)", benefit: "Cortisol regulation, anxiety, fatigue", evidence: "B", dose: "300–600mg daily", category: "mood" },
  { name: "Black cohosh", benefit: "Hot flashes, vasomotor symptoms", evidence: "B", dose: "20–40mg twice daily", category: "vasomotor", note: "Avoid with liver conditions or hormone-sensitive cancers" },
  { name: "Lion's mane", benefit: "Cognitive function, brain fog, neuroprotection", evidence: "C", dose: "500–1000mg daily", category: "cognition" },
  { name: "Probiotics (multi-strain)", benefit: "Gut microbiome, oestrogen metabolism, mood", evidence: "B", dose: "10–50 billion CFU daily", category: "general" },
  { name: "Collagen peptides", benefit: "Skin elasticity, joint pain, bone support", evidence: "B", dose: "10g daily in liquid", category: "bone" },
];

export const BLOOD_TESTS: BloodTest[] = [
  { name: "FSH (follicle stimulating hormone)", why: "Indicates ovarian reserve; rises in perimenopause", timing: "Day 3 of cycle for most accurate result in early peri", flag: "FSH >10 IU/L may suggest perimenopause beginning" },
  { name: "Oestradiol (E2)", why: "Primary oestrogen; fluctuates widely in peri", timing: "Day 3 of cycle or any day in late peri/post", flag: "Levels below 100 pmol/L often associated with symptoms" },
  { name: "AMH (anti-Müllerian hormone)", why: "Best marker of ovarian reserve; more stable than FSH", flag: "Declining AMH predicts proximity to menopause" },
  { name: "TSH (thyroid stimulating hormone)", why: "Thyroid symptoms overlap heavily with perimenopause", flag: "Abnormal TSH may explain fatigue, weight, mood issues" },
  { name: "Testosterone (total + free)", why: "Affects libido, energy, cognition, muscle mass", flag: "Often low in peri; rarely tested but worth requesting" },
  { name: "Full blood count + ferritin", why: "Iron-deficiency anaemia from heavy bleeding is common", flag: "Ferritin <30 mcg/L can cause fatigue even without anaemia" },
  { name: "Cholesterol + HbA1c", why: "Cardiovascular risk rises as oestrogen declines", flag: "LDL tends to rise in perimenopause" },
  { name: "DEXA scan referral", why: "Bone density baseline; especially important if over 45", timing: "Discuss with GP if you have risk factors or consider HRT" },
];

export const SYMPTOMS_LIST = [
  "Hot flashes", "Night sweats", "Brain fog", "Joint pain",
  "Fatigue", "Heart palpitations", "Vaginal dryness", "Headaches",
  "Bloating", "Weight changes", "Skin changes", "Hair thinning",
  "Dry eyes", "Tinnitus", "Low libido", "Urinary urgency",
];

export const SCORE_COLOURS: Record<ScoreLevel, { bg: string; text: string; label: string }> = {
  mild:        { bg: "#f5e6ea", text: "#593254", label: "Mild" },
  moderate:    { bg: "#fde8d8", text: "#a05030", label: "Moderate" },
  significant: { bg: "#fde0e0", text: "#c04040", label: "Significant" },
  severe:      { bg: "#e8d4e6", text: "#593254", label: "Severe" },
};

export function getScoreLevel(score: number): ScoreLevel {
  if (score <= 25) return "mild";
  if (score <= 50) return "moderate";
  if (score <= 75) return "significant";
  return "severe";
}

export function calcPeriScore(log: Partial<DailyLog>): number {
  const v = (log.hotFlashes ?? 0) * 4 + (log.nightSweats ?? 0) * 6;
  const c = ((log.brainFog ?? 0) + (log.anxiety ?? 0) + (5 - (log.mood ?? 3))) * 3;
  const p = (5 - (log.sleep ?? 3)) * 5 + (log.symptoms?.length ?? 0) * 2;
  return Math.min(100, Math.round(v + c + p));
}

// Mock sparkline data for demo
export const MOCK_SCORES = [62, 58, 71, 65, 54, 48, 55, 63, 59, 52, 47, 50, 44, 48];
