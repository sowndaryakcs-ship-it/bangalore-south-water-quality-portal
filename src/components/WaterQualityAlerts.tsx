import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  Wrench,
  Info,
  ArrowRight,
  Plus,
  X,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { LiveAdvisory, LocalityWaterData, getLocalityName } from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';

interface WaterQualityAlertsProps {
  alerts: LiveAdvisory[];
  localities: LocalityWaterData[];
  onCheckAffectedArea: (localityId: string) => void;
}

type SeverityFilter = 'All' | LiveAdvisory['severity'];

export const WaterQualityAlerts: React.FC<WaterQualityAlertsProps> = ({
  alerts,
  localities,
  onCheckAffectedArea,
}) => {
  const { lang, t } = useLanguage();
  const { isAdmin, publishAdvisory, deactivateAdvisory } = useFirebasePortal();

  const [filter, setFilter] = useState<SeverityFilter>('All');
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [title, setTitle] = useState('');
  const [localityId, setLocalityId] = useState(localities[0]?.id || 'jayanagar');
  const [severity, setSeverity] = useState<LiveAdvisory['severity']>('Advisory');
  const [summary, setSummary] = useState('');
  const [precaution, setPrecaution] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleAlerts =
    filter === 'All' ? alerts : alerts.filter((a) => a.severity === filter);

  const severityLabel = (sev: LiveAdvisory['severity']) => {
    if (sev === 'Advisory') return t.alerts.filterAdvisory;
    if (sev === 'Caution') return t.alerts.filterCaution;
    return t.alerts.filterMaintenance;
  };

  const severityMeta = (sev: LiveAdvisory['severity']) => {
    switch (sev) {
      case 'Advisory':
        return {
          icon: <AlertTriangle className="h-4.5 w-4.5 text-[#B91C1C]" aria-hidden="true" />,
          labelColor: 'text-[#B91C1C]',
        };
      case 'Caution':
        return {
          icon: <Bell className="h-4.5 w-4.5 text-[#B45309]" aria-hidden="true" />,
          labelColor: 'text-[#B45309]',
        };
      case 'Maintenance':
        return {
          icon: <Wrench className="h-4.5 w-4.5 text-[#0F766E]" aria-hidden="true" />,
          labelColor: 'text-[#0F766E]',
        };
    }
  };

  const filterButtons: { key: SeverityFilter; label: string }[] = [
    { key: 'All', label: t.alerts.filterAll },
    { key: 'Advisory', label: t.alerts.filterAdvisory },
    { key: 'Caution', label: t.alerts.filterCaution },
    { key: 'Maintenance', label: t.alerts.filterMaintenance },
  ];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5 || summary.trim().length < 10 || precaution.trim().length < 10) {
      setFormError(
        lang === 'kn'
          ? 'ದಯವಿಟ್ಟು ಶೀರ್ಷಿಕೆ (ಕನಿಷ್ಠ 5 ಅಕ್ಷರಗಳು), ಸಾರಾಂಶ (10+ ಅಕ್ಷರಗಳು) ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆ (10+ ಅಕ್ಷರಗಳು) ನಮೂದಿಸಿ.'
          : 'Please provide a headline (5+ chars), summary (10+ chars), and precaution (10+ chars).'
      );
      return;
    }
    const loc = localities.find((l) => l.id === localityId) || localities[0];
    setSubmitting(true);
    setFormError(null);
    try {
      await publishAdvisory({
        title: title.trim(),
        localityId: loc.id,
        localityName: loc.name,
        severity,
        summary: summary.trim(),
        precaution: precaution.trim(),
      });
      setTitle('');
      setSummary('');
      setPrecaution('');
      setShowPublishForm(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : lang === 'kn'
            ? 'ಸೂಚನೆಯನ್ನು ಪ್ರಕಟಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Unable to publish advisory.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getLocalizedArea = (locId: string, fallbackName: string) => {
    const loc = localities.find((l) => l.id === locId);
    return loc ? getLocalityName(loc, lang) : fallbackName;
  };

  const formatTimestamp = (ms: number) =>
    new Date(ms).toLocaleString(lang === 'kn' ? 'kn-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <section
      aria-labelledby="alerts-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0F766E]">{t.alerts.kicker}</p>
          <h2
            id="alerts-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]"
          >
            {t.alerts.heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#475E7B]">{t.alerts.intro}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
          <div
            role="group"
            aria-label={t.alerts.heading}
            className="flex flex-wrap items-center gap-1 rounded-xl bg-white border border-slate-200/80 p-1"
          >
            {filterButtons.map((item) => {
              const isSelected = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B1F3A] text-white shadow-xs font-semibold'
                      : 'text-[#475E7B] hover:text-[#0B1F3A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowPublishForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap cursor-pointer"
            >
              {showPublishForm ? (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.alerts.adminCancelBtn}</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.alerts.adminPublishBtn}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2.5 text-xs text-[#475E7B]">
        <Info className="h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
        <span>{t.alerts.liveSyncNote}</span>
      </div>

      {/* Admin Live Advisory Broadcast Drawer */}
      {isAdmin && showPublishForm && (
        <form
          onSubmit={handlePublish}
          className="mt-6 rounded-2xl border border-[#BFE8EE] bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
            <ShieldCheck className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
            <span>{t.alerts.adminFormTitle}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                {t.alerts.adminLocalityLabel}
              </label>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A]"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {getLocalityName(loc, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                {t.alerts.adminSeverityLabel}
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as LiveAdvisory['severity'])}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A]"
              >
                <option value="Advisory">{t.alerts.filterAdvisory}</option>
                <option value="Caution">{t.alerts.filterCaution}</option>
                <option value="Maintenance">{t.alerts.filterMaintenance}</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                {t.alerts.adminAlertTitleLabel}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.alerts.adminAlertTitlePlaceholder}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                {t.alerts.adminSummaryLabel}
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={t.alerts.adminSummaryPlaceholder}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] p-3 text-sm text-[#0B1F3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                {t.alerts.adminPrecautionLabel}
              </label>
              <textarea
                rows={2}
                value={precaution}
                onChange={(e) => setPrecaution(e.target.value)}
                placeholder={t.alerts.adminPrecautionPlaceholder}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] p-3 text-sm text-[#0B1F3A]"
              />
            </div>
          </div>

          {formError && <p className="text-xs font-medium text-[#B91C1C]">{formError}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132E52] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? '...' : t.alerts.adminSubmitBtn}
            </button>
          </div>
        </form>
      )}

      {visibleAlerts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleAlerts.map((alert) => {
            const meta = severityMeta(alert.severity);
            const locObj = localities.find((l) => l.id === alert.localityId);
            const localizedName = getLocalizedArea(alert.localityId, alert.localityName);

            return (
              <article
                key={alert.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 transition-all duration-150 hover:border-[#0D9488]/45 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {meta.icon}
                      <span className={`font-semibold ${meta.labelColor}`}>
                        {severityLabel(alert.severity)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-medium text-[#0B1F3A]">{localizedName}</span>
                      {locObj && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-[#5D7491]">
                            {t.explorer.clusterLabels[locObj.cluster]}
                          </span>
                        </>
                      )}
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void deactivateAdvisory(alert.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-[#475E7B] hover:border-[#0D9488] hover:text-[#0F766E] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>{t.alerts.adminDeactivateBtn}</span>
                      </button>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-[#0B1F3A]">
                    {alert.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#3B526E]">{alert.summary}</p>

                  <p className="mt-3 text-xs leading-relaxed text-[#475E7B]">
                    <span className="font-semibold text-[#0B1F3A]">
                      {t.alerts.precautionLabel}
                    </span>{' '}
                    {alert.precaution}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
                  <span className="font-mono text-[#5D7491] tabular-nums">
                    {t.alerts.publishedPrefix} {formatTimestamp(alert.createdAtMs)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCheckAffectedArea(alert.localityId)}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] transition-colors hover:text-[#0B1F3A] cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {t.alerts.inspectButtonPrefix} {localizedName}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white px-6 py-10 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#0D9488]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-base font-bold text-[#0B1F3A]">
            {t.alerts.emptyTitle}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#475E7B]">{t.alerts.emptyBody}</p>
        </div>
      )}
    </section>
  );
};
