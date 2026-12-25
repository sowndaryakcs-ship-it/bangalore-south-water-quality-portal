import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Send,
  RotateCcw,
  MapPin,
  ClipboardList,
  Copy,
  Check,
  ArrowLeft,
  Search,
  Users,
  Camera,
  ShieldCheck,
  Lock,
  Plus,
  X,
  Upload,
  Phone,
  Mail,
  Building2,
  Clock,
  ExternalLink,
  FileText,
  Landmark,
  AlertTriangle,
  LocateFixed,
  Loader2,
  Crosshair,
} from 'lucide-react';
import {
  ComplaintStatus,
  ISSUE_CATEGORIES,
  LiveComplaint,
  LocalityWaterData,
  OFFICIAL_ESCALATION_DIRECTORY,
  OFFICIAL_ROUTING_AGENCIES,
  OORU_ALERT_PDF_PATH,
  PrivateComplaintContact,
  getLocalityName,
  getLocalizedDepartment,
  getLocalizedIssueCategory,
  getLocalizedWaterSource,
} from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { formatGpsCoordinates, useUserLocation } from '../context/LocationContext';
import { compressImageFileToDataUrl } from '../utils/imageCompress';
import { extractPhotoGpsMetadata } from '../utils/exifGps';

interface ReportIssueSectionProps {
  localities: LocalityWaterData[];
  prefilledLocalityId: string;
  onBackToHome: () => void;
  hideInlineBackButton?: boolean;
}

interface UploadedPhotoItem {
  id: string;
  name: string;
  sizeKb: number;
  width?: number;
  height?: number;
  previewUrl: string;
  dataUrl?: string;
  gpsLat: number;
  gpsLng: number;
  formattedCoords: string;
}

const MAX_PHOTOS = 4;
const MAX_DESCRIPTION_WORDS = 100;
const MIN_DESCRIPTION_CHARS = 15;

interface FormErrors {
  citizenName?: string;
  phone?: string;
  altPhone?: string;
  email?: string;
  houseFlat?: string;
  street?: string;
  localityId?: string;
  pinCode?: string;
  category?: string;
  otherCategory?: string;
  households?: string;
  description?: string;
  photos?: string;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export const ReportIssueSection: React.FC<ReportIssueSectionProps> = ({
  localities,
  prefilledLocalityId,
  onBackToHome,
  hideInlineBackButton = false,
}) => {
  const { lang, t } = useLanguage();
  const {
    user,
    isAdmin,
    complaints,
    submitComplaint,
    updateComplaintStatus,
    fetchPrivateContact,
  } = useFirebasePortal();
  const { detectPreciseGps } = useUserLocation();

  const initialLocalityId = prefilledLocalityId || localities[0].id;
  const initialLocalityObj =
    localities.find((l) => l.id === initialLocalityId) || localities[0];

  const [citizenName, setCitizenName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [email, setEmail] = useState('');
  const [houseFlatNumber, setHouseFlatNumber] = useState('');
  const [street, setStreet] = useState('');
  const [localityId, setLocalityId] = useState(initialLocalityId);
  const [pinCode, setPinCode] = useState(initialLocalityObj?.pincode || '');
  const [categoryId, setCategoryId] = useState<string>(ISSUE_CATEGORIES[0].id);
  const [otherCategoryText, setOtherCategoryText] = useState('');
  const [urgency, setUrgency] = useState<'low' | 'medium' | 'high'>('medium');
  const [waterSourceKey, setWaterSourceKey] = useState<'cauvery' | 'borewell' | 'tanker' | 'mixed'>(
    'cauvery'
  );
  const [affectedHouseholds, setAffectedHouseholds] = useState('1');
  const [description, setDescription] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhotoItem[]>([]);
  const [photoLimitNotice, setPhotoLimitNotice] = useState<string | null>(null);
  const [checkingGeotag, setCheckingGeotag] = useState(false);
  const [rejectedNonGeotagFiles, setRejectedNonGeotagFiles] = useState<string[]>([]);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [gpsFillingAddress, setGpsFillingAddress] = useState(false);
  const [lockedGpsCoords, setLockedGpsCoords] = useState<{
    lat: number;
    lng: number;
    accuracyMeters?: number;
    label: string;
  } | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    complaint: LiveComplaint;
    privateDetails: {
      phone: string;
      altPhone?: string;
      email: string;
      address: string;
      houseFlatNumber: string;
      street: string;
      pinCode: string;
    };
    agencyEmail: string;
    agencyHelpline: string;
    photos: UploadedPhotoItem[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Tracker Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ComplaintStatus>('all');
  const [filterLocalityId, setFilterLocalityId] = useState<string>('all');
  const [myComplaintsOnly, setMyComplaintsOnly] = useState(false);

  // Admin inline edit state per complaint
  const [adminDrafts, setAdminDrafts] = useState<
    Record<string, { status: ComplaintStatus; notes: string; saving?: boolean }>
  >({});
  const [revealedContacts, setRevealedContacts] = useState<
    Record<string, PrivateComplaintContact | null>
  >({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefilledLocalityId) {
      const matched = localities.find((l) => l.id === prefilledLocalityId);
      if (matched) {
        setLocalityId(prefilledLocalityId);
        setPinCode(matched.pincode || '');
      }
    }
  }, [prefilledLocalityId, localities]);

  useEffect(() => {
    if (user?.displayName && !citizenName) {
      const alphaOnly = user.displayName
        .replace(/[^A-Za-z\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (alphaOnly) setCitizenName(alphaOnly);
    }
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, citizenName, email]);

  const uploadedPhotosRef = useRef<UploadedPhotoItem[]>([]);
  uploadedPhotosRef.current = uploadedPhotos;

  useEffect(() => {
    return () => {
      uploadedPhotosRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, []);

  const selectedCategoryObj =
    ISSUE_CATEGORIES.find((c) => c.id === categoryId) || ISSUE_CATEGORIES[0];
  const routedAgency = OFFICIAL_ROUTING_AGENCIES[selectedCategoryObj.routedAgencyId];
  const wordCount = countWords(description);
  const wordsOverLimit = Math.max(0, wordCount - MAX_DESCRIPTION_WORDS);
  const isDescriptionOverLimit = wordCount > MAX_DESCRIPTION_WORDS;

  const addPhotoFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const remaining = MAX_PHOTOS - uploadedPhotosRef.current.length;
    if (remaining <= 0) {
      setPhotoLimitNotice(t.complaint.formPhotoLimitNotice);
      return;
    }

    setCheckingGeotag(true);
    setPhotoLimitNotice(null);

    try {
      const geotagChecks = await Promise.all(
        imageFiles.map(async (file) => ({
          file,
          gps: await extractPhotoGpsMetadata(file),
        }))
      );

      const rejected = geotagChecks.filter((entry) => !entry.gps.isGeotagged);
      const validGeotagged = geotagChecks.filter(
        (entry) =>
          entry.gps.isGeotagged &&
          typeof entry.gps.lat === 'number' &&
          typeof entry.gps.lng === 'number'
      );

      if (rejected.length > 0) {
        setRejectedNonGeotagFiles(rejected.map((r) => r.file.name));
      } else {
        setRejectedNonGeotagFiles([]);
      }

      if (validGeotagged.length === 0) {
        return;
      }

      const currentRemaining = MAX_PHOTOS - uploadedPhotosRef.current.length;
      if (currentRemaining <= 0) {
        setPhotoLimitNotice(t.complaint.formPhotoLimitNotice);
        return;
      }

      if (validGeotagged.length > currentRemaining) {
        setPhotoLimitNotice(t.complaint.formPhotoLimitNotice);
      }

      const accepted = validGeotagged.slice(0, currentRemaining);
      const createdItems: UploadedPhotoItem[] = accepted.map(({ file, gps }, index) => ({
        id: `photo_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        previewUrl: URL.createObjectURL(file),
        gpsLat: gps.lat!,
        gpsLng: gps.lng!,
        formattedCoords:
          gps.formattedCoords || `${gps.lat!.toFixed(5)}, ${gps.lng!.toFixed(5)}`,
      }));

      setUploadedPhotos((prev) => [...prev, ...createdItems]);
      setErrors((prev) => ({ ...prev, photos: undefined }));

      createdItems.forEach((item, idx) => {
        const file = accepted[idx].file;
        const img = new Image();
        img.onload = () => {
          setUploadedPhotos((prev) =>
            prev.map((p) =>
              p.id === item.id ? { ...p, width: img.naturalWidth, height: img.naturalHeight } : p
            )
          );
        };
        img.src = item.previewUrl;

        void compressImageFileToDataUrl(file, {
          maxDimension: 720,
          quality: 0.72,
          maxBase64Chars: 205000,
        })
          .then((compressed) => {
            setUploadedPhotos((prev) =>
              prev.map((p) => (p.id === item.id ? { ...p, dataUrl: compressed } : p))
            );
          })
          .catch(() => {
            // Keep preview even if compression fails
          });
      });
    } finally {
      setCheckingGeotag(false);
    }
  };

  const handleOptionalPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    void addPhotoFiles(e.target.files);
    e.target.value = '';
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotoLimitNotice(null);
    setUploadedPhotos((prev) => {
      const target = prev.find((p) => p.id === photoId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== photoId);
    });
  };

  const handlePhotoDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    void addPhotoFiles(e.dataTransfer.files);
  };

  const handleUsePreciseGpsForAddress = async () => {
    setGpsFillingAddress(true);
    try {
      const loc = await detectPreciseGps();
      if (!loc) return;
      setLockedGpsCoords({
        lat: loc.coords.lat,
        lng: loc.coords.lng,
        accuracyMeters: loc.accuracyMeters,
        label: loc.specificLabel,
      });
      setLocalityId(loc.localityId);
      const matchedLoc = localities.find((l) => l.id === loc.localityId);
      const pinMatch = loc.specificLabel.match(/\b(\d{6})\b/);
      if (pinMatch) {
        setPinCode(pinMatch[1]);
      } else if (matchedLoc?.pincode) {
        setPinCode(matchedLoc.pincode);
      }
      const cleanStreetLabel = loc.specificLabel
        .replace(/\s*\[GPS:[^\]]+\]/gi, '')
        .replace(/\b\d{6}\b/g, '')
        .replace(/^[,\s-]+|[,\s-]+$/g, '')
        .trim();
      if (cleanStreetLabel) {
        setStreet((prev) => (prev.trim() ? prev : cleanStreetLabel.slice(0, 120)));
      }
      setErrors((prev) => ({
        ...prev,
        street: undefined,
        localityId: undefined,
        pinCode: undefined,
      }));
    } finally {
      setGpsFillingAddress(false);
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = citizenName.trim();
    if (trimmedName.length < 2 || !/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(trimmedName)) {
      nextErrors.citizenName = t.complaint.errors.name;
    }

    if (!/^\d{10}$/.test(phone)) {
      nextErrors.phone = t.complaint.errors.phone;
    }

    if (altPhone.trim().length > 0 && !/^\d{10}$/.test(altPhone.trim())) {
      nextErrors.altPhone = t.complaint.errors.altPhone;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      nextErrors.email = t.complaint.errors.email;
    }

    if (houseFlatNumber.trim().length < 1) {
      nextErrors.houseFlat = t.complaint.errors.houseFlat;
    }

    if (street.trim().length < 3) {
      nextErrors.street = t.complaint.errors.street;
    }

    if (!localityId) {
      nextErrors.localityId = t.complaint.errors.locality;
    }

    if (!/^\d{6}$/.test(pinCode.trim())) {
      nextErrors.pinCode = t.complaint.errors.pinCode;
    }

    if (!categoryId.trim()) {
      nextErrors.category = t.complaint.errors.category;
    }

    if (categoryId === 'other' && otherCategoryText.trim().length < 3) {
      nextErrors.otherCategory = t.complaint.errors.otherCategory;
    }

    const hhNum = Number(affectedHouseholds);
    if (!Number.isInteger(hhNum) || hhNum < 1 || hhNum > 5000) {
      nextErrors.households = t.complaint.errors.households;
    }

    const descWords = countWords(description);
    if (description.trim().length < MIN_DESCRIPTION_CHARS || descWords > MAX_DESCRIPTION_WORDS) {
      nextErrors.description = t.complaint.errors.description;
    }

    if (uploadedPhotos.length === 0) {
      nextErrors.photos =
        lang === 'kn'
          ? 'ದಯವಿಟ್ಟು ಕನಿಷ್ಠ 1 ಜಿಯೋಟ್ಯಾಗ್ (GPS ಸ್ಥಳ ಟ್ಯಾಗ್) ಹೊಂದಿರುವ ಫೋಟೋವನ್ನು ಲಗತ್ತಿಸಿ (ಗರಿಷ್ಠ 4 ಫೋಟೋಗಳು). ಸಾಮಾನ್ಯ ಫೋಟೋಗಳನ್ನು ಸ್ವೀಕರಿಸಲಾಗುವುದಿಲ್ಲ.'
          : 'Please attach at least 1 geotagged photo (up to 4 photos) with embedded GPS location metadata before submitting. Normal non-geotagged photos are not accepted.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const chosenCat =
      ISSUE_CATEGORIES.find((c) => c.id === categoryId) || ISSUE_CATEGORIES[0];
    const chosenLoc = localities.find((l) => l.id === localityId) || localities[0];
    const finalCategory =
      categoryId === 'other'
        ? `Other: ${otherCategoryText.trim()}`.slice(0, 80)
        : chosenCat.label.en;

    const photoSummary =
      uploadedPhotos.length > 0
        ? `Geotagged (${uploadedPhotos.length}): ${uploadedPhotos
            .map((p) => {
              const shortName = p.name.length > 16 ? `${p.name.slice(0, 13)}...` : p.name;
              return `${shortName} [${p.gpsLat.toFixed(4)}, ${p.gpsLng.toFixed(4)}]`;
            })
            .join(', ')}`
        : '';

    const combinedEvidence = [photoSummary, evidenceNote.trim()]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 300);

    const gpsTag = lockedGpsCoords
      ? `[GPS: ${lockedGpsCoords.lat.toFixed(5)}, ${lockedGpsCoords.lng.toFixed(5)}]`
      : '';
    const combinedAddress = [
      houseFlatNumber.trim(),
      street.trim(),
      chosenLoc.name,
      pinCode.trim(),
      gpsTag,
    ]
      .filter(Boolean)
      .join(', ')
      .slice(0, 300);

    setErrors({});
    setSubmitting(true);
    try {
      const created = await submitComplaint({
        reporterName: citizenName.trim(),
        localityId: chosenLoc.id,
        localityName: chosenLoc.name,
        category: finalCategory,
        assignedDepartment: routedAgency.name,
        urgency,
        waterSource: t.complaint.sourceOptions[waterSourceKey],
        affectedHouseholds: Number(affectedHouseholds),
        description: description.trim(),
        evidenceNote: combinedEvidence || undefined,
        phone: phone.trim(),
        altPhone: altPhone.trim() || undefined,
        email: email.trim(),
        address: combinedAddress,
        photos: uploadedPhotos
          .filter((p) => Boolean(p.dataUrl))
          .map((p) => {
            const pGpsTag = ` [GPS: ${p.gpsLat.toFixed(5)}, ${p.gpsLng.toFixed(5)}]`;
            const maxBase = Math.max(1, 120 - pGpsTag.length);
            const cleanBase = p.name.slice(0, maxBase);
            return { fileName: `${cleanBase}${pGpsTag}`, dataUrl: p.dataUrl! };
          }),
      });
      setSubmittedReceipt({
        complaint: created,
        privateDetails: {
          phone: phone.trim(),
          altPhone: altPhone.trim() || undefined,
          email: email.trim(),
          address: combinedAddress,
          houseFlatNumber: houseFlatNumber.trim(),
          street: street.trim(),
          pinCode: pinCode.trim(),
        },
        agencyEmail: routedAgency.email,
        agencyHelpline: routedAgency.helpline,
        photos: [...uploadedPhotos],
      });
      setCopied(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : lang === 'kn'
            ? 'ದೂರನ್ನು ಸಲ್ಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not submit complaint.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    uploadedPhotos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setUploadedPhotos([]);
    setPhotoLimitNotice(null);
    setRejectedNonGeotagFiles([]);
    setOtherCategoryText('');
    setDescription('');
    setEvidenceNote('');
    setHouseFlatNumber('');
    setStreet('');
    const currentLoc = localities.find((l) => l.id === localityId) || localities[0];
    setPinCode(currentLoc?.pincode || '');
    setLockedGpsCoords(null);
    setPhone('');
    setAltPhone('');
    setAffectedHouseholds('1');
    setErrors({});
    setSubmitError(null);
    setSubmittedReceipt(null);
    setCopied(false);
  };

  const handleCopyRef = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const buildOfficialMailtoHref = () => {
    if (!submittedReceipt) return '#';
    const { complaint, privateDetails, agencyEmail } = submittedReceipt;
    const subject = `[${complaint.referenceCode}] Bangalore South Water Quality Complaint — ${complaint.localityName}`;
    const bodyLines = [
      `Dear Sir/Madam (${complaint.assignedDepartment || 'Civic Authority'}),`,
      '',
      `Report ID: ${complaint.referenceCode}`,
      `Citizen Name: ${complaint.reporterName}`,
      `Phone: ${privateDetails.phone}${privateDetails.altPhone ? ` | Alternate: ${privateDetails.altPhone}` : ''}`,
      `Email: ${privateDetails.email}`,
      `House / Flat Number: ${privateDetails.houseFlatNumber}`,
      `Street: ${privateDetails.street}`,
      `Area: ${complaint.localityName}`,
      `PIN Code: ${privateDetails.pinCode}`,
      `Issue Category: ${complaint.category}`,
      `Water Source: ${complaint.waterSource}`,
      `Affected Households: ${complaint.affectedHouseholds}`,
      `Urgency: ${complaint.urgency.toUpperCase()}`,
      '',
      'Detailed Description:',
      complaint.description,
      '',
      complaint.evidenceNote ? `Photo / Evidence Summary: ${complaint.evidenceNote}` : '',
      '',
      'Submitted via Bangalore South Water Quality Portal.',
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    return `mailto:${encodeURIComponent(agencyEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines)}`;
  };

  const getLocalizedCategory = (categoryEn: string) => {
    return getLocalizedIssueCategory(categoryEn, lang);
  };

  const getLocalizedLocalityLabel = (locId: string, fallbackName: string) => {
    const found = localities.find((l) => l.id === locId);
    return found ? getLocalityName(found, lang) : fallbackName;
  };

  const getStatusDisplay = (status: ComplaintStatus) => {
    if (status === 'Resolved') {
      return {
        label: t.complaint.statusResolved,
        badgeClass: 'bg-[#E6F6F5] text-[#0F766E] border-[#99DFDA]',
        stepIndex: 2,
      };
    }
    if (status === 'Under Review') {
      return {
        label: t.complaint.statusUnderReview,
        badgeClass: 'bg-[#FEF6E6] text-[#B45309] border-[#F3D19C]',
        stepIndex: 1,
      };
    }
    return {
      label: t.complaint.statusPending,
      badgeClass: 'bg-[#EEF5FA] text-[#3B526E] border-slate-200',
      stepIndex: 0,
    };
  };

  const handleAdminSave = async (item: LiveComplaint) => {
    const draft = adminDrafts[item.id] || {
      status: item.status,
      notes: item.adminNotes || '',
    };
    setAdminDrafts((prev) => ({ ...prev, [item.id]: { ...draft, saving: true } }));
    try {
      await updateComplaintStatus(item.id, draft.status, draft.notes);
    } finally {
      setAdminDrafts((prev) => ({ ...prev, [item.id]: { ...draft, saving: false } }));
    }
  };

  const handleAdminRevealContact = async (complaintId: string) => {
    const contact = await fetchPrivateContact(complaintId);
    setRevealedContacts((prev) => ({ ...prev, [complaintId]: contact }));
  };

  const q = searchQuery.trim().toLowerCase();
  const visibleComplaints = complaints.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (filterLocalityId !== 'all' && item.localityId !== filterLocalityId) return false;
    if (myComplaintsOnly && (!user || item.authorId !== user.uid)) return false;
    if (q) {
      const hay = `${item.referenceCode} ${item.localityName} ${item.category} ${item.assignedDepartment || ''} ${item.description} ${item.reporterName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const urgencyTextColor = (u?: 'low' | 'medium' | 'high') => {
    if (u === 'high') return 'text-[#B91C1C]';
    if (u === 'medium') return 'text-[#B45309]';
    return 'text-[#0F766E]';
  };

  const formatDate = (ms: number) =>
    new Date(ms).toLocaleString(lang === 'kn' ? 'kn-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="bg-transparent">
      {/* Page Header Band */}
      <section className="border-b border-[#B7DCF4] bg-[#EBF6FE]/88 backdrop-blur-[2px]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-11">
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

          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#0F766E]">{t.complaint.kicker}</p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              {t.complaint.heading}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#475E7B]">
              {t.complaint.intro}
            </p>
          </div>
        </div>
      </section>

      {/* Form & Live Status Tracker Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: Complaint Registration Form / Live Receipt */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:col-span-7">
            {submittedReceipt ? (
              <div role="status" aria-live="polite" className="space-y-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F6F5] text-[#0F766E]">
                    <CheckCircle2 className="h-5.5 w-5.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                      {t.complaint.successHeading}
                    </h2>
                    <p className="mt-1 text-sm text-[#475E7B]">
                      {t.complaint.successSubBefore}{' '}
                      <span className="font-semibold text-[#0B1F3A]">
                        {submittedReceipt.complaint.reporterName}
                      </span>
                      . {t.complaint.successSubAfter}
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/80 bg-[#F8FBFD] p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.refIdLabel}</dt>
                    <dd className="mt-1 flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {submittedReceipt.complaint.referenceCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyRef(submittedReceipt.complaint.referenceCode)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-[#0F766E] hover:border-[#0D9488] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>{t.complaint.copiedRef}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>{t.complaint.copyRef}</span>
                          </>
                        )}
                      </button>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.receiptDepartmentLabel}</dt>
                    <dd className="mt-1 font-semibold text-[#0F766E]">
                      {getLocalizedDepartment(submittedReceipt.complaint.assignedDepartment, lang)} (
                      {submittedReceipt.agencyHelpline})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">
                      {t.complaint.formHouseFlatLabel} &amp; {t.complaint.formStreetLabel}
                    </dt>
                    <dd className="mt-1 font-medium text-[#0B1F3A]">
                      {submittedReceipt.privateDetails.houseFlatNumber},{' '}
                      {submittedReceipt.privateDetails.street}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.formLocalityLabel}</dt>
                    <dd className="mt-1 font-semibold text-[#0B1F3A]">
                      {getLocalizedLocalityLabel(
                        submittedReceipt.complaint.localityId,
                        submittedReceipt.complaint.localityName
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.formPinCodeLabel}</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                      {submittedReceipt.privateDetails.pinCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.categoryLabel}</dt>
                    <dd className="mt-1 font-medium text-[#0B1F3A]">
                      {getLocalizedCategory(submittedReceipt.complaint.category)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.householdsLabel}</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                      {submittedReceipt.complaint.affectedHouseholds}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.urgencyLabel}</dt>
                    <dd
                      className={`mt-1 font-semibold ${urgencyTextColor(
                        submittedReceipt.complaint.urgency
                      )}`}
                    >
                      {t.complaint.urgencyOptions[submittedReceipt.complaint.urgency]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5D7491]">{t.complaint.waterSourceLabel}</dt>
                    <dd className="mt-1 text-[#0B1F3A]">
                      {getLocalizedWaterSource(submittedReceipt.complaint.waterSource, lang)}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#5D7491]">{t.complaint.descriptionLabel}</dt>
                    <dd className="mt-1 max-h-40 overflow-y-auto text-xs leading-relaxed text-[#3B526E]">
                      {submittedReceipt.complaint.description}
                    </dd>
                  </div>
                  {submittedReceipt.photos.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#5D7491]">
                        {t.complaint.receiptPhotosLabel} ({submittedReceipt.photos.length}/
                        {MAX_PHOTOS})
                      </dt>
                      <dd className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {submittedReceipt.photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="border-2 border-[#0D9488]/55 bg-white p-1"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                              <img
                                src={photo.previewUrl}
                                alt={photo.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <p className="mt-1 truncate px-0.5 text-[10px] font-medium text-[#3B526E]">
                              {photo.name}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 px-0.5 font-mono text-[9.5px] font-semibold text-[#0F766E]">
                              <LocateFixed className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{photo.formattedCoords}</span>
                            </p>
                          </div>
                        ))}
                      </dd>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#5D7491]">{t.complaint.contactLabel}</dt>
                    <dd className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#0F766E]">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.complaint.contactPrivateHint}</span>
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-[#5D7491]">{t.complaint.liveSyncedNote}</p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={buildOfficialMailtoHref()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>{t.complaint.forwardOfficialBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E52] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{t.complaint.submitAnother}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Row 1: Citizen Name (Alphabets Only) + Email */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="complaint-citizen-name"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formNameLabel} <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="complaint-citizen-name"
                      type="text"
                      value={citizenName}
                      onChange={(e) => {
                        const alphaOnly = e.target.value.replace(/[^A-Za-z\s]/g, '');
                        setCitizenName(alphaOnly);
                        if (errors.citizenName) {
                          setErrors((prev) => ({ ...prev, citizenName: undefined }));
                        }
                      }}
                      placeholder={t.complaint.formNamePlaceholder}
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.citizenName
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    <p className="mt-1 text-[11px] text-[#5D7491]">{t.complaint.formNameHint}</p>
                    {errors.citizenName && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                        {errors.citizenName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="complaint-email"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formEmailLabel} <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="complaint-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder={t.complaint.formEmailPlaceholder}
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.email
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.email}</p>
                    )}
                  </div>
                </div>

                {/* Row 2: Phone Number (10 digits strictly) + Alternative Phone Number (10 digits) */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="complaint-phone"
                        className="block text-sm font-semibold text-[#0B1F3A]"
                      >
                        {t.complaint.formPhoneLabel} <span className="text-[#B91C1C]">*</span>
                      </label>
                      <span className="font-mono text-[11px] text-[#5D7491] tabular-nums">
                        {phone.length}/10
                      </span>
                    </div>
                    <input
                      id="complaint-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhone(digits);
                        if (errors.phone) {
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder={t.complaint.formPhonePlaceholder}
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 font-mono text-sm text-[#0B1F3A] placeholder:font-sans placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="complaint-alt-phone"
                        className="block text-sm font-semibold text-[#0B1F3A]"
                      >
                        {t.complaint.formAltPhoneLabel}{' '}
                        <span className="font-normal text-[#5D7491]">{t.complaint.optionalTag}</span>
                      </label>
                      <span className="font-mono text-[11px] text-[#5D7491] tabular-nums">
                        {altPhone.length}/10
                      </span>
                    </div>
                    <input
                      id="complaint-alt-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={altPhone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setAltPhone(digits);
                        if (errors.altPhone) {
                          setErrors((prev) => ({ ...prev, altPhone: undefined }));
                        }
                      }}
                      placeholder={t.complaint.formAltPhonePlaceholder}
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 font-mono text-sm text-[#0B1F3A] placeholder:font-sans placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.altPhone
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    {errors.altPhone && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.altPhone}</p>
                    )}
                  </div>
                </div>

                {/* Row 3 & 4: House / Flat Number, Street, Area, PIN Code + Precise GPS Assist */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="block text-sm font-semibold text-[#0B1F3A]">
                      {t.complaint.formAddressLabel}
                    </span>
                    <button
                      type="button"
                      disabled={gpsFillingAddress}
                      onClick={() => void handleUsePreciseGpsForAddress()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#99DFDA] bg-[#E6F6F5] px-2.5 py-1 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#D5F0ED] disabled:opacity-60 cursor-pointer"
                    >
                      {gpsFillingAddress ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {gpsFillingAddress
                          ? lang === 'kn'
                            ? 'ನಿಖರ GPS ಪಡೆಯಲಾಗುತ್ತಿದೆ...'
                            : 'Locking Precise GPS...'
                          : lang === 'kn'
                            ? 'ನಿಖರ GPS ಬಳಸಿ'
                            : 'Use Precise GPS'}
                      </span>
                    </button>
                  </div>

                  {lockedGpsCoords && (
                    <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold text-[#0F766E]">
                      <span>
                        GPS: {formatGpsCoordinates(lockedGpsCoords.lat, lockedGpsCoords.lng)}
                        {typeof lockedGpsCoords.accuracyMeters === 'number'
                          ? ` (±${lockedGpsCoords.accuracyMeters < 1000 ? `${lockedGpsCoords.accuracyMeters}m` : `${(lockedGpsCoords.accuracyMeters / 1000).toFixed(1)}km`})`
                          : ''}
                      </span>
                      <a
                        href={`https://www.google.com/maps?q=${encodeURIComponent(
                          `${lockedGpsCoords.lat.toFixed(6)},${lockedGpsCoords.lng.toFixed(6)}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-sans underline underline-offset-2 hover:text-[#0B1F3A]"
                      >
                        <span>{lang === 'kn' ? 'ನಕ್ಷೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ' : 'Verify on Maps'}</span>
                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                      </a>
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="complaint-house-flat"
                        className="block text-sm font-semibold text-[#0B1F3A]"
                      >
                        {t.complaint.formHouseFlatLabel} <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id="complaint-house-flat"
                        type="text"
                        maxLength={80}
                        value={houseFlatNumber}
                        onChange={(e) => {
                          setHouseFlatNumber(e.target.value);
                          if (errors.houseFlat) {
                            setErrors((prev) => ({ ...prev, houseFlat: undefined }));
                          }
                        }}
                        placeholder={t.complaint.formHouseFlatPlaceholder}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.houseFlat
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                        }`}
                      />
                      {errors.houseFlat && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.houseFlat}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="complaint-street"
                        className="block text-sm font-semibold text-[#0B1F3A]"
                      >
                        {t.complaint.formStreetLabel} <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id="complaint-street"
                        type="text"
                        maxLength={120}
                        value={street}
                        onChange={(e) => {
                          setStreet(e.target.value);
                          if (errors.street) {
                            setErrors((prev) => ({ ...prev, street: undefined }));
                          }
                        }}
                        placeholder={t.complaint.formStreetPlaceholder}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.street
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                        }`}
                      />
                      {errors.street && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.street}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="complaint-locality"
                        className="block text-sm font-semibold text-[#0B1F3A]"
                      >
                        {t.complaint.formLocalityLabel} <span className="text-[#B91C1C]">*</span>
                      </label>
                      <select
                        id="complaint-locality"
                        value={localityId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setLocalityId(nextId);
                          const matchedLoc = localities.find((l) => l.id === nextId);
                          if (matchedLoc?.pincode) {
                            setPinCode(matchedLoc.pincode);
                          }
                          if (errors.localityId || errors.pinCode) {
                            setErrors((prev) => ({
                              ...prev,
                              localityId: undefined,
                              pinCode: undefined,
                            }));
                          }
                        }}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.localityId
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                        }`}
                      >
                        {localities.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {getLocalityName(loc, lang)}
                          </option>
                        ))}
                      </select>
                      {errors.localityId && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                          {errors.localityId}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="complaint-pincode"
                        className="block text-sm font-semibold text-[#0B1F3A]"
                      >
                        {t.complaint.formPinCodeLabel} <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id="complaint-pincode"
                        type="tel"
                        inputMode="numeric"
                        maxLength={6}
                        value={pinCode}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                          setPinCode(digits);
                          if (errors.pinCode) {
                            setErrors((prev) => ({ ...prev, pinCode: undefined }));
                          }
                        }}
                        placeholder={t.complaint.formPinCodePlaceholder}
                        className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 font-mono text-sm text-[#0B1F3A] placeholder:font-sans placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.pinCode
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                        }`}
                      />
                      {errors.pinCode && (
                        <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.pinCode}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Row 5: Issue Category (with Other) & Water Source */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="complaint-category"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formCategoryLabel} <span className="text-[#B91C1C]">*</span>
                    </label>
                    <select
                      id="complaint-category"
                      value={categoryId}
                      onChange={(e) => {
                        setCategoryId(e.target.value);
                        if (e.target.value !== 'other') {
                          setErrors((prev) => ({ ...prev, otherCategory: undefined }));
                        }
                      }}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                    >
                      {ISSUE_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="complaint-source"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formSourceLabel}
                    </label>
                    <select
                      id="complaint-source"
                      value={waterSourceKey}
                      onChange={(e) =>
                        setWaterSourceKey(
                          e.target.value as 'cauvery' | 'borewell' | 'tanker' | 'mixed'
                        )
                      }
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                    >
                      <option value="cauvery">{t.complaint.sourceOptions.cauvery}</option>
                      <option value="borewell">{t.complaint.sourceOptions.borewell}</option>
                      <option value="tanker">{t.complaint.sourceOptions.tanker}</option>
                      <option value="mixed">{t.complaint.sourceOptions.mixed}</option>
                    </select>
                  </div>
                </div>

                {/* Conditional "Other" Issue Input */}
                {categoryId === 'other' && (
                  <div className="rounded-xl border border-[#CBE8EE] bg-[#F4FAFC] p-4">
                    <label
                      htmlFor="complaint-other-category"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formOtherCategoryLabel}{' '}
                      <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="complaint-other-category"
                      type="text"
                      maxLength={70}
                      value={otherCategoryText}
                      onChange={(e) => {
                        setOtherCategoryText(e.target.value);
                        if (errors.otherCategory) {
                          setErrors((prev) => ({ ...prev, otherCategory: undefined }));
                        }
                      }}
                      placeholder={t.complaint.formOtherCategoryPlaceholder}
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] focus:outline-none focus:ring-2 ${
                        errors.otherCategory
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    {errors.otherCategory && (
                      <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {errors.otherCategory}
                      </p>
                    )}
                  </div>
                )}

                {/* Automated Civic Department Routing Box (Ooru Alert Inspired) */}
                <div className="rounded-xl border border-[#BFE8EE] bg-[#EEF9FB] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A]">
                      <Landmark className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      {t.complaint.routedDepartmentLabel}
                    </span>
                    <span className="font-mono font-semibold text-[#0F766E]">
                      {routedAgency.helpline} · {routedAgency.email}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-[#0B1F3A]">{routedAgency.label[lang]}</p>
                  <p className="mt-0.5 text-[#3B526E]">{routedAgency.slaNote[lang]}</p>
                </div>

                {/* Affected Households + Urgency */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="complaint-households"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formHouseholdsLabel} <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="complaint-households"
                      type="number"
                      min="1"
                      max="5000"
                      value={affectedHouseholds}
                      onChange={(e) => {
                        setAffectedHouseholds(e.target.value);
                        if (errors.households) {
                          setErrors((prev) => ({ ...prev, households: undefined }));
                        }
                      }}
                      className={`mt-1.5 h-11 w-full rounded-xl border bg-[#F8FBFD] px-3.5 font-mono text-sm text-[#0B1F3A] focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.households
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                      }`}
                    />
                    <p className="mt-1 text-[11px] text-[#5D7491]">
                      {t.complaint.formHouseholdsHint}
                    </p>
                    {errors.households && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.households}</p>
                    )}
                  </div>

                  <div className="sm:col-span-8">
                    <span className="block text-sm font-semibold text-[#0B1F3A]">
                      {t.complaint.formUrgencyLabel}
                    </span>
                    <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(['low', 'medium', 'high'] as const).map((level) => {
                        const isSelected = urgency === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setUrgency(level)}
                            aria-pressed={isSelected}
                            className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                                : 'border-slate-200 bg-[#F8FBFD] text-[#3B526E] hover:border-[#0D9488]'
                            }`}
                          >
                            {t.complaint.urgencyOptions[level]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Issue Description (100-Word Limit) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="complaint-description"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {t.complaint.formDescLabel} <span className="text-[#B91C1C]">*</span>
                    </label>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isDescriptionOverLimit
                          ? 'text-[#B91C1C]'
                          : wordCount > 0
                            ? 'text-[#0F766E]'
                            : 'text-[#5D7491]'
                      }`}
                    >
                      {wordCount} / {MAX_DESCRIPTION_WORDS} {t.complaint.wordsLabel}
                    </span>
                  </div>

                  <textarea
                    id="complaint-description"
                    rows={5}
                    maxLength={1200}
                    value={description}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setDescription(nextVal);
                      const nextWords = countWords(nextVal);
                      if (
                        errors.description &&
                        nextVal.trim().length >= MIN_DESCRIPTION_CHARS &&
                        nextWords <= MAX_DESCRIPTION_WORDS
                      ) {
                        setErrors((prev) => ({ ...prev, description: undefined }));
                      }
                    }}
                    placeholder={t.complaint.formDescPlaceholder}
                    className={`mt-1.5 w-full rounded-xl border bg-[#F8FBFD] p-3.5 text-sm leading-relaxed text-[#0B1F3A] placeholder:text-[#6B829E] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.description || isDescriptionOverLimit
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                        : 'border-slate-300 focus:border-[#0D9488] focus:ring-[#0D9488]/20'
                    }`}
                  />

                  {isDescriptionOverLimit && (
                    <p className="mt-1.5 text-xs font-semibold text-[#B91C1C]">
                      {lang === 'kn'
                        ? `100 ಪದಗಳ ಮಿತಿಯನ್ನು ${wordsOverLimit} ಪದಗಳು ಮೀರಿದೆ — ದಯವಿಟ್ಟು ಸಂಕ್ಷಿಪ್ತಗೊಳಿಸಿ.`
                        : `Exceeds the 100-word limit by ${wordsOverLimit} word${wordsOverLimit === 1 ? '' : 's'} — please shorten.`}
                    </p>
                  )}

                  {errors.description && !isDescriptionOverLimit && (
                    <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* Multi-Photo Upload Enclosure (Geotagged Photos Only, Up to 4 Photos in Rectangular Borders) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="complaint-photo-upload"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      {lang === 'kn'
                        ? 'ಜಿಯೋಟ್ಯಾಗ್ ಮಾಡಿದ ಫೋಟೋ ಪುರಾವೆ (ಕಡ್ಡಾಯ — 1 ರಿಂದ 4 GPS ಫೋಟೋಗಳು)'
                        : 'Geotagged Photo Evidence (Required — 1 to 4 GPS-Tagged Photos)'}{' '}
                      <span className="text-[#B91C1C]">*</span>
                    </label>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                      <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {uploadedPhotos.length} / {MAX_PHOTOS}
                      </span>
                    </span>
                  </div>

                  {/* Proactive Geotag Requirement Instruction Strip */}
                  <div className="mt-2 rounded-lg border border-[#BFE8EE] bg-[#EEF9FB] px-3.5 py-2.5 text-xs text-[#0B1F3A]">
                    <p className="flex items-center gap-1.5 font-semibold text-[#0F766E]">
                      <LocateFixed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {lang === 'kn'
                          ? 'ಜಿಯೋಟ್ಯಾಗ್ (GPS ಸ್ಥಳ ಟ್ಯಾಗ್) ಹೊಂದಿರುವ ಫೋಟೋಗಳು ಮಾತ್ರ ಸ್ವೀಕರಿಸಲ್ಪಡುತ್ತವೆ'
                          : 'Only Geotagged Photos (with GPS Location Tag) Are Accepted'}
                      </span>
                    </p>
                    <p className="mt-1 leading-relaxed text-[#3B526E]">
                      {lang === 'kn'
                        ? 'ಸಾಮಾನ್ಯ ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಫೋನ್ ಕ್ಯಾಮೆರಾ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ "ಸ್ಥಳ ಉಳಿಸಿ / Location Tag (GPS)" ಆನ್ ಮಾಡಿ ನೀರಿನ ಸಮಸ್ಯೆಯ ಸ್ಥಳದಲ್ಲಿ ಫೋಟೋ ತೆಗೆದು ಮೂಲ ಫೈಲ್ ಅನ್ನು ಲಗತ್ತಿಸಿ (WhatsApp ಫಾರ್ವರ್ಡ್ ಫೋಟೋಗಳು GPS ಮಾಹಿತಿಯನ್ನು ಅಳಿಸುತ್ತವೆ).'
                        : 'Normal photos without GPS coordinates will be rejected. Enable "Save Location / Location Tags (GPS)" in your phone Camera settings (or use a GPS Map Camera app), capture the issue on-site, and upload the original image file (avoid WhatsApp-forwarded images or screenshots).'}
                    </p>
                  </div>

                  {/* Outer Crisp Rectangular Border Container */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={handlePhotoDrop}
                    className={`mt-2.5 border-2 border-dashed p-4 transition-colors ${
                      errors.photos || rejectedNonGeotagFiles.length > 0
                        ? 'border-[#DC2626] bg-[#FFF8F8]'
                        : isDraggingPhoto
                          ? 'border-[#0D9488] bg-[#E6F6F5]/60'
                          : 'border-[#0B1F3A]/30 bg-[#F8FBFD]'
                    }`}
                  >
                    <input
                      id="complaint-photo-upload"
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleOptionalPhotoSelect}
                      className="hidden"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                      <div className="flex items-center gap-2 text-xs text-[#3B526E]">
                        {checkingGeotag ? (
                          <Loader2 className="h-4 w-4 animate-spin text-[#0D9488] shrink-0" aria-hidden="true" />
                        ) : (
                          <Upload className="h-4 w-4 text-[#0D9488] shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {checkingGeotag
                            ? lang === 'kn'
                              ? 'ಫೋಟೋಗಳಲ್ಲಿ GPS ಜಿಯೋಟ್ಯಾಗ್ ಮೆಟಾಡೇಟಾ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...'
                              : 'Verifying embedded GPS geotag metadata in photos...'
                            : lang === 'kn'
                              ? '3–4 ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋಗಳನ್ನು ಇಲ್ಲಿ ಎಳೆದು ಹಾಕಿ ಅಥವಾ ಆಯ್ಕೆ ಮಾಡಿ'
                              : 'Drag & drop or attach up to 4 geotagged photos inside the rectangular frames'}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={uploadedPhotos.length >= MAX_PHOTOS || checkingGeotag}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 border border-[#0B1F3A] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                      >
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {lang === 'kn'
                            ? `ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋ ಸೇರಿಸಿ (${uploadedPhotos.length}/${MAX_PHOTOS})`
                            : `Attach Geotagged Photos (${uploadedPhotos.length}/${MAX_PHOTOS})`}
                        </span>
                      </button>
                    </div>

                    {/* Prominent Geotag Rejection & Step-by-Step Guidance Alert */}
                    {rejectedNonGeotagFiles.length > 0 && (
                      <div
                        role="alert"
                        className="mt-3 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                            <div>
                              <p className="font-bold">
                                {lang === 'kn'
                                  ? `ಜಿಯೋಟ್ಯಾಗ್ ಇಲ್ಲದ ಸಾಮಾನ್ಯ ಫೋಟೋ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ (${rejectedNonGeotagFiles.join(', ')})`
                                  : `Normal non-geotagged photo rejected (${rejectedNonGeotagFiles.join(', ')})`}
                              </p>
                              <p className="mt-1 leading-relaxed text-[#7F1D1D]">
                                {lang === 'kn'
                                  ? 'ಈ ಫೋಟೋದಲ್ಲಿ GPS ಸ್ಥಳ (ಜಿಯೋಟ್ಯಾಗ್) ಮೆಟಾಡೇಟಾ ಇಲ್ಲ. BWSSB ಅಧಿಕಾರಿಗಳಿಗೆ ನಿಖರ ಸ್ಥಳವನ್ನು ದೃಢೀಕರಿಸಲು ದಯವಿಟ್ಟು ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋ ಮಾತ್ರ ಲಗತ್ತಿಸಿ:'
                                  : 'No embedded GPS location (geotag) metadata was found in this image. To help BWSSB officials verify the exact site, please attach a geotagged photo instead:'}
                              </p>
                              <ol className="mt-1.5 list-decimal space-y-0.5 pl-4 text-[11px] text-[#7F1D1D]">
                                <li>
                                  {lang === 'kn'
                                    ? 'ನಿಮ್ಮ ಫೋನ್ ಕ್ಯಾಮೆರಾ → ಸೆಟ್ಟಿಂಗ್ಸ್ → "Location Tags / Save Location (GPS)" ಆನ್ ಮಾಡಿ (ಅಥವಾ GPS Map Camera ಅಪ್ಲಿಕೇಶನ್ ಬಳಸಿ).'
                                    : 'Open your phone Camera → Settings → turn ON "Location Tags / Save Location" (or use a GPS Map Camera app).'}
                                </li>
                                <li>
                                  {lang === 'kn'
                                    ? 'ಸಮಸ್ಯೆ ಇರುವ ಸ್ಥಳದಲ್ಲಿ ಹೊಸ ಫೋಟೋ ತೆಗೆದು ನಿಮ್ಮ ಗ್ಯಾಲರಿ/ಕ್ಯಾಮೆರಾ ಫೋಲ್ಡರ್‌ನಿಂದ ಮೂಲ ಫೈಲ್ ಅನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'
                                    : 'Take a fresh photo at the water issue location and upload the original file directly from your Camera/Gallery folder.'}
                                </li>
                                <li>
                                  {lang === 'kn'
                                    ? 'WhatsApp ನಲ್ಲಿ ಬಂದ ಫೋಟೋಗಳು ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳನ್ನು ಬಳಸಬೇಡಿ (ಅವು GPS ಟ್ಯಾಗ್ ಅನ್ನು ತೆಗೆದುಹಾಕುತ್ತವೆ).'
                                    : 'Do not upload WhatsApp-forwarded photos or screenshots, as they strip GPS location tags.'}
                                </li>
                              </ol>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setRejectedNonGeotagFiles([])}
                            aria-label={lang === 'kn' ? 'ಸೂಚನೆ ಮುಚ್ಚಿ' : 'Dismiss notice'}
                            className="shrink-0 rounded p-0.5 text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 4 Rectangular Bordered Photo Slots */}
                    <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {Array.from({ length: MAX_PHOTOS }).map((_, slotIdx) => {
                        const photo = uploadedPhotos[slotIdx];
                        if (photo) {
                          return (
                            <div
                              key={photo.id}
                              className="group relative border-2 border-[#0D9488] bg-white p-1"
                            >
                              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                                <img
                                  src={photo.previewUrl}
                                  alt={photo.name}
                                  className="h-full w-full object-cover"
                                />
                                <span className="absolute left-1 bottom-1 inline-flex items-center gap-0.5 bg-[#0F766E]/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white">
                                  <LocateFixed className="h-2.5 w-2.5" aria-hidden="true" />
                                  <span>{lang === 'kn' ? 'ಜಿಯೋಟ್ಯಾಗ್' : 'GPS'}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemovePhoto(photo.id)}
                                  aria-label={`${t.complaint.formPhotoRemoveAria} ${slotIdx + 1}`}
                                  className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center border border-white/80 bg-[#0B1F3A]/85 text-white transition-colors hover:bg-[#DC2626] cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <div className="mt-1 flex items-center justify-between gap-1 px-0.5 text-[10px] text-[#475E7B]">
                                <span className="truncate font-medium text-[#0B1F3A]">
                                  {photo.name}
                                </span>
                                <span className="font-mono shrink-0 tabular-nums">
                                  {photo.sizeKb}KB
                                </span>
                              </div>
                              <p className="mt-0.5 truncate px-0.5 font-mono text-[9px] font-semibold text-[#0F766E]">
                                {photo.formattedCoords}
                              </p>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={`empty-slot-${slotIdx}`}
                            type="button"
                            disabled={checkingGeotag}
                            onClick={() => fileInputRef.current?.click()}
                            className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 border-2 border-dashed border-slate-300 bg-white p-2 text-[#5D7491] transition-colors hover:border-[#0D9488] hover:bg-[#EEF9FB] hover:text-[#0F766E] cursor-pointer"
                          >
                            <Plus className="h-5 w-5" aria-hidden="true" />
                            <span className="text-[11px] font-semibold text-center leading-tight">
                              {lang === 'kn'
                                ? `ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋ ${slotIdx + 1}`
                                : `Geotag Photo ${slotIdx + 1}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {photoLimitNotice && (
                      <p role="alert" className="mt-2.5 text-xs font-medium text-[#B45309]">
                        {photoLimitNotice}
                      </p>
                    )}

                    {errors.photos && (
                      <p role="alert" className="mt-2.5 text-xs font-semibold text-[#B91C1C]">
                        {errors.photos}
                      </p>
                    )}

                    {/* Optional Visual Caption / Evidence Note */}
                    <input
                      id="complaint-evidence"
                      type="text"
                      value={evidenceNote}
                      onChange={(e) => setEvidenceNote(e.target.value)}
                      placeholder={t.complaint.formEvidencePlaceholder}
                      className="mt-3 h-10 w-full border border-slate-300 bg-white px-3 text-xs sm:text-sm text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#5D7491]">
                    {lang === 'kn'
                      ? 'ಕನಿಷ್ಠ 1 ಮತ್ತು ಗರಿಷ್ಠ 4 GPS ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋಗಳನ್ನು ಆಯತಾಕಾರದ ಫ್ರೇಮ್‌ಗಳಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಪ್ರತಿ ಫೋಟೋದ GPS ನಿರ್ದೇಶಾಂಕಗಳನ್ನು BWSSB ಅಧಿಕಾರಿಗಳಿಗೆ ಪರಿಶೀಲನೆಗಾಗಿ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.'
                      : 'Attach 1 to 4 GPS geotagged photos inside the rectangular frames. Verified GPS coordinates are shared directly with BWSSB officials for rapid field inspection.'}
                  </p>
                </div>

                {submitError && <p className="text-xs font-medium text-[#B91C1C]">{submitError}</p>}

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#5D7491]">{t.complaint.privacyHint}</p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] active:bg-[#115E59] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? t.complaint.submittingBtn : t.complaint.submitBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right: Real-Time Complaint Status Tracker + Admin Verification Controls */}
          <aside
            aria-label={t.complaint.recentHeading}
            className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t.complaint.recentHeading}
                </h2>
              </div>
              <span className="font-mono text-xs text-[#5D7491] tabular-nums">
                {visibleComplaints.length} {t.complaint.shownSuffix}
              </span>
            </div>

            <p className="mt-3 text-xs text-[#5D7491]">{t.complaint.recentIntro}</p>

            {/* Search by Report ID + Filters */}
            <div className="mt-3 space-y-2.5">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#647B96]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.complaint.searchRefPlaceholder}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-[#F8FBFD] pl-8 pr-3 text-xs text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label={t.complaint.statusAll}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | ComplaintStatus)}
                  className="h-9 rounded-lg border border-slate-200 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                >
                  <option value="all">{t.complaint.statusAll}</option>
                  <option value="Pending">{t.complaint.statusPending}</option>
                  <option value="Under Review">{t.complaint.statusUnderReview}</option>
                  <option value="Resolved">{t.complaint.statusResolved}</option>
                </select>

                <select
                  aria-label={t.complaint.filterAllLocalities}
                  value={filterLocalityId}
                  onChange={(e) => setFilterLocalityId(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                >
                  <option value="all">{t.complaint.filterAllLocalities}</option>
                  {localities.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {getLocalityName(loc, lang)}
                    </option>
                  ))}
                </select>
              </div>

              {user && (
                <label className="inline-flex items-center gap-2 text-xs text-[#3B526E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={myComplaintsOnly}
                    onChange={(e) => setMyComplaintsOnly(e.target.checked)}
                    className="rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                  />
                  <span>{t.complaint.myComplaintsToggle}</span>
                </label>
              )}
            </div>

            {visibleComplaints.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100 max-h-[820px] overflow-y-auto pr-1">
                {visibleComplaints.slice(0, 15).map((item) => {
                  const statusInfo = getStatusDisplay(item.status);
                  const draft = adminDrafts[item.id] || {
                    status: item.status,
                    notes: item.adminNotes || '',
                  };
                  const revealed = revealedContacts[item.id];

                  return (
                    <li key={item.id} className="py-4 first:pt-2 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A]">
                          <MapPin className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                          {getLocalizedLocalityLabel(item.localityId, item.localityName)}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#0B1F3A] tabular-nums">
                          {item.referenceCode}
                        </span>
                      </div>

                      {item.assignedDepartment && (
                        <div className="mt-1 flex items-center justify-end text-[11px]">
                          <span className="font-semibold text-[#0F766E]">
                            → {getLocalizedDepartment(item.assignedDepartment, lang)}
                          </span>
                        </div>
                      )}

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0F766E]">
                          {getLocalizedCategory(item.category)}
                        </p>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>

                      {/* 3-Step Status Progress Bar */}
                      <div className="mt-2.5 grid grid-cols-3 gap-1" aria-hidden="true">
                        {[0, 1, 2].map((idx) => (
                          <div
                            key={idx}
                            className={`h-1.5 rounded-full ${
                              idx <= statusInfo.stepIndex ? 'bg-[#0D9488]' : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-2.5 line-clamp-4 text-xs leading-relaxed text-[#475E7B]">
                        {item.description}
                      </p>

                      {item.evidenceNote && (
                        <p className="mt-1.5 font-mono text-[11px] text-[#5D7491]">
                          {item.evidenceNote}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#647B96]">
                        <span>
                          {t.complaint.reportedByPrefix} {item.reporterName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Users className="h-3 w-3" aria-hidden="true" />
                          {item.affectedHouseholds} {t.complaint.householdsAffectedSuffix}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(item.createdAtMs)}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${urgencyTextColor(item.urgency)}`}>
                          {t.complaint.urgencyOptions[item.urgency]}
                        </span>
                      </div>

                      {item.adminNotes && (
                        <div className="mt-2.5 rounded-lg border border-[#CBE8EE] bg-[#F4FAFC] px-3 py-2 text-xs text-[#0B1F3A]">
                          <span className="font-semibold text-[#0F766E]">
                            {t.complaint.adminNotesLabel}{' '}
                          </span>
                          <span>{item.adminNotes}</span>
                        </div>
                      )}

                      {/* Inline Admin Verification Panel */}
                      {isAdmin && (
                        <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FBFD] p-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#0B1F3A]">
                            <span className="inline-flex items-center gap-1 text-[#0F766E]">
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              {t.complaint.adminPanelTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleAdminRevealContact(item.id)}
                              className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] underline decoration-slate-300 underline-offset-2 hover:text-[#0F766E] cursor-pointer"
                            >
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>{t.complaint.adminViewContactBtn}</span>
                            </button>
                          </div>

                          {revealed !== undefined && (
                            <div className="rounded border border-slate-200 bg-white px-2.5 py-2 text-[11px] text-[#0B1F3A] space-y-1">
                              {revealed ? (
                                <>
                                  {revealed.phone && (
                                    <p>
                                      <span className="font-semibold text-[#5D7491]">
                                        {lang === 'kn' ? 'ಫೋನ್: ' : 'Phone: '}
                                      </span>
                                      <span className="font-mono">{revealed.phone}</span>
                                      {revealed.altPhone && (
                                        <span className="font-mono">
                                          {' '}
                                          · {lang === 'kn' ? 'ಪರ್ಯಾಯ: ' : 'Alt: '}
                                          {revealed.altPhone}
                                        </span>
                                      )}
                                    </p>
                                  )}
                                  {revealed.email && (
                                    <p>
                                      <span className="font-semibold text-[#5D7491]">
                                        {lang === 'kn' ? 'ಇಮೇಲ್: ' : 'Email: '}
                                      </span>
                                      <span>{revealed.email}</span>
                                    </p>
                                  )}
                                  {revealed.address && (
                                    <p>
                                      <span className="font-semibold text-[#5D7491]">
                                        {lang === 'kn' ? 'ವಿಳಾಸ: ' : 'Address: '}
                                      </span>
                                      <span>{revealed.address}</span>
                                    </p>
                                  )}
                                  {!revealed.phone && revealed.contactInfo && (
                                    <p className="font-mono">{revealed.contactInfo}</p>
                                  )}
                                </>
                              ) : (
                                <p className="text-[#5D7491]">{t.complaint.adminNoContact}</p>
                              )}
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setAdminDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: {
                                    ...draft,
                                    status: e.target.value as ComplaintStatus,
                                  },
                                }))
                              }
                              className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs text-[#0B1F3A]"
                            >
                              <option value="Pending">{t.complaint.statusPending}</option>
                              <option value="Under Review">{t.complaint.statusUnderReview}</option>
                              <option value="Resolved">{t.complaint.statusResolved}</option>
                            </select>

                            <button
                              type="button"
                              disabled={draft.saving}
                              onClick={() => void handleAdminSave(item)}
                              className="h-8 rounded-lg bg-[#0B1F3A] px-3 text-xs font-semibold text-white hover:bg-[#132E52] disabled:opacity-60 cursor-pointer"
                            >
                              {draft.saving ? t.complaint.adminSavingBtn : t.complaint.adminSaveBtn}
                            </button>
                          </div>

                          <input
                            type="text"
                            value={draft.notes}
                            onChange={(e) =>
                              setAdminDrafts((prev) => ({
                                ...prev,
                                [item.id]: { ...draft, notes: e.target.value },
                              }))
                            }
                            placeholder={t.complaint.adminNotesPlaceholder}
                            className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#0B1F3A]"
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-5 text-xs text-[#5D7491]">{t.complaint.noFilteredReports}</p>
            )}
          </aside>
        </div>
      </section>

      {/* Official Contacts & Physical Office Addresses Escalation Directory */}
      <section
        id="official-contacts"
        className="border-t border-slate-200/80 bg-white py-12 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#0F766E]">{t.complaint.officialsKicker}</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                {t.complaint.officialsHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#475E7B]">
                {t.complaint.officialsIntro}
              </p>
            </div>

            <a
              href={OORU_ALERT_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#BFE8EE] bg-[#EEF9FB] px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] whitespace-nowrap"
            >
              <FileText className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              <span>{t.complaint.officialsPaperLink}</span>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {OFFICIAL_ESCALATION_DIRECTORY.map((office) => (
              <article
                key={office.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#F8FBFD] p-5 transition-colors hover:border-[#0D9488]/60 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#BFE8EE] bg-[#EEF9FB] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0F766E]">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {office.agencyCode}
                    </span>
                    <a
                      href={office.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                    >
                      <span>{t.complaint.officialsVisitPortalBtn}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  <h3 className="mt-3 font-display text-base font-bold leading-snug text-[#0B1F3A]">
                    {office.title[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-[#5D7491]">{office.jurisdiction[lang]}</p>

                  <dl className="mt-4 space-y-2.5 border-t border-slate-200/70 pt-3.5 text-xs">
                    <div className="flex items-start gap-2">
                      <Phone
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-[11px] text-[#5D7491]">
                          {t.complaint.officialsHelplineLabel}
                        </dt>
                        <dd className="font-mono font-semibold text-[#0B1F3A]">
                          {office.helpline}
                        </dd>
                        <dd className="font-mono text-[11px] text-[#475E7B]">
                          {t.complaint.officialsAltPhoneLabel}: {office.alternatePhone}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Mail
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-[11px] text-[#5D7491]">
                          {t.complaint.officialsEmailLabel}
                        </dt>
                        <dd className="truncate">
                          <a
                            href={`mailto:${office.email}`}
                            className="font-mono text-[#0F766E] underline decoration-[#99DFDA] underline-offset-2 hover:text-[#0B1F3A]"
                          >
                            {office.email}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-[11px] text-[#5D7491]">
                          {t.complaint.officialsAddressLabel}
                        </dt>
                        <dd className="leading-relaxed text-[#0B1F3A]">
                          {office.officeAddress[lang]}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Clock
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-[11px] text-[#5D7491]">
                          {t.complaint.officialsHoursLabel}
                        </dt>
                        <dd className="text-[#475E7B]">{office.visitingHours[lang]}</dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-3 text-xs text-[#3B526E]">
                  <span className="font-semibold text-[#0B1F3A]">
                    {t.complaint.officialsWhenLabel}{' '}
                  </span>
                  {office.whenToEscalate[lang]}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
