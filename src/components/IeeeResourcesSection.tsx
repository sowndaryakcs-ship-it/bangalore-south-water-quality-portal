import React, { useState } from 'react';
import { BookOpen, ExternalLink, FileText, Filter, Award, Radio } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LocalizedText, pickText } from '../i18n/translations';
import { OORU_ALERT_PDF_PATH } from '../data/waterData';
import { RESEARCH_PDF_PATH } from '../data/researchInsights';

type IeeeCategory = 'all' | 'liveSync' | 'bengaluru' | 'quality' | 'conservation';

interface IeeeCitizenResource {
  id: string;
  categories: Exclude<IeeeCategory, 'all'>[];
  venue: string;
  year: string;
  isRecentLiveSync?: boolean;
  doi?: string;
  title: string;
  authors: string;
  url: string;
  isLocalPdf?: boolean;
  citizenTakeaway: LocalizedText;
  whatYouCanUse: LocalizedText;
}

const IEEE_CITIZEN_RESOURCES: IeeeCitizenResource[] = [
  {
    id: 'ieee-idciot-2026-ooru-alert',
    categories: ['liveSync', 'bengaluru'],
    venue: 'IEEE IDCIoT 2026',
    year: '2026',
    isRecentLiveSync: true,
    title: 'Ooru Alert: A Crowdsourced Urban Issue Reporting System for Bengaluru',
    authors: 'R. J. Anandhi et al.',
    url: OORU_ALERT_PDF_PATH,
    isLocalPdf: true,
    citizenTakeaway: {
      en: '2026 Bengaluru civic telemetry framework combining real-time crowdsourced issue syncing, photo verification, exact ward/locality tagging, urgency prioritization, and department routing across BWSSB, BBMP, and KSPCB.',
      kn: '2026 ಬೆಂಗಳೂರು ನಾಗರಿಕ ವರದಿ ವ್ಯವಸ್ಥೆಯು ನೈಜ-ಸಮಯದ ದೂರು ಸಿಂಕ್, ಫೋಟೋ ಪುರಾವೆ, ನಿಖರ ವಾರ್ಡ್ ಟ್ಯಾಗಿಂಗ್, ತುರ್ತು ಮಟ್ಟ ಮತ್ತು BWSSB/BBMP/KSPCB ರವಾನೆಯನ್ನು ಒಳಗೊಂಡಿದೆ.',
    },
    whatYouCanUse: {
      en: 'Attach clear photos, exact street/ward address, and household impact count when filing complaints to accelerate live municipal dispatch.',
      kn: 'ತ್ವರಿತ ಇಲಾಖಾ ಕ್ರಮಕ್ಕಾಗಿ ದೂರು ನೀಡುವಾಗ ಸ್ಪಷ್ಟ ಫೋಟೋಗಳು, ನಿಖರ ವಿಳಾಸ ಮತ್ತು ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    },
  },
  {
    id: 'ieee-icsses-2025-realtime-wqm',
    categories: ['liveSync', 'quality'],
    venue: 'IEEE ICSSES 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/ICSSES64899.2025.11009436',
    title: 'IoT Enabled Real-Time Water Quality Monitoring System',
    authors: 'Ganesha B. P.',
    url: 'https://doi.org/10.1109/ICSSES64899.2025.11009436',
    citizenTakeaway: {
      en: '2025 IEEE architecture for continuous real-time transmission of core water quality parameters (pH, TDS, turbidity, temperature) from field sensor nodes directly to live cloud dashboards.',
      kn: '2025 IEEE ಸಂಶೋಧನೆಯು ಕ್ಷೇತ್ರ ಸೆನ್ಸರ್‌ಗಳಿಂದ pH, TDS, ಕದರುತನ ಮತ್ತು ತಾಪಮಾನವನ್ನು ನೇರವಾಗಿ ಕ್ಲೌಡ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗಳಿಗೆ ನೈಜ ಸಮಯದಲ್ಲಿ ಸಿಂಕ್ ಮಾಡುವ ವಿಧಾನವನ್ನು ವಿವರಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Log your handheld TDS meter or strip-kit values in Area Explorer to sync neighborhood readings immediately alongside live baselines.',
      kn: 'ನಿಮ್ಮ TDS ಮೀಟರ್ ಅಥವಾ ಪರೀಕ್ಷಾ ಕಿಟ್ ಮೌಲ್ಯಗಳನ್ನು ಪ್ರದೇಶ ಪರಿಶೀಲನೆಯಲ್ಲಿ ದಾಖಲಿಸಿ ತಕ್ಷಣ ನಕ್ಷೆಯಲ್ಲಿ ಸಿಂಕ್ ಮಾಡಿ.',
    },
  },
  {
    id: 'ieee-wams-2025-iot-wqm',
    categories: ['liveSync', 'quality'],
    venue: 'IEEE WAMS 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/WAMS64402.2025.11158078',
    title: 'Development and Deployment of an IoT-Enabled Water Quality Monitoring System',
    authors: 'S. Karishma, M. Basha, S. Asif, S. Bushra, & B. B. Babu',
    url: 'https://doi.org/10.1109/WAMS64402.2025.11158078',
    citizenTakeaway: {
      en: 'Demonstrates automated wireless water monitoring frameworks that bypass delayed manual sample collection, syncing contamination spikes in real time for rapid public health warnings.',
      kn: 'ವಿಳಂಬವಾಗುವ ಕೈಪಿಡಿ ಮಾದರಿ ಸಂಗ್ರಹದ ಬದಲಾಗಿ ಸ್ವಯಂಚಾಲಿತ ವೈರ್‌ಲೆಸ್ ಮೇಲ್ವಿಚಾರಣೆಯ ಮೂಲಕ ಕಲುಷಿತತೆಯ ಹೆಚ್ಚಳವನ್ನು ನೈಜ ಸಮಯದಲ್ಲಿ ಸಿಂಕ್ ಮಾಡುವ ವಿಧಾನವನ್ನು ತೋರಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Check live portal advisories and log sudden discoloration or odor right away—fast community syncing catches contamination hours before lab bulletins.',
      kn: 'ಹಠಾತ್ ಬಣ್ಣ ಅಥವಾ ವಾಸನೆ ಬದಲಾದಾಗ ತಕ್ಷಣ ದಾಖಲಿಸಿ—ವೇಗದ ಸಮುದಾಯ ಸಿಂಕ್ ಪ್ರಯೋಗಾಲಯ ವರದಿಗೂ ಮುನ್ನ ಎಚ್ಚರಿಕೆ ನೀಡುತ್ತದೆ.',
    },
  },
  {
    id: 'ieee-icriset-2025-lorawan-twin',
    categories: ['liveSync', 'quality'],
    venue: 'IEEE ICRISET 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/ICRISET64803.2025.11253709',
    title: 'AI-Enabled Smart Water Quality Monitoring System Using LoRaWAN and Digital Twin Simulation',
    authors:
      'G. Manikandan, K. P. Manikandan, Mahesh A. Suryawanshi, Upendra Singh Aswal, Manisha V. Bagal, & R. Selvameena',
    url: 'https://doi.org/10.1109/ICRISET64803.2025.11253709',
    citizenTakeaway: {
      en: 'Combines wide-area LoRaWAN live data streaming with cloud digital twin simulation and AI anomaly alerts to forecast drinking-water shifts across distributed urban zones.',
      kn: 'ನಗರ ವಲಯಗಳಲ್ಲಿ ನೀರಿನ ಗುಣಮಟ್ಟದ ಬದಲಾವಣೆಗಳನ್ನು ಮುಂಚಿತವಾಗಿ ಗುರುತಿಸಲು LoRaWAN ನೇರ ಡೇಟಾ ಸಿಂಕ್, ಕ್ಲೌಡ್ ಡಿಜಿಟಲ್ ಟ್ವಿನ್ ಮತ್ತು AI ಎಚ್ಚರಿಕೆಗಳನ್ನು ಸಂಯೋಜಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Watch the 6-month & Live TDS trend curve in Area Explorer to spot gradual borewell mineralization before scaling or taste issues escalate.',
      kn: 'ಬೋರ್‌ವೆಲ್ ಗಡಸುತನ ಹೆಚ್ಚಾಗುವ ಮುನ್ನವೇ ಗುರುತಿಸಲು ಪ್ರದೇಶ ಪರಿಶೀಲನೆಯ 6 ತಿಂಗಳ ಮತ್ತು ನೇರ TDS ಪ್ರವೃತ್ತಿಯನ್ನು ಗಮನಿಸಿ.',
    },
  },
  {
    id: 'ieee-sr-2025-explainable-ai',
    categories: ['quality'],
    venue: 'IEEE Sensors Reviews 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/SR.2025.3595500',
    title: 'Explainable AI for Water Quality Monitoring: A Systematic Review of Transparency, Interpretability, and Trust',
    authors: 'Ibraheem Adebayo Aderemi & Temitope Olubanjo Kehinde',
    url: 'https://doi.org/10.1109/SR.2025.3595500',
    citizenTakeaway: {
      en: '2025 IEEE Sensors Reviews survey explaining why transparent, interpretable water safety indicators (showing exact pH, TDS, turbidity, and chlorine thresholds) build far higher citizen trust than opaque scores.',
      kn: '2025 IEEE Sensors Reviews ಅಧ್ಯಯನವು ನಿಖರ pH, TDS, ಕದರುತನ ಮತ್ತು ಕ್ಲೋರಿನ್ ಮಿತಿಗಳನ್ನು ಪಾರದರ್ಶಕವಾಗಿ ತೋರಿಸುವುದರಿಂದ ನಾಗರಿಕರ ನಂಬಿಕೆ ಹೇಗೆ ಹೆಚ್ಚುತ್ತದೆ ಎಂಬುದನ್ನು ವಿವರಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Always inspect individual BIS IS 10500 parameter gauges (not just a single summary color) when choosing between UV/UF and RO filtration.',
      kn: 'UV/UF ಅಥವಾ RO ಆಯ್ಕೆಮಾಡುವಾಗ ಕೇವಲ ಬಣ್ಣದ ಸೂಚ್ಯಂಕವಲ್ಲದೆ ಪ್ರತಿಯೊಂದು BIS IS 10500 ಮಾನದಂಡವನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
    },
  },
  {
    id: 'ieee-icaiss-2025-smart-water-mgmt',
    categories: ['liveSync', 'conservation'],
    venue: 'IEEE ICAISS 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/ICAISS61471.2025.11042079',
    title: 'Design and Implementation of Smart Water Management System using IoT Technology',
    authors: 'Arun Kumar V, J. Saravanan, R. Gowtham, & A. Subash',
    url: 'https://doi.org/10.1109/ICAISS61471.2025.11042079',
    citizenTakeaway: {
      en: '2025 IEEE conference implementation uniting smart meter telemetry, real-time tank-level syncing, and automated motor cut-off controls via smartphone dashboards to eliminate household overflow waste.',
      kn: 'ಮನೆಯ ಟ್ಯಾಂಕ್ ನೀರು ತುಂಬಿ ಹರಿಯುವುದನ್ನು ತಡೆಯಲು ಸ್ಮಾರ್ಟ್ ಮೀಟರ್, ನೈಜ-ಸಮಯದ ಟ್ಯಾಂಕ್ ಮಟ್ಟದ ಸಿಂಕ್ ಮತ್ತು ಸ್ವಯಂಚಾಲಿತ ಮೋಟಾರ್ ನಿಯಂತ್ರಣವನ್ನು ವಿವರಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Install an automatic float/overflow controller on your overhead sump pump—cutting one of Bengaluru’s largest sources of residential water waste.',
      kn: 'ಮನೆಯ ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್‌ಗೆ ಸ್ವಯಂಚಾಲಿತ ಫ್ಲೋಟ್ ಸ್ವಿಚ್ ಅಳವಡಿಸಿ ನೀರು ತುಂಬಿ ಪೋಲಾಗುವುದನ್ನು ಸಂಪೂರ್ಣ ತಡೆಯಿರಿ.',
    },
  },
  {
    id: 'ieee-access-2025-leak-fusion',
    categories: ['conservation'],
    venue: 'IEEE Access 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/ACCESS.2025.3585306',
    title: 'Water Leak Detection and Classification With Complex-Valued Neural Networks and Sensor Fusion',
    authors: 'Daniele Ugo Leonzio, Sara Mandelli, Paolo Bestagini, Marco Marcon, & Stefano Tubaro',
    url: 'https://doi.org/10.1109/ACCESS.2025.3585306',
    citizenTakeaway: {
      en: '2025 IEEE Access journal study using multi-sensor data fusion and complex-valued neural networks to detect subtle water pipeline leaks early, preventing both treated-water loss and sewage ingress.',
      kn: '2025 IEEE Access ಅಧ್ಯಯನವು ಬಹು-ಸೆನ್ಸರ್ ದತ್ತಾಂಶ ಸಂಯೋಜನೆಯಿಂದ ಪೈಪ್‌ಲೈನ್ ಸೋರಿಕೆಗಳನ್ನು ಬೇಗನೆ ಪತ್ತೆಹಚ್ಚಿ ಶುದ್ಧ ನೀರಿನ ನಷ್ಟ ಮತ್ತು ಕಲುಷಿತತೆ ತಡೆಯುವ ವಿಧಾನವನ್ನು ತೋರಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Do a monthly overnight water-meter check and report wet street patches immediately—cracked mains can draw in groundwater when pressure drops.',
      kn: 'ತಿಂಗಳಿಗೊಮ್ಮೆ ರಾತ್ರಿ ಮೀಟರ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ರಸ್ತೆಯಲ್ಲಿ ಪೈಪ್ ಒಸರುವಿಕೆ ಕಂಡರೆ ತಕ್ಷಣ ದೂರು ದಾಖಲಿಸಿ.',
    },
  },
  {
    id: 'ieee-jsen-2025-autonomous-leak',
    categories: ['liveSync', 'conservation'],
    venue: 'IEEE Sensors Journal 2025',
    year: '2025',
    isRecentLiveSync: true,
    doi: '10.1109/JSEN.2025.3588959',
    title: 'Thermally Powered Autonomous Water Leakage Detection System for District Heating Pipes',
    authors: 'Yarallah Koolivand, Wiktor Jan Szczerek, Mads Kofod Dahl, et al.',
    url: 'https://doi.org/10.1109/JSEN.2025.3588959',
    citizenTakeaway: {
      en: '2025 IEEE Sensors Journal work demonstrating self-powered Time Domain Reflectometry (TDR) leak sensors with long-range LoRa wireless syncing to central municipal hubs without external batteries.',
      kn: '2025 IEEE Sensors Journal ಅಧ್ಯಯನವು ಬಾಹ್ಯ ಬ್ಯಾಟರಿ ಇಲ್ಲದೆ LoRa ವೈರ್‌ಲೆಸ್ ಸಿಂಕ್ ಮೂಲಕ ಭೂಗತ ಪೈಪ್ ಸೋರಿಕೆಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವರದಿ ಮಾಡುವ ವ್ಯವಸ್ಥೆಯನ್ನು ವಿವರಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Advocate for sub-metering and pressure-drop alerts in apartment complexes to uncover concealed underground pipe losses early.',
      kn: 'ಭೂಗತ ಪೈಪ್ ಸೋರಿಕೆಗಳನ್ನು ಬೇಗನೆ ಪತ್ತೆಹಚ್ಚಲು ಅಪಾರ್ಟ್‌ಮೆಂಟ್‌ಗಳಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಮೀಟರ್ ಮತ್ತು ಒತ್ತಡ ಪರಿಶೀಲನೆ ಅಳವಡಿಸಿ.',
    },
  },
  {
    id: 'ieee-discover-2024-varthur',
    categories: ['bengaluru', 'quality'],
    venue: 'IEEE DISCOVER 2024',
    year: '2024',
    title:
      'Assessing Variations in Water Quality Parameters: An Analysis of Variance Study for Environmental Monitoring',
    authors: 'Pralhad P. Teggi, Harivinod N., & Muralikrishna S. N.',
    url: RESEARCH_PDF_PATH,
    isLocalPdf: true,
    citizenTakeaway: {
      en: 'Portal baseline study analyzing daily KSPCB data from Bengaluru’s Varthur Lake via One-Way ANOVA, proving 7 of 8 water parameters shift significantly by season while nitrate persists year-round.',
      kn: 'ಬೆಂಗಳೂರಿನ ವರ್ತೂರು ಕೆರೆಯ KSPCB ದೈನಂದಿನ ದತ್ತಾಂಶವನ್ನು One-Way ANOVA ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಿ, 8ರಲ್ಲಿ 7 ಮಾನದಂಡಗಳು ಋತುಮಾನಕ್ಕೆ ತಕ್ಕಂತೆ ಬದಲಾಗುತ್ತವೆ ಮತ್ತು ನೈಟ್ರೇಟ್ ವರ್ಷಪೂರ್ತಿ ಸ್ಥಿರವಾಗಿರುತ್ತದೆ ಎಂದು ಸಾಬೀತುಪಡಿಸುತ್ತದೆ.',
    },
    whatYouCanUse: {
      en: 'Step up boiling/UV treatment during Monsoon turbidity spikes and test borewell nitrates even during dry summer months.',
      kn: 'ಮುಂಗಾರಿನ ಮಬ್ಬುತನದ ಸಮಯದಲ್ಲಿ ನೀರು ಕುದಿಸಿ/UV ಬಳಸಿ ಮತ್ತು ಬೇಸಿಗೆಯಲ್ಲೂ ಬೋರ್‌ವೆಲ್ ನೈಟ್ರೇಟ್ ಪರೀಕ್ಷಿಸಿ.',
    },
  },
];

export const IeeeResourcesSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [category, setCategory] = useState<IeeeCategory>('all');

  const filtered =
    category === 'all'
      ? IEEE_CITIZEN_RESOURCES
      : IEEE_CITIZEN_RESOURCES.filter((r) => r.categories.includes(category));

  const filterTabs: { id: IeeeCategory; label: string }[] = [
    { id: 'all', label: `${t.ieeeResources.filterAll} (${IEEE_CITIZEN_RESOURCES.length})` },
    {
      id: 'liveSync',
      label: t.ieeeResources.filterLiveSync,
    },
    {
      id: 'bengaluru',
      label: t.ieeeResources.filterBengaluru,
    },
    {
      id: 'quality',
      label: t.ieeeResources.filterQuality,
    },
    {
      id: 'conservation',
      label: t.ieeeResources.filterConservation,
    },
  ];

  return (
    <section
      aria-labelledby="ieee-resources-heading"
      className="border-t border-[#B7DCF4] bg-[#E8F5FE]/85 backdrop-blur-[2px] py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.ieeeResources.kicker}</span>
            </div>
            <h2
              id="ieee-resources-heading"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]"
            >
              {t.ieeeResources.heading}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#3B526E]">
              {t.ieeeResources.intro}
            </p>
          </div>

          <a
            href="https://ieeexplore.ieee.org/search/searchresult.jsp?newsearch=true&queryText=real-time+water+quality+monitoring+IoT&ranges=2025_2026_Year"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#9ECDF0] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <BookOpen className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            <span>{t.ieeeResources.browseAllIeeeBtn}</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#5D7491]" aria-hidden="true" />
          </a>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#475E7B] mr-1">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.ieeeResources.filterLabel}</span>
          </span>
          <div
            role="tablist"
            aria-label={t.ieeeResources.filterLabel}
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#B7DCF4] bg-white p-1"
          >
            {filterTabs.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-[#3B526E] hover:bg-[#EDF7FE] hover:text-[#0B1F3A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* IEEE Resource Cards Grid */}
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((paper) => (
            <article
              key={paper.id}
              className="flex flex-col justify-between rounded-2xl border border-[#B7DCF4] bg-white/95 p-6 transition-all duration-150 hover:border-[#0D9488] hover:shadow-[0_10px_28px_rgba(11,31,58,0.06)]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-[#0F766E]">
                      {paper.venue}
                    </span>
                    {paper.isRecentLiveSync && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#99DFDA] bg-[#E6F6F5] px-2 py-0.5 text-[10px] font-semibold text-[#0F766E]">
                        <Radio className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>{t.ieeeResources.recentBadge}</span>
                      </span>
                    )}
                  </div>
                  {paper.doi ? (
                    <span className="font-mono text-[11px] text-[#5D7491] tabular-nums">
                      DOI: {paper.doi}
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] font-semibold text-[#0B1F3A]">
                      {t.ieeeResources.portalReferenceTag}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 font-display text-base sm:text-lg font-bold leading-snug text-[#0B1F3A]">
                  {paper.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#5D7491]">{paper.authors}</p>

                <p className="mt-3 text-sm leading-relaxed text-[#3B526E]">
                  {pickText(paper.citizenTakeaway, lang)}
                </p>

                <div className="mt-4 rounded-xl border border-[#C6E6F9] bg-[#F0F9FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#0B1F3A]">
                  <strong className="font-semibold text-[#0F766E]">
                    {t.ieeeResources.citizenActionLabel}{' '}
                  </strong>
                  <span>{pickText(paper.whatYouCanUse, lang)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-[11px] font-medium text-[#5D7491]">
                  {paper.isLocalPdf
                    ? t.ieeeResources.attachedPdfNote
                    : t.ieeeResources.ieeeXploreNote}
                </span>
                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap shrink-0"
                >
                  {paper.isLocalPdf ? (
                    <FileText className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
                  )}
                  <span>
                    {paper.isLocalPdf ? t.ieeeResources.openPdfBtn : t.ieeeResources.openIeeeBtn}
                  </span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
