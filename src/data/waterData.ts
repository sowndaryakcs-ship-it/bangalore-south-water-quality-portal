import { Language, LocalizedText, UIStrings } from '../i18n/translations';

export type WaterStatus = 'safe' | 'moderate' | 'attention';

export type SouthUrbanCluster =
  | 'Core South'
  | 'Central-South'
  | 'South-East Corridor'
  | 'Outer South';

export interface MonthlySamplePoint {
  month: LocalizedText;
  tds: number;
  ph: number;
}

export interface LocalityWaterData {
  id: string;
  name: string;
  nameKn: string;
  cluster: SouthUrbanCluster;
  pincode: string;
  bbmpSampleCode: string; // Maps to 2025–2026 BWSSB / KSPCB South Bengaluru monitoring corridor points S1–S16
  status: WaterStatus;
  waterSource: LocalizedText;
  ph: number;
  tds: number; // mg/L
  turbidity: number; // NTU
  residualChlorine: number; // mg/L
  liveObservationCount?: number;
  lastUpdatedLabel?: LocalizedText;
  isLiveOverride?: boolean;
  summary: LocalizedText;
  recommendation: LocalizedText;
  mapCoords: { x: number; y: number }; // Position on 800x620 Bangalore South Urban map canvas
  geoCoords: { lat: number; lng: number }; // Real GPS coordinates for user location matching
  monthlyTrend: MonthlySamplePoint[];
}

export interface LiveWaterObservation {
  id: string;
  localityId: string;
  localityName: string;
  authorId: string;
  observerName: string;
  waterSource: string;
  ph: number;
  tds: number;
  turbidity: number;
  residualChlorine: number;
  notes?: string;
  visibility: 'public';
  createdAtMs: number;
}

export type ComplaintStatus = 'Pending' | 'Under Review' | 'Resolved';

export interface LiveComplaint {
  id: string;
  referenceCode: string;
  authorId: string;
  reporterName: string;
  localityId: string;
  localityName: string;
  taluk?: string;
  district?: string;
  category: string;
  assignedDepartment?: string;
  urgency: 'low' | 'medium' | 'high';
  waterSource: string;
  affectedHouseholds: number;
  description: string;
  evidenceNote?: string;
  status: ComplaintStatus;
  adminNotes?: string;
  visibility: 'public';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PrivateComplaintContact {
  referenceCode?: string;
  reporterName?: string;
  phone?: string;
  altPhone?: string;
  email?: string;
  address?: string;
  contactInfo?: string;
}

export interface LiveAdvisory {
  id: string;
  title: string;
  localityId: string;
  localityName: string;
  severity: 'Advisory' | 'Caution' | 'Maintenance';
  summary: string;
  precaution: string;
  active: boolean;
  authorId: string;
  createdAtMs: number;
}

export const OORU_ALERT_PDF_PATH =
  '/assets/aistudio/Ooru_Alert-_A_Crowdsourced_Urban_Issue_Reporting_System_for_Bengaluru_c41a032d.pdf';

export interface IssueCategoryOption {
  id: string;
  label: LocalizedText;
  routedAgencyId: 'bwssb' | 'bbmp' | 'kspcb' | 'joint';
}

export const ISSUE_CATEGORIES: IssueCategoryOption[] = [
  {
    id: 'discolored',
    label: { en: 'Discolored or Muddy Water', kn: 'ಬಣ್ಣ ಬದಲಾದ ಅಥವಾ ಮಣ್ಣು ಮಿಶ್ರಿತ ನೀರು' },
    routedAgencyId: 'bwssb',
  },
  {
    id: 'odor',
    label: { en: 'Unusual Odor or Chlorine Smell', kn: 'ಅಸಾಮಾನ್ಯ ದುರ್ವಾಸನೆ ಅಥವಾ ಕ್ಲೋರಿನ್ ವಾಸನೆ' },
    routedAgencyId: 'bwssb',
  },
  {
    id: 'particles',
    label: { en: 'Visible Particles or Sediment', kn: 'ಕಾಣಿಸುವ ಕಣಗಳು ಅಥವಾ ಹೂಳು' },
    routedAgencyId: 'bwssb',
  },
  {
    id: 'hardness',
    label: { en: 'High Hardness or White Scaling', kn: 'ಹೆಚ್ಚು ಗಡಸುತನ ಅಥವಾ ಬಿಳಿ ಪದರ' },
    routedAgencyId: 'kspcb',
  },
  {
    id: 'contamination',
    label: { en: 'Suspected Pipeline Contamination / Leakage', kn: 'ಶಂಕಿತ ಪೈಪ್‌ಲೈನ್ ಕಲುಷಿತತೆ / ಸೋರಿಕೆ' },
    routedAgencyId: 'bwssb',
  },
  {
    id: 'sewage',
    label: { en: 'Sewage Mixing or Waste Dumping', kn: 'ಕೊಳಚೆನೀರು ಮಿಶ್ರಣ ಅಥವಾ ತ್ಯಾಜ್ಯ ವಿಲೇವಾರಿ' },
    routedAgencyId: 'bbmp',
  },
  {
    id: 'other',
    label: { en: 'Other (Specify Problem Below)', kn: 'ಇತರೆ (ಸಮಸ್ಯೆಯನ್ನು ಕೆಳಗೆ ವಿವರಿಸಿ)' },
    routedAgencyId: 'joint',
  },
];

export const BANGALORE_SOUTH_TALUKS: { value: string; label: LocalizedText }[] = [
  {
    value: 'Bengaluru South',
    label: { en: 'Bengaluru South Taluk', kn: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ತಾಲೂಕು' },
  },
  {
    value: 'Anekal',
    label: { en: 'Anekal Taluk (South Urban Extension)', kn: 'ಆನೇಕಲ್ ತಾಲೂಕು (ದಕ್ಷಿಣ ನಗರ ವಿಸ್ತರಣೆ)' },
  },
  {
    value: 'Bengaluru Central (South Zone)',
    label: { en: 'Bengaluru Central (BBMP South Zone)', kn: 'ಬೆಂಗಳೂರು ಕೇಂದ್ರ (BBMP ದಕ್ಷಿಣ ವಲಯ)' },
  },
];

export const BANGALORE_DISTRICTS: { value: string; label: LocalizedText }[] = [
  {
    value: 'Bengaluru Urban',
    label: { en: 'Bengaluru Urban District', kn: 'ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆ' },
  },
];

export function getDefaultTalukForLocality(localityId: string): string {
  if (localityId === 'electronic-city') return 'Anekal';
  if (localityId === 'vv-puram' || localityId === 'basavanagudi') {
    return 'Bengaluru Central (South Zone)';
  }
  return 'Bengaluru South';
}

export interface OfficialRoutingAgency {
  id: 'bwssb' | 'bbmp' | 'kspcb' | 'joint';
  name: string;
  label: LocalizedText;
  email: string;
  helpline: string;
  slaNote: LocalizedText;
}

export const OFFICIAL_ROUTING_AGENCIES: Record<
  'bwssb' | 'bbmp' | 'kspcb' | 'joint',
  OfficialRoutingAgency
> = {
  bwssb: {
    id: 'bwssb',
    name: 'BWSSB – South Division',
    label: {
      en: 'BWSSB – Bengaluru Water Supply & Sewerage Board (South Division)',
      kn: 'BWSSB – ಬೆಂಗಳೂರು ಜಲಮಂಡಳಿ (ದಕ್ಷಿಣ ವಿಭಾಗ)',
    },
    email: 'callcenter@bwssb.gov.in',
    helpline: '1916',
    slaNote: {
      en: 'Primary authority for Cauvery piped water quality, odor, turbidity, pipeline contamination & sewage line faults.',
      kn: 'ಕಾವೇರಿ ಪೈಪ್ ನೀರಿನ ಗುಣಮಟ್ಟ, ವಾಸನೆ, ಕದರುತನ, ಪೈಪ್‌ಲೈನ್ ಸೋರಿಕೆ ಮತ್ತು ಒಳಚರಂಡಿ ದೋಷಗಳ ಪ್ರಮುಖ ಇಲಾಖೆ.',
    },
  },
  bbmp: {
    id: 'bbmp',
    name: 'BBMP – South Zone & BWSSB',
    label: {
      en: 'BBMP – South Zone Office & BWSSB Sanitary Wing',
      kn: 'BBMP – ದಕ್ಷಿಣ ವಲಯ ಕಚೇರಿ ಮತ್ತು BWSSB ನೈರ್ಮಲ್ಯ ವಿಭಾಗ',
    },
    email: 'comm@bbmp.gov.in',
    helpline: '1533',
    slaNote: {
      en: 'Handles stormwater drain overflow, waste dumping near water lines, and public borewell hygiene in South Bengaluru.',
      kn: 'ಮಳೆನೀರು ಚರಂಡಿ ಉಕ್ಕಿ ಹರಿಯುವಿಕೆ, ನೀರಿನ ಪೈಪ್ ಬಳಿ ತ್ಯಾಜ್ಯ ವಿಲೇವಾರಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಬೋರ್‌ವೆಲ್ ನಿರ್ವಹಣೆ.',
    },
  },
  kspcb: {
    id: 'kspcb',
    name: 'KSPCB – Bengaluru South RO',
    label: {
      en: 'KSPCB – Karnataka State Pollution Control Board (Bengaluru South)',
      kn: 'KSPCB – ಕರ್ನಾಟಕ ರಾಜ್ಯ ಮಾಲಿನ್ಯ ನಿಯಂತ್ರಣ ಮಂಡಳಿ (ಬೆಂಗಳೂರು ದಕ್ಷಿಣ)',
    },
    email: 'ro.bengalurusouth@kspcb.gov.in',
    helpline: '1800-425-3322',
    slaNote: {
      en: 'Monitors groundwater mineralization, lake/effluent contamination, and industrial discharge affecting South Urban borewells.',
      kn: 'ಅಂತರ್ಜಲ ಗಡಸುತನ, ಕೆರೆ/ಕೈಗಾರಿಕಾ ಮಾಲಿನ್ಯ ಮತ್ತು ದಕ್ಷಿಣ ನಗರ ಬೋರ್‌ವೆಲ್ ನೀರಿನ ಗುಣಮಟ್ಟದ ಮೇಲ್ವಿಚಾರಣೆ.',
    },
  },
  joint: {
    id: 'joint',
    name: 'BWSSB + BBMP South Joint Desk',
    label: {
      en: 'BWSSB + BBMP South Zone Joint Grievance Desk',
      kn: 'BWSSB + BBMP ದಕ್ಷಿಣ ವಲಯ ಜಂಟಿ ದೂರು ವಿಭಾಗ',
    },
    email: 'callcenter@bwssb.gov.in',
    helpline: '1916 / 1533',
    slaNote: {
      en: 'Joint inter-department routing for custom or multi-agency urban water issues (inspired by Ooru Alert framework).',
      kn: 'ಇತರೆ ಅಥವಾ ಬಹು-ಇಲಾಖೆ ನೀರಿನ ಸಮಸ್ಯೆಗಳಿಗಾಗಿ ಜಂಟಿ ಇಲಾಖಾ ರವಾನೆ (ಊರು ಅಲರ್ಟ್ ಮಾದರಿ).',
    },
  },
};

export interface OfficialOfficeEntry {
  id: string;
  agencyCode: string;
  title: LocalizedText;
  jurisdiction: LocalizedText;
  helpline: string;
  alternatePhone: string;
  email: string;
  website: string;
  officeAddress: LocalizedText;
  visitingHours: LocalizedText;
  whenToEscalate: LocalizedText;
}

export const OFFICIAL_ESCALATION_DIRECTORY: OfficialOfficeEntry[] = [
  {
    id: 'bwssb-hq',
    agencyCode: 'BWSSB 24×7',
    title: {
      en: 'Bengaluru Water Supply & Sewerage Board (BWSSB) — Head Office & Control Room',
      kn: 'ಬೆಂಗಳೂರು ಜಲಮಂಡಳಿ (BWSSB) — ಪ್ರಧಾನ ಕಚೇರಿ ಮತ್ತು ನಿಯಂತ್ರಣ ಕೊಠಡಿ',
    },
    jurisdiction: {
      en: 'Cauvery Water Supply, Quality Testing & Sewerage Across Bengaluru',
      kn: 'ಬೆಂಗಳೂರಿನ ಕಾವೇರಿ ನೀರು ಪೂರೈಕೆ, ಗುಣಮಟ್ಟ ಪರೀಕ್ಷೆ ಮತ್ತು ಒಳಚರಂಡಿ',
    },
    helpline: '1916 (24×7 Toll-Free)',
    alternatePhone: '080-22238888 / 080-22945119',
    email: 'callcenter@bwssb.gov.in',
    website: 'https://bwssb.karnataka.gov.in',
    officeAddress: {
      en: 'Cauvery Bhavan, Kempegowda Road (K.G. Road), Bengaluru – 560009',
      kn: 'ಕಾವೇರಿ ಭವನ, ಕೆಂಪೇಗೌಡ ರಸ್ತೆ (ಕೆ.ಜಿ ರಸ್ತೆ), ಬೆಂಗಳೂರು – 560009',
    },
    visitingHours: {
      en: 'Mon–Sat: 10:00 AM – 5:30 PM (Control Room 24×7)',
      kn: 'ಸೋಮ–ಶನಿ: ಬೆಳಗ್ಗೆ 10:00 – ಸಂಜೆ 5:30 (ನಿಯಂತ್ರಣ ಕೊಠಡಿ 24×7)',
    },
    whenToEscalate: {
      en: 'Use for contaminated/discolored Cauvery tap water, sewage mixing in pipelines, or unresolved local ward faults.',
      kn: 'ಕಲುಷಿತ/ಬಣ್ಣ ಬದಲಾದ ಕಾವೇರಿ ನೀರು, ಪೈಪ್‌ಗಳಲ್ಲಿ ಕೊಳಚೆನೀರು ಮಿಶ್ರಣ ಅಥವಾ ಪರಿಹಾರವಾಗದ ಸ್ಥಳೀಯ ದೂರುಗಳಿಗೆ.',
    },
  },
  {
    id: 'bwssb-south-subdiv',
    agencyCode: 'BWSSB SOUTH',
    title: {
      en: 'BWSSB Bangalore South Sub-Division Offices (Jayanagar, Koramangala & J.P. Nagar)',
      kn: 'BWSSB ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಉಪ-ವಿಭಾಗ ಕಚೇರಿಗಳು (ಜಯನಗರ, ಕೋರಮಂಗಲ ಮತ್ತು ಜೆ.ಪಿ ನಗರ)',
    },
    jurisdiction: {
      en: 'Jayanagar, Basavanagudi, V.V. Puram, BTM, Koramangala, HSR, J.P. Nagar, Banashankari & Kudlu',
      kn: 'ಜಯನಗರ, ಬಸವನಗುಡಿ, ವಿ.ವಿ ಪುರಂ, ಬಿ.ಟಿ.ಎಂ, ಕೋರಮಂಗಲ, ಎಚ್.ಎಸ್.ಆರ್, ಜೆ.ಪಿ ನಗರ, ಬನಶಂಕರಿ ಮತ್ತು ಕೂಡ್ಲು',
    },
    helpline: '1916',
    alternatePhone: '080-26561144 (South-1) / 080-25532056 (South-East)',
    email: 'ce-maintenance@bwssb.gov.in',
    website: 'https://bwssb.karnataka.gov.in',
    officeAddress: {
      en: 'South-1: 4th Block Jayanagar (Near Jayanagar Shopping Complex), Bengaluru – 560011 · South-East: 3rd Block Koramangala / J.P. Nagar 8th Phase Kothnur GLR Unit, Bengaluru – 560078',
      kn: 'ದಕ್ಷಿಣ-1: 4ನೇ ಬ್ಲಾಕ್ ಜಯನಗರ (ಜಯನಗರ ಶಾಪಿಂಗ್ ಕಾಂಪ್ಲೆಕ್ಸ್ ಹತ್ತಿರ), ಬೆಂಗಳೂರು – 560011 · ಆಗ್ನೇಯ: 3ನೇ ಬ್ಲಾಕ್ ಕೋರಮಂಗಲ / ಜೆ.ಪಿ ನಗರ 8ನೇ ಹಂತ ಕೊತ್ತನೂರು GLR ಘಟಕ, ಬೆಂಗಳೂರು – 560078',
    },
    visitingHours: {
      en: 'Mon–Sat: 10:00 AM – 5:30 PM (Walk-in Assistant Executive Engineer Desk)',
      kn: 'ಸೋಮ–ಶನಿ: ಬೆಳಗ್ಗೆ 10:00 – ಸಂಜೆ 5:30 (ಸಹಾಯಕ ಕಾರ್ಯಪಾಲಕ ಅಭಿಯಂತರರ ಕಚೇರಿ)',
    },
    whenToEscalate: {
      en: 'Visit in person with your Report ID for immediate valve inspection, street pipeline flushing, or on-site water sample collection.',
      kn: 'ತಕ್ಷಣದ ವಾಲ್ವ್ ತಪಾಸಣೆ, ಪೈಪ್‌ಲೈನ್ ಶುದ್ಧೀಕರಣ ಅಥವಾ ಸ್ಥಳದಲ್ಲೇ ನೀರಿನ ಮಾದರಿ ಸಂಗ್ರಹಣೆಗಾಗಿ ನಿಮ್ಮ ವರದಿ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಭೇಟಿ ನೀಡಿ.',
    },
  },
  {
    id: 'bbmp-south',
    agencyCode: 'BBMP SOUTH',
    title: {
      en: 'BBMP South Zone Joint Commissioner Office & Sahaaya Helpline',
      kn: 'BBMP ದಕ್ಷಿಣ ವಲಯ ಜಂಟಿ ಆಯುಕ್ತರ ಕಚೇರಿ ಮತ್ತು ಸಹಾಯ ಸಹಾಯವಾಣಿ',
    },
    jurisdiction: {
      en: 'BBMP South Zone Wards (Drainage, Waste Dumping Near Water Lines & Public Borewells)',
      kn: 'BBMP ದಕ್ಷಿಣ ವಲಯ ವಾರ್ಡ್‌ಗಳು (ಚರಂಡಿ, ತ್ಯಾಜ್ಯ ವಿಲೇವಾರಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಬೋರ್‌ವೆಲ್)',
    },
    helpline: '1533 (24×7 BBMP Sahaaya)',
    alternatePhone: '080-22660000 / 080-26566362',
    email: 'comm@bbmp.gov.in',
    website: 'https://nammabengaluru.org.in',
    officeAddress: {
      en: 'BBMP South Zone Office, 9th Main, 9th Cross, 2nd Block Jayanagar, Bengaluru – 560011',
      kn: 'BBMP ದಕ್ಷಿಣ ವಲಯ ಕಚೇರಿ, 9ನೇ ಮುಖ್ಯರಸ್ತೆ, 9ನೇ ಕ್ರಾಸ್, 2ನೇ ಬ್ಲಾಕ್ ಜಯನಗರ, ಬೆಂಗಳೂರು – 560011',
    },
    visitingHours: {
      en: 'Mon–Sat: 10:00 AM – 5:30 PM (Public Grievance Cell)',
      kn: 'ಸೋಮ–ಶನಿ: ಬೆಳಗ್ಗೆ 10:00 – ಸಂಜೆ 5:30 (ಸಾರ್ವಜನಿಕ ದೂರು ವಿಭಾಗ)',
    },
    whenToEscalate: {
      en: 'Contact for stormwater drain backflow, garbage dumping near sumps/borewells, or ward-level public health sanitation.',
      kn: 'ಮಳೆನೀರು ಚರಂಡಿ ಸಮಸ್ಯೆ, ಸಂಪ್/ಬೋರ್‌ವೆಲ್ ಬಳಿ ಕಸ ವಿಲೇವಾರಿ ಅಥವಾ ವಾರ್ಡ್ ಮಟ್ಟದ ನೈರ್ಮಲ್ಯ ದೂರುಗಳಿಗೆ.',
    },
  },
  {
    id: 'kspcb-south',
    agencyCode: 'KSPCB',
    title: {
      en: 'Karnataka State Pollution Control Board (KSPCB) — Bengaluru South Regional Office',
      kn: 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ಮಾಲಿನ್ಯ ನಿಯಂತ್ರಣ ಮಂಡಳಿ (KSPCB) — ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಪ್ರಾದೇಶಿಕ ಕಚೇರಿ',
    },
    jurisdiction: {
      en: 'Groundwater Pollution, Lake Contamination & Chemical Effluent Monitoring',
      kn: 'ಅಂತರ್ಜಲ ಮಾಲಿನ್ಯ, ಕೆರೆ ಕಲುಷಿತತೆ ಮತ್ತು ರಾಸಾಯನಿಕ ತ್ಯಾಜ್ಯ ಮೇಲ್ವಿಚಾರಣೆ',
    },
    helpline: '1800-425-3322 (Toll-Free)',
    alternatePhone: '080-25589112 / 080-25581383',
    email: 'ro.bengalurusouth@kspcb.gov.in',
    website: 'https://kspcb.karnataka.gov.in',
    officeAddress: {
      en: 'Head Office: "Parisara Bhavana", #49, Church Street, Bengaluru – 560001 · Regional Office (South): Nisarga Bhavan, 7th D Cross, Thimmaiah Road, Shivanagar, Bengaluru – 560079',
      kn: 'ಪ್ರಧಾನ ಕಚೇರಿ: "ಪರಿಸರ ಭವನ", #49, ಚರ್ಚ್ ಸ್ಟ್ರೀಟ್, ಬೆಂಗಳೂರು – 560001 · ಪ್ರಾದೇಶಿಕ ಕಚೇರಿ (ದಕ್ಷಿಣ): ನಿಸರ್ಗ ಭವನ, 7ನೇ ಡಿ ಕ್ರಾಸ್, ತಿಮ್ಮಯ್ಯ ರಸ್ತೆ, ಶಿವನಗರ, ಬೆಂಗಳೂರು – 560079',
    },
    visitingHours: {
      en: 'Mon–Fri: 10:00 AM – 5:30 PM (2nd & 4th Saturdays Closed)',
      kn: 'ಸೋಮ–ಶುಕ್ರ: ಬೆಳಗ್ಗೆ 10:00 – ಸಂಜೆ 5:30 (2ನೇ ಮತ್ತು 4ನೇ ಶನಿವಾರ ರಜೆ)',
    },
    whenToEscalate: {
      en: 'Escalate suspected chemical/industrial seepage into borewells, severe TDS/nitrate spikes, or lake foam/pollution.',
      kn: 'ಬೋರ್‌ವೆಲ್‌ಗಳಿಗೆ ರಾಸಾಯನಿಕ ಸೋರಿಕೆ, ಅತಿಯಾದ TDS/ನೈಟ್ರೇಟ್ ಅಥವಾ ಕೆರೆ ಮಾಲಿನ್ಯದ ದೂರುಗಳಿಗೆ.',
    },
  },
  {
    id: 'dc-bengaluru-urban',
    agencyCode: 'DC OFFICE / 1902',
    title: {
      en: 'Deputy Commissioner Office (Bengaluru Urban) & Karnataka Janaspandana Escalation',
      kn: 'ಜಿಲ್ಲಾಧಿಕಾರಿಗಳ ಕಚೇರಿ (ಬೆಂಗಳೂರು ನಗರ) ಮತ್ತು ಕರ್ನಾಟಕ ಜನಸ್ಪಂದನ',
    },
    jurisdiction: {
      en: 'Bengaluru South Taluk, Anekal Taluk & Inter-Department Escalations',
      kn: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ತಾಲೂಕು, ಆನೇಕಲ್ ತಾಲೂಕು ಮತ್ತು ಅಂತರ-ಇಲಾಖಾ ಮೇಲ್ಮನವಿಗಳು',
    },
    helpline: '1902 (Janaspandana State Helpline)',
    alternatePhone: '080-22211292 / 080-22211106',
    email: 'deo.bangaloreu@gmail.com',
    website: 'https://ipgrs.karnataka.gov.in',
    officeAddress: {
      en: 'Deputy Commissioner Office, Kandaya Bhavan, Kempegowda Road, Bengaluru – 560009 (Bengaluru South Tahsildar Office: Kandaya Bhavan Complex)',
      kn: 'ಜಿಲ್ಲಾಧಿಕಾರಿಗಳ ಕಚೇರಿ, ಕಂದಾಯ ಭವನ, ಕೆಂಪೇಗೌಡ ರಸ್ತೆ, ಬೆಂಗಳೂರು – 560009 (ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ: ಕಂದಾಯ ಭವನ)',
    },
    visitingHours: {
      en: 'Mon–Sat: 10:00 AM – 5:30 PM (Public Grievance Hearing)',
      kn: 'ಸೋಮ–ಶನಿ: ಬೆಳಗ್ಗೆ 10:00 – ಸಂಜೆ 5:30 (ಸಾರ್ವಜನಿಕ ಕುಂದುಕೊರತೆ ವಿಭಾಗ)',
    },
    whenToEscalate: {
      en: 'Approach with your Report ID & photos if BWSSB/BBMP fails to resolve a multi-household drinking water issue within 7 days.',
      kn: 'BWSSB/BBMP 7 ದಿನಗಳೊಳಗೆ ಹಲವು ಮನೆಗಳ ಕುಡಿಯುವ ನೀರಿನ ಸಮಸ್ಯೆ ಪರಿಹರಿಸದಿದ್ದರೆ ವರದಿ ಸಂಖ್ಯೆ ಮತ್ತು ಫೋಟೋಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಿ.',
    },
  },
  {
    id: 'bwssb-water-lab',
    agencyCode: 'WATER LAB',
    title: {
      en: 'BWSSB Central Water Quality Testing Laboratory',
      kn: 'BWSSB ಕೇಂದ್ರ ಜಲ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯ',
    },
    jurisdiction: {
      en: 'Certified Physico-Chemical & Bacteriological Household Water Testing',
      kn: 'ಪ್ರಮಾಣೀಕೃತ ಭೌತ-ರಾಸಾಯನಿಕ ಮತ್ತು ಬ್ಯಾಕ್ಟೀರಿಯಾ ಕುಡಿಯುವ ನೀರಿನ ಪರೀಕ್ಷೆ',
    },
    helpline: '1916',
    alternatePhone: '080-22945180',
    email: 'callcenter@bwssb.gov.in',
    website: 'https://bwssb.karnataka.gov.in',
    officeAddress: {
      en: 'BWSSB Quality Assurance Laboratory, High Grounds Reservoir Complex, Sankey Road, Bengaluru – 560001',
      kn: 'BWSSB ಗುಣಮಟ್ಟ ಭರವಸೆ ಪ್ರಯೋಗಾಲಯ, ಹೈ ಗ್ರೌಂಡ್ಸ್ ಜಲಾಶಯ ಸಂಕೀರ್ಣ, ಸ್ಯಾಂಕಿ ರಸ್ತೆ, ಬೆಂಗಳೂರು – 560001',
    },
    visitingHours: {
      en: 'Mon–Fri: 10:30 AM – 3:30 PM (Sample Submission Window)',
      kn: 'ಸೋಮ–ಶುಕ್ರ: ಬೆಳಗ್ಗೆ 10:30 – ಮಧ್ಯಾಹ್ನ 3:30 (ಮಾದರಿ ಸಲ್ಲಿಕೆ ಸಮಯ)',
    },
    whenToEscalate: {
      en: 'Submit a 1-litre clean bottle sample if you need an official laboratory certificate for pH, TDS, nitrate, or coliform count.',
      kn: 'pH, TDS, ನೈಟ್ರೇಟ್ ಅಥವಾ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಅಧಿಕೃತ ಪ್ರಯೋಗಾಲಯ ವರದಿಗಾಗಿ 1 ಲೀಟರ್ ನೀರಿನ ಮಾದರಿಯನ್ನು ಸಲ್ಲಿಸಿ.',
    },
  },
];

const MONTHS: Record<string, LocalizedText> = {
  Jul26: { en: "Jul '26", kn: "ಜು '26" },
  Aug26: { en: "Aug '26", kn: "ಆಗ '26" },
  Sep26: { en: "Sep '26", kn: "ಸೆ '26" },
  Oct26: { en: "Oct '26", kn: "ಅ '26" },
  Nov26: { en: "Nov '26", kn: "ನ '26" },
  Dec26: { en: "Dec '26", kn: "ಡಿ '26" },
};

export interface LiveSyncReference {
  id: string;
  year: string;
  label: LocalizedText;
  detail: LocalizedText;
  url: string;
}

export const LIVE_SYNC_REFERENCES_2025_2026: LiveSyncReference[] = [
  {
    id: 'ieee-idciot-2026-sync',
    year: '2026',
    label: {
      en: 'IEEE IDCIoT 2026 · Ooru Alert',
      kn: 'IEEE IDCIoT 2026 · ಊರು ಅಲರ್ಟ್',
    },
    detail: {
      en: 'Bengaluru live crowdsourced civic telemetry & routing',
      kn: 'ಬೆಂಗಳೂರು ನೈಜ-ಸಮಯದ ನಾಗರಿಕ ವರದಿ ಮತ್ತು ಇಲಾಖಾ ರವಾನೆ',
    },
    url: OORU_ALERT_PDF_PATH,
  },
  {
    id: 'ieee-icsses-2025-sync',
    year: '2025',
    label: {
      en: 'IEEE ICSSES 2025 · Real-Time IoT WQM',
      kn: 'IEEE ICSSES 2025 · ನೇರ IoT ಜಲ ಮೇಲ್ವಿಚಾರಣೆ',
    },
    detail: {
      en: 'Live pH/TDS/turbidity cloud streaming (DOI: 10.1109/ICSSES64899.2025.11009436)',
      kn: 'ನೇರ pH/TDS/ಕದರುತನ ಕ್ಲೌಡ್ ಸಿಂಕ್ (DOI: 10.1109/ICSSES64899.2025.11009436)',
    },
    url: 'https://doi.org/10.1109/ICSSES64899.2025.11009436',
  },
  {
    id: 'ieee-wams-2025-sync',
    year: '2025',
    label: {
      en: 'IEEE WAMS 2025 · Wireless Water Telemetry',
      kn: 'IEEE WAMS 2025 · ವೈರ್‌ಲೆಸ್ ಜಲ ಟೆಲಿಮೆಟ್ರಿ',
    },
    detail: {
      en: 'Automated live contamination sync (DOI: 10.1109/WAMS64402.2025.11158078)',
      kn: 'ಸ್ವಯಂಚಾಲಿತ ನೇರ ಮಾಲಿನ್ಯ ಪತ್ತೆ ಸಿಂಕ್ (DOI: 10.1109/WAMS64402.2025.11158078)',
    },
    url: 'https://doi.org/10.1109/WAMS64402.2025.11158078',
  },
  {
    id: 'ieee-icriset-2025-sync',
    year: '2025',
    label: {
      en: 'IEEE ICRISET 2025 · LoRaWAN Digital Twin',
      kn: 'IEEE ICRISET 2025 · LoRaWAN ಡಿಜಿಟಲ್ ಟ್ವಿನ್',
    },
    detail: {
      en: 'AI & LoRaWAN live water telemetry (DOI: 10.1109/ICRISET64803.2025.11253709)',
      kn: 'AI ಮತ್ತು LoRaWAN ನೇರ ಜಲ ಟೆಲಿಮೆಟ್ರಿ (DOI: 10.1109/ICRISET64803.2025.11253709)',
    },
    url: 'https://doi.org/10.1109/ICRISET64803.2025.11253709',
  },
  {
    id: 'bwssb-kspcb-2025-2026',
    year: '2025–2026',
    label: {
      en: 'BWSSB Cauvery Stage V & KSPCB / CGWB',
      kn: 'BWSSB ಕಾವೇರಿ ಹಂತ-5 ಮತ್ತು KSPCB / CGWB',
    },
    detail: {
      en: '2025–2026 Bengaluru South Urban supply & groundwater benchmark',
      kn: '2025–2026 ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಪೂರೈಕೆ ಮತ್ತು ಅಂತರ್ಜಲ ಮಾನದಂಡ',
    },
    url: 'https://bwssb.karnataka.gov.in',
  },
];

const SRC_CAUVERY: LocalizedText = {
  en: 'Cauvery Piped Supply',
  kn: 'ಕಾವೇರಿ ಪೈಪ್ ನೀರು ಪೂರೈಕೆ',
};
const SRC_MIXED: LocalizedText = {
  en: 'Mixed (Cauvery + Borewell)',
  kn: 'ಮಿಶ್ರ (ಕಾವೇರಿ + ಬೋರ್‌ವೆಲ್)',
};
const SRC_BOREWELL: LocalizedText = {
  en: 'Borewell & Tanker Supply',
  kn: 'ಬೋರ್‌ವೆಲ್ ಮತ್ತು ಟ್ಯಾಂಕರ್ ಪೂರೈಕೆ',
};
const BASELINE_LABEL: LocalizedText = {
  en: '2025–2026 BWSSB / KSPCB South Baseline · Live Sync Ready',
  kn: '2025–2026 BWSSB / KSPCB ದಕ್ಷಿಣ ಮೂಲ ದತ್ತಾಂಶ · ನೇರ ಸಿಂಕ್ ಸಿದ್ಧ',
};

/**
 * Bangalore South Urban Localities ONLY
 * Calibrated to 2025–2026 BWSSB Cauvery Stage V / KSPCB South Bengaluru corridor reference points
 * (S1–S16) and live Firestore citizen/field readings with real-time snapshot sync.
 */
export const BANGALORE_SOUTH_LOCALITIES: LocalityWaterData[] = [
  {
    id: 'vv-puram',
    name: 'V.V. Puram & K.R. Road',
    nameKn: 'ವಿ.ವಿ ಪುರಂ ಮತ್ತು ಕೆ.ಆರ್ ರಸ್ತೆ',
    cluster: 'Central-South',
    pincode: '560004',
    bbmpSampleCode: 'S-1 · BIT / V.V. Puram',
    status: 'safe',
    waterSource: SRC_CAUVERY,
    ph: 7.3,
    tds: 218,
    turbidity: 0.6,
    residualChlorine: 0.34,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Primary treated Cauvery municipal supply corridor around V.V. Puram and K.R. Road remains well within BIS IS 10500 acceptable limits in 2025–2026 monitoring.',
      kn: '2025–2026 ಮೇಲ್ವಿಚಾರಣೆಯಂತೆ ವಿ.ವಿ ಪುರಂ ಮತ್ತು ಕೆ.ಆರ್ ರಸ್ತೆ ಸುತ್ತಮುತ್ತಲಿನ ಕಾವೇರಿ ಪೈಪ್ ನೀರು BIS IS 10500 ಸ್ವೀಕಾರಾರ್ಹ ಮಿತಿಯಲ್ಲಿದೆ.',
    },
    recommendation: {
      en: 'Standard sediment + UV filtration maintains mineral balance; flush taps briefly after line maintenance.',
      kn: 'ಸಾಮಾನ್ಯ ಸೆಡಿಮೆಂಟ್ + UV ಫಿಲ್ಟರ್ ಸಾಕಾಗುತ್ತದೆ; ಪೈಪ್ ನಿರ್ವಹಣೆಯ ನಂತರ ನಲ್ಲಿಯನ್ನು ಸ್ವಲ್ಪ ಹೊತ್ತು ಹರಿಸಿ.',
    },
    mapCoords: { x: 268, y: 112 },
    geoCoords: { lat: 12.9535, lng: 77.5737 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 230, ph: 7.4 },
      { month: MONTHS.Aug26, tds: 224, ph: 7.3 },
      { month: MONTHS.Sep26, tds: 215, ph: 7.2 },
      { month: MONTHS.Oct26, tds: 220, ph: 7.3 },
      { month: MONTHS.Nov26, tds: 216, ph: 7.3 },
      { month: MONTHS.Dec26, tds: 218, ph: 7.3 },
    ],
  },
  {
    id: 'basavanagudi',
    name: 'Basavanagudi',
    nameKn: 'ಬಸವನಗುಡಿ',
    cluster: 'Central-South',
    pincode: '560004',
    bbmpSampleCode: 'S-3 · Residential Tap',
    status: 'safe',
    waterSource: SRC_CAUVERY,
    ph: 7.2,
    tds: 225,
    turbidity: 0.6,
    residualChlorine: 0.32,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Consistent treated Cauvery supply with near-neutral pH, low dissolved solids, and reliable protective residual chlorine.',
      kn: 'ತಟಸ್ಥ pH, ಕಡಿಮೆ ಲವಣಗಳು ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ ಉಳಿಕೆ ಕ್ಲೋರಿನ್ ಹೊಂದಿರುವ ಸ್ಥಿರ ಕಾವೇರಿ ನೀರು.',
    },
    recommendation: {
      en: 'Clean overhead tanks every 6 months to prevent secondary contamination in older pipelines.',
      kn: 'ಹಳೆಯ ಪೈಪ್‌ಗಳಲ್ಲಿ ದ್ವಿತೀಯ ಕಲುಷಿತತೆ ತಡೆಯಲು ಪ್ರತಿ 6 ತಿಂಗಳಿಗೊಮ್ಮೆ ಟ್ಯಾಂಕ್ ಸ್ವಚ್ಛಗೊಳಿಸಿ.',
    },
    mapCoords: { x: 198, y: 186 },
    geoCoords: { lat: 12.9406, lng: 77.5738 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 238, ph: 7.3 },
      { month: MONTHS.Aug26, tds: 232, ph: 7.2 },
      { month: MONTHS.Sep26, tds: 220, ph: 7.2 },
      { month: MONTHS.Oct26, tds: 226, ph: 7.2 },
      { month: MONTHS.Nov26, tds: 222, ph: 7.2 },
      { month: MONTHS.Dec26, tds: 225, ph: 7.2 },
    ],
  },
  {
    id: 'jayanagar',
    name: 'Jayanagar',
    nameKn: 'ಜಯನಗರ',
    cluster: 'Core South',
    pincode: '560011',
    bbmpSampleCode: 'S-11 · Jayanagar Block',
    status: 'safe',
    waterSource: SRC_CAUVERY,
    ph: 7.3,
    tds: 235,
    turbidity: 0.7,
    residualChlorine: 0.31,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: '2025–2026 BWSSB South Bengaluru baseline indicates balanced pH (7.3) and low TDS across Jayanagar residential blocks.',
      kn: '2025–2026 BWSSB ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೂಲ ದತ್ತಾಂಶದಂತೆ ಜಯನಗರದಲ್ಲಿ ಸಮತೋಲಿತ pH (7.3) ಮತ್ತು ಕಡಿಮೆ TDS ಇದೆ.',
    },
    recommendation: {
      en: 'UV/UF filtration is ideal; avoid stripping healthy minerals with overly aggressive RO.',
      kn: 'UV/UF ಶುದ್ಧೀಕರಣ ಸೂಕ್ತ; ಆರೋಗ್ಯಕರ ಖನಿಜಗಳನ್ನು ತೆಗೆಯುವ ಅತಿಯಾದ RO ಬಳಕೆ ಬೇಡ.',
    },
    mapCoords: { x: 286, y: 248 },
    geoCoords: { lat: 12.9299, lng: 77.5824 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 248, ph: 7.4 },
      { month: MONTHS.Aug26, tds: 242, ph: 7.3 },
      { month: MONTHS.Sep26, tds: 230, ph: 7.2 },
      { month: MONTHS.Oct26, tds: 236, ph: 7.3 },
      { month: MONTHS.Nov26, tds: 232, ph: 7.3 },
      { month: MONTHS.Dec26, tds: 235, ph: 7.3 },
    ],
  },
  {
    id: 'byrasandra',
    name: 'Byrasandra',
    nameKn: 'ಬೈರಸಂದ್ರ',
    cluster: 'Core South',
    pincode: '560011',
    bbmpSampleCode: 'S-14 · Byrasandra Public Point',
    status: 'safe',
    waterSource: SRC_MIXED,
    ph: 7.4,
    tds: 340,
    turbidity: 0.9,
    residualChlorine: 0.25,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: '2025–2026 South Bengaluru monitoring near Byrasandra shows acceptable pH and dissolved solids with occasional borewell mixing.',
      kn: '2025–2026 ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೇಲ್ವಿಚಾರಣೆಯಂತೆ ಬೈರಸಂದ್ರದಲ್ಲಿ ಸ್ವೀಕಾರಾರ್ಹ pH ಮತ್ತು ಲವಣ ಮಟ್ಟವಿದೆ.',
    },
    recommendation: {
      en: 'Inspect domestic sumps after monsoon showers and verify clarity before drinking.',
      kn: 'ಮಳೆಯ ನಂತರ ಮನೆಯ ಸಂಪ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕುಡಿಯುವ ಮುನ್ನ ಸ್ಪಷ್ಟತೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    },
    mapCoords: { x: 356, y: 274 },
    geoCoords: { lat: 12.9316, lng: 77.5955 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 375, ph: 7.5 },
      { month: MONTHS.Aug26, tds: 362, ph: 7.5 },
      { month: MONTHS.Sep26, tds: 345, ph: 7.4 },
      { month: MONTHS.Oct26, tds: 342, ph: 7.4 },
      { month: MONTHS.Nov26, tds: 336, ph: 7.4 },
      { month: MONTHS.Dec26, tds: 340, ph: 7.4 },
    ],
  },
  {
    id: 'adugodi',
    name: 'Adugodi',
    nameKn: 'ಆಡುಗೋಡಿ',
    cluster: 'Central-South',
    pincode: '560030',
    bbmpSampleCode: 'S-4 · Police Quarters / Public Point',
    status: 'safe',
    waterSource: SRC_MIXED,
    ph: 7.5,
    tds: 365,
    turbidity: 0.95,
    residualChlorine: 0.24,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: '2025–2026 BWSSB / KSPCB South Bengaluru monitoring across Adugodi residential and public quarters stays within IS 10500 desirable bounds.',
      kn: '2025–2026 BWSSB / KSPCB ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ಆಡುಗೋಡಿ ಪ್ರದೇಶವು IS 10500 ಮಿತಿಯಲ್ಲಿದೆ.',
    },
    recommendation: {
      en: 'Replace sediment pre-filters quarterly and report any unusual odor even when water looks clear.',
      kn: 'ಪ್ರತಿ 3 ತಿಂಗಳಿಗೊಮ್ಮೆ ಸೆಡಿಮೆಂಟ್ ಫಿಲ್ಟರ್ ಬದಲಾಯಿಸಿ ಮತ್ತು ನೀರು ಸ್ಪಷ್ಟವಾಗಿದ್ದರೂ ವಾಸನೆ ಬಂದರೆ ದೂರು ನೀಡಿ.',
    },
    mapCoords: { x: 462, y: 174 },
    geoCoords: { lat: 12.9410, lng: 77.6081 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 392, ph: 7.6 },
      { month: MONTHS.Aug26, tds: 380, ph: 7.5 },
      { month: MONTHS.Sep26, tds: 368, ph: 7.5 },
      { month: MONTHS.Oct26, tds: 370, ph: 7.5 },
      { month: MONTHS.Nov26, tds: 362, ph: 7.5 },
      { month: MONTHS.Dec26, tds: 365, ph: 7.5 },
    ],
  },
  {
    id: 'koramangala',
    name: 'Koramangala',
    nameKn: 'ಕೋರಮಂಗಲ',
    cluster: 'South-East Corridor',
    pincode: '560034',
    bbmpSampleCode: 'S-2 · Borewell Outlier Watch',
    status: 'attention',
    waterSource: SRC_MIXED,
    ph: 7.9,
    tds: 910,
    turbidity: 2.6,
    residualChlorine: 0.14,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: '2025–2026 KSPCB & CGWB Bengaluru South groundwater watch continues to flag high mineralization in localized Koramangala borewell pockets (historical peaks up to 1910 mg/L TDS at S-2).',
      kn: '2025–2026 KSPCB ಮತ್ತು CGWB ಅಂತರ್ಜಲ ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ಕೋರಮಂಗಲದ ಕೆಲವು ಬೋರ್‌ವೆಲ್‌ಗಳಲ್ಲಿ ಹೆಚ್ಚಿನ ಖನಿಜ ಮಟ್ಟ (S-2ರಲ್ಲಿ 1910 mg/L TDS ವರೆಗೆ) ಗುರುತಿಸಲಾಗಿದೆ.',
    },
    recommendation: {
      en: 'Verify whether your building supplies Cauvery or borewell water; use RO + UV for borewell lines.',
      kn: 'ನಿಮ್ಮ ಕಟ್ಟಡವು ಕಾವೇರಿ ಅಥವಾ ಬೋರ್‌ವೆಲ್ ನೀರು ಬಳಸುತ್ತಿದೆಯೇ ಖಚಿತಪಡಿಸಿಕೊಂಡು ಬೋರ್‌ವೆಲ್ ನೀರಿಗೆ RO + UV ಬಳಸಿ.',
    },
    mapCoords: { x: 562, y: 214 },
    geoCoords: { lat: 12.9352, lng: 77.6245 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 1120, ph: 8.1 },
      { month: MONTHS.Aug26, tds: 1040, ph: 8.0 },
      { month: MONTHS.Sep26, tds: 960, ph: 7.9 },
      { month: MONTHS.Oct26, tds: 940, ph: 7.9 },
      { month: MONTHS.Nov26, tds: 905, ph: 7.9 },
      { month: MONTHS.Dec26, tds: 910, ph: 7.9 },
    ],
  },
  {
    id: 'tavarekere',
    name: 'Tavarekere',
    nameKn: 'ತಾವರೆಕೆರೆ',
    cluster: 'Core South',
    pincode: '560029',
    bbmpSampleCode: 'S-6 · Mess & Residential Cluster',
    status: 'moderate',
    waterSource: SRC_MIXED,
    ph: 7.7,
    tds: 545,
    turbidity: 1.7,
    residualChlorine: 0.19,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'High-density residential & student food-mess corridor in 2025–2026 South Bengaluru monitoring; blended borewell supply nudges TDS slightly above 500 mg/L.',
      kn: '2025–2026 ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ತಾವರೆಕೆರೆಯ ಬೋರ್‌ವೆಲ್ ಮಿಶ್ರಣದಿಂದ TDS 500 mg/L ಗಿಂತ ಸ್ವಲ್ಪ ಹೆಚ್ಚಿದೆ.',
    },
    recommendation: {
      en: 'Use calibrated RO + UV filtration and clean hostel/apartment overhead tanks twice a year.',
      kn: 'RO + UV ಶುದ್ಧೀಕರಣ ಬಳಸಿ ಮತ್ತು ಹಾಸ್ಟೆಲ್/ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಟ್ಯಾಂಕ್‌ಗಳನ್ನು ವರ್ಷಕ್ಕೆರಡು ಬಾರಿ ಸ್ವಚ್ಛಗೊಳಿಸಿ.',
    },
    mapCoords: { x: 448, y: 256 },
    geoCoords: { lat: 12.9279, lng: 77.6075 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 610, ph: 7.8 },
      { month: MONTHS.Aug26, tds: 588, ph: 7.8 },
      { month: MONTHS.Sep26, tds: 560, ph: 7.7 },
      { month: MONTHS.Oct26, tds: 552, ph: 7.7 },
      { month: MONTHS.Nov26, tds: 540, ph: 7.7 },
      { month: MONTHS.Dec26, tds: 545, ph: 7.7 },
    ],
  },
  {
    id: 'btm-layout',
    name: 'BTM Layout',
    nameKn: 'ಬಿ.ಟಿ.ಎಂ ಲೇಔಟ್',
    cluster: 'Core South',
    pincode: '560076',
    bbmpSampleCode: 'S-8 · BTM Stage 1 & 2',
    status: 'safe',
    waterSource: SRC_MIXED,
    ph: 7.4,
    tds: 355,
    turbidity: 0.9,
    residualChlorine: 0.26,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: '2025–2026 BWSSB / KSPCB South Bengaluru baseline readings show balanced pH and acceptable turbidity across primary residential layouts.',
      kn: '2025–2026 BWSSB / KSPCB ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೂಲ ಅಳತೆಗಳು ಬಿ.ಟಿ.ಎಂ ಲೇಔಟ್‌ನಲ್ಲಿ ಸಮತೋಲಿತ pH ಮತ್ತು ಸ್ವೀಕಾರಾರ್ಹ ಕದರುತನ ತೋರಿಸುತ್ತವೆ.',
    },
    recommendation: {
      en: 'Keep underground sumps sealed against rainwater runoff and test TDS quarterly.',
      kn: 'ಮಳೆನೀರು ಸೇರದಂತೆ ಭೂಗತ ಸಂಪ್‌ಗಳನ್ನು ಮುಚ್ಚಿಡಿ ಮತ್ತು ಪ್ರತಿ 3 ತಿಂಗಳಿಗೊಮ್ಮೆ TDS ಪರೀಕ್ಷಿಸಿ.',
    },
    mapCoords: { x: 454, y: 336 },
    geoCoords: { lat: 12.9166, lng: 77.6101 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 390, ph: 7.5 },
      { month: MONTHS.Aug26, tds: 376, ph: 7.5 },
      { month: MONTHS.Sep26, tds: 362, ph: 7.4 },
      { month: MONTHS.Oct26, tds: 360, ph: 7.4 },
      { month: MONTHS.Nov26, tds: 350, ph: 7.4 },
      { month: MONTHS.Dec26, tds: 355, ph: 7.4 },
    ],
  },
  {
    id: 'banashankari',
    name: 'Banashankari',
    nameKn: 'ಬನಶಂಕರಿ',
    cluster: 'Core South',
    pincode: '560070',
    bbmpSampleCode: 'S-12 · Banashankari 2nd & 3rd Stage',
    status: 'safe',
    waterSource: SRC_CAUVERY,
    ph: 7.3,
    tds: 280,
    turbidity: 0.8,
    residualChlorine: 0.29,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Predominantly Cauvery-served South Urban layout with low mineral hardness and clear optical baseline.',
      kn: 'ಮುಖ್ಯವಾಗಿ ಕಾವೇರಿ ನೀರು ಪೂರೈಕೆಯಿರುವ ಬನಶಂಕರಿಯಲ್ಲಿ ಕಡಿಮೆ ಗಡಸುತನ ಮತ್ತು ಸ್ಪಷ್ಟ ನೀರಿನ ಮಟ್ಟವಿದೆ.',
    },
    recommendation: {
      en: 'Standard sediment + UV purification is effective; monitor clarity after heavy monsoon rain.',
      kn: 'ಸೆಡಿಮೆಂಟ್ + UV ಶುದ್ಧೀಕರಣ ಸಾಕು; ಭಾರೀ ಮಳೆಯ ನಂತರ ನೀರಿನ ಸ್ಪಷ್ಟತೆಯನ್ನು ಗಮನಿಸಿ.',
    },
    mapCoords: { x: 168, y: 318 },
    geoCoords: { lat: 12.9255, lng: 77.5468 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 298, ph: 7.4 },
      { month: MONTHS.Aug26, tds: 292, ph: 7.3 },
      { month: MONTHS.Sep26, tds: 278, ph: 7.3 },
      { month: MONTHS.Oct26, tds: 284, ph: 7.3 },
      { month: MONTHS.Nov26, tds: 276, ph: 7.3 },
      { month: MONTHS.Dec26, tds: 280, ph: 7.3 },
    ],
  },
  {
    id: 'jp-nagar',
    name: 'J.P. Nagar & Kothnur (8th Phase)',
    nameKn: 'ಜೆ.ಪಿ ನಗರ ಮತ್ತು ಕೊತ್ತನೂರು (8ನೇ ಹಂತ)',
    cluster: 'Outer South',
    pincode: '560078',
    bbmpSampleCode: 'S-10 · Kothur Dinne GLR / Stakeholder Site',
    status: 'moderate',
    waterSource: SRC_MIXED,
    ph: 7.7,
    tds: 560,
    turbidity: 1.9,
    residualChlorine: 0.18,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Outer J.P. Nagar 8th Phase & Kothnur transition zone (expanding under BWSSB Cauvery Stage V in 2025–2026) still sees intermittent muddy water and borewell blending.',
      kn: '2025–2026ರಲ್ಲಿ ಕಾವೇರಿ ಹಂತ-5 ವಿಸ್ತರಣೆಯಲ್ಲಿರುವ ಜೆ.ಪಿ ನಗರ 8ನೇ ಹಂತ ಮತ್ತು ಕೊತ್ತನೂರು ಹೊರವಲಯದಲ್ಲಿ ಕೆಲವೊಮ್ಮೆ ಮಣ್ಣು ಮಿಶ್ರಿತ ನೀರು ಮತ್ತು ಬೋರ್‌ವೆಲ್ ಮಿಶ್ರಣ ಕಂಡುಬರುತ್ತದೆ.',
    },
    recommendation: {
      en: 'Report multi-household odor or discoloration immediately; use sediment + RO/UV filtration.',
      kn: 'ಹಲವು ಮನೆಗಳಲ್ಲಿ ಬಣ್ಣ ಅಥವಾ ವಾಸನೆ ಬದಲಾದರೆ ತಕ್ಷಣ ದೂರು ದಾಖಲಿಸಿ; ಸೆಡಿಮೆಂಟ್ + RO/UV ಬಳಸಿ.',
    },
    mapCoords: { x: 278, y: 404 },
    geoCoords: { lat: 12.8856, lng: 77.5844 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 620, ph: 7.8 },
      { month: MONTHS.Aug26, tds: 600, ph: 7.8 },
      { month: MONTHS.Sep26, tds: 575, ph: 7.7 },
      { month: MONTHS.Oct26, tds: 568, ph: 7.7 },
      { month: MONTHS.Nov26, tds: 554, ph: 7.7 },
      { month: MONTHS.Dec26, tds: 560, ph: 7.7 },
    ],
  },
  {
    id: 'hsr-layout',
    name: 'HSR Layout',
    nameKn: 'ಎಚ್.ಎಸ್.ಆರ್ ಲೇಔಟ್',
    cluster: 'South-East Corridor',
    pincode: '560102',
    bbmpSampleCode: 'S-13 · HSR Sectors 1–7',
    status: 'moderate',
    waterSource: SRC_MIXED,
    ph: 7.8,
    tds: 550,
    turbidity: 1.6,
    residualChlorine: 0.19,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Mixed Cauvery and borewell reliance pushes dissolved solids slightly above the 500 mg/L IS 10500 desirable target.',
      kn: 'ಕಾವೇರಿ ಮತ್ತು ಬೋರ್‌ವೆಲ್ ಮಿಶ್ರಣದಿಂದ TDS 500 mg/L IS 10500 ಅಪೇಕ್ಷಿತ ಮಿತಿಗಿಂತ ಸ್ವಲ್ಪ ಹೆಚ್ಚಾಗಿದೆ.',
    },
    recommendation: {
      en: 'Calibrate RO purifiers to 150–250 mg/L output TDS and check sump tanks periodically.',
      kn: 'RO ಶುದ್ಧೀಕರಣವನ್ನು 150–250 mg/L TDS ಗೆ ಸರಿಹೊಂದಿಸಿ ಮತ್ತು ಸಂಪ್‌ಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
    },
    mapCoords: { x: 604, y: 342 },
    geoCoords: { lat: 12.9121, lng: 77.6446 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 615, ph: 7.9 },
      { month: MONTHS.Aug26, tds: 590, ph: 7.9 },
      { month: MONTHS.Sep26, tds: 565, ph: 7.8 },
      { month: MONTHS.Oct26, tds: 556, ph: 7.8 },
      { month: MONTHS.Nov26, tds: 544, ph: 7.8 },
      { month: MONTHS.Dec26, tds: 550, ph: 7.8 },
    ],
  },
  {
    id: 'bannerghatta-road',
    name: 'Bannerghatta Road',
    nameKn: 'ಬನ್ನೇರುಘಟ್ಟ ರಸ್ತೆ',
    cluster: 'Outer South',
    pincode: '560076',
    bbmpSampleCode: 'S-9 · Arekere / Hulimavu Belt',
    status: 'moderate',
    waterSource: SRC_MIXED,
    ph: 7.6,
    tds: 530,
    turbidity: 1.8,
    residualChlorine: 0.20,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Apartment clusters along Bannerghatta Road rely heavily on blended borewells; borderline TDS and seasonal silt require attention.',
      kn: 'ಬನ್ನೇರುಘಟ್ಟ ರಸ್ತೆಯ ಅಪಾರ್ಟ್‌ಮೆಂಟ್‌ಗಳಲ್ಲಿ ಬೋರ್‌ವೆಲ್ ಅವಲಂಬನೆಯಿಂದ ಗಡಿ ಮಟ್ಟದ TDS ಮತ್ತು ಮಳೆಗಾಲದ ಹೂಳು ಕಂಡುಬರುತ್ತದೆ.',
    },
    recommendation: {
      en: 'Flush sediment cartridges frequently and log any cloudy tap readings in Area Explorer.',
      kn: 'ಸೆಡಿಮೆಂಟ್ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಆಗಾಗ್ಗೆ ಸ್ವಚ್ಛಗೊಳಿಸಿ ಮತ್ತು ಮಬ್ಬು ನೀರು ಕಂಡುಬಂದರೆ ಇಲ್ಲಿ ದಾಖಲಿಸಿ.',
    },
    mapCoords: { x: 382, y: 472 },
    geoCoords: { lat: 12.8895, lng: 77.5975 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 585, ph: 7.7 },
      { month: MONTHS.Aug26, tds: 568, ph: 7.7 },
      { month: MONTHS.Sep26, tds: 545, ph: 7.6 },
      { month: MONTHS.Oct26, tds: 538, ph: 7.6 },
      { month: MONTHS.Nov26, tds: 524, ph: 7.6 },
      { month: MONTHS.Dec26, tds: 530, ph: 7.6 },
    ],
  },
  {
    id: 'kudlu',
    name: 'Kudlu & Kudlu Gate',
    nameKn: 'ಕೂಡ್ಲು ಮತ್ತು ಕೂಡ್ಲು ಗೇಟ್',
    cluster: 'South-East Corridor',
    pincode: '560068',
    bbmpSampleCode: 'S-15 · Stakeholder Field Site',
    status: 'attention',
    waterSource: SRC_BOREWELL,
    ph: 8.1,
    tds: 845,
    turbidity: 3.1,
    residualChlorine: 0.13,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Field technical staff in Kudlu emphasized recurring sediment, discoloration, and groundwater hardness where clear-looking water still requires testing.',
      kn: 'ಕೂಡ್ಲು ತಾಂತ್ರಿಕ ಸಿಬ್ಬಂದಿ ವರದಿಯಂತೆ ಹೂಳು, ಬಣ್ಣ ಬದಲಾವಣೆ ಮತ್ತು ಬೋರ್‌ವೆಲ್ ಗಡಸುತನ ಪುನರಾವರ್ತನೆಯಾಗುತ್ತಿದ್ದು ನಿಯಮಿತ ಪರೀಕ್ಷೆ ಅಗತ್ಯ.',
    },
    recommendation: {
      en: 'Do not judge safety by visual clarity alone—use multi-stage sediment + RO + UV and test quarterly.',
      kn: 'ನೀರು ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುತ್ತದೆ ಎಂಬ ಕಾರಣಕ್ಕೆ ಸುರಕ್ಷಿತವೆಂದು ಭಾವಿಸಬೇಡಿ—ಸೆಡಿಮೆಂಟ್ + RO + UV ಬಳಸಿ.',
    },
    mapCoords: { x: 632, y: 446 },
    geoCoords: { lat: 12.8914, lng: 77.6531 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 925, ph: 8.3 },
      { month: MONTHS.Aug26, tds: 895, ph: 8.2 },
      { month: MONTHS.Sep26, tds: 870, ph: 8.1 },
      { month: MONTHS.Oct26, tds: 858, ph: 8.1 },
      { month: MONTHS.Nov26, tds: 838, ph: 8.1 },
      { month: MONTHS.Dec26, tds: 845, ph: 8.1 },
    ],
  },
  {
    id: 'electronic-city',
    name: 'Electronic City',
    nameKn: 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ',
    cluster: 'Outer South',
    pincode: '560100',
    bbmpSampleCode: 'S-16 · Outer South Borewell Corridor',
    status: 'attention',
    waterSource: SRC_BOREWELL,
    ph: 8.2,
    tds: 885,
    turbidity: 3.2,
    residualChlorine: 0.14,
    lastUpdatedLabel: BASELINE_LABEL,
    summary: {
      en: 'Deep groundwater and tanker reliance in outer South Bengaluru drives elevated mineral hardness and lower protective chlorine during 2025–2026 CGWB groundwater stress periods.',
      kn: '2025–2026 CGWB ಅಂತರ್ಜಲ ಒತ್ತಡದ ಅವಧಿಯಲ್ಲಿ ಹೊರ ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನಲ್ಲಿ ಆಳವಾದ ಬೋರ್‌ವೆಲ್ ಮತ್ತು ಟ್ಯಾಂಕರ್ ಅವಲಂಬನೆಯಿಂದ ಹೆಚ್ಚಿನ ಗಡಸುತನ ಮತ್ತು ಕಡಿಮೆ ಕ್ಲೋರಿನ್ ಇದೆ.',
    },
    recommendation: {
      en: 'RO + UV purification with periodic handheld TDS checks is strongly recommended for drinking water.',
      kn: 'ಕುಡಿಯುವ ನೀರಿಗೆ ನಿಯಮಿತ TDS ಪರೀಕ್ಷೆಯೊಂದಿಗೆ RO + UV ಶುದ್ಧೀಕರಣ ಅತ್ಯಗತ್ಯ.',
    },
    mapCoords: { x: 562, y: 544 },
    geoCoords: { lat: 12.8456, lng: 77.6603 },
    monthlyTrend: [
      { month: MONTHS.Jul26, tds: 960, ph: 8.4 },
      { month: MONTHS.Aug26, tds: 935, ph: 8.3 },
      { month: MONTHS.Sep26, tds: 910, ph: 8.2 },
      { month: MONTHS.Oct26, tds: 895, ph: 8.2 },
      { month: MONTHS.Nov26, tds: 878, ph: 8.2 },
      { month: MONTHS.Dec26, tds: 885, ph: 8.2 },
    ],
  },
];

export function evaluateWaterStatus(
  ph: number,
  tds: number,
  turbidity: number,
  residualChlorine: number
): WaterStatus {
  if (
    ph < 6.0 ||
    ph > 8.5 ||
    tds > 750 ||
    turbidity > 2.5 ||
    residualChlorine < 0.15 ||
    residualChlorine > 0.8
  ) {
    return 'attention';
  }
  if (
    ph < 6.5 ||
    ph > 8.0 ||
    tds > 500 ||
    turbidity > 1.0 ||
    residualChlorine < 0.2 ||
    residualChlorine > 0.5
  ) {
    return 'moderate';
  }
  return 'safe';
}

/**
 * Merges real-time Firestore community/field observations onto the Bangalore South Urban localities
 * so every new logged reading updates the live map, KPIs, and Area Explorer immediately.
 */
export function mergeLiveObservations(
  baseLocalities: LocalityWaterData[],
  observations: LiveWaterObservation[]
): LocalityWaterData[] {
  return baseLocalities.map((loc) => {
    const locObs = observations.filter((o) => o.localityId === loc.id);
    if (locObs.length === 0) return loc;

    // Average the most recent up to 5 live observations for this locality
    const recent = [...locObs]
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 5);
    const avgPh = Number((recent.reduce((s, o) => s + o.ph, 0) / recent.length).toFixed(1));
    const avgTds = Math.round(recent.reduce((s, o) => s + o.tds, 0) / recent.length);
    const avgTurb = Number(
      (recent.reduce((s, o) => s + o.turbidity, 0) / recent.length).toFixed(2)
    );
    const avgCl = Number(
      (recent.reduce((s, o) => s + o.residualChlorine, 0) / recent.length).toFixed(2)
    );
    const status = evaluateWaterStatus(avgPh, avgTds, avgTurb, avgCl);
    const newestDate = new Date(recent[0].createdAtMs).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const updatedTrend = [...loc.monthlyTrend];
    if (updatedTrend.length > 0) {
      updatedTrend[updatedTrend.length - 1] = {
        month: { en: 'Live', kn: 'ನೇರ' },
        tds: avgTds,
        ph: avgPh,
      };
    }

    return {
      ...loc,
      ph: avgPh,
      tds: avgTds,
      turbidity: avgTurb,
      residualChlorine: avgCl,
      status,
      liveObservationCount: locObs.length,
      isLiveOverride: true,
      lastUpdatedLabel: {
        en: `Live Sync · ${locObs.length} reading${locObs.length > 1 ? 's' : ''} (${newestDate})`,
        kn: `ನೇರ ದತ್ತಾಂಶ · ${locObs.length} ಅಳತೆಗಳು (${newestDate})`,
      },
      monthlyTrend: updatedTrend,
    };
  });
}

export function getLocalityName(loc: LocalityWaterData, lang: Language): string {
  return lang === 'kn' ? loc.nameKn : loc.name;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestSouthLocality(
  lat: number,
  lng: number,
  localities: LocalityWaterData[]
): { locality: LocalityWaterData; distanceKm: number } {
  let nearest = localities[0];
  let minDistance = haversineDistanceKm(
    lat,
    lng,
    localities[0].geoCoords.lat,
    localities[0].geoCoords.lng
  );

  for (let i = 1; i < localities.length; i++) {
    const d = haversineDistanceKm(
      lat,
      lng,
      localities[i].geoCoords.lat,
      localities[i].geoCoords.lng
    );
    if (d < minDistance) {
      minDistance = d;
      nearest = localities[i];
    }
  }

  return { locality: nearest, distanceKm: minDistance };
}

export interface ParameterReference {
  name: LocalizedText;
  symbol: string;
  unit: string;
  is10500Limit: LocalizedText;
  whoLimit: LocalizedText;
  plainExplanation: LocalizedText;
  householdSign: LocalizedText;
}

export const PARAMETER_REFERENCES: ParameterReference[] = [
  {
    name: { en: 'pH Level', kn: 'pH ಮಟ್ಟ' },
    symbol: 'pH',
    unit: 'pH units',
    is10500Limit: { en: '6.5 – 8.5', kn: '6.5 – 8.5' },
    whoLimit: { en: '6.5 – 8.5', kn: '6.5 – 8.5' },
    plainExplanation: {
      en: 'Measures how acidic or alkaline water is on a 0–14 scale. Balanced drinking water stays near neutral (7.0).',
      kn: 'ನೀರು ಎಷ್ಟು ಆಮ್ಲೀಯ ಅಥವಾ ಕ್ಷಾರೀಯವಾಗಿದೆ ಎಂಬುದನ್ನು 0–14 ಅಳತೆಯಲ್ಲಿ ಸೂಚಿಸುತ್ತದೆ. ಸುರಕ್ಷಿತ ನೀರು 7.0ರ ಸಮೀಪವಿರುತ್ತದೆ.',
    },
    householdSign: {
      en: 'Below 6.5 can taste metallic and corrode pipes; above 8.5 feels slippery and leaves bitter taste.',
      kn: '6.5ಕ್ಕಿಂತ ಕಡಿಮೆ ಇದ್ದರೆ ಲೋಹದ ರುಚಿ ಮತ್ತು ಪೈಪ್ ತುಕ್ಕು; 8.5ಕ್ಕಿಂತ ಹೆಚ್ಚಿದ್ದರೆ ಕಹಿ ರುಚಿ ಬರುತ್ತದೆ.',
    },
  },
  {
    name: { en: 'Total Dissolved Solids', kn: 'ಒಟ್ಟು ಕರಗಿದ ಘನಪದಾರ್ಥಗಳು' },
    symbol: 'TDS',
    unit: 'mg/L',
    is10500Limit: { en: '≤ 500 (Perm. 2000)', kn: '≤ 500 (ಗರಿಷ್ಠ 2000)' },
    whoLimit: { en: '≤ 1000', kn: '≤ 1000' },
    plainExplanation: {
      en: 'Total concentration of dissolved minerals (calcium, magnesium, sodium, bicarbonates). BBMP South Bengaluru S-2 recorded up to 1910 mg/L in borewell water.',
      kn: 'ನೀರಿನಲ್ಲಿ ಕರಗಿರುವ ಕ್ಯಾಲ್ಸಿಯಂ, ಮೆಗ್ನೀಸಿಯಂ, ಸೋಡಿಯಂ ಮುಂತಾದ ಖನಿಜಗಳ ಒಟ್ಟು ಪ್ರಮಾಣ.',
    },
    householdSign: {
      en: 'High TDS (>500 mg/L) causes salty taste and white lime scale in kettles; very low TDS (<75 mg/L) tastes flat.',
      kn: 'ಹೆಚ್ಚು TDS (>500 mg/L) ಉಪ್ಪು ರುಚಿ ಮತ್ತು ಪಾತ್ರೆಗಳಲ್ಲಿ ಬಿಳಿ ಪದರ ಉಂಟುಮಾಡುತ್ತದೆ.',
    },
  },
  {
    name: { en: 'Turbidity', kn: 'ಕದರುತನ (Turbidity)' },
    symbol: 'NTU',
    unit: 'NTU',
    is10500Limit: { en: '≤ 1.0 (Perm. 5.0)', kn: '≤ 1.0 (ಗರಿಷ್ಠ 5.0)' },
    whoLimit: { en: '≤ 5.0', kn: '≤ 5.0' },
    plainExplanation: {
      en: 'Measures cloudiness caused by suspended silt, clay, or organic particles that can shield disease-causing microbes.',
      kn: 'ನೀರಿನಲ್ಲಿರುವ ಹೂಳು ಮತ್ತು ಸೂಕ್ಷ್ಮ ಕಣಗಳಿಂದ ಉಂಟಾಗುವ ಮಬ್ಬುತನವನ್ನು ಅಳೆಯುತ್ತದೆ.',
    },
    householdSign: {
      en: 'Hazy or brownish appearance in a clear glass—especially after heavy Bengaluru rain or pipeline repair.',
      kn: 'ಭಾರೀ ಮಳೆ ಅಥವಾ ಪೈಪ್ ದುರಸ್ತಿಯ ನಂತರ ಗಾಜಿನ ಲೋಟದಲ್ಲಿ ಮಬ್ಬಾಗಿ ಅಥವಾ ಮಣ್ಣಿನ ಬಣ್ಣದಲ್ಲಿ ಕಾಣುತ್ತದೆ.',
    },
  },
  {
    name: { en: 'Residual Chlorine', kn: 'ಉಳಿಕೆ ಕ್ಲೋರಿನ್' },
    symbol: 'Cl₂',
    unit: 'mg/L',
    is10500Limit: { en: '0.20 – 0.50', kn: '0.20 – 0.50' },
    whoLimit: { en: '0.20 – 0.50', kn: '0.20 – 0.50' },
    plainExplanation: {
      en: 'Small protective amount of disinfectant left in piped supply to guard against bacterial regrowth in transit.',
      kn: 'ಪೈಪ್‌ಲೈನ್‌ನಲ್ಲಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಬೆಳವಣಿಗೆಯನ್ನು ತಡೆಯಲು ಉಳಿದಿರುವ ಸುರಕ್ಷಿತ ಸೋಂಕುನಿವಾರಕ ಪ್ರಮಾಣ.',
    },
    householdSign: {
      en: 'Too little (<0.2 mg/L) weakens microbial protection; excess (>0.6 mg/L) produces a strong pool-like odor.',
      kn: 'ತೀರಾ ಕಡಿಮೆ (<0.2 mg/L) ಇದ್ದರೆ ಸುರಕ್ಷತೆ ಕಡಿಮೆ; ಹೆಚ್ಚು (>0.6 mg/L) ಇದ್ದರೆ ತೀವ್ರ ಕ್ಲೋರಿನ್ ವಾಸನೆ ಬರುತ್ತದೆ.',
    },
  },
  {
    name: { en: 'Chloride & Nitrate Watch', kn: 'ಕ್ಲೋರೈಡ್ ಮತ್ತು ನೈಟ್ರೇಟ್' },
    symbol: 'Cl⁻ / NO₃⁻',
    unit: 'mg/L',
    is10500Limit: { en: 'Cl ≤ 250 · NO₃ ≤ 45', kn: 'Cl ≤ 250 · NO₃ ≤ 45' },
    whoLimit: { en: 'Cl ≤ 250 · NO₃ ≤ 50', kn: 'Cl ≤ 250 · NO₃ ≤ 50' },
    plainExplanation: {
      en: 'Chloride varies seasonally while Varthur Lake ANOVA research shows Nitrate persists year-round without dropping in dry seasons.',
      kn: 'ಕ್ಲೋರೈಡ್ ಋತುಮಾನಕ್ಕೆ ತಕ್ಕಂತೆ ಬದಲಾಗುತ್ತದೆ, ಆದರೆ ನೈಟ್ರೇಟ್ ವರ್ಷಪೂರ್ತಿ ಸ್ಥಿರವಾಗಿರುತ್ತದೆ.',
    },
    householdSign: {
      en: 'Nitrate is colorless and tasteless—cannot be removed by boiling; requires RO filtration when elevated.',
      kn: 'ನೈಟ್ರೇಟ್‌ಗೆ ಬಣ್ಣ ಮತ್ತು ರುಚಿ ಇರುವುದಿಲ್ಲ—ಕುದಿಸುವುದರಿಂದ ಹೋಗುವುದಿಲ್ಲ; ಹೆಚ್ಚಿದ್ದರೆ RO ಅಗತ್ಯ.',
    },
  },
];

export const WATER_SAFETY_TIPS: {
  number: string;
  title: LocalizedText;
  detail: LocalizedText;
}[] = [
  {
    number: '01',
    title: {
      en: 'Clear-Looking Water Is Not Always Safe',
      kn: 'ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುವ ನೀರು ಯಾವಾಗಲೂ ಸುರಕ್ಷಿತವಲ್ಲ',
    },
    detail: {
      en: 'Field staff in Kudlu and J.P. Nagar emphasize that colorless water can still carry unusual odors, high dissolved salts, or year-round nitrates. Periodic water testing is essential.',
      kn: 'ಕೂಡ್ಲು ಮತ್ತು ಜೆ.ಪಿ ನಗರದ ಸಿಬ್ಬಂದಿ ತಿಳಿಸುವಂತೆ ಬಣ್ಣರಹಿತ ನೀರಿನಲ್ಲೂ ದುರ್ವಾಸನೆ, ಹೆಚ್ಚಿನ ಲವಣ ಅಥವಾ ನೈಟ್ರೇಟ್ ಇರಬಹುದು. ನಿಯಮಿತ ಪರೀಕ್ಷೆ ಅಗತ್ಯ.',
    },
  },
  {
    number: '02',
    title: {
      en: 'Match Purification to Your Water Source',
      kn: 'ನಿಮ್ಮ ನೀರಿನ ಮೂಲಕ್ಕೆ ತಕ್ಕ ಶುದ್ಧೀಕರಣವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    },
    detail: {
      en: 'Cauvery piped supply typically stays below 300 mg/L TDS (UV + UF preserves healthy minerals), while South Urban borewells and tankers above 500 mg/L require properly maintained RO + UV.',
      kn: 'ಕಾವೇರಿ ನೀರು ಸಾಮಾನ್ಯವಾಗಿ 300 mg/L TDS ಒಳಗಿರುತ್ತದೆ (UV + UF ಸೂಕ್ತ); 500 mg/L ಗಿಂತ ಹೆಚ್ಚಿರುವ ಬೋರ್‌ವೆಲ್/ಟ್ಯಾಂಕರ್ ನೀರಿಗೆ RO + UV ಬಳಸಿ.',
    },
  },
  {
    number: '03',
    title: {
      en: 'Clean Sumps Twice a Year & Protect Against Monsoon Runoff',
      kn: 'ವರ್ಷಕ್ಕೆ ಎರಡು ಬಾರಿ ಸಂಪ್ ಸ್ವಚ್ಛಗೊಳಿಸಿ ಮತ್ತು ಮಳೆನೀರು ತಡೆಯಿರಿ',
    },
    detail: {
      en: 'Varthur Lake seasonal ANOVA research confirms Monsoon brings peak turbidity and organic load spikes. Seal sump lids tightly and boil drinking water if cloudiness appears after rain.',
      kn: 'ಮುಂಗಾರಿನಲ್ಲಿ ಕದರುತನ ಮತ್ತು ಸಾವಯವ ಮಾಲಿನ್ಯ ಗರಿಷ್ಠವಾಗಿರುತ್ತದೆ. ಸಂಪ್ ಮುಚ್ಚಳಗಳನ್ನು ಬಿಗಿಗೊಳಿಸಿ ಮತ್ತು ಮಳೆಯ ನಂತರ ನೀರು ಮಬ್ಬಾಗಿದ್ದರೆ ಕುದಿಸಿ.',
    },
  },
  {
    number: '04',
    title: {
      en: 'Report Multi-Household Issues With Exact Location',
      kn: 'ಹಲವು ಮನೆಗಳ ಸಮಸ್ಯೆಯನ್ನು ನಿಖರ ಸ್ಥಳದೊಂದಿಗೆ ದಾಖಲಿಸಿ',
    },
    detail: {
      en: 'BWSSB Water Supply Operations staff highlight that noting how many households are affected helps field teams prioritize pipeline inspections and restore clean supply faster.',
      kn: 'ಎಷ್ಟು ಮನೆಗಳು ಬಾಧಿತವಾಗಿವೆ ಎಂಬುದನ್ನು ನಿಖರ ಸ್ಥಳದೊಂದಿಗೆ ನಮೂದಿಸುವುದರಿಂದ ಅಧಿಕಾರಿಗಳು ಪೈಪ್‌ಲೈನ್ ತಪಾಸಣೆಯನ್ನು ತ್ವರಿತಗೊಳಿಸಲು ಸಹಾಯವಾಗುತ್ತದೆ.',
    },
  },
];

export const BIT_PROJECT_TEAM = [
  { usn: '1BI25CS103', name: 'Jayashree C.', section: 'CSE-2' },
  { usn: '1BI25CS093', name: 'Harini Balasubramani', section: 'CSE-2' },
  { usn: '1BI25CS098', name: 'Hemapriya B. S.', section: 'CSE-2' },
  { usn: '1BI25CS107', name: 'Kenchannagari Sowndarya', section: 'CSE-2' },
];

export const FIELD_STAKEHOLDERS = [
  {
    name: { en: 'Ningamma', kn: 'ನಿಂಗಮ್ಮ' },
    role: { en: 'Field Water-Service Staff', kn: 'ಕ್ಷೇತ್ರ ಜಲ ಸೇವಾ ಸಿಬ್ಬಂದಿ' },
    location: { en: 'J.P. Nagar 3 / Kothnur, 8th Phase', kn: 'ಜೆ.ಪಿ ನಗರ 3 / ಕೊತ್ತನೂರು, 8ನೇ ಹಂತ' },
    insight: {
      en: 'Highlighted muddy water, visible particles, irregular supply, and the need for simple complaint registration with exact location.',
      kn: 'ಮಣ್ಣು ಮಿಶ್ರಿತ ನೀರು, ಕಾಣಿಸುವ ಕಣಗಳು ಮತ್ತು ನಿಖರ ಸ್ಥಳದೊಂದಿಗೆ ಸರಳ ದೂರು ನೋಂದಣಿಯ ಅಗತ್ಯವನ್ನು ಒತ್ತಿಹೇಳಿದರು.',
    },
  },
  {
    name: { en: 'Akshay', kn: 'ಅಕ್ಷಯ್' },
    role: { en: 'Water Supply Operations Assistant', kn: 'ಜಲ ಪೂರೈಕೆ ಕಾರ್ಯಾಚರಣೆ ಸಹಾಯಕ' },
    location: { en: 'Kothur Dinne GLR, J.P. Nagar 8th Phase', kn: 'ಕೊತ್ತೂರು ದಿಣ್ಣೆ GLR, ಜೆ.ಪಿ ನಗರ 8ನೇ ಹಂತ' },
    insight: {
      en: 'Emphasized tracking how many households are affected and allowing odor complaints even when water appears clear.',
      kn: 'ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆಯನ್ನು ದಾಖಲಿಸುವುದು ಮತ್ತು ನೀರು ಸ್ಪಷ್ಟವಾಗಿದ್ದರೂ ವಾಸನೆ ದೂರು ನೀಡುವ ಮಹತ್ವವನ್ನು ತಿಳಿಸಿದರು.',
    },
  },
  {
    name: { en: 'Vikas D. S.', kn: 'ವಿಕಾಸ್ ಡಿ. ಎಸ್.' },
    role: { en: 'Technical Support Staff', kn: 'ತಾಂತ್ರಿಕ ಬೆಂಬಲ ಸಿಬ್ಬಂದಿ' },
    location: { en: 'Kudlu, Bangalore South', kn: 'ಕೂಡ್ಲು, ಬೆಂಗಳೂರು ದಕ್ಷಿಣ' },
    insight: {
      en: 'Recommended optional photo evidence without making it mandatory, documenting recurring issues, and educating residents on testing.',
      kn: 'ಫೋಟೋ ಪುರಾವೆಯನ್ನು ಕಡ್ಡಾಯಗೊಳಿಸದೆ ಐಚ್ಛಿಕವಾಗಿಸುವುದು ಮತ್ತು ನಿಯಮಿತ ನೀರಿನ ಪರೀಕ್ಷೆಯ ಅರಿವು ಮೂಡಿಸುವುದನ್ನು ಸೂಚಿಸಿದರು.',
    },
  },
];

export function getLocalizedTaluk(taluk: string | undefined, lang: Language): string {
  const val = taluk || 'Bengaluru South';
  const match = BANGALORE_SOUTH_TALUKS.find(
    (t) => t.value.toLowerCase() === val.toLowerCase() || t.label.en.toLowerCase() === val.toLowerCase()
  );
  return match ? match.label[lang] : val;
}

export function getLocalizedDistrict(district: string | undefined, lang: Language): string {
  const val = district || 'Bengaluru Urban';
  const match = BANGALORE_DISTRICTS.find(
    (d) => d.value.toLowerCase() === val.toLowerCase() || d.label.en.toLowerCase() === val.toLowerCase()
  );
  return match ? match.label[lang] : val;
}

export function getLocalizedDepartment(dept: string | undefined, lang: Language): string {
  const val = dept || 'BWSSB – South Division';
  const agency = Object.values(OFFICIAL_ROUTING_AGENCIES).find(
    (a) => a.name.toLowerCase() === val.toLowerCase() || a.label.en.toLowerCase() === val.toLowerCase()
  );
  return agency ? agency.label[lang] : val;
}

export function getLocalizedIssueCategory(category: string, lang: Language): string {
  if (lang === 'kn' && category.startsWith('Other: ')) {
    return `ಇತರೆ: ${category.slice(7)}`;
  }
  const match = ISSUE_CATEGORIES.find(
    (c) => c.label.en.toLowerCase() === category.toLowerCase() || c.label.kn === category
  );
  return match ? match.label[lang] : category;
}

export function getLocalizedWaterSource(source: string, lang: Language): string {
  if (lang === 'en') return source;
  const s = source.toLowerCase();
  if (s.includes('cauvery') || s.includes('ಕಾವೇರಿ')) return 'ಕಾವೇರಿ ಪೈಪ್ ಪೂರೈಕೆ (BWSSB)';
  if (s.includes('borewell') || s.includes('ಬೋರ್')) return 'ಬೋರ್‌ವೆಲ್ / ಅಂತರ್ಜಲ';
  if (s.includes('tanker') || s.includes('ಟ್ಯಾಂಕರ್')) return 'ಖಾಸಗಿ ನೀರಿನ ಟ್ಯಾಂಕರ್';
  if (s.includes('mixed') || s.includes('ಮಿಶ್ರ')) return 'ಮಿಶ್ರ / ಖಚಿತವಿಲ್ಲ';
  return source;
}

export function getStatusMeta(
  status: WaterStatus,
  t: UIStrings
): {
  label: string;
  shortLabel: string;
  textColor: string;
  surfaceBg: string;
  borderColor: string;
  markerFill: string;
  markerStroke: string;
} {
  switch (status) {
    case 'safe':
      return {
        label: t.status.safeFull,
        shortLabel: t.status.safeShort,
        textColor: 'text-[#0F766E]',
        surfaceBg: 'bg-[#E6F6F5]',
        borderColor: 'border-[#99DFDA]',
        markerFill: '#0D9488',
        markerStroke: '#FFFFFF',
      };
    case 'moderate':
      return {
        label: t.status.moderateFull,
        shortLabel: t.status.moderateShort,
        textColor: 'text-[#B45309]',
        surfaceBg: 'bg-[#FEF6E6]',
        borderColor: 'border-[#F3D19C]',
        markerFill: '#D97706',
        markerStroke: '#FFFFFF',
      };
    case 'attention':
      return {
        label: t.status.attentionFull,
        shortLabel: t.status.attentionShort,
        textColor: 'text-[#B91C1C]',
        surfaceBg: 'bg-[#FDEEEE]',
        borderColor: 'border-[#F5B8B8]',
        markerFill: '#DC2626',
        markerStroke: '#FFFFFF',
      };
  }
}
