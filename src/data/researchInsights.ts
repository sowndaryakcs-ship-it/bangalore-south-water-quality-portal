import { Language, LocalizedText } from '../i18n/translations';

export type SeasonKey = 'monsoon' | 'winter' | 'summer';

export interface SeasonParameterIndicator {
  parameter: LocalizedText;
  level: 'high' | 'moderate' | 'low';
  levelLabel: LocalizedText;
  barPct: number; // Relative seasonal intensity for visual comparison
  detail: LocalizedText;
}

export interface SeasonalInsight {
  key: SeasonKey;
  name: LocalizedText;
  months: LocalizedText;
  riskTag: LocalizedText;
  riskTone: 'attention' | 'safe' | 'moderate';
  headline: LocalizedText;
  summary: LocalizedText;
  citizenActions: LocalizedText[];
  indicators: SeasonParameterIndicator[];
}

export interface AnovaParameterFinding {
  id: string;
  parameter: LocalizedText;
  fStat: string;
  pValue: string;
  significant: boolean;
  peakSeason: LocalizedText;
  citizenMeaning: LocalizedText;
}

export const RESEARCH_PDF_PATH =
  '/assets/aistudio/Assessing_Variations_in_Water_Quality_Parameters_An_Analysis_of_Variance_Study_for_Environmental_Monitoring_f8c60b17.pdf';

export const SEASONAL_INSIGHTS: SeasonalInsight[] = [
  {
    key: 'monsoon',
    name: { en: 'Monsoon', kn: 'ಮುಂಗಾರು' },
    months: { en: 'June – September', kn: 'ಜೂನ್ – ಸೆಪ್ಟೆಂಬರ್' },
    riskTag: { en: 'Highest Variability & Contamination Risk', kn: 'ಗರಿಷ್ಠ ಬದಲಾವಣೆ ಮತ್ತು ಮಾಲಿನ್ಯ ಅಪಾಯ' },
    riskTone: 'attention',
    headline: {
      en: 'Stormwater runoff drives sharp spikes in turbidity, organic load, and extreme readings.',
      kn: 'ಮಳೆನೀರಿನ ಹರಿವು ಕದರುತನ, ಸಾವಯವ ಮಾಲಿನ್ಯ ಮತ್ತು ತೀವ್ರ ಏರಿಳಿತಗಳನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.',
    },
    summary: {
      en: 'In the Varthur Lake KSPCB dataset, Monsoon consistently showed the widest variability and the most extreme outliers across turbidity, BOD, COD, conductivity, and chloride. pH dipped more frequently below 7.0 (slightly acidic), while dissolved oxygen experienced unusually low drops.',
      kn: 'ವರ್ತೂರು ಕೆರೆಯ KSPCB ದತ್ತಾಂಶದಲ್ಲಿ, ಮುಂಗಾರು ಋತುವಿನಲ್ಲಿ ಕದರುತನ, BOD, COD, ವಾಹಕತೆ ಮತ್ತು ಕ್ಲೋರೈಡ್‌ಗಳಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಏರಿಳಿತ ಮತ್ತು ತೀವ್ರ ಮೌಲ್ಯಗಳು ದಾಖಲಾಗಿವೆ. pH ಆಗಾಗ್ಗೆ 7.0ಕ್ಕಿಂತ ಕೆಳಗಿಳಿದು ಆಮ್ಲೀಯವಾಗಿದ್ದು, ಕರಗಿದ ಆಮ್ಲಜನಕವು ಕಡಿಮೆಯಾಗಿದೆ.',
    },
    citizenActions: [
      {
        en: 'Boil drinking water or verify UV + sediment pre-filters immediately after heavy Bengaluru showers.',
        kn: 'ಭಾರೀ ಮಳೆಯ ನಂತರ ಕುಡಿಯುವ ನೀರನ್ನು ಕುದಿಸಿ ಅಥವಾ UV ಮತ್ತು ಸೆಡಿಮೆಂಟ್ ಫಿಲ್ಟರ್ ಸರಿಯಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತಿದೆಯೇ ಪರಿಶೀಲಿಸಿ.',
      },
      {
        en: 'Inspect underground sumps and manhole seals so stormwater runoff cannot seep into drinking storage.',
        kn: 'ಮಳೆನೀರು ಕುಡಿಯುವ ನೀರಿನ ಸಂಪ್‌ಗೆ ಸೇರದಂತೆ ಮುಚ್ಚಳಗಳು ಮತ್ತು ಸೀಲ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
      },
      {
        en: 'Replace sediment cartridges sooner if tap water turns slightly hazy or earthy.',
        kn: 'ನೀರು ಸ್ವಲ್ಪ ಮಬ್ಬಾದರೆ ಅಥವಾ ಮಣ್ಣಿನ ವಾಸನೆ ಬಂದರೆ ಸೆಡಿಮೆಂಟ್ ಕಾರ್ಟ್ರಿಡ್ಜ್ ಅನ್ನು ಬೇಗ ಬದಲಾಯಿಸಿ.',
      },
    ],
    indicators: [
      {
        parameter: { en: 'Turbidity (Cloudiness)', kn: 'ಕದರುತನ (Turbidity)' },
        level: 'high',
        levelLabel: { en: 'Peak Median & Outliers', kn: 'ಗರಿಷ್ಠ ಮಟ್ಟ ಮತ್ತು ಏರಿಳಿತ' },
        barPct: 94,
        detail: {
          en: 'Highest seasonal turbidity caused by silt and urban runoff.',
          kn: 'ಹೂಳು ಮತ್ತು ನಗರ ಮಳೆನೀರಿನ ಹರಿವಿನಿಂದ ಅತಿ ಹೆಚ್ಚು ಕದರುತನ.',
        },
      },
      {
        parameter: { en: 'Organic Load (BOD & COD)', kn: 'ಸಾವಯವ ಮಾಲಿನ್ಯ (BOD ಮತ್ತು COD)' },
        level: 'high',
        levelLabel: { en: 'Highest Spread (>200 BOD spikes)', kn: 'ಗರಿಷ್ಠ ವ್ಯಾಪ್ತಿ (>200 BOD)' },
        barPct: 92,
        detail: {
          en: 'Significant readings above BOD 200 threshold indicate organic stress.',
          kn: 'BOD 200 ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿನ ಅಳತೆಗಳು ಸಾವಯವ ಮಾಲಿನ್ಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ.',
        },
      },
      {
        parameter: { en: 'Conductivity & Chloride', kn: 'ವಾಹಕತೆ ಮತ್ತು ಕ್ಲೋರೈಡ್' },
        level: 'high',
        levelLabel: { en: 'Widest Range', kn: 'ವಿಶಾಲ ವ್ಯಾಪ್ತಿ' },
        barPct: 86,
        detail: {
          en: 'Right-skewed dissolved ion spikes with frequent extreme values.',
          kn: 'ಕರಗಿದ ಲವಣಗಳು ಮತ್ತು ಕ್ಲೋರೈಡ್‌ನ ತೀವ್ರ ಏರಿಳಿತಗಳು.',
        },
      },
      {
        parameter: { en: 'pH Tendency', kn: 'pH ಪ್ರವೃತ್ತಿ' },
        level: 'moderate',
        levelLabel: { en: 'More Acidic (~7.0 & below)', kn: 'ಹೆಚ್ಚು ಆಮ್ಲೀಯ (~7.0 ಕೆಳಗೆ)' },
        barPct: 58,
        detail: {
          en: 'Highest frequency of readings below neutral pH 7.0.',
          kn: 'ತಟಸ್ಥ pH 7.0ಕ್ಕಿಂತ ಕೆಳಗಿನ ಅಳತೆಗಳು ಹೆಚ್ಚು ಕಂಡುಬರುತ್ತವೆ.',
        },
      },
    ],
  },
  {
    key: 'winter',
    name: { en: 'Winter', kn: 'ಚಳಿಗಾಲ' },
    months: { en: 'October – February', kn: 'ಅಕ್ಟೋಬರ್ – ಫೆಬ್ರವರಿ' },
    riskTag: { en: 'Most Stable Water Conditions', kn: 'ಅತ್ಯಂತ ಸ್ಥಿರ ನೀರಿನ ಪರಿಸ್ಥಿತಿ' },
    riskTone: 'safe',
    headline: {
      en: 'Narrower variability and peak dissolved oxygen signal calmer, more predictable water quality.',
      kn: 'ಕಡಿಮೆ ಏರಿಳಿತ ಮತ್ತು ಗರಿಷ್ಠ ಕರಗಿದ ಆಮ್ಲಜನಕವು ಸ್ಥಿರವಾದ ನೀರಿನ ಗುಣಮಟ್ಟವನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
    },
    summary: {
      en: 'Winter displayed narrower interquartile ranges, fewer outliers, lower turbidity, lower COD/BOD medians, and the highest symmetric Dissolved Oxygen levels—making it the most balanced season in the study.',
      kn: 'ಚಳಿಗಾಲದಲ್ಲಿ ಕಡಿಮೆ ಕದರುತನ, ಕಡಿಮೆ BOD/COD ಮಧ್ಯಮ ಮೌಲ್ಯಗಳು ಮತ್ತು ಅತಿ ಹೆಚ್ಚು ಸಮತೋಲಿತ ಕರಗಿದ ಆಮ್ಲಜನಕ (DO) ದಾಖಲಾಗಿದೆ—ಇದು ಅಧ್ಯಯನದಲ್ಲಿ ಅತ್ಯಂತ ಸ್ಥಿರ ಋತುವಾಗಿದೆ.',
    },
    citizenActions: [
      {
        en: 'Use this calmer period to schedule semi-annual overhead tank and sump cleaning.',
        kn: 'ಈ ಸ್ಥಿರ ಅವಧಿಯಲ್ಲಿ ಅರ್ಧವಾರ್ಷಿಕ ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್ ಮತ್ತು ಸಂಪ್ ಸ್ವಚ್ಛತೆಯನ್ನು ಮಾಡಿ.',
      },
      {
        en: 'Baseline-test your apartment borewell or Cauvery TDS so you can detect summer or monsoon shifts early.',
        kn: 'ಬೇಸಿಗೆ ಮತ್ತು ಮುಂಗಾರು ಬದಲಾವಣೆಗಳನ್ನು ಮುಂಚಿತವಾಗಿ ಗುರುತಿಸಲು ನಿಮ್ಮ ನೀರಿನ ಮೂಲ TDS ಪರೀಕ್ಷಿಸಿ.',
      },
      {
        en: 'Continue standard purification—remember that nitrate does not decline during winter.',
        kn: 'ನಿಯಮಿತ ಶುದ್ಧೀಕರಣ ಮುಂದುವರಿಸಿ—ಚಳಿಗಾಲದಲ್ಲೂ ನೈಟ್ರೇಟ್ ಮಟ್ಟ ಕಡಿಮೆಯಾಗುವುದಿಲ್ಲ.',
      },
    ],
    indicators: [
      {
        parameter: { en: 'Dissolved Oxygen (DO)', kn: 'ಕರಗಿದ ಆಮ್ಲಜನಕ (DO)' },
        level: 'low',
        levelLabel: { en: 'Highest & Most Stable', kn: 'ಗರಿಷ್ಠ ಮತ್ತು ಅತ್ಯಂತ ಸ್ಥಿರ' },
        barPct: 88,
        detail: {
          en: 'Symmetric distribution centered around a higher healthy oxygen peak.',
          kn: 'ಹೆಚ್ಚಿನ ಆಮ್ಲಜನಕ ಮಟ್ಟದೊಂದಿಗೆ ಸಮತೋಲಿತ ವಿತರಣೆ.',
        },
      },
      {
        parameter: { en: 'Turbidity (Cloudiness)', kn: 'ಕದರುತನ (Turbidity)' },
        level: 'low',
        levelLabel: { en: 'Low & Narrow Spread', kn: 'ಕಡಿಮೆ ಮತ್ತು ಸ್ಥಿರ' },
        barPct: 44,
        detail: {
          en: 'Noticeably clearer than Monsoon with only occasional minor outliers.',
          kn: 'ಮುಂಗಾರಿಗಿಂತ ಸ್ಪಷ್ಟವಾಗಿದ್ದು ಕಡಿಮೆ ಏರಿಳಿತ ಹೊಂದಿದೆ.',
        },
      },
      {
        parameter: { en: 'Organic Load (BOD & COD)', kn: 'ಸಾವಯವ ಮಾಲಿನ್ಯ (BOD ಮತ್ತು COD)' },
        level: 'low',
        levelLabel: { en: 'Compact Lower Range', kn: 'ಕಡಿಮೆ ಮತ್ತು ಸೀಮಿತ ವ್ಯಾಪ್ತಿ' },
        barPct: 38,
        detail: {
          en: 'Lower median values and tighter consistency across sampling days.',
          kn: 'ಕಡಿಮೆ ಮಧ್ಯಮ ಮೌಲ್ಯಗಳು ಮತ್ತು ಉತ್ತಮ ಸ್ಥಿರತೆ.',
        },
      },
      {
        parameter: { en: 'pH Tendency', kn: 'pH ಪ್ರವೃತ್ತಿ' },
        level: 'low',
        levelLabel: { en: 'Near Neutral (7.0 – 7.5)', kn: 'ತಟಸ್ಥ ಮಟ್ಟ (7.0 – 7.5)' },
        barPct: 50,
        detail: {
          en: 'Slightly above monsoon pH while staying mostly below 7.5.',
          kn: 'ಮುಂಗಾರಿಗಿಂತ ಸ್ವಲ್ಪ ಹೆಚ್ಚು, ಆದರೆ ಹೆಚ್ಚಾಗಿ 7.5ರ ಒಳಗೆ ಇರುತ್ತದೆ.',
        },
      },
    ],
  },
  {
    key: 'summer',
    name: { en: 'Summer', kn: 'ಬೇಸಿಗೆ' },
    months: { en: 'March – May', kn: 'ಮಾರ್ಚ್ – ಮೇ' },
    riskTag: { en: 'Alkaline pH Shift & Lower Oxygen', kn: 'ಕ್ಷಾರೀಯ pH ಬದಲಾವಣೆ ಮತ್ತು ಕಡಿಮೆ ಆಮ್ಲಜನಕ' },
    riskTone: 'moderate',
    headline: {
      en: 'Clearer water masks higher alkalinity and lower dissolved oxygen as water levels drop.',
      kn: 'ನೀರು ಸ್ಪಷ್ಟವಾಗಿ ಕಂಡರೂ, ಬೇಸಿಗೆಯಲ್ಲಿ ಕ್ಷಾರೀಯತೆ ಹೆಚ್ಚಾಗಿ ಆಮ್ಲಜನಕ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
    },
    summary: {
      en: 'Summer showed the lowest, most stable turbidity and narrowest COD/conductivity spreads, but pushed a large share of pH readings above 7.5 (more alkaline) alongside the lowest overall Dissolved Oxygen peak.',
      kn: 'ಬೇಸಿಗೆಯಲ್ಲಿ ಕದರುತನ ಅತ್ಯಂತ ಕಡಿಮೆಯಾಗಿದ್ದರೂ, ಹೆಚ್ಚಿನ pH ಅಳತೆಗಳು 7.5ಕ್ಕಿಂತ ಮೇಲೇರಿ ಕ್ಷಾರೀಯವಾಗಿವೆ ಮತ್ತು ಕರಗಿದ ಆಮ್ಲಜನಕದ ಮಟ್ಟ ಕಡಿಮೆಯಾಗಿದೆ.',
    },
    citizenActions: [
      {
        en: 'Do not judge safety by visual clarity alone—check TDS when apartment borewells or private tankers increase in summer.',
        kn: 'ನೀರು ಸ್ಪಷ್ಟವಾಗಿದೆ ಎಂಬ ಕಾರಣಕ್ಕೆ ಮಾತ್ರ ಸುರಕ್ಷಿತವೆಂದು ಭಾವಿಸಬೇಡಿ—ಟ್ಯಾಂಕರ್/ಬೋರ್‌ವೆಲ್ ಬಳಕೆ ಹೆಚ್ಚಾದಾಗ TDS ಪರೀಕ್ಷಿಸಿ.',
      },
      {
        en: 'Watch for white mineral scaling and bitter alkaline taste; service RO membranes before peak summer demand.',
        kn: 'ಪಾತ್ರೆಗಳಲ್ಲಿ ಬಿಳಿ ಪದರ ಅಥವಾ ಕಹಿ ರುಚಿ ಕಂಡುಬಂದರೆ ಬೇಸಿಗೆಗೆ ಮುನ್ನ RO ಮೆಂಬ್ರೇನ್ ಸರ್ವಿಸ್ ಮಾಡಿಸಿ.',
      },
      {
        en: 'Verify private water tanker sources and avoid mixing unverified tanker water directly into drinking tanks.',
        kn: 'ಖಾಸಗಿ ಟ್ಯಾಂಕರ್ ನೀರಿನ ಮೂಲವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಂಡು ಕುಡಿಯುವ ನೀರಿಗೆ ಶುದ್ಧೀಕರಿಸಿ ಬಳಸಿ.',
      },
    ],
    indicators: [
      {
        parameter: { en: 'pH Tendency (Alkalinity)', kn: 'pH ಪ್ರವೃತ್ತಿ (ಕ್ಷಾರೀಯತೆ)' },
        level: 'high',
        levelLabel: { en: 'Significantly Higher (>7.5)', kn: 'ಗಮನಾರ್ಹವಾಗಿ ಹೆಚ್ಚು (>7.5)' },
        barPct: 84,
        detail: {
          en: 'Large portion of readings sit above 7.5, signaling alkaline shift.',
          kn: 'ಹೆಚ್ಚಿನ ಅಳತೆಗಳು 7.5ಕ್ಕಿಂತ ಮೇಲಿದ್ದು ಕ್ಷಾರೀಯ ಸ್ಥಿತಿಯನ್ನು ತೋರಿಸುತ್ತವೆ.',
        },
      },
      {
        parameter: { en: 'Dissolved Oxygen (DO)', kn: 'ಕರಗಿದ ಆಮ್ಲಜನಕ (DO)' },
        level: 'moderate',
        levelLabel: { en: 'Lowest Overall Peak', kn: 'ಕಡಿಮೆ ಆಮ್ಲಜನಕ ಮಟ್ಟ' },
        barPct: 34,
        detail: {
          en: 'Warm temperatures reduce oxygen retention in surface waterbodies.',
          kn: 'ಹೆಚ್ಚಿನ ಉಷ್ಣಾಂಶದಿಂದ ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ಸಂಗ್ರಹ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
        },
      },
      {
        parameter: { en: 'Turbidity (Cloudiness)', kn: 'ಕದರುತನ (Turbidity)' },
        level: 'low',
        levelLabel: { en: 'Lowest & No Outliers', kn: 'ಅತ್ಯಂತ ಕಡಿಮೆ ಮತ್ತು ಸ್ಥಿರ' },
        barPct: 26,
        detail: {
          en: 'Absence of stormwater runoff produces visually clearer water.',
          kn: 'ಮಳೆನೀರಿನ ಹರಿವು ಇಲ್ಲದಿರುವುದರಿಂದ ನೀರು ಸ್ಪಷ್ಟವಾಗಿರುತ್ತದೆ.',
        },
      },
      {
        parameter: { en: 'Conductivity & COD', kn: 'ವಾಹಕತೆ ಮತ್ತು COD' },
        level: 'low',
        levelLabel: { en: 'Narrowest Range', kn: 'ಕನಿಷ್ಠ ವ್ಯಾಪ್ತಿ' },
        barPct: 32,
        detail: {
          en: 'More normal distribution with fewer extreme high-end spikes.',
          kn: 'ಹೆಚ್ಚು ಸಮತೋಲಿತ ವಿತರಣೆ ಮತ್ತು ಕಡಿಮೆ ತೀವ್ರ ಏರಿಕೆಗಳು.',
        },
      },
    ],
  },
];

export const ANOVA_PARAMETER_FINDINGS: AnovaParameterFinding[] = [
  {
    id: 'do',
    parameter: { en: 'Dissolved Oxygen (DO)', kn: 'ಕರಗಿದ ಆಮ್ಲಜನಕ (DO)' },
    fStat: '67.24',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Highest in Winter · Low drops in Monsoon/Summer', kn: 'ಚಳಿಗಾಲದಲ್ಲಿ ಹೆಚ್ಚು · ಮುಂಗಾರು/ಬೇಸಿಗೆಯಲ್ಲಿ ಕಡಿಮೆ' },
    citizenMeaning: {
      en: 'Low DO signals organic pollution stress and poor lake ecosystem health.',
      kn: 'ಕಡಿಮೆ DO ಸಾವಯವ ಮಾಲಿನ್ಯ ಮತ್ತು ಕೆರೆಯ ಅನಾರೋಗ್ಯವನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
    },
  },
  {
    id: 'cod',
    parameter: { en: 'Chemical Oxygen Demand (COD)', kn: 'ರಾಸಾಯನಿಕ ಆಮ್ಲಜನಕ ಬೇಡಿಕೆ (COD)' },
    fStat: '46.79',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Widest & highest in Monsoon', kn: 'ಮುಂಗಾರಿನಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು' },
    citizenMeaning: {
      en: 'Tracks chemical pollutants washed into urban waterbodies during rains.',
      kn: 'ಮಳೆಯಲ್ಲಿ ನಗರದ ಜಲಮೂಲಗಳಿಗೆ ಸೇರುವ ರಾಸಾಯನಿಕ ಮಾಲಿನ್ಯವನ್ನು ತೋರಿಸುತ್ತದೆ.',
    },
  },
  {
    id: 'chloride',
    parameter: { en: 'Chloride', kn: 'ಕ್ಲೋರೈಡ್' },
    fStat: '45.40',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Highest spread in Monsoon', kn: 'ಮುಂಗಾರಿನಲ್ಲಿ ಗರಿಷ್ಠ ವ್ಯಾಪ್ತಿ' },
    citizenMeaning: {
      en: 'Most samples stay under 200 mg/L, but monsoon runoff triggers spikes.',
      kn: 'ಹೆಚ್ಚಿನ ಮಾದರಿಗಳು 200 mg/L ಒಳಗಿದ್ದರೂ ಮುಂಗಾರಿನಲ್ಲಿ ಏರಿಕೆಯಾಗುತ್ತದೆ.',
    },
  },
  {
    id: 'ph',
    parameter: { en: 'pH Level', kn: 'pH ಮಟ್ಟ' },
    fStat: '45.00',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Alkaline in Summer · Acidic dips in Monsoon', kn: 'ಬೇಸಿಗೆಯಲ್ಲಿ ಕ್ಷಾರೀಯ · ಮುಂಗಾರಿನಲ್ಲಿ ಆಮ್ಲೀಯ' },
    citizenMeaning: {
      en: 'Shifts between acidic rain dilution and alkaline dry-season concentration.',
      kn: 'ಮಳೆಯಲ್ಲಿ ಆಮ್ಲೀಯವಾಗಿಯೂ ಬೇಸಿಗೆಯಲ್ಲಿ ಕ್ಷಾರೀಯವಾಗಿಯೂ ಬದಲಾಗುತ್ತದೆ.',
    },
  },
  {
    id: 'bod',
    parameter: { en: 'Biochemical Oxygen Demand (BOD)', kn: 'ಜೈವಿಕ ಆಮ್ಲಜನಕ ಬೇಡಿಕೆ (BOD)' },
    fStat: '33.48',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Highest in Monsoon', kn: 'ಮುಂಗಾರಿನಲ್ಲಿ ಗರಿಷ್ಠ' },
    citizenMeaning: {
      en: 'Elevated BOD reveals sewage and biodegradable organic contamination.',
      kn: 'ಹೆಚ್ಚಿದ BOD ಕೊಳಚೆನೀರು ಮತ್ತು ಸಾವಯವ ಮಾಲಿನ್ಯವನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
    },
  },
  {
    id: 'conductivity',
    parameter: { en: 'Electrical Conductivity', kn: 'ವಿದ್ಯುತ್ ವಾಹಕತೆ' },
    fStat: '20.75',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Highest in Monsoon · Lowest in Summer', kn: 'ಮುಂಗಾರಿನಲ್ಲಿ ಹೆಚ್ಚು · ಬೇಸಿಗೆಯಲ್ಲಿ ಕಡಿಮೆ' },
    citizenMeaning: {
      en: 'Closely tracks dissolved salts/ions (directly linked to household TDS).',
      kn: 'ಕರಗಿದ ಲವಣಗಳನ್ನು ಅಳೆಯುತ್ತದೆ (ಮನೆಬಳಕೆಯ TDS ಗೆ ನೇರವಾಗಿ ಸಂಬಂಧಿಸಿದೆ).',
    },
  },
  {
    id: 'turbidity',
    parameter: { en: 'Turbidity', kn: 'ಕದರುತನ (Turbidity)' },
    fStat: '15.65',
    pValue: '< 0.001',
    significant: true,
    peakSeason: { en: 'Highest in Monsoon · Lowest in Summer', kn: 'ಮುಂಗಾರಿನಲ್ಲಿ ಹೆಚ್ಚು · ಬೇಸಿಗೆಯಲ್ಲಿ ಕಡಿಮೆ' },
    citizenMeaning: {
      en: 'Suspended silt shields microbes—boil or double-filter cloudy water.',
      kn: 'ಮಬ್ಬುತನವು ಸೂಕ್ಷ್ಮಾಣುಗಳಿಗೆ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ—ಕುದಿಸಿ ಅಥವಾ ಫಿಲ್ಟರ್ ಮಾಡಿ.',
    },
  },
  {
    id: 'nitrate',
    parameter: { en: 'Nitrate', kn: 'ನೈಟ್ರೇಟ್' },
    fStat: '0.23',
    pValue: '0.793',
    significant: false,
    peakSeason: { en: 'Consistent across ALL seasons', kn: 'ಎಲ್ಲಾ ಋತುಗಳಲ್ಲೂ ಸ್ಥಿರ' },
    citizenMeaning: {
      en: 'Does not clear up in dry weather; requires continuous purification year-round.',
      kn: 'ಒಣ ಹವಾಮಾನದಲ್ಲೂ ಕಡಿಮೆಯಾಗುವುದಿಲ್ಲ; ವರ್ಷಪೂರ್ತಿ ಶುದ್ಧೀಕರಣ ಅಗತ್ಯ.',
    },
  },
];

export function getSeasonLabel(key: SeasonKey, lang: Language): string {
  const found = SEASONAL_INSIGHTS.find((s) => s.key === key);
  return found ? found.name[lang] : key;
}
