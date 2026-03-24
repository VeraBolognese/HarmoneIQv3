"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, EvidenceBadge, SectionHead, Pill, Toast } from "@/components/ui/primitives";
import { useDB } from "@/contexts/DBContext";
import { AlertCircle, ChevronDown, ExternalLink } from "lucide-react";

type TabId = "supplements" | "medication" | "tests";
const TABS: { id: TabId; label: string }[] = [
  { id: "supplements", label: "Supplements" },
  { id: "medication", label: "Medication" },
  { id: "tests", label: "Tests" },
];

const CATEGORIES = ["All", "vasomotor", "sleep", "mood", "cognition", "bone", "general"] as const;
type Cat = typeof CATEGORIES[number];

const RICH_SUPPLEMENTS = [
  {
    name: "Magnesium glycinate",
    benefit: "Sleep, anxiety, muscle cramps, headaches",
    evidence: "A" as const,
    dose: "300–400mg before bed",
    category: "sleep" as const,
    fullDescription: "Magnesium is involved in over 300 enzymatic reactions in the body, including regulation of the nervous system and muscle function. The glycinate form has superior bioavailability and is gentler on the stomach than oxide or citrate forms. In perimenopause, magnesium levels often drop as oestrogen declines, contributing to sleep disruption, muscle cramps, anxiety, and the headaches many people experience. A 2022 systematic review in Nutrients found significant improvements in sleep quality with magnesium supplementation. It also supports bone density by facilitating calcium absorption — particularly important as bone loss accelerates in perimenopause.",
    cautions: "Can cause loose stools at high doses. Avoid if you have kidney disease. May interact with antibiotics and bisphosphonates — take 2 hours apart.",
    articles: [
      { title: "Magnesium and sleep quality — systematic review (2022)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8996025/" },
      { title: "Magnesium in bone health and menopause (MDPI)", url: "https://www.mdpi.com/2072-6643/13/2/476" },
    ],
  },
  {
    name: "Vitamin D3 + K2",
    benefit: "Bone density, mood, immune function, cardiovascular",
    evidence: "A" as const,
    dose: "2000–4000 IU D3 with 100mcg K2 daily",
    category: "bone" as const,
    fullDescription: "Vitamin D deficiency is extremely common in the UK (over 40% of adults) and worsens dramatically during perimenopause and menopause when oestrogen-mediated calcium absorption declines. D3 is the most bioavailable form. Vitamin K2 (as MK-7) is essential alongside D3 — it directs calcium into bones and teeth rather than into arterial walls, reducing cardiovascular calcification risk. This combination is particularly critical in perimenopause because bone loss accelerates significantly in the 5–10 years around menopause — up to 20% of bone density can be lost during this window. Adequate D3 also supports mood, immune function, and reduces hot flash severity in some studies.",
    cautions: "Fat-soluble — take with a meal containing fat. High doses (>10,000 IU D3 daily) can cause toxicity. Get your 25-OH Vitamin D level tested before supplementing at high doses.",
    articles: [
      { title: "Vitamin D and menopause — a narrative review (2023)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10171246/" },
      { title: "Vitamin K2 and bone health (Osteoporosis Int.)", url: "https://link.springer.com/article/10.1007/s00198-006-0068-x" },
    ],
  },
  {
    name: "Omega-3 (DHA/EPA)",
    benefit: "Brain fog, cardiovascular, mood, hot flash reduction",
    evidence: "B" as const,
    dose: "2g combined DHA+EPA daily with food",
    category: "cognition" as const,
    fullDescription: "Omega-3 fatty acids — particularly EPA and DHA from fish oil or algae — provide significant multi-system benefits during perimenopause. Cardiovascular disease risk rises sharply as oestrogen declines, and EPA/DHA reduce triglycerides, lower inflammation, and support arterial flexibility. For brain health, DHA is the primary structural fat in neuronal membranes and is essential for neurotransmitter function — directly relevant to the brain fog, word-finding difficulties, and memory lapses many people experience in peri. A 2021 meta-analysis found omega-3 supplementation significantly reduced hot flash frequency and severity. Look for products with >500mg EPA+DHA per capsule and third-party purity testing.",
    cautions: "May have mild blood-thinning effect — discuss with GP if taking anticoagulants. Can cause fishy aftertaste — freeze capsules to reduce this. Choose algae-based omega-3 if vegetarian.",
    articles: [
      { title: "Omega-3 and hot flash frequency — meta-analysis (2021)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8002408/" },
      { title: "EPA/DHA and cardiovascular risk in menopause (Menopause journal)", url: "https://pubmed.ncbi.nlm.nih.gov/27078501/" },
    ],
  },
  {
    name: "Ashwagandha (KSM-66)",
    benefit: "Cortisol, anxiety, fatigue, thyroid balance",
    evidence: "B" as const,
    dose: "300–600mg of KSM-66 extract daily",
    category: "mood" as const,
    fullDescription: "Ashwagandha is an adaptogen — a class of herbs that help the body respond more effectively to stress by modulating the HPA (hypothalamic-pituitary-adrenal) axis. During perimenopause, cortisol dysregulation is common because the adrenal glands take on increasing hormonal production as ovarian function declines. Elevated cortisol worsens sleep, exacerbates anxiety, promotes central weight gain, and disrupts thyroid function. KSM-66 is the most clinically studied and bioavailable ashwagandha extract. A 2019 RCT in Medicine found KSM-66 significantly reduced cortisol, anxiety and stress scores, and improved sleep quality in adults with chronic stress. Some evidence suggests mild thyroid-stimulating effects — beneficial if you have subclinical hypothyroid, but monitor if you have hyperthyroidism.",
    cautions: "Avoid in pregnancy. May interact with thyroid medication, immunosuppressants, and sedatives. Start low and increase gradually. Discontinue if you experience GI upset.",
    articles: [
      { title: "KSM-66 ashwagandha RCT — stress and anxiety (2019)", url: "https://pubmed.ncbi.nlm.nih.gov/31728244/" },
      { title: "Ashwagandha in menopause — clinical study (2021)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8462692/" },
    ],
  },
  {
    name: "Black cohosh (Remifemin)",
    benefit: "Hot flashes, night sweats, vasomotor symptoms",
    evidence: "B" as const,
    dose: "20–40mg standardised extract twice daily",
    category: "vasomotor" as const,
    fullDescription: "Black cohosh is one of the most studied herbal alternatives to HRT for vasomotor symptoms, and is recommended by the British Menopause Society as a first-line non-hormonal option. The Remifemin brand uses isopropanolic extract and has the most clinical evidence. A 2010 Cochrane Review found modest but consistent benefit for hot flash frequency and severity. Importantly, despite early concerns, black cohosh does not appear to have oestrogen-like effects — making it potentially suitable for those with hormone-sensitive conditions (though always discuss with a specialist). It works via central serotonin and dopamine pathways rather than oestrogen receptors. Effects typically emerge after 4–8 weeks of consistent use.",
    cautions: "Rare reports of liver toxicity — do not use if you have liver disease. Discontinue if you develop jaundice. Not recommended in hormone-sensitive cancers unless cleared by your oncologist. Do not exceed recommended dose.",
    note: "Avoid with liver conditions. Discuss with oncologist if you have had hormone-sensitive cancer.",
    articles: [
      { title: "Black cohosh for menopausal symptoms — Cochrane Review", url: "https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD007244.pub2/full" },
      { title: "British Menopause Society — non-hormonal options", url: "https://thebms.org.uk/publications/tools-for-clinicians/non-hormonal-management-of-menopause/" },
    ],
  },
  {
    name: "Lion's mane mushroom",
    benefit: "Cognitive function, brain fog, neuroprotection",
    evidence: "C" as const,
    dose: "500–1000mg daily (standardised extract)",
    category: "cognition" as const,
    fullDescription: "Lion's mane (Hericium erinaceus) contains compounds called hericenones and erinacines that stimulate Nerve Growth Factor (NGF) synthesis — a protein essential for the growth, maintenance, and survival of neurons. This mechanism makes it uniquely interesting for perimenopause-related cognitive symptoms. As oestrogen declines, NGF levels drop in the brain, which may contribute to the brain fog, word-finding difficulties, and memory lapses many people experience. A 2019 pilot RCT in Menopause found improvements in cognitive function and reduced anxiety in menopausal women taking lion's mane. The evidence base is still growing but the safety profile is excellent and the mechanism is biologically plausible.",
    cautions: "Generally very well tolerated. Rare cases of allergic reaction (especially in people with mushroom allergies). May enhance effects of anticoagulants. Choose products standardised for beta-glucan content.",
    articles: [
      { title: "Lion's mane and cognitive function in menopause (2019 RCT)", url: "https://pubmed.ncbi.nlm.nih.gov/31413233/" },
      { title: "Hericium erinaceus — neuroprotective review (2020)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7283924/" },
    ],
  },
  {
    name: "Probiotics (multi-strain)",
    benefit: "Gut health, oestrogen metabolism, mood, immunity",
    evidence: "B" as const,
    dose: "10–50 billion CFU multi-strain daily",
    category: "general" as const,
    fullDescription: "The gut microbiome plays a surprisingly central role in perimenopause through what is called the 'oestrobolome' — the collection of gut bacteria that metabolise oestrogen. A healthy oestrobolome activates oestrogen for reabsorption and reuse; a disrupted one degrades oestrogen too rapidly, worsening the oestrogen decline of perimenopause. Additionally, the gut-brain axis means gut dysbiosis directly affects mood, anxiety, and cognitive function. During perimenopause, changes in gut bacteria composition are well-documented. Multi-strain probiotics containing Lactobacillus and Bifidobacterium species have shown benefits for vaginal microbiome health, inflammation, and menopausal symptoms. Look for products with guaranteed live cultures at point of consumption, not just manufacture.",
    cautions: "Generally very safe. Those who are immunocompromised should consult their GP before starting probiotics. Refrigerated products are not necessarily better — check strain stability.",
    articles: [
      { title: "The oestrobolome and menopause — review (2021)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8425854/" },
      { title: "Probiotics and menopausal symptoms — systematic review", url: "https://pubmed.ncbi.nlm.nih.gov/33671912/" },
    ],
  },
];

const RICH_MEDICATIONS = [
  {
    group: "Hormone Replacement Therapy (HRT)",
    colour: "#f7e9e6",
    borderColour: "#ddbcc3",
    intro: "HRT is the most effective treatment for perimenopausal symptoms and is recommended as first-line treatment by NICE (2024) and the British Menopause Society for those without contraindications. Modern body-identical HRT carries a substantially better risk profile than the older synthetic formulations studied in the controversial Women's Health Initiative trial.",
    options: [
      {
        name: "Transdermal oestrogen (patch, gel, spray)",
        description: "Applied to the skin, transdermal oestrogen bypasses the liver — making it safer than oral forms, with no increased risk of blood clots (VTE). Patches (e.g. Estradot, Evorel) are changed twice weekly. Gels (e.g. Oestrogel, Sandrena) are applied daily to the thigh or arm. Sprays (Lenzetto) apply to the inner arm. All deliver 17β-oestradiol — the body-identical form of oestrogen. For most people, transdermal is now the preferred route.",
        forWhom: "First choice for most people, especially those with cardiovascular risk factors, migraines, or previous clots.",
        article: { title: "NICE guideline NG23 — Menopause: diagnosis and management", url: "https://www.nice.org.uk/guidance/ng23" },
      },
      {
        name: "Progesterone (Utrogestan) or Mirena coil",
        description: "Anyone with a uterus taking oestrogen must also take progesterone to protect the womb lining. Utrogestan (micronised progesterone) is body-identical and has a better side-effect profile than older synthetic progestins — it can actually improve sleep. It is taken orally or vaginally. The Mirena coil releases levonorgestrel locally in the uterus and counts as the progesterone component of HRT — a popular option as it also reduces heavy periods which are common in perimenopause.",
        forWhom: "Required if you have a uterus. Not needed after hysterectomy.",
        article: { title: "Progesterone in menopausal HRT — BMS position statement", url: "https://thebms.org.uk/publications/consensus-statements/use-of-progesterone/" },
      },
      {
        name: "Testosterone gel (off-label)",
        description: "Testosterone declines during perimenopause independently of oestrogen, contributing to low libido, fatigue, poor concentration, and reduced muscle mass. Testosterone gel (e.g. AndroFeme, or men's Testogel at low doses) is increasingly prescribed for women. It is currently off-label in the UK/EU but has a strong evidence base and is endorsed by the British Menopause Society. Most people applying a very small daily amount to the thigh or abdomen report significant improvements in libido and energy within 3–6 months.",
        forWhom: "Consider if you have low libido, fatigue, or cognitive symptoms not fully resolved by oestrogen. Requires regular testosterone level monitoring.",
        article: { title: "Testosterone for women — BMS consensus statement 2023", url: "https://thebms.org.uk/publications/consensus-statements/testosterone-replacement-in-menopause/" },
      },
      {
        name: "Local oestrogen (pessary, cream, ring)",
        description: "Vaginal oestrogen targets local tissues only — the vaginal wall, vulva, and lower urinary tract — with minimal systemic absorption. It is safe for virtually everyone, including those with hormone-sensitive cancers (check with your oncologist). Available as pessaries (Vagifem, Imvaggis), creams (Gynest, Ovestin), or a ring (Estring) changed every 3 months. It directly reverses vaginal dryness, painful sex, urinary urgency, and recurrent UTIs — all of which worsen in perimenopause and menopause.",
        forWhom: "Safe for virtually everyone. Can be used alongside systemic HRT or as standalone treatment for localised symptoms.",
        article: { title: "Vaginal oestrogen safety — Menopause journal 2022", url: "https://pubmed.ncbi.nlm.nih.gov/35583434/" },
      },
    ],
  },
  {
    group: "Non-hormonal prescription options",
    colour: "#f5eef4",
    borderColour: "#c4a0b8",
    intro: "For those who cannot or choose not to use HRT, several prescription alternatives have evidence for specific symptoms. These are particularly relevant for hot flashes, mood, and sleep.",
    options: [
      {
        name: "SSRIs/SNRIs (venlafaxine, escitalopram, paroxetine)",
        description: "Certain antidepressants — particularly venlafaxine (SNRI) and escitalopram (SSRI) — reduce hot flash frequency and severity by 40–60% through central serotonin/norepinephrine modulation. They also help with the anxiety, irritability, and low mood that frequently accompany perimenopause. Paroxetine is the only FDA-approved non-hormonal treatment specifically for menopausal hot flashes (as Brisdelle). Important: paroxetine significantly inhibits the enzyme that activates tamoxifen — avoid this combination in breast cancer patients taking tamoxifen.",
        forWhom: "When HRT is contraindicated or declined. Particularly useful when mood symptoms coexist with vasomotor symptoms.",
        article: { title: "Non-hormonal management of menopause — Lancet 2022", url: "https://www.thelancet.com/journals/lancet/article/PIIS0140-6736(22)00876-5/fulltext" },
      },
      {
        name: "Fezolinetant (Veoza)",
        description: "Fezolinetant is a novel NK3 receptor antagonist that targets the specific neural pathway responsible for generating hot flashes — the KNDy neurons in the hypothalamus. It received MHRA approval in the UK in 2023 and is the first non-hormonal treatment specifically designed to address the neurological mechanism of hot flashes rather than compensating for hormone loss. Clinical trials (SKYLIGHT programme) showed 65% reduction in hot flash frequency versus placebo after 12 weeks. It does not affect hormones and has no hormonal side effects.",
        forWhom: "First choice non-hormonal option for moderate-severe vasomotor symptoms. Suitable when HRT is contraindicated.",
        article: { title: "Fezolinetant SKYLIGHT trial results — NEJM 2023", url: "https://www.nejm.org/doi/full/10.1056/NEJMoa2207261" },
      },
      {
        name: "Gabapentin / pregabalin",
        description: "Originally developed as anticonvulsants, gabapentin and pregabalin reduce hot flash frequency by approximately 45% and are particularly effective for night sweats disrupting sleep. They work by modulating calcium channels in neurons involved in temperature regulation. The sleep benefit can be significant. Side effects include dizziness and drowsiness, particularly at the start — usually dosing at bedtime only mitigates this.",
        forWhom: "Useful when sleep disruption from night sweats is the primary concern. Often used at low dose at night only.",
        article: { title: "Gabapentin for menopausal hot flashes — Cochrane 2021", url: "https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD012911.pub2/full" },
      },
    ],
  },
];

const TESTS_WITH_RESULTS = [
  { name: "FSH (follicle stimulating hormone)", why: "Rises in perimenopause. >10 IU/L may suggest peri; >25 consistent with late peri.", timing: "Day 3 of cycle for most accurate result" },
  { name: "Oestradiol (E2)", why: "Primary oestrogen. Fluctuates widely in peri. Levels <100 pmol/L often associated with symptoms.", timing: "Day 3, or any time in late peri" },
  { name: "AMH (anti-Müllerian hormone)", why: "Best marker of ovarian reserve. More stable than FSH. Declining AMH predicts proximity to final period." },
  { name: "TSH (thyroid stimulating hormone)", why: "Thyroid symptoms overlap heavily with perimenopause. Abnormal TSH may explain fatigue, weight gain, and mood changes." },
  { name: "Testosterone (total + free)", why: "Affects libido, energy, cognition and muscle mass. Often low in perimenopause but rarely tested routinely." },
  { name: "Full blood count + ferritin", why: "Iron-deficiency anaemia is common with heavy peri bleeding. Ferritin <30 mcg/L causes fatigue even without anaemia." },
  { name: "Cholesterol + HbA1c", why: "Cardiovascular risk rises as oestrogen declines. LDL tends to rise in perimenopause." },
  { name: "DEXA scan referral", why: "Bone density baseline. Important if over 45 with risk factors, or considering HRT decision." },
];

export default function SupportFeature() {
  const { checkedTests, setCheckedTests } = useDB();
  const [tab, setTab] = useState<TabId>("supplements");
  const [catFilter, setCatFilter] = useState<Cat>("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [showToast, setShowToast] = useState(false);

  const showMsg = (msg: string) => { setToast(msg); setShowToast(true); setTimeout(() => setShowToast(false), 3000); };

  const filtered = catFilter === "All" ? RICH_SUPPLEMENTS : RICH_SUPPLEMENTS.filter(s => s.category === catFilter);

  const toggleTest = (name: string) => {
    const next = checkedTests.includes(name) ? checkedTests.filter(t => t !== name) : [...checkedTests, name];
    setCheckedTests(next);
  };

  return (
    <div className="space-y-5 stagger-children">
      <SectionHead title="Supplements, medication & tests" subtitle="Evidence-based guidance matched to your symptoms" />

      <div className="flex gap-2 p-1 rounded-2xl" style={{ background: "#edd5d0" }}>
        {TABS.map(t => (
          <motion.button key={t.id} onClick={() => setTab(t.id)} whileTap={{ scale: 0.96 }}
            className="flex-1 py-2 rounded-xl text-sm font-medium font-body transition-all relative">
            {tab === t.id && <motion.div layoutId="supportTab" className="absolute inset-0 bg-white rounded-xl shadow-sm" />}
            <span className="relative z-10" style={{ color: tab === t.id ? "#593254" : "#9a7090" }}>{t.label}</span>
          </motion.button>
        ))}
      </div>

      <div className="flex gap-2 p-3 rounded-2xl border" style={{ background: "#fdf5f5", borderColor: "#ddbcc3" }}>
        <AlertCircle size={14} style={{ color: "#9a7090", flexShrink: 0, marginTop: 1 }} />
        <p className="text-xs font-body leading-relaxed" style={{ color: "#9a7090" }}>All content is educational only. Speak to your GP or gynaecologist before starting any supplement or medication.</p>
      </div>

      <AnimatePresence mode="wait">

        {tab === "supplements" && (
          <motion.div key="supp" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(c => (
                <Pill key={c} label={c === "All" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
                  selected={catFilter === c} onClick={() => setCatFilter(c)} colour="terra" />
              ))}
            </div>
            {filtered.map(s => {
              const open = expanded === s.name;
              return (
                <Card key={s.name} className="overflow-hidden">
                  <button className="w-full text-left p-4 press-scale" onClick={() => setExpanded(open ? null : s.name)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold font-body" style={{ color: "#593254" }}>{s.name}</span>
                          <EvidenceBadge grade={s.evidence} />
                        </div>
                        <p className="text-xs font-body" style={{ color: "#9a7090" }}>{s.benefit}</p>
                        <p className="text-xs font-body mt-1" style={{ color: "#c4a0b8" }}>Dose: {s.dose}</p>
                      </div>
                      <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                        <ChevronDown size={16} style={{ color: "#9a7090" }} className="mt-0.5 flex-shrink-0" />
                      </motion.div>
                    </div>
                  </button>
                  <AnimatePresence>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                        <div className="px-4 pb-4 pt-1 space-y-3 border-t" style={{ borderColor: "#f2dbd6" }}>
                          <p className="text-sm font-body leading-relaxed" style={{ color: "#593254" }}>{s.fullDescription}</p>
                          {s.cautions && (
                            <div className="flex gap-2 p-3 rounded-xl" style={{ background: "#fdf5f5" }}>
                              <AlertCircle size={13} style={{ color: "#f27373", flexShrink: 0, marginTop: 1 }} />
                              <p className="text-xs font-body leading-relaxed" style={{ color: "#7a5070" }}><strong>Cautions:</strong> {s.cautions}</p>
                            </div>
                          )}
                          <div className="space-y-1.5">
                            <p className="text-xs font-medium font-body" style={{ color: "#9a7090" }}>Medical references</p>
                            {s.articles.map(a => (
                              <a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-xs font-body hover:underline"
                                style={{ color: "#f27373" }}>
                                <ExternalLink size={11} />
                                {a.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              );
            })}
          </motion.div>
        )}

        {tab === "medication" && (
          <motion.div key="med" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {RICH_MEDICATIONS.map(group => (
              <div key={group.group}>
                <h3 className="font-display text-lg font-semibold mb-2" style={{ color: "#593254" }}>{group.group}</h3>
                <p className="text-sm font-body leading-relaxed mb-3" style={{ color: "#7a5070" }}>{group.intro}</p>
                <div className="space-y-3">
                  {group.options.map(opt => {
                    const open = expanded === opt.name;
                    return (
                      <Card key={opt.name} className="overflow-hidden" style={{ borderColor: group.borderColour }}>
                        <button className="w-full text-left p-4 press-scale" onClick={() => setExpanded(open ? null : opt.name)}>
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-medium font-body" style={{ color: "#593254" }}>{opt.name}</span>
                            <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                              <ChevronDown size={16} style={{ color: "#9a7090" }} />
                            </motion.div>
                          </div>
                          <p className="text-xs font-body mt-1" style={{ color: "#9a7090" }}>{opt.forWhom}</p>
                        </button>
                        <AnimatePresence>
                          {open && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                              <div className="px-4 pb-4 pt-1 space-y-3 border-t" style={{ borderColor: "#f2dbd6" }}>
                                <p className="text-sm font-body leading-relaxed" style={{ color: "#593254" }}>{opt.description}</p>
                                <a href={opt.article.url} target="_blank" rel="noopener noreferrer"
                                  className="flex items-center gap-1.5 text-xs font-body hover:underline"
                                  style={{ color: "#f27373" }}>
                                  <ExternalLink size={11} /> {opt.article.title}
                                </a>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {tab === "tests" && (
          <motion.div key="tests" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
            <p className="text-sm font-body" style={{ color: "#7a5070" }}>Tick any tests to add them to your GP prep report. Use the Journey tab to log your actual results.</p>
            {TESTS_WITH_RESULTS.map(test => {
              const checked = checkedTests.includes(test.name);
              const open = expanded === test.name;
              return (
                <Card key={test.name} className="overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleTest(test.name)}
                        className="w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all"
                        style={{ borderColor: checked ? "#f27373" : "#ddbcc3", background: checked ? "#f27373" : "transparent" }}>
                        {checked && <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </motion.svg>}
                      </motion.button>
                      <div className="flex-1">
                        <button className="text-left w-full" onClick={() => setExpanded(open ? null : test.name)}>
                          <p className="text-sm font-medium font-body" style={{ color: "#593254" }}>{test.name}</p>
                          <p className="text-xs font-body mt-0.5" style={{ color: "#9a7090" }}>{test.why}</p>
                        </button>
                      </div>
                      <motion.button animate={{ rotate: open ? 180 : 0 }} onClick={() => setExpanded(open ? null : test.name)}>
                        <ChevronDown size={14} style={{ color: "#9a7090" }} />
                      </motion.button>
                    </div>
                  </div>
                  <AnimatePresence>
                    {open && test.timing && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                        <div className="px-4 pb-4 border-t pt-3" style={{ borderColor: "#f2dbd6" }}>
                          <p className="text-xs font-body" style={{ color: "#7a5070" }}><strong>Best timing:</strong> {test.timing}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              );
            })}
            {checkedTests.length > 0 && (
              <div className="p-4 rounded-2xl border" style={{ background: "#f7e9e6", borderColor: "#ddbcc3" }}>
                <p className="text-xs font-medium font-body" style={{ color: "#593254" }}>{checkedTests.length} test{checkedTests.length > 1 ? "s" : ""} added to your GP report</p>
                <p className="text-xs font-body mt-0.5" style={{ color: "#9a7090" }}>Go to Journey → Download GP Report to generate the full document</p>
              </div>
            )}
          </motion.div>
        )}

      </AnimatePresence>
      <Toast message={toast} visible={showToast} />
    </div>
  );
}
