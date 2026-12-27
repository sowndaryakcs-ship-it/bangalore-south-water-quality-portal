import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  EmailAuthProvider,
  User,
  browserLocalPersistence,
  browserSessionPersistence,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  deleteDoc,
  deleteField,
} from 'firebase/firestore';
import {
  auth,
  authFetch,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedTeamMemberEmail,
  OperationType,
} from '../firebase';
import {
  BANGALORE_SOUTH_LOCALITIES,
  ComplaintStatus,
  LiveAdvisory,
  LiveComplaint,
  LiveWaterObservation,
  LocalityWaterData,
  PrivateComplaintContact,
  mergeLiveObservations,
} from '../data/waterData';
import { BrowserPasswordResetDialog } from '../components/BrowserPasswordResetDialog';

export interface BrowserAuthSettings {
  resetInThisBrowser: boolean;
  rememberEmailInBrowser: boolean;
  rememberedEmail: string;
  staySignedInInBrowser: boolean;
}

const BROWSER_AUTH_SETTINGS_KEY = 'bwqp_browser_auth_settings_v2';
const LEGACY_BROWSER_AUTH_SETTINGS_KEY = 'bwqp_browser_auth_settings_v1';

const DEFAULT_BROWSER_AUTH_SETTINGS: BrowserAuthSettings = {
  resetInThisBrowser: false,
  rememberEmailInBrowser: true,
  rememberedEmail: '',
  staySignedInInBrowser: true,
};

function readBrowserAuthSettings(): BrowserAuthSettings {
  try {
    const raw =
      window.localStorage.getItem(BROWSER_AUTH_SETTINGS_KEY) ??
      window.localStorage.getItem(LEGACY_BROWSER_AUTH_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_BROWSER_AUTH_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<BrowserAuthSettings>;
    const migratedFromLegacy = !window.localStorage.getItem(BROWSER_AUTH_SETTINGS_KEY);
    const next: BrowserAuthSettings = {
      // Never inherit the legacy resetInThisBrowser=true default that routed email links to private preview hosts
      resetInThisBrowser: migratedFromLegacy
        ? false
        : typeof parsed.resetInThisBrowser === 'boolean'
          ? parsed.resetInThisBrowser
          : false,
      rememberEmailInBrowser:
        typeof parsed.rememberEmailInBrowser === 'boolean'
          ? parsed.rememberEmailInBrowser
          : true,
      rememberedEmail:
        typeof parsed.rememberedEmail === 'string'
          ? parsed.rememberedEmail.trim().slice(0, 160)
          : '',
      staySignedInInBrowser:
        typeof parsed.staySignedInInBrowser === 'boolean'
          ? parsed.staySignedInInBrowser
          : true,
    };
    if (migratedFromLegacy) {
      window.localStorage.setItem(BROWSER_AUTH_SETTINGS_KEY, JSON.stringify(next));
      window.localStorage.removeItem(LEGACY_BROWSER_AUTH_SETTINGS_KEY);
    }
    return next;
  } catch {
    return { ...DEFAULT_BROWSER_AUTH_SETTINGS };
  }
}

function writeBrowserAuthSettings(next: BrowserAuthSettings): void {
  try {
    window.localStorage.setItem(BROWSER_AUTH_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export interface LiveWeatherSnapshot {
  temperatureC: number;
  humidityPct: number;
  currentRainMm: number;
  todayRainMm: number;
  runoffRisk: 'low' | 'moderate' | 'high';
  fetchedAt: string;
}

export interface ComplaintPhotoPayload {
  fileName: string;
  dataUrl: string;
}

export interface StoredComplaintPhoto {
  id: string;
  fileName: string;
  dataUrl: string;
  createdAtMs: number;
}

export interface NewComplaintInput {
  reporterName: string;
  localityId: string;
  localityName: string;
  taluk?: string;
  district?: string;
  category: string;
  assignedDepartment: string;
  urgency: 'low' | 'medium' | 'high';
  waterSource: string;
  affectedHouseholds: number;
  description: string;
  evidenceNote?: string;
  phone: string;
  altPhone?: string;
  email: string;
  address: string;
  photos?: ComplaintPhotoPayload[];
}

export interface UpdateComplaintInput {
  localityId: string;
  localityName: string;
  category: string;
  assignedDepartment: string;
  urgency: 'low' | 'medium' | 'high';
  waterSource: string;
  affectedHouseholds: number;
  description: string;
  evidenceNote?: string;
  status: ComplaintStatus;
  adminNotes: string;
  privateContact?: {
    phone: string;
    altPhone?: string;
    email: string;
    address: string;
  };
}

export interface NewObservationInput {
  localityId: string;
  localityName: string;
  observerName: string;
  waterSource: string;
  ph: number;
  tds: number;
  turbidity: number;
  residualChlorine: number;
  notes?: string;
}

export interface NewAdvisoryInput {
  title: string;
  localityId: string;
  localityName: string;
  severity: 'Advisory' | 'Caution' | 'Maintenance';
  summary: string;
  precaution: string;
}

export interface OfficialAccountRecord {
  email: string;
  officerName: string;
  designation: string;
  division: string;
  addedBy: string;
  grantedAtMs: number;
}

export interface NewOfficialInput {
  email: string;
  officerName: string;
  designation: string;
  division: string;
}

export interface SharedAboutContent {
  heading: string;
  body: string;
  updatedAtMs: number | null;
}

export interface SharedTeamMember {
  id: 'member_1' | 'member_2' | 'member_3' | 'member_4';
  slot: 1 | 2 | 3 | 4;
  name: string;
  role: string;
  phone: string;
  email: string;
  photoDataUrl: string;
}

export const DEFAULT_SHARED_TEAM: SharedTeamMember[] = [
  {
    id: 'member_1',
    slot: 1,
    name: 'Jayashree C.',
    role: 'USN 1BI25CS103 · CSE-2',
    phone: '',
    email: 'jayashreec874@gmail.com',
    photoDataUrl: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_20.51.09_d4faccb5.jpeg',
  },
  {
    id: 'member_2',
    slot: 2,
    name: 'Harini Balasubramani',
    role: 'USN 1BI25CS093 · CSE-2',
    phone: '',
    email: 'mail2harinib@gmail.com',
    photoDataUrl: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_14.17.26_7bed174f.jpeg',
  },
  {
    id: 'member_3',
    slot: 3,
    name: 'Hemapriya B. S.',
    role: 'USN 1BI25CS098 · CSE-2',
    phone: '',
    email: 'hemap2813@gmail.com',
    photoDataUrl: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_15.47.39_56c819fd.jpeg',
  },
  {
    id: 'member_4',
    slot: 4,
    name: 'Kenchannagari Sowndarya',
    role: 'USN 1BI25CS107 · CSE-2',
    phone: '',
    email: 'sowndarya.kcs@gmail.com',
    photoDataUrl: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_21.17.05_5d72f219.jpeg',
  },
];

export interface PurgePortalActivityOptions {
  clearComplaints?: boolean;
  clearOfficialsAndLogins?: boolean;
  clearAlertsAndObservations?: boolean;
  signOutAfter?: boolean;
}

export interface PurgePortalActivityResult {
  deletedComplaints: number;
  deletedPhotos: number;
  deletedOfficials: number;
  deletedAdmins: number;
  deletedUsers: number;
  deletedAlerts: number;
  deletedObservations: number;
}

interface FirebasePortalContextValue {
  user: User | null;
  userDisplayName: string | null;
  authReady: boolean;
  isAdmin: boolean;
  officialProfile: OfficialAccountRecord | null;
  authBusy: boolean;
  authError: string | null;
  authNotice: string | null;
  clearAuthFeedback: () => void;
  signInWithGoogle: (forceAccountPicker?: boolean, adminOnly?: boolean) => Promise<void>;
  signInWithEmail: (email: string, password: string, adminOnly?: boolean) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    displayName: string,
    adminOnly?: boolean
  ) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  browserAuthSettings: BrowserAuthSettings;
  updateBrowserAuthSettings: (partial: Partial<BrowserAuthSettings>) => Promise<void>;
  clearBrowserAuthSettings: () => Promise<void>;
  verifyResetCodeInBrowser: (oobCode: string) => Promise<string>;
  confirmResetPasswordInBrowser: (oobCode: string, newPassword: string) => Promise<void>;
  updatePasswordInBrowser: (currentPassword: string, newPassword: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  localities: LocalityWaterData[];
  complaints: LiveComplaint[];
  observations: LiveWaterObservation[];
  advisories: LiveAdvisory[];
  officials: OfficialAccountRecord[];
  aboutContent: SharedAboutContent;
  teamMembers: SharedTeamMember[];
  aboutSyncedFromCloud: boolean;
  loadingData: boolean;
  liveWeather: LiveWeatherSnapshot | null;
  weatherLoading: boolean;
  submitComplaint: (input: NewComplaintInput) => Promise<LiveComplaint>;
  updateComplaintStatus: (
    complaintId: string,
    status: ComplaintStatus,
    adminNotes: string
  ) => Promise<void>;
  updateComplaint: (complaintId: string, input: UpdateComplaintInput) => Promise<void>;
  deleteComplaint: (complaintId: string) => Promise<void>;
  logWaterObservation: (input: NewObservationInput) => Promise<void>;
  deleteObservation: (observationId: string) => Promise<void>;
  publishAdvisory: (input: NewAdvisoryInput) => Promise<void>;
  deactivateAdvisory: (alertId: string) => Promise<void>;
  fetchPrivateContact: (complaintId: string) => Promise<PrivateComplaintContact | null>;
  fetchComplaintPhotos: (complaintId: string) => Promise<StoredComplaintPhoto[]>;
  addOfficialAccount: (input: NewOfficialInput) => Promise<void>;
  removeOfficialAccount: (email: string) => Promise<void>;
  purgeAllPortalActivity: (
    options?: PurgePortalActivityOptions
  ) => Promise<PurgePortalActivityResult>;
  saveAboutAndTeam: (
    heading: string,
    body: string,
    members: SharedTeamMember[]
  ) => Promise<void>;
}

const FirebasePortalContext = createContext<FirebasePortalContextValue | undefined>(undefined);

function tsToMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === 'object' && 'seconds' in value) {
    return Number((value as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: string }).code || '')
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact the portal administrator.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is currently disabled in Firebase Console. Use "Continue with Google" above for instant access, or enable Email/Password in Firebase Console (Authentication -> Sign-in method -> Email/Password -> Enable).';
    case 'auth/expired-action-code':
      return 'This password reset link has expired. Please request a new reset link.';
    case 'auth/invalid-action-code':
      return 'This password reset link is invalid or has already been used. Please request a new reset link.';
    case 'auth/requires-recent-login':
      return 'For security, please enter your current password or sign in again before changing your password.';
    case 'auth/missing-email':
      return 'Please enter your email address first.';
    case 'auth/network-request-failed':
      return 'Network error while contacting authentication service. Please check your connection.';
    default:
      return err instanceof Error ? err.message : 'Authentication could not be completed.';
  }
}

export const FirebasePortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userDisplayName, setUserDisplayName] = useState<string | null>(null);
  const pendingDisplayNameRef = useRef<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [officialProfile, setOfficialProfile] = useState<OfficialAccountRecord | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [browserAuthSettings, setBrowserAuthSettings] = useState<BrowserAuthSettings>(() =>
    readBrowserAuthSettings()
  );

  const [complaints, setComplaints] = useState<LiveComplaint[]>([]);
  const [observations, setObservations] = useState<LiveWaterObservation[]>([]);
  const [advisories, setAdvisories] = useState<LiveAdvisory[]>([]);
  const [officials, setOfficials] = useState<OfficialAccountRecord[]>([]);
  const [aboutContent, setAboutContent] = useState<SharedAboutContent>({
    heading: '',
    body: '',
    updatedAtMs: null,
  });
  const [teamMembers, setTeamMembers] = useState<SharedTeamMember[]>(DEFAULT_SHARED_TEAM);
  const [aboutSyncedFromCloud, setAboutSyncedFromCloud] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [liveWeather, setLiveWeather] = useState<LiveWeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);

  const syncUserAccessAndProfile = useCallback(
    async (nextUser: User | null, preferredDisplayName?: string) => {
      setUser(nextUser);

      if (!nextUser) {
        setUserDisplayName(null);
        setIsAdmin(false);
        setOfficialProfile(null);
        return;
      }

      const cleanPreferred = (preferredDisplayName || pendingDisplayNameRef.current || '')
        .trim()
        .slice(0, 80);
      const authName = (nextUser.displayName || '').trim().slice(0, 80);
      const initialName = cleanPreferred || authName;
      if (initialName) {
        setUserDisplayName(initialName);
      } else {
        setUserDisplayName(nextUser.email?.split('@')[0] || null);
      }

      const verified = Boolean(nextUser.emailVerified);
      const normalizedEmail = nextUser.email?.trim().toLowerCase() || '';
      const matchedTeamMember = DEFAULT_SHARED_TEAM.find(
        (member) => member.email.trim().toLowerCase() === normalizedEmail
      );

      if (verified && isAuthorizedTeamMemberEmail(normalizedEmail)) {
        setIsAdmin(true);
        setOfficialProfile({
          email: normalizedEmail,
          officerName: matchedTeamMember?.name || initialName || 'Team Administrator',
          designation: matchedTeamMember
            ? `Team Administrator · ${matchedTeamMember.role}`
            : 'Team Administrator',
          division: 'Bangalore South Urban — Water Quality Portal',
          addedBy: nextUser.uid,
          grantedAtMs: Date.now(),
        });
      } else {
        setIsAdmin(false);
        setOfficialProfile(null);
      }

      // Ensure private user profile exists in Firestore for signed-in users
      if (nextUser.email) {
        const userRef = doc(db, 'users', nextUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const safeName = (initialName || 'Bangalore Citizen').trim().slice(0, 80);
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: safeName.length >= 2 ? safeName : 'Bangalore Citizen',
              email: nextUser.email,
              localityId: 'jayanagar',
              role: 'citizen',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            const data = snap.data();
            const storedName =
              typeof data?.displayName === 'string' ? data.displayName.trim().slice(0, 80) : '';
            if (cleanPreferred && cleanPreferred.length >= 2 && storedName !== cleanPreferred) {
              await updateDoc(userRef, {
                displayName: cleanPreferred,
                updatedAt: serverTimestamp(),
              });
              setUserDisplayName(cleanPreferred);
            } else if (!initialName && storedName && storedName !== 'Bangalore Citizen') {
              setUserDisplayName(storedName);
            }
          }
        } catch (err) {
          console.error('Profile sync skipped:', err);
        }

        void authFetch('/api/me', { method: 'POST' }).catch(() => undefined);
      }
    },
    []
  );

  // 1. Apply browser-local auth persistence preference & Auth readiness gate
  useEffect(() => {
    void setPersistence(
      auth,
      browserAuthSettings.staySignedInInBrowser
        ? browserLocalPersistence
        : browserSessionPersistence
    ).catch(() => undefined);
  }, [browserAuthSettings.staySignedInInBrowser]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setAuthError(null);
      await syncUserAccessAndProfile(nextUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, [syncUserAccessAndProfile]);

  // 2. Real-time Firestore subscriptions (only after authReady; strictly bounded with limit)
  useEffect(() => {
    if (!authReady) return;

    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      if (loadedCount >= 3) setLoadingData(false);
    };

    const complaintsQ = query(
      collection(db, 'complaints'),
      where('visibility', '==', 'public'),
      limit(100)
    );
    const unsubComplaints = onSnapshot(
      complaintsQ,
      (snapshot) => {
        const rows: LiveComplaint[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              referenceCode: String(data.referenceCode || ''),
              authorId: String(data.authorId || ''),
              reporterName: String(data.reporterName || ''),
              localityId: String(data.localityId || ''),
              localityName: String(data.localityName || ''),
              taluk: data.taluk ? String(data.taluk) : 'Bengaluru South',
              district: data.district ? String(data.district) : 'Bengaluru Urban',
              category: String(data.category || ''),
              assignedDepartment: data.assignedDepartment
                ? String(data.assignedDepartment)
                : 'BWSSB – South Division',
              urgency: (data.urgency || 'medium') as 'low' | 'medium' | 'high',
              waterSource: String(data.waterSource || ''),
              affectedHouseholds: Number(data.affectedHouseholds || 1),
              description: String(data.description || ''),
              evidenceNote: data.evidenceNote ? String(data.evidenceNote) : undefined,
              status: (data.status || 'Pending') as ComplaintStatus,
              adminNotes: data.adminNotes ? String(data.adminNotes) : undefined,
              visibility: 'public' as const,
              createdAtMs: tsToMs(data.createdAt),
              updatedAtMs: tsToMs(data.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setComplaints(rows);
        markLoaded();
      },
      (error) => {
        markLoaded();
        handleFirestoreError(error, OperationType.LIST, 'complaints');
      }
    );

    const observationsQ = query(
      collection(db, 'observations'),
      where('visibility', '==', 'public'),
      limit(100)
    );
    const unsubObservations = onSnapshot(
      observationsQ,
      (snapshot) => {
        const rows: LiveWaterObservation[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              localityId: String(data.localityId || ''),
              localityName: String(data.localityName || ''),
              authorId: String(data.authorId || ''),
              observerName: String(data.observerName || ''),
              waterSource: String(data.waterSource || ''),
              ph: Number(data.ph ?? 7.0),
              tds: Number(data.tds ?? 250),
              turbidity: Number(data.turbidity ?? 0.8),
              residualChlorine: Number(data.residualChlorine ?? 0.25),
              notes: data.notes ? String(data.notes) : undefined,
              visibility: 'public' as const,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setObservations(rows);
        markLoaded();
      },
      (error) => {
        markLoaded();
        handleFirestoreError(error, OperationType.LIST, 'observations');
      }
    );

    const alertsQ = query(collection(db, 'alerts'), where('active', '==', true), limit(25));
    const unsubAlerts = onSnapshot(
      alertsQ,
      (snapshot) => {
        const rows: LiveAdvisory[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              localityId: String(data.localityId || ''),
              localityName: String(data.localityName || ''),
              severity: (data.severity || 'Advisory') as 'Advisory' | 'Caution' | 'Maintenance',
              summary: String(data.summary || ''),
              precaution: String(data.precaution || ''),
              active: Boolean(data.active),
              authorId: String(data.authorId || ''),
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setAdvisories(rows);
        markLoaded();
      },
      (error) => {
        markLoaded();
        handleFirestoreError(error, OperationType.LIST, 'alerts');
      }
    );

    // Public live sync for About page text (visible across all devices & teammates)
    const unsubAbout = onSnapshot(
      doc(db, 'siteContent', 'about'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setAboutContent({
            heading: String(d.heading || ''),
            body: String(d.body || ''),
            updatedAtMs: d.updatedAt ? tsToMs(d.updatedAt) : null,
          });
        } else {
          setAboutContent({ heading: '', body: '', updatedAtMs: null });
        }
        setAboutSyncedFromCloud(true);
      },
      (error) => {
        console.error('Could not sync About content:', error);
        setAboutSyncedFromCloud(true);
      }
    );

    // Public live sync for 4 Team Member cards & photos (visible across all devices)
    const unsubTeam = onSnapshot(
      query(collection(db, 'teamMembers'), limit(10)),
      (snapshot) => {
        const bySlot = new Map<number, SharedTeamMember>();
        snapshot.docs.forEach((docSnap) => {
          const d = docSnap.data();
          const slotNum = Number(d.slot);
          if (slotNum >= 1 && slotNum <= 4) {
            const id = `member_${slotNum}` as SharedTeamMember['id'];
            bySlot.set(slotNum, {
              id,
              slot: slotNum as 1 | 2 | 3 | 4,
              name: String(d.name || ''),
              role: String(d.role || ''),
              phone: String(d.phone || ''),
              email: String(d.email || ''),
              photoDataUrl: String(d.photoDataUrl || ''),
            });
          }
        });
        const merged: SharedTeamMember[] = ([1, 2, 3, 4] as const).map((slot) => {
          const fallback = DEFAULT_SHARED_TEAM[slot - 1];
          const existing = bySlot.get(slot);
          if (!existing) return { ...fallback };
          return {
            id: existing.id,
            slot: existing.slot,
            name: existing.name || fallback.name,
            role: existing.role || fallback.role,
            phone: existing.phone || fallback.phone,
            email: existing.email || fallback.email,
            photoDataUrl: existing.photoDataUrl || fallback.photoDataUrl,
          };
        });
        setTeamMembers(merged);
      },
      (error) => {
        console.error('Could not sync team members:', error);
      }
    );

    return () => {
      unsubComplaints();
      unsubObservations();
      unsubAlerts();
      unsubAbout();
      unsubTeam();
    };
  }, [authReady]);

  // 2b. Admin-only subscription for Authorized Officials list
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOfficials([]);
      return;
    }

    const unsubOfficials = onSnapshot(
      query(collection(db, 'officials'), limit(50)),
      (snapshot) => {
        const rows: OfficialAccountRecord[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              email: String(data.email || d.id),
              officerName: String(data.officerName || ''),
              designation: String(data.designation || ''),
              division: String(data.division || ''),
              addedBy: String(data.addedBy || ''),
              grantedAtMs: tsToMs(data.grantedAt),
            };
          })
          .sort((a, b) => b.grantedAtMs - a.grantedAtMs);
        setOfficials(rows);
      },
      (error) => {
        console.error('Could not load authorized officials:', error);
      }
    );

    return unsubOfficials;
  }, [authReady, isAdmin]);

  // 3. Real-time Bangalore South Urban Weather & Rainfall Feed (Open-Meteo, keyless & free)
  useEffect(() => {
    let cancelled = false;
    async function loadSouthBengaluruWeather() {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=12.9141&longitude=77.5855&current=temperature_2m,relative_humidity_2m,precipitation,rain&daily=precipitation_sum&timezone=Asia%2FKolkata&forecast_days=1'
        );
        if (!res.ok) throw new Error('Weather unavailable');
        const json = await res.json();
        const current = json.current || {};
        const todayRain = Number(json.daily?.precipitation_sum?.[0] ?? 0);
        const currentRain = Number(current.precipitation ?? current.rain ?? 0);
        const runoffRisk: 'low' | 'moderate' | 'high' =
          currentRain >= 2 || todayRain >= 15
            ? 'high'
            : currentRain > 0 || todayRain >= 4
              ? 'moderate'
              : 'low';

        if (!cancelled) {
          setLiveWeather({
            temperatureC: Number(current.temperature_2m ?? 26),
            humidityPct: Math.round(Number(current.relative_humidity_2m ?? 60)),
            currentRainMm: Number(currentRain.toFixed(1)),
            todayRainMm: Number(todayRain.toFixed(1)),
            runoffRisk,
            fetchedAt: new Date().toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          });
        }
      } catch {
        if (!cancelled) setLiveWeather(null);
      } finally {
        if (!cancelled) setWeatherLoading(false);
      }
    }

    void loadSouthBengaluruWeather();
    return () => {
      cancelled = true;
    };
  }, []);

  const localities = useMemo(
    () => mergeLiveObservations(BANGALORE_SOUTH_LOCALITIES, observations),
    [observations]
  );

  const clearAuthFeedback = useCallback(() => {
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const signInWithGoogle = useCallback(
    async (forceAccountPicker = true, adminOnly = false) => {
      setAuthBusy(true);
      setAuthError(null);
      setAuthNotice(null);
      try {
        if (forceAccountPicker) {
          googleProvider.setCustomParameters({ prompt: 'select_account' });
        }
        const cred = await signInWithPopup(auth, googleProvider);
        if (
          adminOnly &&
          (!cred.user.emailVerified || !isAuthorizedTeamMemberEmail(cred.user.email))
        ) {
          await signOut(auth);
          setAuthError(
            'Access denied: Administrator Login is permitted only for authorized team members.'
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
        if (!msg.includes('popup-closed-by-user')) {
          setAuthError(formatAuthError(err));
        }
      } finally {
        setAuthBusy(false);
      }
    },
    []
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string, adminOnly = false) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        setAuthError('Please enter both your email address and password.');
        return;
      }
      if (adminOnly && !isAuthorizedTeamMemberEmail(cleanEmail)) {
        setAuthError(
          'Access denied: Administrator Login is permitted only for authorized team members.'
        );
        return;
      }
      setAuthBusy(true);
      setAuthError(null);
      setAuthNotice(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        if (adminOnly && !cred.user.emailVerified) {
          await sendEmailVerification(cred.user).catch(() => undefined);
          await signOut(auth);
          setAuthNotice(
            `Please verify ${cleanEmail} using the link sent to your inbox, or continue with Google for instant Administrator access.`
          );
        }
      } catch (err) {
        setAuthError(formatAuthError(err));
      } finally {
        setAuthBusy(false);
      }
    },
    []
  );

  const registerWithEmail = useCallback(
    async (email: string, password: string, displayName: string, adminOnly = false) => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = displayName.trim().slice(0, 80);
      if (cleanName.length < 2) {
        setAuthError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setAuthError('Please enter a valid email address.');
        return;
      }
      if (adminOnly && !isAuthorizedTeamMemberEmail(cleanEmail)) {
        setAuthError(
          'Permission denied: Only team members can register for Administrator access.'
        );
        return;
      }
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        setAuthError('Password must be at least 8 characters and include both letters and numbers.');
        return;
      }

      setAuthBusy(true);
      setAuthError(null);
      setAuthNotice(null);
      try {
        pendingDisplayNameRef.current = cleanName;
        setUserDisplayName(cleanName);
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
        if (adminOnly) {
          await sendEmailVerification(cred.user).catch(() => undefined);
          await signOut(auth);
          pendingDisplayNameRef.current = null;
          setAuthNotice(
            `Account created for ${cleanEmail}. Check your inbox to verify your email, or use Google Sign-In for instant Administrator access.`
          );
        } else {
          setUserDisplayName(cleanName);
          await syncUserAccessAndProfile(cred.user, cleanName);
          pendingDisplayNameRef.current = null;
        }
      } catch (err) {
        pendingDisplayNameRef.current = null;
        setAuthError(formatAuthError(err));
      } finally {
        setAuthBusy(false);
      }
    },
    [syncUserAccessAndProfile]
  );

  const updateBrowserAuthSettings = useCallback(
    async (partial: Partial<BrowserAuthSettings>) => {
      setBrowserAuthSettings((prev) => {
        const next: BrowserAuthSettings = {
          ...prev,
          ...partial,
        };
        if (!next.rememberEmailInBrowser) {
          next.rememberedEmail = '';
        }
        writeBrowserAuthSettings(next);
        return next;
      });
      if (typeof partial.staySignedInInBrowser === 'boolean') {
        await setPersistence(
          auth,
          partial.staySignedInInBrowser ? browserLocalPersistence : browserSessionPersistence
        ).catch(() => undefined);
      }
    },
    []
  );

  const clearBrowserAuthSettings = useCallback(async () => {
    try {
      window.localStorage.removeItem(BROWSER_AUTH_SETTINGS_KEY);
      window.localStorage.removeItem(LEGACY_BROWSER_AUTH_SETTINGS_KEY);
    } catch {
      // Ignore storage restrictions
    }
    const fresh = { ...DEFAULT_BROWSER_AUTH_SETTINGS };
    setBrowserAuthSettings(fresh);
    await setPersistence(auth, browserLocalPersistence).catch(() => undefined);
  }, []);

  const sendPasswordReset = useCallback(
    async (email: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setAuthError('Enter your registered email address first, then click Send Reset Link.');
        return;
      }
      setAuthBusy(true);
      setAuthError(null);
      setAuthNotice(null);
      try {
        if (browserAuthSettings.rememberEmailInBrowser) {
          await updateBrowserAuthSettings({ rememberedEmail: cleanEmail });
        }

        const host = window.location.hostname;
        const isPreviewOrLocalHost =
          host.startsWith('ais-dev-') || host === 'localhost' || host === '127.0.0.1';

        if (browserAuthSettings.resetInThisBrowser && !isPreviewOrLocalHost) {
          try {
            await sendPasswordResetEmail(auth, cleanEmail, {
              url: `${window.location.origin}${window.location.pathname}`,
              handleCodeInApp: true,
            });
            setAuthNotice(
              `Password reset link sent to ${cleanEmail}. Opening the link will return you to this browser to set a new password.`
            );
            return;
          } catch (innerErr) {
            const innerCode =
              innerErr && typeof innerErr === 'object' && 'code' in innerErr
                ? String((innerErr as { code?: string }).code || '')
                : '';
            if (
              innerCode !== 'auth/unauthorized-continue-uri' &&
              innerCode !== 'auth/invalid-continue-uri'
            ) {
              throw innerErr;
            }
          }
        }

        await sendPasswordResetEmail(auth, cleanEmail);
        setAuthNotice(
          `Password reset link sent to ${cleanEmail}. Open the newest email (check spam if needed) and click the link to set a new password on Firebase's secure reset page.`
        );
      } catch (err) {
        setAuthError(formatAuthError(err));
      } finally {
        setAuthBusy(false);
      }
    },
    [
      browserAuthSettings.rememberEmailInBrowser,
      browserAuthSettings.resetInThisBrowser,
      updateBrowserAuthSettings,
    ]
  );

  const verifyResetCodeInBrowser = useCallback(async (oobCode: string): Promise<string> => {
    try {
      return await verifyPasswordResetCode(auth, oobCode);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  }, []);

  const confirmResetPasswordInBrowser = useCallback(
    async (oobCode: string, newPassword: string): Promise<void> => {
      try {
        await confirmPasswordReset(auth, oobCode, newPassword);
      } catch (err) {
        throw new Error(formatAuthError(err));
      }
    },
    []
  );

  const updatePasswordInBrowser = useCallback(
    async (currentPassword: string, newPassword: string): Promise<void> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in first to update your password.');
      }
      try {
        if (currentPassword && currentUser.email) {
          const cred = EmailAuthProvider.credential(currentUser.email, currentPassword);
          await reauthenticateWithCredential(currentUser, cred);
        }
        await updatePassword(currentUser, newPassword);
      } catch (err) {
        throw new Error(formatAuthError(err));
      }
    },
    []
  );

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const submitComplaint = useCallback(
    async (input: NewComplaintInput): Promise<LiveComplaint> => {
      const authorId = user ? user.uid : 'guest_citizen';
      const complaintId = generateId('cmp');
      const codeSuffix = String(Math.floor(1000 + Math.random() * 9000));
      const referenceCode = `BLR-S-${new Date().getFullYear()}-${codeSuffix}`;

      const cleanName = input.reporterName
        .replace(/[^A-Za-z\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);
      const cleanPhone = input.phone.replace(/\D/g, '').slice(0, 10);
      const cleanAltPhone = input.altPhone ? input.altPhone.replace(/\D/g, '').slice(0, 10) : '';

      const sanitizedPayload: Record<string, unknown> = {
        referenceCode,
        authorId,
        reporterName: cleanName,
        localityId: input.localityId,
        localityName: input.localityName.trim().slice(0, 80),
        taluk: (input.taluk || 'Bengaluru South').trim().slice(0, 80),
        district: (input.district || 'Bengaluru Urban').trim().slice(0, 80),
        category: input.category.trim().slice(0, 80),
        assignedDepartment: input.assignedDepartment.trim().slice(0, 100),
        urgency: input.urgency,
        waterSource: input.waterSource.trim().slice(0, 64),
        affectedHouseholds: Math.max(1, Math.min(5000, Math.round(input.affectedHouseholds))),
        description: input.description.trim().slice(0, 5000),
        status: 'Pending',
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (input.evidenceNote && input.evidenceNote.trim().length > 0) {
        sanitizedPayload.evidenceNote = input.evidenceNote.trim().slice(0, 300);
      }

      const complaintRef = doc(db, 'complaints', complaintId);
      const batch = writeBatch(db);
      batch.set(complaintRef, sanitizedPayload);

      const contactRef = doc(db, 'complaints', complaintId, 'privateContact', 'details');
      const privatePayload: Record<string, unknown> = {
        authorId,
        referenceCode,
        reporterName: cleanName,
        phone: cleanPhone,
        email: input.email.trim().slice(0, 160),
        address: input.address.trim().slice(0, 300),
        createdAt: serverTimestamp(),
      };
      if (cleanAltPhone.length === 10) {
        privatePayload.altPhone = cleanAltPhone;
      }
      batch.set(contactRef, privatePayload);

      // Atomically attach up to 4 compressed evidence photos so officials can inspect them
      const safePhotos = (input.photos || []).slice(0, 4);
      safePhotos.forEach((photo, idx) => {
        if (
          photo.dataUrl &&
          photo.dataUrl.startsWith('data:image/') &&
          photo.dataUrl.length <= 220000
        ) {
          const photoRef = doc(db, 'complaints', complaintId, 'photos', `photo_${idx + 1}`);
          batch.set(photoRef, {
            authorId,
            fileName: (photo.fileName || `evidence_${idx + 1}.jpg`).slice(0, 120),
            dataUrl: photo.dataUrl,
            createdAt: serverTimestamp(),
          });
        }
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `complaints/${complaintId}`);
      }

      if (user) {
        void authFetch('/api/sql/complaints', {
          method: 'POST',
          body: JSON.stringify({
            referenceCode,
            reporterName: String(sanitizedPayload.reporterName),
            address: String(privatePayload.address),
            localityId: input.localityId,
            localityName: String(sanitizedPayload.localityName),
            taluk: String(sanitizedPayload.taluk),
            district: String(sanitizedPayload.district),
            category: String(sanitizedPayload.category),
            assignedDepartment: String(sanitizedPayload.assignedDepartment),
            urgency: input.urgency,
            waterSource: String(sanitizedPayload.waterSource),
            affectedHouseholds: Number(sanitizedPayload.affectedHouseholds),
            description: String(sanitizedPayload.description),
          }),
        }).catch(() => undefined);
      }

      return {
        id: complaintId,
        referenceCode,
        authorId,
        reporterName: String(sanitizedPayload.reporterName),
        localityId: input.localityId,
        localityName: String(sanitizedPayload.localityName),
        taluk: String(sanitizedPayload.taluk),
        district: String(sanitizedPayload.district),
        category: String(sanitizedPayload.category),
        assignedDepartment: String(sanitizedPayload.assignedDepartment),
        urgency: input.urgency,
        waterSource: String(sanitizedPayload.waterSource),
        affectedHouseholds: Number(sanitizedPayload.affectedHouseholds),
        description: String(sanitizedPayload.description),
        evidenceNote: sanitizedPayload.evidenceNote
          ? String(sanitizedPayload.evidenceNote)
          : undefined,
        status: 'Pending',
        visibility: 'public',
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
    },
    [user]
  );

  const updateComplaintStatus = useCallback(
    async (complaintId: string, status: ComplaintStatus, adminNotes: string): Promise<void> => {
      const path = `complaints/${complaintId}`;
      try {
        await updateDoc(doc(db, 'complaints', complaintId), {
          status,
          adminNotes: adminNotes.trim().slice(0, 500),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    []
  );

  const updateComplaint = useCallback(
    async (complaintId: string, input: UpdateComplaintInput): Promise<void> => {
      if (!user || !isAdmin) {
        throw new Error('Team administrator access required to update complaint details.');
      }

      const cleanDesc = input.description.trim().slice(0, 5000);
      if (cleanDesc.length < 15) {
        throw new Error('Complaint description must be at least 15 characters long.');
      }

      const cleanCategory = input.category.trim().slice(0, 80);
      if (cleanCategory.length < 3) {
        throw new Error('Issue category must be at least 3 characters.');
      }

      const cleanLocalityName = input.localityName.trim().slice(0, 80);
      const cleanDepartment = input.assignedDepartment.trim().slice(0, 100);
      const cleanWaterSource = input.waterSource.trim().slice(0, 64);
      const safeHouseholds = Math.max(
        1,
        Math.min(5000, Math.round(Number(input.affectedHouseholds) || 1))
      );

      const complaintPayload: Record<string, unknown> = {
        localityId: input.localityId.trim().slice(0, 64),
        localityName: cleanLocalityName.length >= 2 ? cleanLocalityName : 'Bengaluru South',
        category: cleanCategory,
        assignedDepartment:
          cleanDepartment.length >= 2 ? cleanDepartment : 'BWSSB – South Division',
        urgency: input.urgency,
        waterSource: cleanWaterSource.length >= 2 ? cleanWaterSource : 'Cauvery Piped Water',
        affectedHouseholds: safeHouseholds,
        description: cleanDesc,
        evidenceNote: (input.evidenceNote || '').trim().slice(0, 300),
        status: input.status,
        adminNotes: input.adminNotes.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      };

      const path = `complaints/${complaintId}`;
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'complaints', complaintId), complaintPayload);

        if (input.privateContact) {
          const cleanPhone = input.privateContact.phone.replace(/\D/g, '').slice(0, 10);
          const cleanAltPhone = (input.privateContact.altPhone || '')
            .replace(/\D/g, '')
            .slice(0, 10);
          const cleanEmail = input.privateContact.email.trim().slice(0, 160);
          const cleanAddress = input.privateContact.address.trim().slice(0, 300);

          if (cleanPhone.length !== 10) {
            throw new Error('Primary phone number must be a valid 10-digit number.');
          }
          if (cleanAltPhone.length > 0 && cleanAltPhone.length !== 10) {
            throw new Error('Alternate phone number must be 10 digits (or left blank).');
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            throw new Error('Please enter a valid citizen email address.');
          }
          if (cleanAddress.length < 5) {
            throw new Error('Address must be at least 5 characters.');
          }

          const contactRef = doc(db, 'complaints', complaintId, 'privateContact', 'details');
          batch.update(contactRef, {
            phone: cleanPhone,
            altPhone: cleanAltPhone.length === 10 ? cleanAltPhone : deleteField(),
            email: cleanEmail,
            address: cleanAddress,
          });
        }

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, isAdmin]
  );

  const logWaterObservation = useCallback(
    async (input: NewObservationInput): Promise<void> => {
      if (!user) throw new Error('Please sign in to record a water observation.');
      const obsId = generateId('obs');
      const path = `observations/${obsId}`;
      const payload: Record<string, unknown> = {
        localityId: input.localityId,
        localityName: input.localityName.trim().slice(0, 80),
        authorId: user.uid,
        observerName: input.observerName.trim().slice(0, 80),
        waterSource: input.waterSource.trim().slice(0, 64),
        ph: Math.max(0, Math.min(14, Number(input.ph))),
        tds: Math.max(0, Math.min(5000, Number(input.tds))),
        turbidity: Math.max(0, Math.min(100, Number(input.turbidity))),
        residualChlorine: Math.max(0, Math.min(5, Number(input.residualChlorine))),
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.notes && input.notes.trim().length > 0) {
        payload.notes = input.notes.trim().slice(0, 500);
      }

      try {
        await setDoc(doc(db, 'observations', obsId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }

      void authFetch('/api/sql/observations', {
        method: 'POST',
        body: JSON.stringify({
          observationKey: obsId,
          localityId: payload.localityId,
          localityName: payload.localityName,
          observerName: payload.observerName,
          waterSource: payload.waterSource,
          ph: payload.ph,
          tds: payload.tds,
          turbidity: payload.turbidity,
          residualChlorine: payload.residualChlorine,
          notes: payload.notes,
        }),
      }).catch(() => undefined);
    },
    [user]
  );

  const deleteObservation = useCallback(async (observationId: string): Promise<void> => {
    const path = `observations/${observationId}`;
    try {
      await deleteDoc(doc(db, 'observations', observationId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, []);

  const publishAdvisory = useCallback(
    async (input: NewAdvisoryInput): Promise<void> => {
      if (!user || !isAdmin) throw new Error('Official administrator access required.');
      const alertId = generateId('alt');
      const path = `alerts/${alertId}`;
      try {
        await setDoc(doc(db, 'alerts', alertId), {
          title: input.title.trim().slice(0, 140),
          localityId: input.localityId,
          localityName: input.localityName.trim().slice(0, 80),
          severity: input.severity,
          summary: input.summary.trim().slice(0, 600),
          precaution: input.precaution.trim().slice(0, 400),
          active: true,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user, isAdmin]
  );

  const deactivateAdvisory = useCallback(async (alertId: string): Promise<void> => {
    const path = `alerts/${alertId}`;
    try {
      await updateDoc(doc(db, 'alerts', alertId), {
        active: false,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }, []);

  const fetchPrivateContact = useCallback(
    async (complaintId: string): Promise<PrivateComplaintContact | null> => {
      const path = `complaints/${complaintId}/privateContact/details`;
      try {
        const snap = await getDoc(doc(db, 'complaints', complaintId, 'privateContact', 'details'));
        if (!snap.exists()) return null;
        const d = snap.data();
        return {
          referenceCode: d.referenceCode ? String(d.referenceCode) : undefined,
          reporterName: d.reporterName ? String(d.reporterName) : undefined,
          phone: d.phone ? String(d.phone) : undefined,
          altPhone: d.altPhone ? String(d.altPhone) : undefined,
          email: d.email ? String(d.email) : undefined,
          address: d.address ? String(d.address) : undefined,
          contactInfo: d.contactInfo ? String(d.contactInfo) : undefined,
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    },
    []
  );

  const fetchComplaintPhotos = useCallback(
    async (complaintId: string): Promise<StoredComplaintPhoto[]> => {
      try {
        const snap = await getDocs(collection(db, 'complaints', complaintId, 'photos'));
        return snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              fileName: String(data.fileName || d.id),
              dataUrl: String(data.dataUrl || ''),
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .filter((p) => p.dataUrl.startsWith('data:image/'))
          .sort((a, b) => a.id.localeCompare(b.id));
      } catch {
        return [];
      }
    },
    []
  );

  const addOfficialAccount = useCallback(
    async (_input: NewOfficialInput): Promise<void> => {
      throw new Error('Administrator permission is strictly limited to project team members.');
    },
    []
  );

  const removeOfficialAccount = useCallback(
    async (email: string): Promise<void> => {
      if (!user || !isAdmin) throw new Error('Team administrator access required.');
      const normalizedEmail = email.trim().toLowerCase();
      const path = `officials/${normalizedEmail}`;
      try {
        await deleteDoc(doc(db, 'officials', normalizedEmail));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, isAdmin]
  );

  const deleteComplaint = useCallback(
    async (complaintId: string): Promise<void> => {
      if (!user || !isAdmin) throw new Error('Team administrator access required.');
      const path = `complaints/${complaintId}`;
      try {
        const photoSnap = await getDocs(collection(db, 'complaints', complaintId, 'photos'));
        const batch = writeBatch(db);
        photoSnap.docs.forEach((pDoc) => {
          batch.delete(pDoc.ref);
        });
        // Direct delete without listing privateContact (list is denied by rules)
        batch.delete(doc(db, 'complaints', complaintId, 'privateContact', 'details'));
        batch.delete(doc(db, 'complaints', complaintId));
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, isAdmin]
  );

  const purgeAllPortalActivity = useCallback(
    async (options: PurgePortalActivityOptions = {}): Promise<PurgePortalActivityResult> => {
      if (!user || !isAdmin) throw new Error('Team administrator access required.');

      const clearComplaints = options.clearComplaints ?? true;
      const clearAlertsAndObservations = options.clearAlertsAndObservations ?? true;
      const clearOfficialsAndLogins = options.clearOfficialsAndLogins ?? true;
      const signOutAfter = options.signOutAfter ?? false;

      const result: PurgePortalActivityResult = {
        deletedComplaints: 0,
        deletedPhotos: 0,
        deletedOfficials: 0,
        deletedAdmins: 0,
        deletedUsers: 0,
        deletedAlerts: 0,
        deletedObservations: 0,
      };


      // 1. Delete all complaints along with privateContact/details & photos/* subcollections
      if (clearComplaints) {
        for (let iter = 0; iter < 40; iter += 1) {
          const snap = await getDocs(query(collection(db, 'complaints'), limit(50)));
          if (snap.empty) break;
          const batch = writeBatch(db);
          for (const cDoc of snap.docs) {
            const photoSnap = await getDocs(collection(db, 'complaints', cDoc.id, 'photos'));
            photoSnap.docs.forEach((pDoc) => {
              batch.delete(pDoc.ref);
              result.deletedPhotos += 1;
            });
            batch.delete(doc(db, 'complaints', cDoc.id, 'privateContact', 'details'));
            batch.delete(cDoc.ref);
            result.deletedComplaints += 1;
          }
          await batch.commit();
          if (snap.docs.length < 50) break;
        }
      }

      // 2. Delete all live & past advisories and water quality observations
      if (clearAlertsAndObservations) {
        for (let iter = 0; iter < 40; iter += 1) {
          const snap = await getDocs(query(collection(db, 'alerts'), limit(100)));
          if (snap.empty) break;
          const batch = writeBatch(db);
          snap.docs.forEach((d) => {
            batch.delete(d.ref);
            result.deletedAlerts += 1;
          });
          await batch.commit();
          if (snap.docs.length < 100) break;
        }

        for (let iter = 0; iter < 40; iter += 1) {
          const snap = await getDocs(query(collection(db, 'observations'), limit(100)));
          if (snap.empty) break;
          const batch = writeBatch(db);
          snap.docs.forEach((d) => {
            batch.delete(d.ref);
            result.deletedObservations += 1;
          });
          await batch.commit();
          if (snap.docs.length < 100) break;
        }
      }

      // 3. Delete all user login profiles and legacy official/admin registry records
      // Note: siteContent/about and teamMembers/member_1..4 are intentionally preserved.
      if (clearOfficialsAndLogins) {
        for (let iter = 0; iter < 40; iter += 1) {
          const snap = await getDocs(query(collection(db, 'users'), limit(100)));
          if (snap.empty) break;
          const batch = writeBatch(db);
          snap.docs.forEach((d) => {
            batch.delete(d.ref);
            result.deletedUsers += 1;
          });
          await batch.commit();
          if (snap.docs.length < 100) break;
        }

        for (let iter = 0; iter < 40; iter += 1) {
          const snap = await getDocs(query(collection(db, 'officials'), limit(100)));
          if (snap.empty) break;
          const batch = writeBatch(db);
          snap.docs.forEach((d) => {
            batch.delete(d.ref);
            result.deletedOfficials += 1;
          });
          await batch.commit();
          if (snap.docs.length < 100) break;
        }

        for (let iter = 0; iter < 40; iter += 1) {
          const snap = await getDocs(query(collection(db, 'admins'), limit(100)));
          if (snap.empty) break;
          const batch = writeBatch(db);
          snap.docs.forEach((d) => {
            batch.delete(d.ref);
            result.deletedAdmins += 1;
          });
          await batch.commit();
          if (snap.docs.length < 100) break;
        }
      }

      if (signOutAfter) {
        await signOut(auth);
      }

      return result;
    },
    [user, isAdmin]
  );

  const saveAboutAndTeam = useCallback(
    async (heading: string, body: string, members: SharedTeamMember[]): Promise<void> => {
      if (!user || !isAdmin) {
        throw new Error('Please sign in with an authorized team administrator account to publish changes.');
      }
      const batch = writeBatch(db);
      batch.set(doc(db, 'siteContent', 'about'), {
        heading: heading.trim().slice(0, 160),
        body: body.trim().slice(0, 4000),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      members.slice(0, 4).forEach((member, idx) => {
        const slot = (idx + 1) as 1 | 2 | 3 | 4;
        const memberId = `member_${slot}`;
        const trimmedPhoto = member.photoDataUrl ? member.photoDataUrl.trim() : '';
        const isSafeDataImage =
          trimmedPhoto.startsWith('data:image/') && trimmedPhoto.length <= 250000;
        const isSafeBundledAsset = /^\/assets\/aistudio\/[A-Za-z0-9._-]+$/.test(trimmedPhoto) &&
          trimmedPhoto.length <= 300;
        const safePhoto = isSafeDataImage || isSafeBundledAsset ? trimmedPhoto : '';
        batch.set(doc(db, 'teamMembers', memberId), {
          slot,
          name: member.name.trim().slice(0, 80),
          role: member.role.trim().slice(0, 80),
          phone: member.phone.trim().slice(0, 25),
          email: member.email.trim().slice(0, 160),
          photoDataUrl: safePhoto,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'siteContent/about');
      }
    },
    [user, isAdmin]
  );

  return (
    <FirebasePortalContext.Provider
      value={{
        user,
        userDisplayName,
        authReady,
        isAdmin,
        officialProfile,
        authBusy,
        authError,
        authNotice,
        clearAuthFeedback,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendPasswordReset,
        browserAuthSettings,
        updateBrowserAuthSettings,
        clearBrowserAuthSettings,
        verifyResetCodeInBrowser,
        confirmResetPasswordInBrowser,
        updatePasswordInBrowser,
        signOutUser,
        localities,
        complaints,
        observations,
        advisories,
        officials,
        aboutContent,
        teamMembers,
        aboutSyncedFromCloud,
        loadingData,
        liveWeather,
        weatherLoading,
        submitComplaint,
        updateComplaintStatus,
        updateComplaint,
        deleteComplaint,
        logWaterObservation,
        deleteObservation,
        publishAdvisory,
        deactivateAdvisory,
        fetchPrivateContact,
        fetchComplaintPhotos,
        addOfficialAccount,
        removeOfficialAccount,
        purgeAllPortalActivity,
        saveAboutAndTeam,
      }}
    >
      {children}
      <BrowserPasswordResetDialog />
    </FirebasePortalContext.Provider>
  );
};

export function useFirebasePortal(): FirebasePortalContextValue {
  const ctx = useContext(FirebasePortalContext);
  if (!ctx) {
    throw new Error('useFirebasePortal must be used inside a FirebasePortalProvider');
  }
  return ctx;
}
