import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Cloud,
  CloudUpload,
  Edit3,
  Eye,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  DEFAULT_SHARED_TEAM,
  SharedTeamMember,
  useFirebasePortal,
} from '../context/FirebasePortalContext';
import { compressImageFileToDataUrl } from '../utils/imageCompress';
import { AuthModal } from './AuthModal';

interface AwarenessAboutSectionProps {
  onBackToHome: () => void;
  hideInlineBackButton?: boolean;
}

interface LegacyLocalAboutState {
  heading?: string;
  body?: string;
  members?: {
    id?: number;
    name?: string;
    role?: string;
    phone?: string;
    email?: string;
    photoDataUrl?: string;
  }[];
}

const LEGACY_STORAGE_KEY = 'bwqp_custom_about_v1';

function readLegacyLocalDraft(): {
  heading: string;
  body: string;
  members: SharedTeamMember[];
} | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LegacyLocalAboutState;
    const members: SharedTeamMember[] = ([1, 2, 3, 4] as const).map((slot, idx) => {
      const m = parsed.members?.[idx];
      return {
        id: `member_${slot}` as SharedTeamMember['id'],
        slot,
        name: typeof m?.name === 'string' ? m.name : '',
        role: typeof m?.role === 'string' ? m.role : '',
        phone: typeof m?.phone === 'string' ? m.phone : '',
        email: typeof m?.email === 'string' ? m.email : '',
        photoDataUrl: typeof m?.photoDataUrl === 'string' ? m.photoDataUrl : '',
      };
    });
    const heading = typeof parsed.heading === 'string' ? parsed.heading : '';
    const body = typeof parsed.body === 'string' ? parsed.body : '';
    const hasData =
      Boolean(heading.trim()) ||
      Boolean(body.trim()) ||
      members.some(
        (m) =>
          m.name.trim() ||
          m.role.trim() ||
          m.phone.trim() ||
          m.email.trim() ||
          Boolean(m.photoDataUrl)
      );
    return hasData ? { heading, body, members } : null;
  } catch {
    return null;
  }
}

function hasCloudAboutData(
  heading: string,
  body: string,
  members: SharedTeamMember[]
): boolean {
  if (heading.trim() || body.trim()) return true;
  return members.some(
    (m) => m.name.trim() || m.role.trim() || m.phone.trim() || m.email.trim() || Boolean(m.photoDataUrl)
  );
}

export const AwarenessAboutSection: React.FC<AwarenessAboutSectionProps> = ({
  onBackToHome,
  hideInlineBackButton = false,
}) => {
  const { lang, t } = useLanguage();
  const {
    isAdmin,
    authBusy,
    clearAuthFeedback,
    aboutContent,
    teamMembers,
    aboutSyncedFromCloud,
    saveAboutAndTeam,
  } = useFirebasePortal();

  const [draftHeading, setDraftHeading] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftMembers, setDraftMembers] = useState<SharedTeamMember[]>(DEFAULT_SHARED_TEAM);

  const [isEditing, setIsEditing] = useState(false);
  const [savingToCloud, setSavingToCloud] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [adminAuthModalOpen, setAdminAuthModalOpen] = useState(false);
  const [legacyDraft] = useState(() => readLegacyLocalDraft());
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // Sync live Firestore cloud values into view/editor whenever not actively editing
  useEffect(() => {
    if (!aboutSyncedFromCloud || isEditing) return;
    setDraftHeading(aboutContent.heading);
    setDraftBody(aboutContent.body);
    setDraftMembers(teamMembers);
  }, [aboutSyncedFromCloud, aboutContent, teamMembers, isEditing]);

  const cloudHasContent = hasCloudAboutData(
    aboutContent.heading,
    aboutContent.body,
    teamMembers
  );

  // Display live cloud values when viewing, or draft values when editing
  const activeHeading = isEditing ? draftHeading : aboutContent.heading;
  const activeBody = isEditing ? draftBody : aboutContent.body;
  const activeMembers = isEditing ? draftMembers : teamMembers;

  const handleEnterEditMode = () => {
    setSaveError(null);
    if (!cloudHasContent && legacyDraft) {
      // Pre-populate from user's previous browser draft so they don't have to re-upload photos!
      setDraftHeading(legacyDraft.heading);
      setDraftBody(legacyDraft.body);
      setDraftMembers(legacyDraft.members);
    } else {
      setDraftHeading(aboutContent.heading);
      setDraftBody(aboutContent.body);
      setDraftMembers(teamMembers);
    }
    setIsEditing(true);
  };

  const handlePublishLegacyDraft = async () => {
    if (!legacyDraft) return;
    setSavingToCloud(true);
    setSaveError(null);
    try {
      await saveAboutAndTeam(legacyDraft.heading, legacyDraft.body, legacyDraft.members);
      try {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // ignore
      }
      setJustSaved(true);
      setIsEditing(false);
      window.setTimeout(() => setJustSaved(false), 3500);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : lang === 'kn'
            ? 'ತಂಡದ ಫೋಟೋಗಳನ್ನು ಕ್ಲೌಡ್‌ನಲ್ಲಿ ಪ್ರಕಟಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not publish team photos to the cloud.'
      );
    } finally {
      setSavingToCloud(false);
    }
  };

  const handleSaveToCloud = async () => {
    setSavingToCloud(true);
    setSaveError(null);
    try {
      await saveAboutAndTeam(draftHeading, draftBody, draftMembers);
      try {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // ignore
      }
      setJustSaved(true);
      setIsEditing(false);
      window.setTimeout(() => setJustSaved(false), 3500);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : lang === 'kn'
            ? 'ನಮ್ಮ ಬಗ್ಗೆ ವಿವರಗಳನ್ನು ಕ್ಲೌಡ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not save About changes to cloud database.'
      );
    } finally {
      setSavingToCloud(false);
    }
  };

  const handleClearDraft = () => {
    setDraftHeading('');
    setDraftBody('');
    setDraftMembers(DEFAULT_SHARED_TEAM.map((m) => ({ ...m })));
  };

  const updateMemberField = (
    slot: number,
    field: keyof Omit<SharedTeamMember, 'id' | 'slot'>,
    value: string
  ) => {
    setDraftMembers((prev) =>
      prev.map((m) => (m.slot === slot ? { ...m, [field]: value } : m))
    );
  };

  const handleMemberPhotoUpload = async (
    slot: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setSaveError(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxDimension: 420,
        quality: 0.78,
        maxBase64Chars: 220000,
      });
      updateMemberField(slot, 'photoDataUrl', dataUrl);
    } catch {
      setSaveError(
        lang === 'kn'
          ? 'ಆಯ್ಕೆಮಾಡಿದ ಚಿತ್ರವನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು JPG ಅಥವಾ PNG ಫೋಟೋ ಬಳಸಿ.'
          : 'Could not process the selected image. Please try a JPG or PNG photo.'
      );
    }
  };

  const ed = t.aboutEditor;

  return (
    <div className="bg-transparent min-h-[70vh]">
      {/* Page Header + Cloud Sync Edit / Preview Toolbar */}
      <section className="border-b border-[#B7DCF4] bg-[#EBF6FE]/88 backdrop-blur-[2px]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {!hideInlineBackButton && (
            <button
              type="button"
              onClick={onBackToHome}
              className="mb-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FBFD] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.backToHome}</span>
            </button>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#0F766E]">{ed.kicker}</p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                {activeHeading.trim() || ed.defaultTitle}
              </h1>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#3B526E]">
                <Cloud className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                <span>
                  {lang === 'kn'
                    ? 'ಕ್ಲೌಡ್‌ನಲ್ಲಿ ಸಿಂಕ್ ಆಗಿದೆ — ಹಂಚಿಕೊಂಡ ಲಿಂಕ್ ತೆರೆಯುವ ಎಲ್ಲರಿಗೂ ತಂಡದ ಫೋಟೋಗಳು ಕಾಣಿಸುತ್ತವೆ.'
                    : 'Cloud-synced live — published team photos & details appear instantly for everyone opening this link.'}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {justSaved && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#E6F6F5] px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'kn'
                      ? 'ಕ್ಲೌಡ್‌ನಲ್ಲಿ ಪ್ರಕಟಿಸಲಾಗಿದೆ — ಎಲ್ಲರಿಗೂ ಕಾಣಿಸುತ್ತದೆ'
                      : 'Published live for all teammates & visitors'}
                  </span>
                </span>
              )}

              {isAdmin &&
                (isEditing ? (
                  <>
                    <button
                      type="button"
                      disabled={savingToCloud}
                      onClick={() => void handleSaveToCloud()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    >
                      {savingToCloud ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {savingToCloud
                          ? lang === 'kn'
                            ? 'ಪ್ರಕಟಿಸಲಾಗುತ್ತಿದೆ...'
                            : 'Publishing...'
                          : lang === 'kn'
                            ? 'ಉಳಿಸಿ ಮತ್ತು ಎಲ್ಲರಿಗೂ ಪ್ರಕಟಿಸಿ'
                            : 'Save & Publish Live'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={savingToCloud}
                      onClick={() => setIsEditing(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>{ed.previewModeBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingToCloud}
                      onClick={handleClearDraft}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FBFD] px-3 py-2 text-xs font-semibold text-[#647B96] transition-colors hover:border-[#DC2626] hover:text-[#B91C1C] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ed.clearAllBtn}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnterEditMode}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#132E52] cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
                    <span>{ed.editModeBtn}</span>
                  </button>
                ))}
            </div>
          </div>

          {/* One-click Migration Banner if user still has previous browser-only photos in localStorage */}
          {!cloudHasContent && legacyDraft && !isEditing && (
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#F3D19C] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs sm:text-sm text-[#78350F]">
                <p className="font-bold">
                  {lang === 'kn'
                    ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸಿಂಕ್ ಆಗದ ತಂಡದ ಫೋಟೋಗಳು ಕಂಡುಬಂದಿವೆ!'
                    : 'Unsynced team photos found on this browser!'}
                </p>
                <p className="mt-0.5 text-xs">
                  {lang === 'kn'
                    ? isAdmin
                      ? 'ನಿಮ್ಮ ಹಿಂದಿನ ಬದಲಾವಣೆಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲ್ಪಟ್ಟಿದ್ದವು. ನಿಮ್ಮ ಎಲ್ಲಾ ತಂಡದ ಸದಸ್ಯರಿಗೆ ಕಾಣಿಸುವಂತೆ ಲೈವ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಪ್ರಕಟಿಸಲು ಕೆಳಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ.'
                      : 'ನಿಮ್ಮ ಹಿಂದಿನ ಬದಲಾವಣೆಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲ್ಪಟ್ಟಿದ್ದವು. ಅವುಗಳನ್ನು ಲೈವ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಪ್ರಕಟಿಸಲು ನಿಮ್ಮ ಪೋರ್ಟಲ್ ಅಡ್ಮಿನ್ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.'
                    : `Your earlier edits were stored only on this device. ${
                        isAdmin
                          ? 'Click below to publish them to the live database so all your teammates immediately see them on their phones and laptops.'
                          : 'Sign in with a team member administrator account to publish them to the live database for your teammates.'
                      }`}
                </p>
              </div>
              {isAdmin ? (
                <button
                  type="button"
                  disabled={savingToCloud}
                  onClick={() => void handlePublishLegacyDraft()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer"
                >
                  <CloudUpload className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {savingToCloud
                      ? lang === 'kn'
                        ? 'ಪ್ರಕಟಿಸಲಾಗುತ್ತಿದೆ...'
                        : 'Publishing...'
                      : lang === 'kn'
                        ? 'ನನ್ನ ಫೋಟೋಗಳನ್ನು ಈಗ ಲೈವ್ ಪ್ರಕಟಿಸಿ'
                        : 'Publish My Photos Live Now'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    clearAuthFeedback();
                    setAdminAuthModalOpen(true);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132E52] cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
                  <span>
                    {lang === 'kn' ? 'ಪ್ರಕಟಿಸಲು ಅಡ್ಮಿನ್ ಸೈನ್ ಇನ್ ಮಾಡಿ' : 'Sign In as Admin to Publish'}
                  </span>
                </button>
              )}
            </div>
          )}

          {saveError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#B91C1C]"
            >
              {saveError}
            </p>
          )}
        </div>
      </section>

      {/* Main Editable About Body + 4-Member Team Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12 space-y-10">
        {/* Editable About Text Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 rounded-xl border border-[#CBE8EE] bg-[#F4FAFC] p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
            <img
              src="/assets/aistudio/image_df172427.png"
              alt="Bangalore Institute of Technology Logo"
              className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1.5"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                {lang === 'kn' ? 'ಕಾಲೇಜು ಮತ್ತು ವಿಭಾಗ' : 'Institution & Department'}
              </p>
              <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#0B1F3A]">
                {lang === 'kn'
                  ? 'ಬೆಂಗಳೂರು ಇನ್‌ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಟೆಕ್ನಾಲಜಿ (Bangalore Institute of Technology)'
                  : 'Bangalore Institute of Technology'}
              </h3>
              <p className="mt-1 text-sm sm:text-base font-medium text-[#3B526E]">
                {lang === 'kn'
                  ? 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ ಮತ್ತು ಎಂಜಿನಿಯರಿಂಗ್ ವಿಭಾಗ (Department of Computer Science and Engineering)'
                  : 'Department of Computer Science and Engineering'}
              </p>
            </div>
          </div>

          {isEditing ? (
            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="custom-about-heading"
                  className="block text-sm font-semibold text-[#0B1F3A]"
                >
                  {ed.aboutTitleLabel}
                </label>
                <input
                  id="custom-about-heading"
                  type="text"
                  maxLength={160}
                  value={draftHeading}
                  onChange={(e) => setDraftHeading(e.target.value)}
                  placeholder={ed.aboutTitlePlaceholder}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-about-body"
                  className="block text-sm font-semibold text-[#0B1F3A]"
                >
                  {ed.aboutBodyLabel}
                </label>
                <textarea
                  id="custom-about-body"
                  rows={6}
                  maxLength={4000}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder={ed.aboutBodyPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] p-3.5 text-sm leading-relaxed text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                />
              </div>
            </div>
          ) : activeBody.trim() ? (
            <div className="mt-5 space-y-3 text-sm sm:text-base leading-relaxed text-[#3B526E] whitespace-pre-line">
              {activeBody}
            </div>
          ) : isAdmin ? (
            <div className="mt-5">
              <p className="rounded-xl border border-dashed border-slate-300 bg-[#F8FBFD] p-6 text-center text-sm text-[#5D7491]">
                {ed.emptyAboutHint}
              </p>
            </div>
          ) : null}
        </div>

        {/* 4 Team Member Slots (Photos, Names & Contacts synced via Firestore) */}
        <div>
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A]">
              {ed.teamSectionHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[#475E7B]">{ed.teamSectionSub}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {activeMembers.map((member, index) => (
              <article
                key={member.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
              >
                {/* Rectangular Framed Team Portrait Slot */}
                <div className="p-3.5 pb-0">
                  <input
                    ref={(el) => {
                      fileRefs.current[member.slot] = el;
                    }}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleMemberPhotoUpload(member.slot, e)}
                    className="hidden"
                  />

                  <div
                    className={`relative aspect-[4/4] w-full overflow-hidden rounded-xl bg-[#F8FBFD] ${
                      member.photoDataUrl
                        ? 'border border-slate-200'
                        : 'border-2 border-dashed border-[#0B1F3A]/25'
                    }`}
                  >
                    {member.photoDataUrl ? (
                      <>
                        <img
                          src={member.photoDataUrl}
                          alt={member.name || `${ed.memberLabel} ${index + 1}`}
                          className="h-full w-full object-cover object-top"
                        />
                        {isEditing && (
                          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => fileRefs.current[member.slot]?.click()}
                              className="inline-flex flex-1 items-center justify-center gap-1 border border-white/80 bg-[#0B1F3A]/85 px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#0D9488] cursor-pointer"
                            >
                              <Camera className="h-3 w-3" aria-hidden="true" />
                              <span>{ed.changePhotoBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateMemberField(member.slot, 'photoDataUrl', '')}
                              aria-label={ed.removePhotoBtn}
                              className="inline-flex h-7 w-7 items-center justify-center border border-white/80 bg-[#0B1F3A]/85 text-white hover:bg-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </>
                    ) : isEditing ? (
                      <button
                        type="button"
                        onClick={() => fileRefs.current[member.slot]?.click()}
                        className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[#5D7491] transition-colors hover:bg-[#EEF9FB] hover:text-[#0F766E] cursor-pointer"
                      >
                        <span className="flex h-11 w-11 items-center justify-center border border-slate-300 bg-white text-[#0D9488]">
                          <Camera className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-[#0B1F3A]">
                          {ed.uploadPhotoBtn}
                        </span>
                        <span className="text-[11px] text-[#5D7491]">{ed.photoSlotHint}</span>
                      </button>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[#8CA0B8]">
                        <User className="h-12 w-12" aria-hidden="true" />
                        <span className="text-xs font-medium">
                          {ed.memberLabel} {index + 1}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Member Name & Contact Details */}
                <div className="flex-1 p-4">
                  {isEditing ? (
                    <div className="space-y-3">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#0F766E]">
                        {ed.memberLabel} {index + 1}
                      </p>

                      <div>
                        <label
                          htmlFor={`member-name-${member.slot}`}
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          {ed.nameLabel}
                        </label>
                        <input
                          id={`member-name-${member.slot}`}
                          type="text"
                          maxLength={80}
                          value={member.name}
                          onChange={(e) => updateMemberField(member.slot, 'name', e.target.value)}
                          placeholder={ed.namePlaceholder}
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`member-role-${member.slot}`}
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          {ed.roleLabel}
                        </label>
                        <input
                          id={`member-role-${member.slot}`}
                          type="text"
                          maxLength={80}
                          value={member.role}
                          onChange={(e) => updateMemberField(member.slot, 'role', e.target.value)}
                          placeholder={ed.rolePlaceholder}
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`member-phone-${member.slot}`}
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          {ed.phoneLabel}
                        </label>
                        <input
                          id={`member-phone-${member.slot}`}
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={member.phone}
                          onChange={(e) =>
                            updateMemberField(
                              member.slot,
                              'phone',
                              e.target.value.replace(/\D/g, '').slice(0, 10)
                            )
                          }
                          placeholder={ed.phonePlaceholder}
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 font-mono text-xs text-[#0B1F3A] placeholder:font-sans placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`member-email-${member.slot}`}
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          {ed.emailLabel}
                        </label>
                        <input
                          id={`member-email-${member.slot}`}
                          type="email"
                          maxLength={160}
                          value={member.email}
                          onChange={(e) => updateMemberField(member.slot, 'email', e.target.value)}
                          placeholder={ed.emailPlaceholder}
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                        {member.name.trim() || `${ed.memberLabel} ${index + 1}`}
                      </h3>
                      {member.role.trim() && (
                        <p className="mt-0.5 text-xs font-semibold text-[#0F766E]">{member.role}</p>
                      )}

                      <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs text-[#3B526E]">
                        {member.phone.trim() && (
                          <a
                            href={`tel:${member.phone.trim()}`}
                            className="flex items-center gap-2 font-mono text-[#0B1F3A] hover:text-[#0F766E]"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#0D9488] shrink-0" aria-hidden="true" />
                            <span>{member.phone}</span>
                          </a>
                        )}
                        {member.email.trim() && (
                          <a
                            href={`mailto:${member.email.trim()}`}
                            className="flex items-center gap-2 truncate text-[#0F766E] hover:text-[#0B1F3A]"
                          >
                            <Mail className="h-3.5 w-3.5 text-[#0D9488] shrink-0" aria-hidden="true" />
                            <span className="truncate">{member.email}</span>
                          </a>
                        )}
                        {!member.phone.trim() && !member.email.trim() && (
                          <p className="text-[11px] text-[#647B96]">{ed.noContactSet}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AuthModal
        open={adminAuthModalOpen}
        mode="admin"
        onClose={() => setAdminAuthModalOpen(false)}
      />
    </div>
  );
};
