# Periwell — Hormonal Health Companion

> "Know where you are. Understand what helps. Connect with people who get it."

A full-stack perimenopause health app built with Next.js 14, ready to deploy to Vercel in under 5 minutes.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Vercel-native, fast, SEO-ready |
| Styling | Tailwind CSS | Utility-first, design-token friendly |
| Animation | Framer Motion | Spring-physics micro-interactions |
| Charts | Recharts | Lightweight, responsive |
| Icons | Lucide React | Clean, consistent |
| Fonts | Cormorant Garamond + Outfit + DM Mono | Editorial warmth without clinical sterility |
| Deployment | Vercel | Zero-config, EU region (lhr1) |

---

## Project structure

```
periwell/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, font loading, metadata
│   │   └── page.tsx            # Main app shell + bottom navigation
│   ├── components/
│   │   ├── ui/
│   │   │   └── primitives.tsx  # Card, Pill, ScaleSlider, ScoreRing, Toast, etc.
│   │   └── features/
│   │       ├── TrackerFeature.tsx    # Daily check-in + Peri Score + sparkline
│   │       ├── JourneyFeature.tsx    # Stage assessment + hormonal timeline
│   │       ├── SupportFeature.tsx    # Supplements, medication, blood tests
│   │       ├── CommunityFeature.tsx  # Anonymous community posts + topics
│   │       └── LearnFeature.tsx      # Privacy, GDPR consent, data rights
│   ├── lib/
│   │   └── data.ts             # All types, static data, score calculation
│   └── styles/
│       └── globals.css         # Fonts, CSS variables, micro-interaction utilities
├── vercel.json                 # Deployment config, security headers, EU region
├── tailwind.config.ts          # Custom colour palette + font families
├── next.config.mjs
├── tsconfig.json
└── package.json
```

---

## Deploy to Vercel — 3 methods

### Method 1: GitHub (recommended, 2 minutes)

1. Create a new GitHub repo and push this code:
   ```bash
   git init
   git add .
   git commit -m "Initial Periwell commit"
   git remote add origin https://github.com/YOUR_USERNAME/periwell.git
   git push -u origin main
   ```

2. Go to [vercel.com/new](https://vercel.com/new)

3. Import your GitHub repo

4. Vercel auto-detects Next.js. Click **Deploy**.

5. Done. Your app is live at `https://periwell.vercel.app`

---

### Method 2: Vercel CLI (fastest)

```bash
# Install Vercel CLI
npm i -g vercel

# From the periwell/ directory
cd periwell
vercel

# Follow prompts:
# Set up and deploy? → Y
# Which scope? → your account
# Link to existing project? → N
# Project name → periwell
# Directory → ./
# Override settings? → N

# Production deploy
vercel --prod
```

---

### Method 3: Drag and drop (no CLI needed)

1. Build the project locally:
   ```bash
   npm install
   npm run build
   ```

2. Go to [vercel.com/new](https://vercel.com/new)

3. Drag the entire `periwell/` folder into the upload zone

4. Click **Deploy**

---

## Local development

```bash
# Install dependencies
npm install

# Start dev server (opens at http://localhost:3000)
npm run dev

# Type check
npx tsc --noEmit

# Production build test
npm run build && npm start
```

---

## Environment variables (for production features)

Create a `.env.local` file for the real backend:

```env
# Supabase (database + auth)
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Anthropic (AI companion)
ANTHROPIC_API_KEY=sk-ant-...

# App
NEXT_PUBLIC_APP_URL=https://periwell.vercel.app
```

Add these in Vercel dashboard → Project → Settings → Environment Variables.

---

## Vercel configuration

The `vercel.json` configures:
- **Region**: `lhr1` (London) — EU data residency for GDPR compliance
- **Security headers**: X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- **Build**: standard Next.js build pipeline

---

## Compliance notes

| Standard | Status | Implementation |
|---|---|---|
| GDPR | Ready | EU region, consent UI, data rights screen |
| HIPAA | Roadmap | Requires Supabase BAA + dedicated infrastructure |
| Multi-tenant | Ready | Supabase RLS schema prepared in `data.ts` |
| AES-256 | Supabase default | Enabled at rest automatically |

---

## Adding the real backend (Supabase)

```bash
npm install @supabase/supabase-js @supabase/ssr
```

Create `src/lib/supabase.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr'

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

Run the schema SQL in your Supabase dashboard:
```sql
-- Enable RLS on all tables
CREATE TABLE cycle_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  log_date date NOT NULL,
  hot_flashes int DEFAULT 0,
  night_sweats int DEFAULT 0,
  brain_fog int DEFAULT 0,
  anxiety int DEFAULT 0,
  mood int DEFAULT 3,
  sleep int DEFAULT 3,
  symptoms text[] DEFAULT '{}',
  cycle_status text DEFAULT 'none',
  peri_score int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE cycle_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own logs" ON cycle_logs
  FOR ALL USING (auth.uid() = user_id);

CREATE TABLE stage_assessments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  assessed_at timestamptz DEFAULT now(),
  stage int CHECK (stage BETWEEN 1 AND 5),
  quiz_answers int[],
  triggered_by text DEFAULT 'manual'
);

ALTER TABLE stage_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own assessments" ON stage_assessments
  FOR ALL USING (auth.uid() = user_id);

CREATE TABLE research_consent (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users UNIQUE NOT NULL,
  periwell_ml boolean DEFAULT false,
  academic boolean DEFAULT false,
  eu_commission boolean DEFAULT false,
  consented_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE research_consent ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own consent" ON research_consent
  FOR ALL USING (auth.uid() = user_id);
```

---

## Design system quick reference

```
Colours:
  terra-600  #c4694a  Primary CTAs, active states, tracker
  plum-600   #6b4e8a  Journey, stage assessment
  sage-600   #6b8f71  Community, success states, data sharing
  warm-900   #2a2320  Primary text
  warm-50    #faf8f5  App background

Fonts:
  font-display  Cormorant Garamond  Headings, section titles
  font-body     Outfit              All UI text
  font-mono     DM Mono             Scores, numbers, dates

Motion:
  Spring: stiffness 340–400, damping 24–32
  Haptic tap: scale(0.96) on active
  Page transitions: opacity + y(14px) fade-up
```

---

## What's built (this MVP)

- [x] Daily symptom check-in (4-step modal, full symptom library)
- [x] Peri Score with 14-day sparkline (Recharts)
- [x] AI companion insight card
- [x] Hormonal stage assessment (5-stage STRAW+10 quiz)
- [x] Interactive stage timeline with transition signals
- [x] GP prep report trigger
- [x] Supplements guide with evidence grades + accordions
- [x] Medication overview (HRT types, non-hormonal options)
- [x] Blood test checklist with GP report export
- [x] Anonymous community posts with topic filters + likes
- [x] GDPR consent UI with per-institution toggles
- [x] Data rights screen
- [x] Security headers via vercel.json
- [x] EU region deployment

## Next sprint

- [ ] Supabase auth + real data persistence
- [ ] Claude API integration for AI companion
- [ ] PDF generation for GP report (react-pdf)
- [ ] Push notifications for daily check-in reminder
- [ ] Biomarker manual logging screen
- [ ] Onboarding flow (first-time user experience)
