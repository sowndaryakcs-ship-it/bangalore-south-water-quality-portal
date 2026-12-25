import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  LogIn,
  LogOut,
  Phone,
  Mail,
  MapPin,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Users,
  Bell,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Lock,
  ArrowRight,
  Building2,
  X,
  LocateFixed,
  RotateCcw,
  Pencil,
  Save,
} from 'lucide-react';
import {
  useFirebasePortal,
  StoredComplaintPhoto,
  PurgePortalActivityResult,
} from '../context/FirebasePortalContext';
import {
  ComplaintStatus,
  ISSUE_CATEGORIES,
  LiveComplaint,
  OFFICIAL_ROUTING_AGENCIES,
  PrivateComplaintContact,
  getLocalityName,
  getLocalizedDepartment,
  getLocalizedIssueCategory,
  getLocalizedWaterSource,
} from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';
import { parseStoredPhotoGps } from '../utils/exifGps';
import { EmailPasswordAuthPanel } from './EmailPasswordAuthPanel';

type DeskTab = 'complaints' | 'team' | 'advisories';

export const OfficialAdminPortal: React.FC = () => {
  const { lang } = useLanguage();
  const kn = lang === 'kn';
  const {
    user,
    authReady,
    isAdmin,
    officialProfile,
    authBusy,
    signOutUser,
    localities,
    complaints,
    observations,
    advisories,
    teamMembers,
    loadingData,
    updateComplaintStatus,
    updateComplaint,
    deleteComplaint,
    fetchPrivateContact,
    fetchComplaintPhotos,
    purgeAllPortalActivity,
    publishAdvisory,
    deactivateAdvisory,
  } = useFirebasePortal();

  const [activeTab, setActiveTab] = useState<DeskTab>('complaints');

  // Complaint filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ComplaintStatus>('all');
  const [localityFilter, setLocalityFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Selected complaint detail + contact + photos
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [contactByComplaint, setContactByComplaint] = useState<
    Record<string, PrivateComplaintContact | null>
  >({});
  const [photosByComplaint, setPhotosByComplaint] = useState<
    Record<string, StoredComplaintPhoto[]>
  >({});
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<StoredComplaintPhoto | null>(null);

  // Action draft for selected complaint
  const [draftStatus, setDraftStatus] = useState<ComplaintStatus>('Pending');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  // Full Complaint Update / Edit mode state
  const [isEditingComplaint, setIsEditingComplaint] = useState(false);
  const [editLocalityId, setEditLocalityId] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editAssignedDepartment, setEditAssignedDepartment] = useState('');
  const [editUrgency, setEditUrgency] = useState<'low' | 'medium' | 'high'>('medium');
  const [editWaterSource, setEditWaterSource] = useState('Cauvery Piped Water');
  const [editAffectedHouseholds, setEditAffectedHouseholds] = useState('1');
  const [editDescription, setEditDescription] = useState('');
  const [editEvidenceNote, setEditEvidenceNote] = useState('');
  const [editStatus, setEditStatus] = useState<ComplaintStatus>('Pending');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAltPhone, setEditAltPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Advisory form
  const [alertTitle, setAlertTitle] = useState('');
  const [alertLocalityId, setAlertLocalityId] = useState(localities[0]?.id || 'jayanagar');
  const [alertSeverity, setAlertSeverity] = useState<'Advisory' | 'Caution' | 'Maintenance'>(
    'Advisory'
  );
  const [alertSummary, setAlertSummary] = useState('');
  const [alertPrecaution, setAlertPrecaution] = useState('');
  const [publishingAlert, setPublishingAlert] = useState(false);
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  // Single complaint delete & full portal history purge state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingComplaintId, setDeletingComplaintId] = useState<string | null>(null);
  const [purgeModalOpen, setPurgeModalOpen] = useState(false);
  const [purgeSignOutAfter, setPurgeSignOutAfter] = useState(true);
  const [purgingHistory, setPurgingHistory] = useState(false);
  const [purgeError, setPurgeError] = useState<string | null>(null);
  const [purgeSummary, setPurgeSummary] = useState<PurgePortalActivityResult | null>(null);

  const statusLabel = (s: ComplaintStatus) => {
    if (s === 'Resolved') return kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Resolved';
    if (s === 'Under Review') return kn ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ' : 'Under Review';
    return kn ? 'ಬಾಕಿ ಇದೆ' : 'Pending';
  };

  const urgencyLabel = (u: 'low' | 'medium' | 'high') => {
    if (u === 'high') return kn ? 'ಅತಿ ತುರ್ತು' : 'High';
    if (u === 'medium') return kn ? 'ಮಧ್ಯಮ' : 'Medium';
    return kn ? 'ಕಡಿಮೆ' : 'Low';
  };

  const severityLabel = (sev: 'Advisory' | 'Caution' | 'Maintenance') => {
    if (sev === 'Advisory') return kn ? 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಸೂಚನೆ' : 'Advisory';
    if (sev === 'Caution') return kn ? 'ಎಚ್ಚರಿಕೆ' : 'Caution';
    return kn ? 'ನಿರ್ವಹಣೆ' : 'Maintenance';
  };

  const localizedLocality = (locId: string, fallbackName: string) => {
    const found = localities.find((l) => l.id === locId);
    return found ? getLocalityName(found, lang) : fallbackName;
  };

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (localityFilter !== 'all' && c.localityId !== localityFilter) return false;
      if (urgencyFilter !== 'all' && c.urgency !== urgencyFilter) return false;
      if (q) {
        const hay = `${c.referenceCode} ${c.reporterName} ${c.localityName} ${c.taluk || ''} ${c.category} ${c.description} ${c.assignedDepartment || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, searchQuery, statusFilter, localityFilter, urgencyFilter]);

  const selectedComplaint: LiveComplaint | null = useMemo(() => {
    if (!filteredComplaints.length) return null;
    if (selectedComplaintId) {
      const found = filteredComplaints.find((c) => c.id === selectedComplaintId);
      if (found) return found;
    }
    return filteredComplaints[0];
  }, [filteredComplaints, selectedComplaintId]);

  useEffect(() => {
    if (!isAdmin || !selectedComplaint) return;
    setDraftStatus(selectedComplaint.status);
    setDraftNotes(selectedComplaint.adminNotes || '');
    setActionSuccess(null);
    setActionError(null);
    setIsEditingComplaint(false);
    setEditError(null);

    const cid = selectedComplaint.id;
    const needsContact = !(cid in contactByComplaint);
    const needsPhotos = !(cid in photosByComplaint);
    if (!needsContact && !needsPhotos) return;

    let cancelled = false;
    setLoadingDetail(true);

    Promise.all([
      needsContact ? fetchPrivateContact(cid).catch(() => null) : Promise.resolve(undefined),
      needsPhotos ? fetchComplaintPhotos(cid).catch(() => []) : Promise.resolve(undefined),
    ]).then(([contactRes, photosRes]) => {
      if (cancelled) return;
      if (needsContact) {
        setContactByComplaint((prev) => ({ ...prev, [cid]: contactRes ?? null }));
      }
      if (needsPhotos) {
        setPhotosByComplaint((prev) => ({ ...prev, [cid]: photosRes ?? [] }));
      }
      setLoadingDetail(false);
    });

    return () => {
      cancelled = true;
    };
  }, [
    isAdmin,
    selectedComplaint,
    contactByComplaint,
    photosByComplaint,
    fetchPrivateContact,
    fetchComplaintPhotos,
  ]);

  const stats = useMemo(() => {
    const pending = complaints.filter((c) => c.status === 'Pending').length;
    const reviewing = complaints.filter((c) => c.status === 'Under Review').length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    const highPriority = complaints.filter(
      (c) => c.urgency === 'high' && c.status !== 'Resolved'
    ).length;
    return { total: complaints.length, pending, reviewing, resolved, highPriority };
  }, [complaints]);

  const openEditComplaintForm = () => {
    if (!selectedComplaint) return;
    const contact = contactByComplaint[selectedComplaint.id] || null;
    setEditLocalityId(selectedComplaint.localityId);
    setEditCategory(selectedComplaint.category);
    setEditAssignedDepartment(selectedComplaint.assignedDepartment || 'BWSSB – South Division');
    setEditUrgency(selectedComplaint.urgency);
    setEditWaterSource(selectedComplaint.waterSource || 'Cauvery Piped Water');
    setEditAffectedHouseholds(String(selectedComplaint.affectedHouseholds || 1));
    setEditDescription(selectedComplaint.description);
    setEditEvidenceNote(selectedComplaint.evidenceNote || '');
    setEditStatus(selectedComplaint.status);
    setEditAdminNotes(selectedComplaint.adminNotes || '');
    setEditPhone(contact?.phone || '');
    setEditAltPhone(contact?.altPhone || '');
    setEditEmail(contact?.email || '');
    setEditAddress(contact?.address || '');
    setEditError(null);
    setActionSuccess(null);
    setIsEditingComplaint(true);
  };

  const handleSaveFullComplaintEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setEditError(null);
    setActionSuccess(null);

    const trimmedDesc = editDescription.trim();
    const wordCount = trimmedDesc ? trimmedDesc.split(/\s+/).filter(Boolean).length : 0;
    if (trimmedDesc.length < 15) {
      setEditError(
        kn
          ? 'ದೂರಿನ ವಿವರಣೆ ಕನಿಷ್ಠ 15 ಅಕ್ಷರಗಳಿರಬೇಕು.'
          : 'Issue description must be at least 15 characters.'
      );
      return;
    }
    if (wordCount > 100) {
      setEditError(
        kn
          ? `ದೂರಿನ ವಿವರಣೆ 100 ಪದಗಳ ಮಿತಿಯಲ್ಲಿರಬೇಕು (ಪ್ರಸ್ತುತ ${wordCount} ಪದಗಳು).`
          : `Issue description must be 100 words or fewer (currently ${wordCount} words).`
      );
      return;
    }

    const householdsNum = Math.round(Number(editAffectedHouseholds));
    if (Number.isNaN(householdsNum) || householdsNum < 1 || householdsNum > 5000) {
      setEditError(
        kn
          ? 'ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆ 1 ರಿಂದ 5000 ಒಳಗಿರಬೇಕು.'
          : 'Affected households must be between 1 and 5000.'
      );
      return;
    }

    const matchedLocality =
      localities.find((l) => l.id === editLocalityId) ||
      localities.find((l) => l.id === selectedComplaint.localityId);

    const existingContact = contactByComplaint[selectedComplaint.id] || null;
    const contactChanged =
      Boolean(existingContact) &&
      (editPhone.trim() !== (existingContact?.phone || '') ||
        editAltPhone.trim() !== (existingContact?.altPhone || '') ||
        editEmail.trim() !== (existingContact?.email || '') ||
        editAddress.trim() !== (existingContact?.address || ''));

    setSavingEdit(true);
    try {
      await updateComplaint(selectedComplaint.id, {
        localityId: matchedLocality?.id || editLocalityId,
        localityName: matchedLocality?.name || selectedComplaint.localityName,
        category: editCategory,
        assignedDepartment: editAssignedDepartment,
        urgency: editUrgency,
        waterSource: editWaterSource,
        affectedHouseholds: householdsNum,
        description: trimmedDesc,
        evidenceNote: editEvidenceNote,
        status: editStatus,
        adminNotes: editAdminNotes,
        ...(contactChanged
          ? {
              privateContact: {
                phone: editPhone.trim(),
                altPhone: editAltPhone.trim() || undefined,
                email: editEmail.trim(),
                address: editAddress.trim(),
              },
            }
          : {}),
      });

      if (contactChanged) {
        setContactByComplaint((prev) => ({
          ...prev,
          [selectedComplaint.id]: {
            ...(existingContact || {}),
            phone: editPhone.replace(/\D/g, '').slice(0, 10),
            altPhone: editAltPhone.replace(/\D/g, '').slice(0, 10) || undefined,
            email: editEmail.trim(),
            address: editAddress.trim(),
          },
        }));
      }

      setDraftStatus(editStatus);
      setDraftNotes(editAdminNotes);
      setIsEditingComplaint(false);
      setActionSuccess(
        kn
          ? 'ದೂರಿನ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ — ನಾಗರಿಕರ ಟ್ರ್ಯಾಕರ್‌ನಲ್ಲಿ ಲೈವ್ ಆಗಿ ಕಾಣಿಸುತ್ತದೆ.'
          : 'Complaint details updated — synced live across the portal and citizen tracker.'
      );
    } catch (err) {
      setEditError(
        err instanceof Error
          ? err.message
          : kn
            ? 'ದೂರನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Could not update complaint details. Please check your permissions and try again.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveOfficialAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setSavingAction(true);
    setActionSuccess(null);
    setActionError(null);
    try {
      await updateComplaintStatus(selectedComplaint.id, draftStatus, draftNotes);
      setActionSuccess(
        kn
          ? 'ದೂರಿನ ಸ್ಥಿತಿ ಮತ್ತು ಅಧಿಕೃತ ಟಿಪ್ಪಣಿಗಳನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ — ನಾಗರಿಕರ ಟ್ರ್ಯಾಕರ್‌ನಲ್ಲಿ ಲೈವ್ ಆಗಿ ಕಾಣಿಸುತ್ತದೆ.'
          : 'Complaint status & official notes updated — synced live to citizen tracker.'
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : kn
            ? 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not update complaint status. Please verify your administrator login.'
      );
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteSelectedComplaint = async (complaintId: string) => {
    setDeletingComplaintId(complaintId);
    try {
      await deleteComplaint(complaintId);
      setContactByComplaint((prev) => {
        const next = { ...prev };
        delete next[complaintId];
        return next;
      });
      setPhotosByComplaint((prev) => {
        const next = { ...prev };
        delete next[complaintId];
        return next;
      });
      if (selectedComplaintId === complaintId) {
        setSelectedComplaintId(null);
      }
      setConfirmDeleteId(null);
    } finally {
      setDeletingComplaintId(null);
    }
  };

  const handleConfirmPurgeAll = async () => {
    setPurgingHistory(true);
    setPurgeError(null);
    try {
      const res = await purgeAllPortalActivity({
        clearComplaints: true,
        clearAlertsAndObservations: true,
        clearOfficialsAndLogins: true,
        signOutAfter: purgeSignOutAfter,
      });
      setContactByComplaint({});
      setPhotosByComplaint({});
      setSelectedComplaintId(null);
      setConfirmDeleteId(null);
      setPurgeSummary(res);
      setPurgeModalOpen(false);
    } catch (err) {
      setPurgeError(
        err instanceof Error
          ? err.message
          : kn
            ? 'ಹಿಂದಿನ ದಾಖಲೆಗಳನ್ನು ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Could not delete previous records. Please try again.'
      );
    } finally {
      setPurgingHistory(false);
    }
  };

  const handleCopyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedPhone(value);
      window.setTimeout(() => setCopiedPhone(null), 2000);
    } catch {
      setCopiedPhone(null);
    }
  };

  const handlePublishAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertFeedback(null);
    const loc = localities.find((l) => l.id === alertLocalityId) || localities[0];
    if (
      alertTitle.trim().length < 5 ||
      alertSummary.trim().length < 10 ||
      alertPrecaution.trim().length < 10
    ) {
      setAlertFeedback(
        kn
          ? 'ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಶೀರ್ಷಿಕೆ (5+ ಅಕ್ಷರಗಳು), ಸಾರಾಂಶ (10+ ಅಕ್ಷರಗಳು) ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಲಹೆಯನ್ನು ನಮೂದಿಸಿ.'
          : 'Please enter a clear title, summary (10+ chars), and precaution advice.'
      );
      return;
    }
    setPublishingAlert(true);
    try {
      await publishAdvisory({
        title: alertTitle,
        localityId: loc.id,
        localityName: loc.name,
        severity: alertSeverity,
        summary: alertSummary,
        precaution: alertPrecaution,
      });
      setAlertTitle('');
      setAlertSummary('');
      setAlertPrecaution('');
      setAlertFeedback(
        kn
          ? 'ನೈಜ-ಸಮಯದ ನೀರಿನ ಮುನ್ನೆಚ್ಚರಿಕೆಯನ್ನು ಪೋರ್ಟಲ್‌ನ ಎಲ್ಲಾ ನಾಗರಿಕರಿಗೆ ಪ್ರಕಟಿಸಲಾಗಿದೆ.'
          : 'Live water advisory published to all citizens across the portal.'
      );
    } catch (err) {
      setAlertFeedback(
        err instanceof Error
          ? err.message
          : kn
            ? 'ಸೂಚನೆಯನ್ನು ಪ್ರಕಟಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not publish advisory.'
      );
    } finally {
      setPublishingAlert(false);
    }
  };

  const handleSwitchAccount = async () => {
    await signOutUser();
  };

  const formatTimestamp = (ms: number) =>
    new Date(ms).toLocaleString(kn ? 'kn-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  // 1. Loading Auth Gate
  if (!authReady) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#0D9488]" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-[#3B526E]">
          {kn ? 'ಆಡಳಿತಗಾರರ ಅನುಮತಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Verifying administrator permissions...'}
        </p>
      </div>
    );
  }

  // 2. Signed-Out State: Team-Member-Only Administrator Login Portal
  if (!user) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        {purgeSummary && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-[#99DFDA] bg-[#E6F6F5] p-4 sm:p-5 text-[#0F766E] shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                <div className="text-xs sm:text-sm">
                  <p className="font-bold text-[#0B1F3A]">
                    {kn
                      ? 'ಎಲ್ಲಾ ಹಿಂದಿನ ದೂರುಗಳು, ಲಾಗಿನ್ ಇತಿಹಾಸ ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲಾಗಿದೆ.'
                      : 'All previous complaints, login history, and portal activity have been permanently deleted.'}
                  </p>
                  <p className="mt-1 text-xs text-[#3B526E]">
                    {kn
                      ? `ಅಳಿಸಲಾದ ದಾಖಲೆಗಳು: ${purgeSummary.deletedComplaints} ದೂರುಗಳು (${purgeSummary.deletedPhotos} ಫೋಟೋಗಳು), ${purgeSummary.deletedOfficials + purgeSummary.deletedAdmins + purgeSummary.deletedUsers} ಲಾಗಿನ್ ದಾಖಲೆಗಳು, ${purgeSummary.deletedAlerts} ಸೂಚನೆಗಳು, ${purgeSummary.deletedObservations} ನೀರಿನ ಪರೀಕ್ಷಾ ದಾಖಲೆಗಳು. ನಿಮ್ಮ 'ನಮ್ಮ ಬಗ್ಗೆ' ಪುಟ ಮತ್ತು ತಂಡದ ಫೋಟೋಗಳು ಸುರಕ್ಷಿತವಾಗಿವೆ.`
                      : `Removed: ${purgeSummary.deletedComplaints} complaints (${purgeSummary.deletedPhotos} photos), ${purgeSummary.deletedOfficials + purgeSummary.deletedAdmins + purgeSummary.deletedUsers} login records, ${purgeSummary.deletedAlerts} advisories, ${purgeSummary.deletedObservations} water observations. Your About page and team photos remain safely intact.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPurgeSummary(null)}
                aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Dismiss'}
                className="rounded-lg p-1 text-[#3B526E] hover:bg-white/70 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
        <div className="overflow-hidden rounded-2xl border border-[#B7DCF4] bg-white shadow-sm">
          <div className="bg-[#0B1F3A] px-6 py-8 text-white sm:px-10">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0D9488]/25 text-[#5EEAD4] border border-[#5EEAD4]/30">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5EEAD4]">
                  {kn
                    ? 'ತಂಡದ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ · ಆಡಳಿತಗಾರರ ಲಾಗಿನ್'
                    : 'Team Members Only · Administrator Login'}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {kn
                    ? 'ಪೋರ್ಟಲ್ ಆಡಳಿತಗಾರರ ಪರಿಹಾರ ಡೆಸ್ಕ್'
                    : 'Portal Administrator Resolution Desk'}
                </h1>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#CBDCEB]">
              {kn
                ? 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರದ ನಾಗರಿಕ ನೀರಿನ ದೂರುಗಳನ್ನು ಪರಿಶೀಲಿಸಲು, ನೇರ ಸಂಪರ್ಕ ಮತ್ತು ವಿಳಾಸಗಳನ್ನು ನೋಡಲು, ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋ ಪುರಾವೆಗಳನ್ನು ಪರೀಕ್ಷಿಸಲು ಹಾಗೂ ಪರಿಹಾರದ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ಅಧಿಕೃತ ತಂಡದ ಸದಸ್ಯರ ಗೂಗಲ್ ಖಾತೆಯಿಂದ ಲಾಗಿನ್ ಆಗಿ.'
                : 'Click "Continue as Administrator with Google" using one of the 4 authorized Team Member Gmail accounts to inspect citizen water complaints, view direct contact details & street addresses, review uploaded evidence photos, and update live resolution status.'}
            </p>
          </div>

          <div className="p-6 sm:p-10">
            <div className="mx-auto max-w-xl">
              {/* Administrator Login Box */}
              <div className="rounded-xl border border-[#B7DCF4] bg-[#F4FAFF] p-6 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A]">
                    <Lock className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    <span>
                      {kn ? 'ಆಡಳಿತಗಾರರ ಸೈನ್-ಇನ್ (ತಂಡದ ಸದಸ್ಯರು)' : 'Administrator Sign-In (Team Members)'}
                    </span>
                  </span>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#0B1F3A]">
                    {kn
                      ? 'ದೂರುಗಳು ಮತ್ತು ಪೋರ್ಟಲ್ ನಿಯಂತ್ರಣಗಳನ್ನು ಪ್ರವೇಶಿಸಿ'
                      : 'Access Complaints & Portal Administration'}
                  </h2>
                  <ul className="mt-3 space-y-2 text-xs text-[#3B526E]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>
                        {kn
                          ? 'ನಾಗರಿಕರಿಗೆ ನೇರ ಫೋನ್ ಕರೆ, ವಾಟ್ಸಾಪ್ ಮತ್ತು ಇಮೇಲ್ ಸೌಲಭ್ಯ'
                          : 'Direct 1-tap Call, WhatsApp, and Email to affected citizens'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>
                        {kn
                          ? 'ಸಂಪೂರ್ಣ ವಿಳಾಸ ಮತ್ತು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋ ಪುರಾವೆ ಪರಿಶೀಲನೆ'
                          : 'Full address details with Google Maps pin & evidence photos'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>
                        {kn
                          ? 'ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ, ಸೂಚನೆಗಳನ್ನು ಪ್ರಕಟಿಸಿ ಮತ್ತು ನಮ್ಮ ಬಗ್ಗೆ ಪುಟ ಸಂಪಾದಿಸಿ'
                          : 'Update complaint status, publish advisories & manage About page'}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 rounded-xl border border-[#CBE8EE] bg-white p-4">
                  <EmailPasswordAuthPanel mode="admin" compact />
                </div>

                <div className="mt-4 flex justify-center">
                  <a
                    href="/raise-complaint.html"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    <span>
                      {kn ? 'ನಾಗರಿಕ ದೂರು ಪುಟಕ್ಕೆ ಹೋಗಿ' : 'Go to Citizen Complaint Page'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 3. Signed-In Citizen / Non-Team Account — Team-Members-Only Permission Gate
  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-[#F3D19C] bg-white p-7 sm:p-9 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E6] text-[#B45309]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                {kn
                  ? 'ತಂಡದ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ · ಆಡಳಿತಗಾರರ ಅನುಮತಿ ಅಗತ್ಯವಿದೆ'
                  : 'Team Members Only · Administrator Permission Required'}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1F3A]">
                {kn
                  ? 'ಈ ಖಾತೆಗೆ ಆಡಳಿತಗಾರರ ಅನುಮತಿ ಇಲ್ಲ'
                  : 'Administrator Access Restricted to Team Members'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#475E7B]">
                {kn ? (
                  <>
                    ನೀವು ಪ್ರಸ್ತುತ{' '}
                    <span className="font-mono font-semibold text-[#0B1F3A]">{user.email}</span>{' '}
                    ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ. ಆಡಳಿತಗಾರರ ಡೆಸ್ಕ್, ನಾಗರಿಕರ ಖಾಸಗಿ ಫೋನ್ ಸಂಖ್ಯೆಗಳು ಮತ್ತು
                    ದೂರು ಪರಿಹಾರ ನಿಯಂತ್ರಣಗಳು ಕೇವಲ ಪ್ರಾಜೆಕ್ಟ್ ತಂಡದ 4 ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ ಸೀಮಿತವಾಗಿವೆ.
                  </>
                ) : (
                  <>
                    You are currently signed in as{' '}
                    <span className="font-mono font-semibold text-[#0B1F3A]">{user.email}</span>.
                    Private citizen phone numbers, addresses, and Administrator resolution controls
                    are restricted exclusively to the 4 project team members.
                  </>
                )}
              </p>
              {!user.emailVerified && (
                <p className="mt-2.5 rounded-lg border border-[#F3D19C] bg-[#FEF6E6] px-3 py-2 text-xs text-[#92400E]">
                  {kn
                    ? 'ಸೂಚನೆ: ಆಡಳಿತಗಾರರ ಡೆಸ್ಕ್ ಪ್ರವೇಶಿಸಲು ಪರಿಶೀಲಿಸಿದ ತಂಡದ ಸದಸ್ಯರ Google ಖಾತೆಯ ಮೂಲಕ ಸೈನ್-ಇನ್ ಆಗುವುದು ಅಗತ್ಯವಿದೆ.'
                    : 'Note: For security against email spoofing, Administrator Desk access requires a verified team member account (e.g., via Google Sign-In).'}
                </p>
              )}
            </div>
          </div>

          {/* Non-team signed-in actions below */}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleSwitchAccount()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132E52] cursor-pointer"
            >
              <LogIn className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
              <span>
                {kn
                  ? 'ತಂಡದ ಸದಸ್ಯರ ಖಾತೆಗೆ ಬದಲಾಯಿಸಿ'
                  : 'Switch to Team Member Account'}
              </span>
            </button>
            <a
              href="/raise-complaint.html"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:border-[#0D9488]"
            >
              <span>
                {kn ? 'ನಾಗರಿಕ ದೂರು ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Return to Citizen Complaint Page'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#475E7B] hover:text-[#0B1F3A] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{kn ? 'ಸೈನ್ ಔಟ್' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 4. Authorized Team Member Administrator Workspace
  const activeContact = selectedComplaint ? contactByComplaint[selectedComplaint.id] : null;
  const activePhotos = selectedComplaint ? photosByComplaint[selectedComplaint.id] || [] : [];

  return (
    <div className="pb-16">
      {/* Top Administrator Identity & KPI Strip */}
      <section className="border-b border-[#B7DCF4] bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5EEAD4]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {kn
                    ? 'ತಂಡದ ಆಡಳಿತಗಾರರು · ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ'
                    : `${officialProfile?.designation || 'Team Administrator'} · ${officialProfile?.division || 'Bangalore South Urban'}`}
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {kn
                  ? 'ನಾಗರಿಕ ದೂರು ಮತ್ತು ಆಡಳಿತಗಾರರ ಪರಿಹಾರ ಡೆಸ್ಕ್'
                  : 'Citizen Complaint & Administrator Desk'}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#CBDCEB]">
                {kn ? 'ಲಾಗಿನ್ ಆದವರು: ' : 'Signed in as '}
                <span className="font-semibold text-white">
                  {officialProfile?.officerName || user.displayName || user.email}
                </span>{' '}
                ({user.email})
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">
                <p className="text-[11px] text-[#CBDCEB]">{kn ? 'ಬಾಕಿ ಇದೆ' : 'Pending'}</p>
                <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-white">
                  {stats.pending}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">
                <p className="text-[11px] text-[#CBDCEB]">
                  {kn ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ' : 'Under Review'}
                </p>
                <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#FDE68A]">
                  {stats.reviewing}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">
                <p className="text-[11px] text-[#CBDCEB]">
                  {kn ? 'ಅತಿ ತುರ್ತು ಬಾಕಿ' : 'Urgent Open'}
                </p>
                <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#FCA5A5]">
                  {stats.highPriority}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">
                <p className="text-[11px] text-[#CBDCEB]">{kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Resolved'}</p>
                <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#5EEAD4]">
                  {stats.resolved}
                </p>
              </div>
            </div>
          </div>

          {/* Desk Navigation Tabs */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4">
            <button
              type="button"
              onClick={() => setActiveTab('complaints')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'complaints'
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-white/10 text-[#CBDCEB] hover:bg-white/15 hover:text-white'
              }`}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>
                {kn ? `ನಾಗರಿಕ ದೂರುಗಳು (${stats.total})` : `Citizen Complaints (${stats.total})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('team')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'team'
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-white/10 text-[#CBDCEB] hover:bg-white/15 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>
                {kn
                  ? `ತಂಡದ ಆಡಳಿತಗಾರರು (${teamMembers.length})`
                  : `Team Admins (${teamMembers.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('advisories')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'advisories'
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-white/10 text-[#CBDCEB] hover:bg-white/15 hover:text-white'
              }`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span>
                {kn
                  ? `ನೇರ ಸೂಚನೆಗಳು (${advisories.length})`
                  : `Live Advisories (${advisories.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPurgeError(null);
                setPurgeModalOpen(true);
              }}
              className="sm:ml-auto inline-flex items-center gap-2 rounded-lg border border-[#FCA5A5]/40 bg-[#B91C1C]/20 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#FECACA] transition-colors hover:bg-[#B91C1C] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>
                {kn ? 'ಎಲ್ಲಾ ಹಿಂದಿನ ದಾಖಲೆ ಅಳಿಸಿ' : 'Clear All History'}
              </span>
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {purgeSummary && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-[#99DFDA] bg-[#E6F6F5] p-4 sm:p-5 text-[#0F766E] shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                <div className="text-xs sm:text-sm">
                  <p className="font-bold text-[#0B1F3A]">
                    {kn
                      ? 'ಪೋರ್ಟಲ್ ಸ್ವಚ್ಛಗೊಳಿಸಲಾಗಿದೆ — ಎಲ್ಲಾ ಹಿಂದಿನ ದೂರುಗಳು, ಲಾಗಿನ್ ಇತಿಹಾಸ ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ಅಳಿಸಲಾಗಿದೆ.'
                      : 'Portal reset complete — all previous complaints, login history, and activity have been deleted.'}
                  </p>
                  <p className="mt-1 text-xs text-[#3B526E]">
                    {kn
                      ? `ಅಳಿಸಲಾದವು: ${purgeSummary.deletedComplaints} ದೂರುಗಳು (${purgeSummary.deletedPhotos} ಫೋಟೋಗಳು), ${purgeSummary.deletedOfficials + purgeSummary.deletedAdmins + purgeSummary.deletedUsers} ಲಾಗಿನ್ ದಾಖಲೆಗಳು, ${purgeSummary.deletedAlerts} ಸೂಚನೆಗಳು, ${purgeSummary.deletedObservations} ಪರೀಕ್ಷಾ ದಾಖಲೆಗಳು. 'ನಮ್ಮ ಬಗ್ಗೆ' ಪುಟ ಮತ್ತು ತಂಡದ ಫೋಟೋಗಳು ಸುರಕ್ಷಿತವಾಗಿವೆ.`
                      : `Removed: ${purgeSummary.deletedComplaints} complaints (${purgeSummary.deletedPhotos} photos), ${purgeSummary.deletedOfficials + purgeSummary.deletedAdmins + purgeSummary.deletedUsers} login records, ${purgeSummary.deletedAlerts} advisories, ${purgeSummary.deletedObservations} observations. About page & team photos are intact.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPurgeSummary(null)}
                aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Dismiss'}
                className="rounded-lg p-1 text-[#3B526E] hover:bg-white/70 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
        {/* TAB 1: CITIZEN COMPLAINTS MASTER-DETAIL DESK */}
        {activeTab === 'complaints' && (
          <div className="space-y-6">
            {/* Search & Filters */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#B7DCF4] bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="relative lg:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5D7491]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    kn
                      ? 'ದೂರು ಸಂಖ್ಯೆ, ನಾಗರಿಕರ ಹೆಸರು, ಪ್ರದೇಶ, ಸಮಸ್ಯೆ ಹುಡುಕಿ...'
                      : 'Search Report ID, citizen name, area, issue...'
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-[#F4FAFF] pl-9 pr-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ComplaintStatus)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none lg:col-span-2"
              >
                <option value="all">{kn ? 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು' : 'All Statuses'}</option>
                <option value="Pending">{kn ? 'ಬಾಕಿ ಇದೆ' : 'Pending'}</option>
                <option value="Under Review">{kn ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ' : 'Under Review'}</option>
                <option value="Resolved">{kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Resolved'}</option>
              </select>
              <select
                value={localityFilter}
                onChange={(e) => setLocalityFilter(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none lg:col-span-3"
              >
                <option value="all">
                  {kn ? 'ಎಲ್ಲಾ 14 ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳು' : 'All 14 South Urban Areas'}
                </option>
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {getLocalityName(loc, lang)} ({loc.pincode})
                  </option>
                ))}
              </select>
              <select
                value={urgencyFilter}
                onChange={(e) =>
                  setUrgencyFilter(e.target.value as 'all' | 'high' | 'medium' | 'low')
                }
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none lg:col-span-2"
              >
                <option value="all">{kn ? 'ಎಲ್ಲಾ ತುರ್ತು ಮಟ್ಟಗಳು' : 'All Urgencies'}</option>
                <option value="high">{kn ? 'ಅತಿ ತುರ್ತು' : 'High Priority'}</option>
                <option value="medium">{kn ? 'ಮಧ್ಯಮ' : 'Medium'}</option>
                <option value="low">{kn ? 'ಕಡಿಮೆ' : 'Low'}</option>
              </select>
            </div>

            {loadingData ? (
              <div className="rounded-2xl border border-[#B7DCF4] bg-white p-12 text-center">
                <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#0D9488]" />
                <p className="mt-2 text-sm text-[#475E7B]">
                  {kn ? 'ನೋಂದಾಯಿತ ದೂರುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Loading registered complaints...'}
                </p>
              </div>
            ) : filteredComplaints.length === 0 ? (
              <div className="rounded-2xl border border-[#B7DCF4] bg-white p-12 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#0D9488]" />
                <h2 className="mt-3 font-display text-lg font-bold text-[#0B1F3A]">
                  {kn
                    ? 'ಪ್ರಸ್ತುತ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ದೂರುಗಳು ಕಂಡುಬಂದಿಲ್ಲ'
                    : 'No complaints match the current filter'}
                </h2>
                <p className="mt-1 text-sm text-[#475E7B]">
                  {kn
                    ? 'ಹುಡುಕಾಟವನ್ನು ತೆರವುಗೊಳಿಸಿ ಅಥವಾ ಮೇಲಿನ ಸ್ಥಿತಿ/ಪ್ರದೇಶ ಫಿಲ್ಟರ್ ಬದಲಾಯಿಸಿ.'
                    : 'Try clearing your search or switching the status/area filter above.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                {/* Left Column: Complaint Queue */}
                <div className="space-y-3 lg:col-span-5 max-h-[780px] overflow-y-auto pr-1">
                  {filteredComplaints.map((item) => {
                    const isSelected = selectedComplaint?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedComplaintId(item.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#0D9488] bg-white ring-2 ring-[#0D9488]/20 shadow-sm'
                            : 'border-[#B7DCF4] bg-white/95 hover:border-[#0D9488]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                            {item.referenceCode}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                              item.status === 'Resolved'
                                ? 'border-[#99DFDA] bg-[#E6F6F5] text-[#0F766E]'
                                : item.status === 'Under Review'
                                  ? 'border-[#F3D19C] bg-[#FEF6E6] text-[#B45309]'
                                  : 'border-slate-200 bg-[#EEF5FA] text-[#3B526E]'
                            }`}
                          >
                            {statusLabel(item.status)}
                          </span>
                        </div>
                        <p className="mt-1.5 font-display text-sm font-bold text-[#0B1F3A] line-clamp-1">
                          {getLocalizedIssueCategory(item.category, lang)}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[#3B526E]">
                          {localizedLocality(item.localityId, item.localityName)} ·{' '}
                          {kn ? 'ದೂರುದಾರರು:' : 'Reported by'} {item.reporterName}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5D7491]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimestamp(item.createdAtMs)}
                          </span>
                          <span
                            className={`font-bold ${
                              item.urgency === 'high'
                                ? 'text-[#B91C1C]'
                                : item.urgency === 'medium'
                                  ? 'text-[#B45309]'
                                  : 'text-[#0F766E]'
                            }`}
                          >
                            {urgencyLabel(item.urgency)} · {item.affectedHouseholds}{' '}
                            {kn ? 'ಮನೆಗಳು' : 'HH'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Selected Complaint Full Contact, Evidence & Resolution Panel */}
                {selectedComplaint && (
                  <div className="rounded-2xl border border-[#B7DCF4] bg-white p-6 sm:p-7 lg:col-span-7 space-y-6 shadow-sm">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#0F766E]">
                            {selectedComplaint.referenceCode}
                          </span>
                          <span className="text-xs text-[#5D7491]">
                            · {kn ? 'ದಾಖಲಿಸಿದ ಸಮಯ:' : 'Filed'}{' '}
                            {formatTimestamp(selectedComplaint.createdAtMs)}
                          </span>
                          {selectedComplaint.updatedAtMs > selectedComplaint.createdAtMs + 2000 && (
                            <span className="text-xs text-[#0F766E] font-medium">
                              · {kn ? 'ನವೀಕರಿಸಲಾಗಿದೆ:' : 'Updated'}{' '}
                              {formatTimestamp(selectedComplaint.updatedAtMs)}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3A]">
                          {getLocalizedIssueCategory(selectedComplaint.category, lang)}
                        </h2>
                        <p className="mt-1 text-xs font-medium text-[#475E7B]">
                          {kn ? 'ಸಂಬಂಧಿತ ಇಲಾಖೆ: ' : 'Routed Agency: '}
                          <span className="font-semibold text-[#0B1F3A]">
                            {getLocalizedDepartment(selectedComplaint.assignedDepartment, lang)}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-lg border px-3 py-1 text-xs font-bold ${
                            selectedComplaint.urgency === 'high'
                              ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
                              : selectedComplaint.urgency === 'medium'
                                ? 'border-[#F3D19C] bg-[#FEF6E6] text-[#B45309]'
                                : 'border-[#99DFDA] bg-[#E6F6F5] text-[#0F766E]'
                          }`}
                        >
                          {urgencyLabel(selectedComplaint.urgency)}{' '}
                          {kn ? 'ಆದ್ಯತೆ' : 'urgency'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingComplaint) {
                              setIsEditingComplaint(false);
                              setEditError(null);
                            } else {
                              openEditComplaintForm();
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            isEditingComplaint
                              ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                              : 'border-[#0D9488] bg-[#E6F6F5] text-[#0F766E] hover:bg-[#0D9488] hover:text-white'
                          }`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isEditingComplaint
                              ? kn
                                ? 'ಸಂಪಾದನೆ ಮುಚ್ಚಿ'
                                : 'Close Edit'
                              : kn
                                ? 'ದೂರು ನವೀಕರಿಸಿ'
                                : 'Update Complaint'}
                          </span>
                        </button>
                        {confirmDeleteId === selectedComplaint.id ? (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2 py-1">
                            <button
                              type="button"
                              disabled={deletingComplaintId === selectedComplaint.id}
                              onClick={() => void handleDeleteSelectedComplaint(selectedComplaint.id)}
                              className="rounded bg-[#B91C1C] px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60 cursor-pointer"
                            >
                              {deletingComplaintId === selectedComplaint.id
                                ? kn
                                  ? 'ಅಳಿಸಲಾಗುತ್ತಿದೆ...'
                                  : 'Deleting...'
                                : kn
                                  ? 'ಅಳಿಸುವುದನ್ನು ದೃಢೀಕರಿಸಿ'
                                  : 'Confirm Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-[#3B526E] hover:bg-white cursor-pointer"
                            >
                              {kn ? 'ರದ್ದು' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedComplaint.id)}
                            title={kn ? 'ಈ ದೂರನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ' : 'Permanently delete this complaint'}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#B91C1C] hover:border-[#FCA5A5] hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{kn ? 'ಅಳಿಸಿ' : 'Delete'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {actionSuccess && !isEditingComplaint && (
                      <div
                        role="status"
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#99DFDA] bg-[#E6F6F5] px-4 py-2.5 text-xs font-semibold text-[#0F766E]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{actionSuccess}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActionSuccess(null)}
                          aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Dismiss'}
                          className="rounded p-1 hover:bg-white/70 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Full Complaint Edit / Update Panel */}
                    {isEditingComplaint && (
                      <form
                        onSubmit={(e) => void handleSaveFullComplaintEdit(e)}
                        className="rounded-xl border-2 border-[#0D9488] bg-[#F4FAFF] p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-[#B7DCF4] pb-3">
                          <div>
                            <h3 className="font-display text-sm sm:text-base font-bold text-[#0B1F3A] flex items-center gap-2">
                              <Pencil className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                              <span>
                                {kn
                                  ? 'ದೂರಿನ ಸಂಪೂರ್ಣ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ'
                                  : 'Update Full Complaint Details'}
                              </span>
                            </h3>
                            <p className="text-[11px] text-[#475E7B]">
                              {kn
                                ? 'ಪ್ರದೇಶ, ವಿಭಾಗ, ಆದ್ಯತೆ, ವಿವರಣೆ, ಸಂಪರ್ಕ ಅಥವಾ ಪರಿಹಾರದ ಸ್ಥಿತಿಯನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ ಉಳಿಸಿ.'
                                : 'Modify area, issue category, routed agency, priority, description, contact details, or resolution status.'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingComplaint(false);
                              setEditError(null);
                            }}
                            className="rounded-lg p-1.5 text-[#475E7B] hover:bg-white hover:text-[#0B1F3A] cursor-pointer"
                            aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Close'}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಪರಿಹಾರದ ಸ್ಥಿತಿ' : 'Resolution Status'}
                            </label>
                            <select
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value as ComplaintStatus)}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            >
                              <option value="Pending">{kn ? 'ಬಾಕಿ ಇದೆ' : 'Pending'}</option>
                              <option value="Under Review">
                                {kn ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ' : 'Under Review'}
                              </option>
                              <option value="Resolved">{kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Resolved'}</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ತುರ್ತು ಆದ್ಯತೆ' : 'Urgency Priority'}
                            </label>
                            <select
                              value={editUrgency}
                              onChange={(e) =>
                                setEditUrgency(e.target.value as 'low' | 'medium' | 'high')
                              }
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            >
                              <option value="low">{kn ? 'ಕಡಿಮೆ' : 'Low'}</option>
                              <option value="medium">{kn ? 'ಮಧ್ಯಮ' : 'Medium'}</option>
                              <option value="high">{kn ? 'ಅತಿ ತುರ್ತು' : 'High'}</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಪ್ರದೇಶ (ಬೆಂಗಳೂರು ದಕ್ಷಿಣ)' : 'Area / Locality'}
                            </label>
                            <select
                              value={editLocalityId}
                              onChange={(e) => setEditLocalityId(e.target.value)}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            >
                              {localities.map((loc) => (
                                <option key={loc.id} value={loc.id}>
                                  {getLocalityName(loc, lang)} ({loc.pincode})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ನೀರಿನ ಮೂಲ' : 'Water Source'}
                            </label>
                            <select
                              value={editWaterSource}
                              onChange={(e) => setEditWaterSource(e.target.value)}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            >
                              <option value="Cauvery Piped Water">
                                {getLocalizedWaterSource('Cauvery Piped Water', lang)}
                              </option>
                              <option value="Borewell Water">
                                {getLocalizedWaterSource('Borewell Water', lang)}
                              </option>
                              <option value="Private Tanker">
                                {getLocalizedWaterSource('Private Tanker', lang)}
                              </option>
                              <option value="Mixed Supply">
                                {getLocalizedWaterSource('Mixed Supply', lang)}
                              </option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಸಮಸ್ಯೆಯ ವರ್ಗ' : 'Issue Category'}
                            </label>
                            <input
                              type="text"
                              list="admin-issue-categories"
                              required
                              minLength={3}
                              maxLength={80}
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            />
                            <datalist id="admin-issue-categories">
                              {ISSUE_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.label.en} />
                              ))}
                            </datalist>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಸಂಬಂಧಿತ ಇಲಾಖೆ / ಸಂಸ್ಥೆ' : 'Assigned Department / Agency'}
                            </label>
                            <select
                              value={editAssignedDepartment}
                              onChange={(e) => setEditAssignedDepartment(e.target.value)}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            >
                              {Object.values(OFFICIAL_ROUTING_AGENCIES).map((agency) => (
                                <option key={agency.id} value={agency.name}>
                                  {getLocalizedDepartment(agency.name, lang)}
                                </option>
                              ))}
                              {!Object.values(OFFICIAL_ROUTING_AGENCIES).some(
                                (a) => a.name === editAssignedDepartment
                              ) &&
                                editAssignedDepartment && (
                                  <option value={editAssignedDepartment}>
                                    {editAssignedDepartment}
                                  </option>
                                )}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆ' : 'Affected Households'}
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={5000}
                              required
                              value={editAffectedHouseholds}
                              onChange={(e) => setEditAffectedHouseholds(e.target.value)}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಪುರಾವೆ ಟಿಪ್ಪಣಿ' : 'Evidence Note'}
                            </label>
                            <input
                              type="text"
                              maxLength={300}
                              value={editEvidenceNote}
                              onChange={(e) => setEditEvidenceNote(e.target.value)}
                              placeholder={kn ? 'ಐಚ್ಛಿಕ ಟಿಪ್ಪಣಿ' : 'Optional evidence note'}
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs font-semibold text-[#0B1F3A]">
                              {kn ? 'ಸಮಸ್ಯೆಯ ವಿವರಣೆ (100 ಪದಗಳ ಮಿತಿ)' : 'Issue Description (up to 100 words)'}
                            </label>
                            <span
                              className={`text-[11px] font-mono font-semibold ${
                                (editDescription.trim()
                                  ? editDescription.trim().split(/\s+/).filter(Boolean).length
                                  : 0) > 100
                                  ? 'text-[#B91C1C]'
                                  : 'text-[#5D7491]'
                              }`}
                            >
                              {editDescription.trim()
                                ? editDescription.trim().split(/\s+/).filter(Boolean).length
                                : 0}{' '}
                              / 100 {kn ? 'ಪದಗಳು' : 'words'}
                            </span>
                          </div>
                          <textarea
                            rows={3}
                            required
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                          />
                        </div>

                        {activeContact && (
                          <div className="rounded-lg border border-[#B7DCF4] bg-white p-3.5 space-y-3">
                            <p className="text-xs font-bold text-[#0B1F3A]">
                              {kn
                                ? 'ನಾಗರಿಕರ ಸಂಪರ್ಕ ಮತ್ತು ವಿಳಾಸ ನವೀಕರಣ'
                                : 'Citizen Contact & Address Details'}
                            </p>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#475E7B]">
                                  {kn ? 'ಮುಖ್ಯ ಫೋನ್ (10 ಅಂಕಿ)' : 'Primary Phone (10 digits)'}
                                </label>
                                <input
                                  type="tel"
                                  maxLength={10}
                                  value={editPhone}
                                  onChange={(e) => setEditPhone(e.target.value)}
                                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs font-mono text-[#0B1F3A]"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-[#475E7B]">
                                  {kn ? 'ಪರ್ಯಾಯ ಫೋನ್' : 'Alternate Phone'}
                                </label>
                                <input
                                  type="tel"
                                  maxLength={10}
                                  value={editAltPhone}
                                  onChange={(e) => setEditAltPhone(e.target.value)}
                                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs font-mono text-[#0B1F3A]"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-[#475E7B]">
                                  {kn ? 'ಇಮೇಲ್' : 'Email'}
                                </label>
                                <input
                                  type="email"
                                  value={editEmail}
                                  onChange={(e) => setEditEmail(e.target.value)}
                                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A]"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#475E7B]">
                                {kn ? 'ಸಂಪೂರ್ಣ ವಿಳಾಸ' : 'Full Street Address'}
                              </label>
                              <input
                                type="text"
                                maxLength={300}
                                value={editAddress}
                                onChange={(e) => setEditAddress(e.target.value)}
                                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-2.5 text-xs text-[#0B1F3A]"
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-semibold text-[#0B1F3A]">
                            {kn
                              ? 'ಆಡಳಿತಗಾರರ ಕ್ರಮ / ಕರೆ ಟಿಪ್ಪಣಿಗಳು'
                              : 'Administrator Action / Call Notes'}
                          </label>
                          <textarea
                            rows={2}
                            maxLength={500}
                            value={editAdminNotes}
                            onChange={(e) => setEditAdminNotes(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                          />
                        </div>

                        {editError && (
                          <p
                            role="alert"
                            className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                          >
                            {editError}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => {
                              setIsEditingComplaint(false);
                              setEditError(null);
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#3B526E] hover:bg-slate-50 cursor-pointer"
                          >
                            {kn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                          </button>
                          <button
                            type="submit"
                            disabled={savingEdit}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#132E52] disabled:opacity-60 cursor-pointer"
                          >
                            {savingEdit ? (
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <Save className="h-4 w-4 text-[#5EEAD4]" aria-hidden="true" />
                            )}
                            <span>
                              {savingEdit
                                ? kn
                                  ? 'ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ...'
                                  : 'Saving Update...'
                                : kn
                                  ? 'ದೂರು ನವೀಕರಣ ಉಳಿಸಿ'
                                  : 'Save Complaint Update'}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Direct Citizen Contact & Visit Card */}
                    <div className="rounded-xl border border-[#99DFDA] bg-[#F2FBFA] p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                          <Phone className="h-4 w-4 text-[#0F766E]" />
                          <span>
                            {kn
                              ? 'ನಾಗರಿಕರ ನೇರ ಸಂಪರ್ಕ ಮತ್ತು ಸ್ಥಳ ಭೇಟಿ ವಿವರಗಳು'
                              : 'Direct Citizen Contact & Site Visit Details'}
                          </span>
                        </h3>
                        {loadingDetail && (
                          <Loader2 className="h-4 w-4 animate-spin text-[#0D9488]" />
                        )}
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5D7491]">
                            {kn ? 'ನಾಗರಿಕರ ಹೆಸರು' : 'Citizen Name'}
                          </p>
                          <p className="mt-0.5 font-bold text-[#0B1F3A]">
                            {selectedComplaint.reporterName}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5D7491]">
                            {kn ? 'ಪ್ರದೇಶ ಮತ್ತು ಪಿನ್ ಕೋಡ್' : 'Area & PIN Code'}
                          </p>
                          <p className="mt-0.5 font-semibold text-[#0B1F3A]">
                            {localizedLocality(
                              selectedComplaint.localityId,
                              selectedComplaint.localityName
                            )}
                            {(() => {
                              const matched = localities.find(
                                (l) => l.id === selectedComplaint.localityId
                              );
                              return matched?.pincode ? ` · ${matched.pincode}` : '';
                            })()}
                          </p>
                        </div>

                        {activeContact ? (
                          <>
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5D7491]">
                                {kn ? 'ಮುಖ್ಯ ಫೋನ್ ಸಂಖ್ಯೆ (10-ಅಂಕಿ)' : 'Primary Phone (10-digit)'}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <span className="font-mono text-base font-bold text-[#0B1F3A]">
                                  {activeContact.phone || (kn ? 'ನೀಡಲಾಗಿಲ್ಲ' : 'Not provided')}
                                </span>
                                {activeContact.phone && (
                                  <>
                                    <a
                                      href={`tel:+91${activeContact.phone}`}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[#0D9488] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0F766E]"
                                    >
                                      <Phone className="h-3 w-3" />
                                      <span>{kn ? 'ಈಗ ಕರೆ ಮಾಡಿ' : 'Call Now'}</span>
                                    </a>
                                    <a
                                      href={`https://wa.me/91${activeContact.phone}?text=${encodeURIComponent(
                                        kn
                                          ? `ನಮಸ್ಕಾರ ${selectedComplaint.reporterName}, ನಿಮ್ಮ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನೀರಿನ ದೂರು (${selectedComplaint.referenceCode}) ಕುರಿತು BWSSB ಅಧಿಕಾರಿಗಳಿಂದ ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ.`
                                          : `Hello ${selectedComplaint.reporterName}, this is regarding your Bangalore South water complaint (${selectedComplaint.referenceCode}) in ${selectedComplaint.localityName}.`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#0D9488] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F766E] hover:bg-[#E6F6F5]"
                                    >
                                      <span>{kn ? 'ವಾಟ್ಸಾಪ್' : 'WhatsApp'}</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => void handleCopyText(activeContact.phone!)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-[#3B526E] hover:border-[#0D9488] cursor-pointer"
                                    >
                                      {copiedPhone === activeContact.phone ? (
                                        <Check className="h-3 w-3 text-[#0F766E]" />
                                      ) : (
                                        <Copy className="h-3 w-3" />
                                      )}
                                    </button>
                                  </>
                                )}
                              </div>
                              {activeContact.altPhone && (
                                <p className="mt-1.5 text-xs text-[#3B526E]">
                                  {kn ? 'ಪರ್ಯಾಯ ಫೋನ್: ' : 'Alt Phone: '}
                                  <a
                                    href={`tel:+91${activeContact.altPhone}`}
                                    className="font-mono font-semibold text-[#0F766E] underline"
                                  >
                                    {activeContact.altPhone}
                                  </a>
                                </p>
                              )}
                            </div>

                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5D7491]">
                                {kn ? 'ಇಮೇಲ್ ವಿಳಾಸ' : 'Email Address'}
                              </p>
                              {activeContact.email ? (
                                <a
                                  href={`mailto:${activeContact.email}?subject=${encodeURIComponent(
                                    `[${selectedComplaint.referenceCode}] BWSSB Follow-up — ${selectedComplaint.localityName}`
                                  )}`}
                                  className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline break-all"
                                >
                                  <Mail className="h-3.5 w-3.5 shrink-0" />
                                  <span>{activeContact.email}</span>
                                </a>
                              ) : (
                                <p className="mt-1 text-xs text-[#5D7491]">
                                  {kn ? 'ನೀಡಲಾಗಿಲ್ಲ' : 'Not provided'}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5D7491]">
                                {kn
                                  ? 'ಸಂಪೂರ್ಣ ಬೀದಿ ವಿಳಾಸ (ಸ್ಥಳ ಪರಿಶೀಲನೆಗಾಗಿ)'
                                  : 'Full Street Address (For Field Inspection)'}
                              </p>
                              <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                <p className="text-sm font-medium text-[#0B1F3A]">
                                  {activeContact.address ||
                                    activeContact.contactInfo ||
                                    (kn ? 'ನೀಡಲಾಗಿಲ್ಲ' : 'Not provided')}
                                </p>
                                {activeContact.address && (
                                  <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                      `${activeContact.address}, ${selectedComplaint.localityName}, Bengaluru, Karnataka`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#A5D1F1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:border-[#0D9488]"
                                  >
                                    <MapPin className="h-3.5 w-3.5 text-[#0F766E]" />
                                    <span>{kn ? 'ಮ್ಯಾಪ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ' : 'Open in Maps'}</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="sm:col-span-2 text-xs text-[#475E7B]">
                            {loadingDetail
                              ? kn
                                ? 'ಸುರಕ್ಷಿತ ನಾಗರಿಕ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...'
                                : 'Fetching encrypted citizen contact details...'
                              : kn
                                ? 'ಈ ಹಿಂದಿನ ದೂರಿಗೆ ಪ್ರತ್ಯೇಕ ಖಾಸಗಿ ಸಂಪರ್ಕ ದಾಖಲೆ ಲಭ್ಯವಿಲ್ಲ.'
                                : 'No separate private contact record was stored for this older entry.'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Issue Metadata & Full Description */}
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                        <div className="rounded-lg border border-slate-200 bg-[#F8FBFD] p-3">
                          <p className="text-[#5D7491]">{kn ? 'ನೀರಿನ ಮೂಲ' : 'Water Source'}</p>
                          <p className="mt-0.5 font-semibold text-[#0B1F3A]">
                            {getLocalizedWaterSource(selectedComplaint.waterSource, lang)}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-[#F8FBFD] p-3">
                          <p className="text-[#5D7491]">
                            {kn ? 'ಬಾಧಿತ ಮನೆಗಳು' : 'Affected Households'}
                          </p>
                          <p className="mt-0.5 font-mono font-bold text-[#0B1F3A]">
                            {selectedComplaint.affectedHouseholds}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-[#F8FBFD] p-3 col-span-2 sm:col-span-1">
                          <p className="text-[#5D7491]">
                            {kn ? 'ಪುರಾವೆ ಟಿಪ್ಪಣಿ' : 'Evidence Note'}
                          </p>
                          <p className="mt-0.5 font-medium text-[#0B1F3A] truncate">
                            {selectedComplaint.evidenceNote ||
                              (kn ? 'ಯಾವುದನ್ನೂ ಸೇರಿಸಲಾಗಿಲ್ಲ' : 'None added')}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wide text-[#5D7491]">
                          {kn ? 'ನಾಗರಿಕರ ವಿವರವಾದ ದೂರು' : 'Detailed Citizen Description'}
                        </h3>
                        <p className="mt-1.5 whitespace-pre-line rounded-xl border border-slate-200 bg-[#F8FBFD] p-4 text-sm leading-relaxed text-[#0B1F3A]">
                          {selectedComplaint.description}
                        </p>
                      </div>
                    </div>

                    {/* Citizen Uploaded Evidence Photos */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wide text-[#5D7491] flex items-center gap-1.5">
                        <ImageIcon className="h-3.5 w-3.5 text-[#0F766E]" />
                        <span>
                          {kn
                            ? `ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋ ಪುರಾವೆಗಳು (${activePhotos.length})`
                            : `Uploaded Evidence Photos (${activePhotos.length})`}
                        </span>
                      </h3>
                      {activePhotos.length > 0 ? (
                        <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {activePhotos.map((photo) => {
                            const gps = parseStoredPhotoGps(photo.fileName);
                            return (
                              <div
                                key={photo.id}
                                className="overflow-hidden rounded-xl border-2 border-[#B7DCF4] bg-[#F4FAFF] transition-all hover:border-[#0D9488]"
                              >
                                <button
                                  type="button"
                                  onClick={() => setLightboxPhoto(photo)}
                                  className="group block w-full text-left cursor-pointer"
                                >
                                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                                    <img
                                      src={photo.dataUrl}
                                      alt={gps ? gps.cleanName : photo.fileName}
                                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                    />
                                    {gps && (
                                      <span className="absolute left-1.5 bottom-1.5 inline-flex items-center gap-0.5 rounded bg-[#0F766E]/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white">
                                        <LocateFixed className="h-2.5 w-2.5" aria-hidden="true" />
                                        <span>{kn ? 'ಜಿಯೋಟ್ಯಾಗ್' : 'Geotagged'}</span>
                                      </span>
                                    )}
                                  </div>
                                  <p className="truncate px-2 pt-1 text-[10px] font-medium text-[#3B526E]">
                                    {gps ? gps.cleanName : photo.fileName}
                                  </p>
                                </button>
                                {gps && (
                                  <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${gps.lat},${gps.lng}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between gap-1 px-2 pb-1.5 pt-0.5 font-mono text-[9.5px] font-semibold text-[#0F766E] hover:underline"
                                  >
                                    <span className="truncate">{gps.formatted}</span>
                                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="mt-1.5 text-xs text-[#5D7491]">
                          {loadingDetail
                            ? kn
                              ? 'ಲಗತ್ತಿಸಿದ ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...'
                              : 'Checking attached evidence photos...'
                            : kn
                              ? 'ಈ ದೂರಿಗೆ ಯಾವುದೇ ಫೋಟೋಗಳನ್ನು ಲಗತ್ತಿಸಲಾಗಿಲ್ಲ.'
                              : 'No uploaded photos attached to this complaint.'}
                        </p>
                      )}
                    </div>

                    {/* Official Status Update & Citizen Resolution Note Form */}
                    <form
                      onSubmit={handleSaveOfficialAction}
                      className="rounded-xl border border-[#B7DCF4] bg-[#F4FAFF] p-5 space-y-4"
                    >
                      <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                        {kn
                          ? 'ಆಡಳಿತಗಾರರ ಕ್ರಮ ಮತ್ತು ಲೈವ್ ಸ್ಥಿತಿ ನವೀಕರಣ'
                          : 'Administrator Action & Live Status Update'}
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="official-status-select"
                            className="block text-xs font-semibold text-[#0B1F3A]"
                          >
                            {kn ? 'ಪರಿಹಾರದ ಸ್ಥಿತಿ' : 'Resolution Status'}
                          </label>
                          <select
                            id="official-status-select"
                            value={draftStatus}
                            onChange={(e) => setDraftStatus(e.target.value as ComplaintStatus)}
                            className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                          >
                            <option value="Pending">{kn ? 'ಬಾಕಿ ಇದೆ' : 'Pending'}</option>
                            <option value="Under Review">
                              {kn
                                ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ (ತಂಡ ನಿಯೋಜಿಸಲಾಗಿದೆ)'
                                : 'Under Review (Field Team Assigned)'}
                            </option>
                            <option value="Resolved">{kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Resolved'}</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="official-notes-input"
                            className="block text-xs font-semibold text-[#0B1F3A]"
                          >
                            {kn
                              ? 'ಆಡಳಿತಗಾರರ ಕ್ರಮ / ಕರೆ ಟಿಪ್ಪಣಿಗಳು (ನಾಗರಿಕರಿಗೆ ಕಾಣಿಸುತ್ತದೆ)'
                              : 'Administrator Action / Call Notes (Visible to Citizen)'}
                          </label>
                          <textarea
                            id="official-notes-input"
                            rows={2}
                            maxLength={500}
                            value={draftNotes}
                            onChange={(e) => setDraftNotes(e.target.value)}
                            placeholder={
                              kn
                                ? 'ಉದಾಹರಣೆ: ನಿವಾಸಿಯೊಂದಿಗೆ ಫೋನ್‌ನಲ್ಲಿ ಮಾತನಾಡಲಾಗಿದೆ; ಸಂಜೆ 4 ಗಂಟೆಗೆ ಪೈಪ್‌ಲೈನ್ ಸ್ವಚ್ಛತೆ ಮತ್ತು ಕ್ಲೋರಿನ್ ಪರೀಕ್ಷೆಗೆ BWSSB ತಂಡವನ್ನು ಕಳುಹಿಸಲಾಗಿದೆ.'
                                : 'Example: Spoke with resident on phone; BWSSB South-2 valve inspector scheduled for 4:00 PM pipeline flushing and residual chlorine test.'
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
                          />
                        </div>
                      </div>
                      {actionError && (
                        <p
                          role="alert"
                          className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                        >
                          {actionError}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="submit"
                          disabled={savingAction}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>
                            {savingAction
                              ? kn
                                ? 'ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ...'
                                : 'Saving Update...'
                              : kn
                                ? 'ಸ್ಥಿತಿ ಉಳಿಸಿ ಮತ್ತು ಟ್ರ್ಯಾಕರ್ ನವೀಕರಿಸಿ'
                                : 'Save Status & Update Tracker'}
                          </span>
                        </button>
                        {actionSuccess && (
                          <p className="text-xs font-semibold text-[#0F766E]">{actionSuccess}</p>
                        )}
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PERMITTED TEAM MEMBER ADMINISTRATORS ONLY */}
        {activeTab === 'team' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="rounded-2xl border border-[#B7DCF4] bg-white p-6 space-y-4 lg:col-span-5 shadow-sm">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#5EEAD4]">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {kn
                      ? 'ತಂಡದ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ ಆಡಳಿತ ಅನುಮತಿ'
                      : 'Team-Members-Only Access Policy'}
                  </h2>
                  <p className="text-xs text-[#475E7B]">
                    {kn
                      ? 'ಬಾಹ್ಯ ಅಧಿಕಾರಿ ಲಾಗಿನ್ ತೆಗೆದುಹಾಕಲಾಗಿದೆ'
                      : 'Official login removed — strict team-only permissions'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#CBE8EE] bg-[#F4FAFF] p-4 text-xs leading-relaxed text-[#3B526E] space-y-2">
                <p className="font-semibold text-[#0B1F3A]">
                  {kn
                    ? 'ಅನುಮತಿ ನಿಯಮ:'
                    : 'Permission Policy:'}
                </p>
                <p>
                  {kn
                    ? 'ಈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಆಡಳಿತಗಾರರ ಲಾಗಿನ್ ಅನುಮತಿಯನ್ನು ಕೇವಲ ಬಲಭಾಗದಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಿರುವ 4 ತಂಡದ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ ಸೀಮಿತಗೊಳಿಸಲಾಗಿದೆ. ಇತರ ಯಾವುದೇ ಇಮೇಲ್ ಅಥವಾ ನಾಗರಿಕ ಖಾತೆಗೆ ಆಡಳಿತ ಪ್ರವೇಶ ಲಭ್ಯವಿರುವುದಿಲ್ಲ.'
                    : 'Administrator login permissions are strictly enforced at the database level for only the 4 project team members listed on the right. No external official accounts or citizens can access private contact details, advisories, or status controls.'}
                </p>
              </div>

              <a
                href="/about.html"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0D9488] bg-[#E6F6F5] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#0D9488] hover:text-white"
              >
                <span>
                  {kn ? 'ನಮ್ಮ ಬಗ್ಗೆ ಪುಟ & ತಂಡದ ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ' : 'Open About Page & Team Profiles'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              {/* Clean Slate Reset Box */}
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2]/70 p-4">
                <div className="flex flex-col gap-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#991B1B] flex items-center gap-1.5">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {kn
                          ? 'ಪೋರ್ಟಲ್ ಇತಿಹಾಸ ಮತ್ತು ಚಟುವಟಿಕೆ ಮರುಹೊಂದಿಸಿ'
                          : 'Reset Portal History & Activity'}
                      </span>
                    </h3>
                    <p className="mt-1 text-xs text-[#7F1D1D]">
                      {kn
                        ? 'ಎಲ್ಲಾ ಪರೀಕ್ಷಾ ದೂರುಗಳು, ಲಾಗಿನ್ ದಾಖಲೆಗಳು, ಸೂಚನೆಗಳು ಮತ್ತು ಪರೀಕ್ಷಾ ವರದಿಗಳನ್ನು ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಅಳಿಸಿ. ನಿಮ್ಮ ತಂಡದ ಫೋಟೋಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.'
                        : 'Wipe all test complaints, login records, advisories, and water observations in one click. Your About page & team photos stay untouched.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPurgeError(null);
                      setPurgeModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{kn ? 'ಎಲ್ಲಾ ದಾಖಲೆ ಅಳಿಸಿ' : 'Clear All History'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#B7DCF4] bg-white p-6 lg:col-span-7 shadow-sm">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#0F766E]" />
                <span>
                  {kn
                    ? 'ಅನುಮತಿ ಪಡೆದ ತಂಡದ ಸದಸ್ಯ ಆಡಳಿತಗಾರರು (4)'
                    : 'Permitted Team Member Administrators (4)'}
                </span>
              </h2>
              <p className="mt-1 text-xs text-[#475E7B]">
                {kn
                  ? 'ಕೆಳಗೆ ಪಟ್ಟಿ ಮಾಡಲಾದ 4 ತಂಡದ ಸದಸ್ಯರ ಖಾತೆಗಳು ಮಾತ್ರ ಆಡಳಿತಗಾರರ ಡೆಸ್ಕ್‌ಗೆ ಲಾಗಿನ್ ಆಗಬಹುದು, ನಾಗರಿಕರ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ನೋಡಬಹುದು ಮತ್ತು ಪೋರ್ಟಲ್ ನಿರ್ವಹಿಸಬಹುದು.'
                  : 'Only these 4 team member accounts have permission to sign in to Administrator Login, view citizen contact details, manage advisories, or edit the About page.'}
              </p>

              <div className="mt-4 divide-y divide-slate-200">
                {teamMembers.map((member) => {
                  const isCurrentUser =
                    (user.email || '').trim().toLowerCase() ===
                    member.email.trim().toLowerCase();
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {member.photoDataUrl ? (
                          <img
                            src={member.photoDataUrl}
                            alt={member.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover object-top"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F6F5] text-[#0F766E]">
                            <Users className="h-5 w-5" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F3A] flex flex-wrap items-center gap-1.5">
                            <span>{member.name}</span>
                            {isCurrentUser && (
                              <span className="rounded bg-[#0B1F3A] px-1.5 py-0.5 text-[10px] font-bold text-[#5EEAD4]">
                                {kn ? 'ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ' : 'Signed In'}
                              </span>
                            )}
                          </p>
                          <p className="font-mono text-xs text-[#0F766E] truncate">
                            {member.email}
                          </p>
                          <p className="text-[11px] text-[#5D7491]">{member.role}</p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#99DFDA] bg-[#E6F6F5] px-2.5 py-1 text-[11px] font-semibold text-[#0F766E]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{kn ? 'ಅನುಮತಿಸಲಾಗಿದೆ' : 'Permitted'}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE ADVISORIES */}
        {activeTab === 'advisories' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <form
              onSubmit={handlePublishAdvisory}
              className="rounded-2xl border border-[#B7DCF4] bg-white p-6 space-y-4 lg:col-span-5 shadow-sm"
            >
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                {kn ? 'ನೇರ ನೀರಿನ ಮುನ್ನೆಚ್ಚರಿಕೆ ಪ್ರಕಟಿಸಿ' : 'Broadcast Live Water Advisory'}
              </h2>
              <p className="text-xs text-[#475E7B]">
                {kn
                  ? 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರದ ನಿವಾಸಿಗಳಿಗೆ ಮುಖಪುಟ ಮತ್ತು ಪ್ರದೇಶ ಅನ್ವೇಷಕದಲ್ಲಿ ತಕ್ಷಣ ಕಾಣಿಸುತ್ತದೆ.'
                  : 'Appears immediately on the Home page and Area Explorer for Bangalore South residents.'}
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  {kn ? 'ಸೂಚನೆಯ ಶೀರ್ಷಿಕೆ *' : 'Advisory Title *'}
                </label>
                <input
                  type="text"
                  required
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  placeholder={
                    kn
                      ? 'ಉದಾ: ಕಾವೇರಿ ಪೈಪ್‌ಲೈನ್ ಸ್ವಚ್ಛತೆ — ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್'
                      : 'e.g., Cauvery Pipeline Flushing — Jayanagar 4th Block'
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F4FAFF] px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A]">
                    {kn ? 'ಪ್ರದೇಶ' : 'Area'}
                  </label>
                  <select
                    value={alertLocalityId}
                    onChange={(e) => setAlertLocalityId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-[#0B1F3A]"
                  >
                    {localities.map((l) => (
                      <option key={l.id} value={l.id}>
                        {getLocalityName(l, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A]">
                    {kn ? 'ತೀವ್ರತೆ' : 'Severity'}
                  </label>
                  <select
                    value={alertSeverity}
                    onChange={(e) =>
                      setAlertSeverity(e.target.value as 'Advisory' | 'Caution' | 'Maintenance')
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-[#0B1F3A]"
                  >
                    <option value="Advisory">{kn ? 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಸೂಚನೆ' : 'Advisory'}</option>
                    <option value="Caution">{kn ? 'ಎಚ್ಚರಿಕೆ' : 'Caution'}</option>
                    <option value="Maintenance">{kn ? 'ನಿರ್ವಹಣೆ' : 'Maintenance'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  {kn ? 'ಸಾರಾಂಶ *' : 'Summary *'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={alertSummary}
                  onChange={(e) => setAlertSummary(e.target.value)}
                  placeholder={
                    kn
                      ? 'ನೀರಿನ ಪೂರೈಕೆ ಅಥವಾ ಗುಣಮಟ್ಟದ ಸೂಚನೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ವಿವರಿಸಿ...'
                      : 'Explain the water supply or quality notice clearly...'
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F4FAFF] p-2.5 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  {kn ? 'ನಾಗರಿಕರಿಗೆ ಮುನ್ನೆಚ್ಚರಿಕೆ *' : 'Citizen Precaution *'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={alertPrecaution}
                  onChange={(e) => setAlertPrecaution(e.target.value)}
                  placeholder={
                    kn
                      ? 'ಉದಾ: ಕುಡಿಯುವ ನೀರನ್ನು 10 ನಿಮಿಷ ಕುದಿಸಿ ಅಥವಾ ಸಂಗ್ರಹಿಸುವ ಮೊದಲು 2 ನಿಮಿಷ ನಲ್ಲಿ ಹರಿಯಬಿಡಿ.'
                      : 'e.g., Boil drinking water for 10 minutes or flush tap for 2 minutes before storing.'
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F4FAFF] p-2.5 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={publishingAlert}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132E52] disabled:opacity-60 cursor-pointer"
              >
                <Bell className="h-4 w-4 text-[#5EEAD4]" />
                <span>
                  {publishingAlert
                    ? kn
                      ? 'ಪ್ರಕಟಿಸಲಾಗುತ್ತಿದೆ...'
                      : 'Publishing...'
                    : kn
                      ? 'ನೇರ ಮುನ್ನೆಚ್ಚರಿಕೆ ಪ್ರಕಟಿಸಿ'
                      : 'Publish Live Advisory'}
                </span>
              </button>

              {alertFeedback && (
                <p className="rounded-lg bg-[#E6F6F5] p-3 text-xs font-medium text-[#0F766E]">
                  {alertFeedback}
                </p>
              )}
            </form>

            <div className="rounded-2xl border border-[#B7DCF4] bg-white p-6 lg:col-span-7 shadow-sm">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                {kn
                  ? `ಪ್ರಸ್ತುತ ಸಕ್ರಿಯ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು (${advisories.length})`
                  : `Currently Active Advisories (${advisories.length})`}
              </h2>
              {advisories.length === 0 ? (
                <p className="mt-4 text-sm text-[#475E7B]">
                  {kn
                    ? 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸಕ್ರಿಯ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳಿಲ್ಲ. ನಿರ್ವಹಣೆ ಅಥವಾ ನೀರು ಕುದಿಸುವ ಸೂಚನೆ ಅಗತ್ಯವಿದ್ದರೆ ಎಡಭಾಗದಿಂದ ಪ್ರಕಟಿಸಿ.'
                    : 'No active advisories right now. Publish one on the left if maintenance or a boil advisory is needed.'}
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {advisories.map((al) => (
                    <div
                      key={al.id}
                      className="rounded-xl border border-slate-200 bg-[#F8FBFD] p-4 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <AlertTriangle className="h-3.5 w-3.5 text-[#B45309]" />
                          <span className="text-[#B45309]">{severityLabel(al.severity)}</span>
                          <span className="text-[#5D7491]">
                            · {localizedLocality(al.localityId, al.localityName)}
                          </span>
                        </div>
                        <p className="mt-1 font-display text-sm font-bold text-[#0B1F3A]">
                          {al.title}
                        </p>
                        <p className="mt-1 text-xs text-[#3B526E]">{al.summary}</p>
                        <p className="mt-1 text-xs font-medium text-[#0F766E]">
                          {kn ? 'ಮುನ್ನೆಚ್ಚರಿಕೆ: ' : 'Precaution: '}
                          {al.precaution}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deactivateAdvisory(al.id)}
                        className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:border-[#0D9488] cursor-pointer"
                      >
                        {kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ' : 'Mark Resolved'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Clear All History & Activity Confirmation Modal */}
      {purgeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!purgingHistory) setPurgeModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#FCA5A5] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#FEF2F2] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B91C1C] text-white">
                  <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#991B1B]">
                    {kn
                      ? 'ಎಲ್ಲಾ ಹಿಂದಿನ ದೂರುಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ಅಳಿಸಿ'
                      : 'Delete All Previous Complaints & Activity'}
                  </h2>
                  <p className="text-[11px] font-medium text-[#7F1D1D]">
                    {kn
                      ? 'ಈ ಕ್ರಿಯೆಯನ್ನು ಹಿಂಪಡೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ'
                      : 'This action permanently clears stored portal records'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={purgingHistory}
                onClick={() => setPurgeModalOpen(false)}
                aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Close'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#7F1D1D] hover:bg-white/70 disabled:opacity-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm leading-relaxed text-[#3B526E]">
                {kn
                  ? 'ಕೆಳಗಿನ ಎಲ್ಲಾ ಹಿಂದಿನ ಪೋರ್ಟಲ್ ದಾಖಲೆಗಳನ್ನು ಫೈರ್‌ಬೇಸ್ ಡೇಟಾಬೇಸ್‌ನಿಂದ ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲಾಗುತ್ತದೆ:'
                  : 'The following previous records will be permanently erased from the Firebase database:'}
              </p>

              <ul className="space-y-2 rounded-xl border border-slate-200 bg-[#F8FBFD] p-3.5 text-xs text-[#0B1F3A]">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                  <span>
                    {kn
                      ? `ಎಲ್ಲಾ ಹಿಂದಿನ ನಾಗರಿಕ ದೂರುಗಳು (${complaints.length}), ಖಾಸಗಿ ಫೋನ್/ವಿಳಾಸ ದಾಖಲೆಗಳು ಮತ್ತು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋಗಳು`
                      : `All previous citizen complaints (${complaints.length}), private phone/address records, and uploaded evidence photos`}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                  <span>
                    {kn
                      ? 'ಬಳಕೆದಾರರ ಲಾಗಿನ್ ಪ್ರೊಫೈಲ್ ಇತಿಹಾಸ ಮತ್ತು ಹಳೆಯ ದಾಖಲೆಗಳು'
                      : 'Stored user login profile history and legacy registry records'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                  <span>
                    {kn
                      ? `ಎಲ್ಲಾ ಹಿಂದಿನ ನೀರಿನ ಮುನ್ನೆಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು (${advisories.length} ಸಕ್ರಿಯ + ಹಿಂದಿನವು) ಮತ್ತು ನೀರಿನ ಗುಣಮಟ್ಟದ ಪರೀಕ್ಷಾ ದಾಖಲೆಗಳು (${observations.length})`
                      : `All live & historical water advisories (${advisories.length} active + past) and water quality observations (${observations.length})`}
                  </span>
                </li>
              </ul>

              <div className="flex items-start gap-2 rounded-xl border border-[#99DFDA] bg-[#E6F6F5] p-3 text-xs text-[#0F766E]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {kn
                    ? "ಸುರಕ್ಷಿತ: ನಿಮ್ಮ 'ನಮ್ಮ ಬಗ್ಗೆ' ಪುಟದ ವಿವರ ಮತ್ತು 4 ತಂಡದ ಸದಸ್ಯರ ಫೋಟೋಗಳನ್ನು ಅಳಿಸಲಾಗುವುದಿಲ್ಲ."
                    : 'Protected: Your About page text and all 4 team member photos will NOT be deleted.'}
                </span>
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-[#0B1F3A] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={purgeSignOutAfter}
                  disabled={purgingHistory}
                  onChange={(e) => setPurgeSignOutAfter(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                />
                <span>
                  {kn
                    ? 'ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿದ ನಂತರ ಪ್ರಸ್ತುತ ಆಡಳಿತಗಾರರ ಲಾಗಿನ್ ಸೆಷನ್‌ನಿಂದ ಸೈನ್ ಔಟ್ ಆಗಿ'
                    : 'Also sign out this administrator login session after clearing'}
                </span>
              </label>

              {purgeError && (
                <p role="alert" className="rounded-lg bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#B91C1C]">
                  {purgeError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={purgingHistory}
                  onClick={() => setPurgeModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#3B526E] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  {kn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={purgingHistory}
                  onClick={() => void handleConfirmPurgeAll()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60 cursor-pointer"
                >
                  {purgingHistory ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>
                        {kn ? 'ಹಿಂದಿನ ದಾಖಲೆಗಳನ್ನು ಅಳಿಸಲಾಗುತ್ತಿದೆ...' : 'Deleting previous records...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {kn ? 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ' : 'Confirm & Delete Everything'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo Evidence Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full overflow-hidden rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="text-xs font-semibold text-[#0B1F3A] truncate">
                {lightboxPhoto.fileName}
              </p>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Close'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475E7B] hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightboxPhoto.dataUrl}
              alt={lightboxPhoto.fileName}
              className="max-h-[75vh] w-full object-contain bg-slate-950"
            />
          </div>
        </div>
      )}
    </div>
  );
};
