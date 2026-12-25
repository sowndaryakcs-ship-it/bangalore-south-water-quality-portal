import React, { useState, useEffect } from 'react';
import {
  Droplets,
  FlaskConical,
  ShieldCheck,
  Recycle,
  Wrench,
  CloudRain,
  Gauge,
  Sparkles,
  CheckCircle2,
  PlayCircle,
  ExternalLink,
  Languages,
} from 'lucide-react';
import {
  PARAMETER_REFERENCES,
  WATER_SAFETY_TIPS,
} from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';

const DAILY_USAGE_BENCHMARKS = [
  {
    id: 'bathing',
    litres: 55,
    pct: 41,
    label: { en: 'Bathing & Personal Hygiene', kn: 'ಸ್ನಾನ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಚ್ಛತೆ' },
    tip: { en: 'Bucket bath uses ~18–20 L vs 60+ L for a 10-min shower.', kn: 'ಬಕೆಟ್ ಸ್ನಾನ ~18–20 ಲೀ. ಬಳಸುತ್ತದೆ; 10 ನಿಮಿಷದ ಶವರ್ 60+ ಲೀ. ವ್ಯರ್ಥ ಮಾಡುತ್ತದೆ.' },
  },
  {
    id: 'flushing',
    litres: 30,
    pct: 22,
    label: { en: 'Toilet Flushing', kn: 'ಶೌಚಾಲಯ ಫ್ಲಶ್' },
    tip: { en: 'Use dual-flush (3L/6L) cisterns and check silently leaking flush valves.', kn: 'ಡ್ಯುಯಲ್-ಫ್ಲಶ್ (3L/6L) ಬಳಸಿ ಮತ್ತು ಸದ್ದಿಲ್ಲದೆ ಸೋರುವ ಫ್ಲಶ್ ವಾಲ್ವ್ ಪರಿಶೀಲಿಸಿ.' },
  },
  {
    id: 'laundry',
    litres: 20,
    pct: 15,
    label: { en: 'Laundry & Washing Clothes', kn: 'ಬಟ್ಟೆ ತೊಳೆಯುವುದು' },
    tip: { en: 'Run washing machines only on full loads to cut water use by 30%.', kn: 'ವಾಷಿಂಗ್ ಮೆಷಿನ್ ಪೂರ್ಣ ಲೋಡ್ ಇದ್ದಾಗ ಮಾತ್ರ ಬಳಸಿ 30% ನೀರು ಉಳಿಸಿ.' },
  },
  {
    id: 'kitchen',
    litres: 15,
    pct: 11,
    label: { en: 'Utensils & Kitchen Cleaning', kn: 'ಪಾತ್ರೆ ಮತ್ತು ಅಡುಗೆಮನೆ ಸ್ವಚ್ಛತೆ' },
    tip: { en: 'Soak vessels in a tub instead of scrubbing under a running tap.', kn: 'ಹರಿಯುವ ನಲ್ಲಿಯ ಕೆಳಗೆ ತೊಳೆಯುವ ಬದಲು ಟಬ್‌ನಲ್ಲಿ ನೆನೆಸಿ ತೊಳೆಯಿರಿ.' },
  },
  {
    id: 'drinking',
    litres: 10,
    pct: 7,
    label: { en: 'Drinking & Cooking', kn: 'ಕುಡಿಯುವುದು ಮತ್ತು ಅಡುಗೆ' },
    tip: { en: 'Collect RO reject water in a separate drum—never send it down the drain.', kn: 'RO ನಿಂದ ಹೊರಬರುವ ನೀರನ್ನು ಪ್ರತ್ಯೇಕ ಡ್ರಮ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ ಮರುಬಳಕೆ ಮಾಡಿ.' },
  },
  {
    id: 'cleaning',
    litres: 5,
    pct: 4,
    label: { en: 'Floor Mopping & Balcony', kn: 'ನೆಲ ಒರೆಸುವುದು ಮತ್ತು ಬಾಲ್ಕನಿ' },
    tip: { en: 'Use RO reject water or broom-sweep first before damp mopping.', kn: 'ನೆಲ ಒರೆಸಲು RO ತ್ಯಾಜ್ಯ ನೀರನ್ನು ಬಳಸಿ ಮತ್ತು ಹೂಸುವಾಗ ನೀರಿನ ಪೈಪ್ ಬಳಸಬೇಡಿ.' },
  },
];

const WASTAGE_PREVENTION_CARDS = [
  {
    id: 'leaks',
    icon: Wrench,
    stat: { en: 'Saves 15–45 L/day', kn: 'ದಿನಕ್ಕೆ 15–45 ಲೀ. ಉಳಿತಾಯ' },
    title: { en: 'Fix Dripping Taps & Leaking Flushes', kn: 'ತೊಟ್ಟಿಕ್ಕುವ ನಲ್ಲಿ ಮತ್ತು ಫ್ಲಶ್ ಸೋರಿಕೆ ಸರಿಪಡಿಸಿ' },
    body: {
      en: 'A single tap dripping once per second wastes over 1,000 litres a month. Replace worn washers immediately and test toilet tanks with food color for silent leaks.',
      kn: 'ಸೆಕೆಂಡಿಗೆ ಒಂದು ಹನಿ ಸೋರುವ ನಲ್ಲಿ ತಿಂಗಳಿಗೆ 1,000 ಲೀಟರ್‌ಗಿಂತ ಹೆಚ್ಚು ನೀರನ್ನು ವ್ಯರ್ಥ ಮಾಡುತ್ತದೆ. ವಾಷರ್‌ಗಳನ್ನು ತಕ್ಷಣ ಬದಲಿಸಿ.',
    },
  },
  {
    id: 'ro-reject',
    icon: Recycle,
    stat: { en: 'Reuses 2–3 L per 1 L', kn: '1 ಲೀ.ಗೆ 2–3 ಲೀ. ಮರುಬಳಕೆ' },
    title: { en: 'Reuse RO Purifier Reject Water', kn: 'RO ಫಿಲ್ಟರ್‌ನ ತ್ಯಾಜ್ಯ ನೀರನ್ನು ಮರುಬಳಕೆ ಮಾಡಿ' },
    body: {
      en: 'Domestic RO units discharge 2–3 litres of reject water for every 1 litre purified. Route the outlet pipe to a covered bucket for floor mopping, toilet flushing, or pre-rinsing utensils.',
      kn: 'ಪ್ರತಿ 1 ಲೀಟರ್ ಶುದ್ಧ ನೀರಿಗೆ RO ಯಂತ್ರ 2–3 ಲೀಟರ್ ನೀರನ್ನು ಹೊರಹಾಕುತ್ತದೆ. ಅದನ್ನು ನೆಲ ಒರೆಸಲು, ಫ್ಲಶ್ ಅಥವಾ ಪಾತ್ರೆ ತೊಳೆಯಲು ಬಳಸಿ.',
    },
  },
  {
    id: 'aerators',
    icon: Gauge,
    stat: { en: 'Cuts flow by 40–50%', kn: '40–50% ನೀರು ಕಡಿಮೆ ಬಳಕೆ' },
    title: { en: 'Install Low-Flow Tap Aerators', kn: 'ಕಡಿಮೆ ಹರಿವಿನ ಟ್ಯಾಪ್ ಏರೇಟರ್ ಅಳವಡಿಸಿ' },
    body: {
      en: 'Inexpensive mist or foam aerators mix air into the tap stream, maintaining washing pressure while cutting kitchen and bathroom basin consumption nearly in half.',
      kn: 'ಕಡಿಮೆ ವೆಚ್ಚದ ಏರೇಟರ್‌ಗಳು ನೀರಿನ ಒತ್ತಡವನ್ನು ಕಾಪಾಡಿಕೊಂಡು ಅಡುಗೆಮನೆ ಮತ್ತು ಬಾತ್‌ರೂಮ್ ನಲ್ಲಿಗಳ ಬಳಕೆಯನ್ನು ಅರ್ಧಕ್ಕೆ ಇಳಿಸುತ್ತವೆ.',
    },
  },
  {
    id: 'rwh',
    icon: CloudRain,
    stat: { en: 'Recharges South Borewells', kn: 'ದಕ್ಷಿಣ ಬೋರ್‌ವೆಲ್ ಮರುಪೂರಣ' },
    title: { en: 'Maintain Rooftop Rainwater Harvesting', kn: 'ಮೇಲ್ಛಾವಣಿ ಮಳೆನೀರು ಕೊಯ್ಲು ನಿರ್ವಹಿಸಿ' },
    body: {
      en: 'Clean rooftop filters before monsoon onset so rainwater recharges apartment borewells cleanly—diluting high South Bengaluru TDS and lowering summer tanker dependency.',
      kn: 'ಮುಂಗಾರಿಗೆ ಮುನ್ನ ಮೇಲ್ಛಾವಣಿ ಫಿಲ್ಟರ್ ಸ್ವಚ್ಛಗೊಳಿಸಿ ಮಳೆನೀರನ್ನು ಬೋರ್‌ವೆಲ್‌ಗೆ ಇಂಗಿಸಿ—ಇದರಿಂದ TDS ಕಡಿಮೆಯಾಗಿ ಬೇಸಿಗೆ ನೀರಿನ ಕೊರತೆ ತಗ್ಗುತ್ತದೆ.',
    },
  },
  {
    id: 'habits',
    icon: Droplets,
    stat: { en: 'Saves 10–15 L/person', kn: 'ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ 10–15 ಲೀ. ಉಳಿತಾಯ' },
    title: { en: 'Turn Off Taps While Brushing & Soaping', kn: 'ಹಲ್ಲುಜ್ಜುವಾಗ ಮತ್ತು ಸಾಬೂನು ಹಚ್ಚುವಾಗ ನಲ್ಲಿ ಮುಚ್ಚಿ' },
    body: {
      en: 'Leaving a tap running for 2 minutes wastes 12–18 litres of treated Cauvery water. Use a mug while brushing/shaving and wash fruits/vegetables in a bowl, then reuse that water for plants.',
      kn: '2 ನಿಮಿಷ ನಲ್ಲಿ ತೆರೆದಿಟ್ಟರೆ 12–18 ಲೀ. ನೀರು ವ್ಯರ್ಥವಾಗುತ್ತದೆ. ಹಲ್ಲುಜ್ಜಲು ಮಗ್ ಬಳಸಿ ಮತ್ತು ತರಕಾರಿ ತೊಳೆದ ನೀರನ್ನು ಗಿಡಗಳಿಗೆ ಹಾಕಿ.',
    },
  },
  {
    id: 'car-wash',
    icon: Sparkles,
    stat: { en: 'Saves 80+ L per wash', kn: 'ಪ್ರತಿ ತೊಳೆಯುವಿಕೆಗೆ 80+ ಲೀ. ಉಳಿತಾಯ' },
    title: { en: 'No Hosepipes for Vehicles or Driveways', kn: 'ವಾಹನ ಅಥವಾ ಅಂಗಳ ತೊಳೆಯಲು ಪೈಪ್ ಬಳಸಬೇಡಿ' },
    body: {
      en: 'BWSSB prohibits using potable drinking water with hosepipes for washing cars or courtyards. Use a single bucket and microfiber cloth—or dry-sweep pathways instead.',
      kn: 'ಕುಡಿಯುವ ನೀರನ್ನು ಪೈಪ್ ಮೂಲಕ ವಾಹನ ಅಥವಾ ಅಂಗಳ ತೊಳೆಯಲು ಬಳಸುವುದನ್ನು BWSSB ನಿಷೇಧಿಸಿದೆ. ಒಂದು ಬಕೆಟ್ ಮತ್ತು ಬಟ್ಟೆ ಬಳಸಿ.',
    },
  },
];

const WATER_TEST_VIDEOS = [
  {
    id: 'home-kit',
    label: {
      en: 'pH, Chlorine & Water Safety Test',
      kn: 'pH, TDS ಮತ್ತು ನೀರಿನ ಸುರಕ್ಷತೆ ಪರೀಕ್ಷೆ',
    },
    summary: {
      en: 'Step-by-step home demonstration showing how to check pH, TDS/ORP, and chlorine levels and compare readings against safe drinking water standards.',
      kn: 'ಮನೆಯಲ್ಲಿಯೇ pH, TDS ಮತ್ತು ORP ಮಟ್ಟಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ನೀರು ಕುಡಿಯಲು ಸುರಕ್ಷಿತವೇ ಎಂದು ತಿಳಿಯುವ ಪ್ರಾಯೋಗಿಕ ಕನ್ನಡ ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ.',
    },
    videos: {
      en: {
        youtubeId: 'T-r7lZHCDqo',
        channel: 'DeeIY',
        duration: '4:48',
        title: 'Easy Water Test (pH, Chlorine & More) You Can Do at Home',
      },
      kn: {
        youtubeId: 'KI5e9exls-s',
        channel: 'Drushyamrutha',
        duration: '6:12',
        title: 'ನಿಮ್ಮ ನೀರು ಕುಡಿಯಲು ಯೋಗ್ಯವಾಗಿಲ್ಲ... Water Test (TDS, ORP, pH) — ಕನ್ನಡ',
      },
    },
  },
  {
    id: 'tds-ec',
    label: {
      en: 'Digital TDS Meter Purity Test',
      kn: 'ಡಿಜಿಟಲ್ TDS ಮೀಟರ್ ಶುದ್ಧತೆ ಪರೀಕ್ಷೆ',
    },
    summary: {
      en: 'Demonstrates dipping a handheld TDS meter into tap, borewell, or RO water to measure Total Dissolved Solids (ppm) accurately.',
      kn: 'ನಲ್ಲಿ, ಬೋರ್‌ವೆಲ್ ಅಥವಾ RO ನೀರಿನಲ್ಲಿ ಹ್ಯಾಂಡ್‌ಹೆಲ್ಡ್ TDS ಪೆನ್ ಬಳಸಿ ppm ಮೌಲ್ಯವನ್ನು ನಿಖರವಾಗಿ ಅಳೆಯುವ ಕನ್ನಡ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ.',
    },
    videos: {
      en: {
        youtubeId: 'WMSBAdr4zj0',
        channel: 'Science by Gabrawy',
        duration: '3:52',
        title: 'How to Test Drinking Water Quality Using TDS & EC',
      },
      kn: {
        youtubeId: 'aase4MzBmL8',
        channel: 'Tech in Kannada',
        duration: '4:35',
        title: 'ನೀವು ಕುಡಿಯುವ ನೀರು ಎಷ್ಟು ಶುದ್ಧವಾಗಿದೆ ತಿಳಿಯಿರಿ? — TDS Pen Tester (ಕನ್ನಡ)',
      },
    },
  },
  {
    id: 'tds-field',
    label: {
      en: 'TDS Standards & Field Testing',
      kn: 'TDS ಮಾನದಂಡಗಳು ಮತ್ತು ಜಲ ಪರೀಕ್ಷೆ',
    },
    summary: {
      en: 'Covers clean sample collection, testing drinking water parameters, and interpreting safe TDS limits for household water supplies.',
      kn: 'ಕುಡಿಯುವ ನೀರಿನಲ್ಲಿ TDS ಎಂದರೇನು, ಸುರಕ್ಷಿತ ppm ಮಿತಿ ಎಷ್ಟಿರಬೇಕು ಮತ್ತು ನೀರಿನ ಮಾದರಿ ಪರೀಕ್ಷಿಸುವ ವಿಧಾನದ ಕನ್ನಡ ವಿವರಣೆ.',
    },
    videos: {
      en: {
        youtubeId: '03eqTW3gHrg',
        channel: 'Jal Jeevan Mission : Har Ghar Jal',
        duration: '3:15',
        title: 'Jal Jeevan Mission Tutorial: Water Quality Field Testing',
      },
      kn: {
        youtubeId: 'CMYfnitwdpM',
        channel: 'AquaBlaze Kannada',
        duration: '5:08',
        title: 'Drinking Water TDS Explained in Kannada | ನೀರಿನಲ್ಲಿ TDS ಎಂದರೇನು?',
      },
    },
  },
] as const;

const TESTING_STEPS = [
  {
    step: '01',
    title: { en: 'Flush Tap & Collect Clean Sample', kn: 'ನಲ್ಲಿ ಹರಿಸಿ ಶುದ್ಧ ಮಾದರಿ ಸಂಗ್ರಹಿಸಿ' },
    detail: {
      en: 'Let tap water run for 30 seconds, rinse a clear glass twice with the same water, then collect 100–200 mL.',
      kn: '30 ಸೆಕೆಂಡ್ ನೀರು ಹರಿದ ನಂತರ, ಅದೇ ನೀರಿನಿಂದ ಶುದ್ಧ ಗಾಜಿನ ಲೋಟವನ್ನು ಎರಡು ಬಾರಿ ತೊಳೆದು 100–200 mL ಮಾದರಿ ಸಂಗ್ರಹಿಸಿ.',
    },
  },
  {
    step: '02',
    title: { en: 'Check Clarity, Odor & TDS (ppm)', kn: 'ಸ್ಪಷ್ಟತೆ, ವಾಸನೆ ಮತ್ತು TDS (ppm) ಪರಿಶೀಲಿಸಿ' },
    detail: {
      en: 'Inspect against white paper for turbidity, smell for chlorine or sewage odor, and stir a TDS meter gently until stable.',
      kn: 'ಬಿಳಿ ಕಾಗದದ ಎದುರು ನೀರಿನ ಸ್ಪಷ್ಟತೆ ನೋಡಿ, ವಾಸನೆ ಗಮನಿಸಿ ಹಾಗೂ TDS ಮೀಟರ್ ಮೌಲ್ಯ ಸ್ಥಿರವಾಗುವವರೆಗೆ ನಿಧಾನವಾಗಿ ಕಲಕಿ.',
    },
  },
  {
    step: '03',
    title: { en: 'Measure pH & Residual Chlorine', kn: 'pH ಮತ್ತು ಉಳಿಕೆ ಕ್ಲೋರಿನ್ ಅಳತೆ ಮಾಡಿ' },
    detail: {
      en: 'Dip a pH/chlorine strip for 2 seconds, hold level for 15–30 seconds, and match colors under natural daylight.',
      kn: 'pH/ಕ್ಲೋರಿನ್ ಸ್ಟ್ರಿಪ್ ಅನ್ನು 2 ಸೆಕೆಂಡ್ ಅದ್ದಿ, 15–30 ಸೆಕೆಂಡ್ ಸಮತಟ್ಟಾಗಿ ಹಿಡಿದು ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ಬಣ್ಣದ ಚಾರ್ಟ್‌ಗೆ ಹೋಲಿಸಿ.',
    },
  },
  {
    step: '04',
    title: { en: 'Compare with BIS IS 10500 & Report', kn: 'BIS IS 10500 ಮಾನದಂಡದೊಂದಿಗೆ ಹೋಲಿಸಿ ವರದಿ ಮಾಡಿ' },
    detail: {
      en: 'Safe potable water stays within pH 6.5–8.5, TDS ≤ 500 mg/L, and chlorine 0.2–0.5 mg/L. Report abnormal readings immediately.',
      kn: 'ಸುರಕ್ಷಿತ ನೀರು pH 6.5–8.5, TDS ≤ 500 mg/L ಮತ್ತು ಕ್ಲೋರಿನ್ 0.2–0.5 mg/L ಒಳಗಿರಬೇಕು. ವ್ಯತ್ಯಾಸ ಕಂಡರೆ ತಕ್ಷಣ ದೂರು ದಾಖಲಿಸಿ.',
    },
  },
];

export const WaterKnowledgeHub: React.FC = () => {
  const { lang, t } = useLanguage();
  const [labImgError, setLabImgError] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState<string>(WATER_TEST_VIDEOS[0].id);
  const [videoLang, setVideoLang] = useState<'en' | 'kn'>(lang);

  useEffect(() => {
    setVideoLang(lang);
  }, [lang]);

  const activeGuide =
    WATER_TEST_VIDEOS.find((v) => v.id === selectedVideoId) ?? WATER_TEST_VIDEOS[0];
  const activeVideo = activeGuide.videos[videoLang];

  return (
    <div className="bg-[#EBF6FE]/85 backdrop-blur-[2px] border-t border-[#B7DCF4]">
      {/* 1. Basic Water Knowledge: Smart Usage & Stopping Everyday Wastage */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#0F766E]">{t.waterUsage.kicker}</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
            {t.waterUsage.heading}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#475E7B]">
            {t.waterUsage.intro}
          </p>
        </div>

        {/* Daily Household Usage Benchmark + 6 Wastage Prevention Cards */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Per-Person Daily Water Usage Breakdown (135 L/day BIS) */}
          <div className="rounded-2xl border border-[#CBE8EE] bg-[#F4FAFC] p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
              <Droplets className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
              <h3>{t.waterUsage.benchmarkTitle}</h3>
            </div>
            <p className="mt-1 text-xs text-[#475E7B]">{t.waterUsage.benchmarkSub}</p>

            <div className="mt-5 space-y-4">
              {DAILY_USAGE_BENCHMARKS.map((row) => (
                <div key={row.id}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0B1F3A]">{row.label[lang]}</span>
                    <span className="font-mono font-semibold text-[#0F766E] tabular-nums whitespace-nowrap">
                      {row.litres} {lang === 'kn' ? 'ಲೀ.' : 'L'} ({row.pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white border border-slate-200/70">
                    <div
                      className="h-full rounded-full bg-[#0D9488]"
                      style={{ width: `${row.pct * 2}%`, maxWidth: '100%' }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#475E7B]">{row.tip[lang]}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 6 High-Impact Ways to Stop Water Wastage */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
              <h3>{t.waterUsage.wastageTitle}</h3>
            </div>
            <p className="mt-1 text-xs text-[#475E7B]">{t.waterUsage.wastageSub}</p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {WASTAGE_PREVENTION_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.id}
                    className="rounded-2xl border border-slate-200/90 bg-[#F8FBFD] p-4 transition-colors hover:border-[#0D9488]/60 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F6F5] text-[#0F766E]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#0F766E]">
                        {card.stat[lang]}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-sm font-bold text-[#0B1F3A]">
                      {card.title[lang]}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475E7B]">
                      {card.body[lang]}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Practical Household Water Safety Tips & Lab Visual (Moved from About) */}
      <section className="border-t border-[#B7DCF4] bg-[#DCF0FC]/80 py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#0F766E]">{t.about.kicker}</p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] text-balance">
                  {t.about.heading}
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#475E7B]">
                  {t.about.intro}
                </p>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#0B1F3A]">
                {!labImgError ? (
                  <img
                    src="/src/assets/images/awareness_water_testing_1795094634679.jpg"
                    alt="Environmental water quality testing probe measuring a clean water sample in laboratory glass beakers"
                    referrerPolicy="no-referrer"
                    onError={() => setLabImgError(true)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] to-[#0F766E] p-6 text-white">
                    <FlaskConical className="h-12 w-12 text-[#99F6E4]" aria-hidden="true" />
                    <p className="mt-3 font-display text-base font-semibold">
                      {t.about.labFallbackTitle}
                    </p>
                    <p className="mt-1 text-xs text-[#CFF0F4]">{t.about.labFallbackSub}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1F3A]">
                <ShieldCheck className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
                <span>{t.about.tipsTitle}</span>
              </div>

              <ol className="mt-5 divide-y divide-slate-200/80 border-y border-slate-200/80 bg-white rounded-2xl px-5">
                {WATER_SAFETY_TIPS.map((tip) => (
                  <li
                    key={tip.number}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="sm:col-span-1">
                      <span className="font-mono text-sm font-semibold text-[#0F766E] tabular-nums">
                        {tip.number}.
                      </span>
                    </div>
                    <div className="sm:col-span-11">
                      <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                        {tip.title[lang]}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475E7B]">
                        {tip.detail[lang]}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 3. Video Guide: How to Test Your Drinking Water at Home (English & Kannada) */}
          <div className="mt-14 rounded-2xl border border-[#B7DCF4] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-xs font-medium text-[#0F766E]">
                  {lang === 'kn'
                    ? 'ಪ್ರಾಯೋಗಿಕ ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ · ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್'
                    : 'Step-by-Step Video Tutorial · Available in Kannada & English'}
                </p>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1F3A]">
                  {lang === 'kn'
                    ? 'ಮನೆಯಲ್ಲಿ ಕುಡಿಯುವ ನೀರನ್ನು ಹೇಗೆ ಪರೀಕ್ಷಿಸಬೇಕು'
                    : 'How to Test Your Drinking Water at Home'}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475E7B]">
                  {lang === 'kn'
                    ? 'ಟೆಸ್ಟ್ ಸ್ಟ್ರಿಪ್‌ಗಳು ಮತ್ತು ಡಿಜಿಟಲ್ TDS ಮೀಟರ್ ಬಳಸಿ pH, TDS, ಕ್ಲೋರಿನ್ ಮತ್ತು ಕದರುತನವನ್ನು ಪರಿಶೀಲಿಸುವ ವಿಧಾನವನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ವಿಡಿಯೋಗಳಲ್ಲಿ ವೀಕ್ಷಿಸಿ.'
                    : 'Watch how to check pH, Total Dissolved Solids (TDS), residual chlorine, and clarity using test strips or a handheld TDS meter in either Kannada or English.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                <div
                  role="group"
                  aria-label={lang === 'kn' ? 'ವಿಡಿಯೋ ಭಾಷೆ' : 'Video language'}
                  className="inline-flex items-center rounded-xl border border-[#B7DCF4] bg-[#F4FAFC] p-1"
                >
                  <span className="inline-flex items-center gap-1 px-2 text-xs font-medium text-[#3B526E]">
                    <Languages className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {lang === 'kn' ? 'ವಿಡಿಯೋ:' : 'Video:'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setVideoLang('en')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      videoLang === 'en'
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-[#3B526E] hover:text-[#0B1F3A]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoLang('kn')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      videoLang === 'kn'
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-[#3B526E] hover:text-[#0B1F3A]'
                    }`}
                  >
                    ಕನ್ನಡ
                  </button>
                </div>

                <a
                  href="/raise-complaint.html"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#B7DCF4] bg-[#F4FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0D9488] hover:bg-[#E6F6F5]"
                >
                  <span>
                    {lang === 'kn' ? 'ಅಸುರಕ್ಷಿತ ವರದಿ ದಾಖಲಿಸಿ' : 'Report Unsafe Readings'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Responsive 16:9 Embedded Video Player */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1F3A]">
                  <div className="aspect-video w-full">
                    <iframe
                      key={`${activeGuide.id}-${videoLang}-${activeVideo.youtubeId}`}
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0`}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex flex-col gap-2 border-t border-slate-800 bg-[#0B1F3A] px-4 py-3.5 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-white">
                        {activeVideo.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#99F6E4]">
                        {videoLang === 'kn' ? 'ಕನ್ನಡ ವಿಡಿಯೋ' : 'English Video'} ·{' '}
                        {activeVideo.channel} · {activeVideo.duration}
                      </p>
                    </div>
                    <a
                      href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                    >
                      <span>{lang === 'kn' ? 'YouTube ನಲ್ಲಿ ನೋಡಿ' : 'Watch on YouTube'}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#475E7B]">
                  {activeGuide.summary[lang]}
                </p>
              </div>

              {/* Right: Video Topic Switcher & 4-Step Testing Checklist */}
              <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#3B526E]">
                    {lang === 'kn' ? 'ಪರೀಕ್ಷಾ ವಿಡಿಯೋ ಆಯ್ಕೆಮಾಡಿ' : 'Select Testing Guide'}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {WATER_TEST_VIDEOS.map((guide) => {
                      const isActive = guide.id === activeGuide.id;
                      const variant = guide.videos[videoLang];
                      return (
                        <button
                          key={guide.id}
                          type="button"
                          onClick={() => setSelectedVideoId(guide.id)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-[#0D9488] bg-[#E6F6F5] text-[#0B1F3A]'
                              : 'border-slate-200 bg-[#F8FBFD] text-[#3B526E] hover:border-[#0D9488]/50 hover:bg-white'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <PlayCircle
                              className={`h-4.5 w-4.5 shrink-0 ${
                                isActive ? 'text-[#0F766E]' : 'text-[#5D7491]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate text-xs sm:text-sm font-semibold">
                              {guide.label[lang]}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] font-medium text-[#5D7491] tabular-nums">
                            {variant.duration}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-[#CBE8EE] bg-[#F4FAFC] p-4">
                  <p className="text-xs font-bold text-[#0B1F3A]">
                    {lang === 'kn'
                      ? '4-ಹಂತಗಳ ಕ್ಷಿಪ್ರ ಪರೀಕ್ಷಾ ಕ್ರಮ'
                      : '4-Step Quick Testing Checklist'}
                  </p>
                  <ol className="mt-3 space-y-2.5">
                    {TESTING_STEPS.map((item) => (
                      <li key={item.step} className="flex items-start gap-2.5">
                        <span className="mt-0.5 font-mono text-[11px] font-bold text-[#0F766E] tabular-nums">
                          {item.step}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#0B1F3A]">
                            {item.title[lang]}
                          </p>
                          <p className="text-[11px] leading-relaxed text-[#475E7B]">
                            {item.detail[lang]}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* 4. BIS IS 10500 & WHO Parameter Reference Table (Moved from About) */}
          <div className="mt-14">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1F3A]">
                {t.about.paramsHeading}
              </h2>
              <p className="mt-1 text-sm text-[#475E7B]">{t.about.paramsSub}</p>
            </div>

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F9FC] text-xs font-semibold text-[#3B526E]">
                    <th className="px-5 py-3.5">{t.about.tableParam}</th>
                    <th className="px-5 py-3.5">{t.about.tableIsLimit}</th>
                    <th className="px-5 py-3.5">{t.about.tableWhoLimit}</th>
                    <th className="px-5 py-3.5">{t.about.tableMeaning}</th>
                    <th className="px-5 py-3.5">{t.about.tableSign}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PARAMETER_REFERENCES.map((param) => (
                    <tr key={param.symbol} className="transition-colors hover:bg-[#F8FBFD]">
                      <td className="px-5 py-4 align-top">
                        <div className="font-semibold text-[#0B1F3A]">{param.name[lang]}</div>
                        <div className="font-mono text-xs text-[#0F766E]">
                          {param.symbol} ({param.unit})
                        </div>
                      </td>
                      <td className="px-5 py-4 align-top font-mono text-xs font-semibold text-[#0F766E] tabular-nums whitespace-nowrap">
                        {param.is10500Limit[lang]}
                      </td>
                      <td className="px-5 py-4 align-top font-mono text-xs text-[#475E7B] tabular-nums whitespace-nowrap">
                        {param.whoLimit[lang]}
                      </td>
                      <td className="px-5 py-4 align-top text-xs sm:text-sm leading-relaxed text-[#3B526E]">
                        {param.plainExplanation[lang]}
                      </td>
                      <td className="px-5 py-4 align-top text-xs sm:text-sm leading-relaxed text-[#475E7B]">
                        {param.householdSign[lang]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
