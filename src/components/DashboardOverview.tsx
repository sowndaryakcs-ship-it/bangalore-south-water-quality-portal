import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  LocalityWaterData,
  getLocalityName,
  getStatusMeta,
} from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';

interface DashboardOverviewProps {
  localities: LocalityWaterData[];
  reportedIssuesCount: number;
  liveObservationsCount: number;
  selectedLocalityId: string;
  onSelectLocality: (localityId: string) => void;
}

type MetricKey = 'tds' | 'ph' | 'turbidity' | 'residualChlorine';

const METRIC_META: Record<
  MetricKey,
  {
    unit: string;
    maxScale: number;
    limitValue: number;
    format: (v: number) => string;
  }
> = {
  tds: { unit: 'mg/L', maxScale: 1000, limitValue: 500, format: (v) => `${v}` },
  ph: { unit: 'pH', maxScale: 9.5, limitValue: 8.5, format: (v) => v.toFixed(1) },
  turbidity: { unit: 'NTU', maxScale: 5.0, limitValue: 1.0, format: (v) => v.toFixed(1) },
  residualChlorine: { unit: 'mg/L', maxScale: 0.5, limitValue: 0.2, format: (v) => v.toFixed(2) },
};

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  localities,
  reportedIssuesCount,
  liveObservationsCount,
  selectedLocalityId,
  onSelectLocality,
}) => {
  const { lang, t } = useLanguage();
  const [activeMetric, setActiveMetric] = useState<MetricKey>('tds');

  const safeCount = localities.filter((l) => l.status === 'safe').length;
  const attentionTotalCount = localities.filter(
    (l) => l.status === 'moderate' || l.status === 'attention'
  ).length;
  const highAttentionCount = localities.filter((l) => l.status === 'attention').length;

  const metricMeta = METRIC_META[activeMetric];
  const metricStrings = t.dashboard.metrics[activeMetric];
  const sortedLocalities = [...localities].sort((a, b) => b[activeMetric] - a[activeMetric]);
  const limitPercent = Math.min(100, (metricMeta.limitValue / metricMeta.maxScale) * 100);

  const stats = [
    {
      label: t.dashboard.areasMonitored,
      value: localities.length,
      unit: t.dashboard.areasMonitoredUnit,
      note: t.dashboard.areasMonitoredNote,
      accentClass: 'text-[#0B1F3A]',
    },
    {
      label: t.dashboard.safeAreas,
      value: safeCount,
      unit: `${t.dashboard.safeAreasUnitPrefix} ${localities.length}`,
      note: t.dashboard.safeAreasNote,
      accentClass: 'text-[#0F766E]',
    },
    {
      label: t.dashboard.attentionAreas,
      value: attentionTotalCount,
      unit: `${highAttentionCount} ${t.dashboard.attentionAreasHighSuffix}`,
      note: t.dashboard.attentionAreasNote,
      accentClass: 'text-[#B45309]',
    },
    {
      label: t.dashboard.reportedIssues,
      value: reportedIssuesCount,
      unit: t.dashboard.reportedIssuesUnit,
      note: `${t.dashboard.reportedIssuesNotePrefix} ${liveObservationsCount} ${t.dashboard.reportedIssuesObsSuffix}`,
      accentClass: 'text-[#0B1F3A]',
    },
  ];

  return (
    <section
      aria-labelledby="dashboard-overview-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">{t.dashboard.kicker}</p>
          <h2
            id="dashboard-overview-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]"
          >
            {t.dashboard.heading}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475E7B]">{t.dashboard.syncNote}</p>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200/80 bg-white p-6 transition-all duration-150 hover:border-[#0D9488]/45 hover:-translate-y-0.5"
          >
            <p className="text-sm font-medium text-[#475E7B]">{stat.label}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={`font-mono text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums ${stat.accentClass}`}
              >
                {stat.value}
              </span>
              <span className="text-xs font-medium text-[#647B96]">{stat.unit}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#5D7491]">{stat.note}</p>
          </div>
        ))}
      </div>

      {/* Interactive Comparative Bar Chart */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A]">
              {t.dashboard.chartTitle}
            </h3>
            <p className="mt-1 text-sm text-[#475E7B]">
              {t.dashboard.chartSubtitlePrefix} {metricStrings.label.toLowerCase()}{' '}
              {t.dashboard.chartSubtitleSuffix}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.dashboard.chartTitle}
            className="flex flex-wrap items-center gap-1 rounded-xl bg-[#EEF5FA] p-1"
          >
            {(Object.keys(METRIC_META) as MetricKey[]).map((key) => {
              const isSelected = activeMetric === key;
              return (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveMetric(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#0B1F3A] shadow-xs font-semibold'
                      : 'text-[#475E7B] hover:text-[#0B1F3A]'
                  }`}
                >
                  {t.dashboard.metrics[key].short}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-3 text-xs text-[#475E7B]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-medium text-[#0B1F3A]">{metricStrings.limit}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>{t.dashboard.bisRef}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#0D9488]" aria-hidden="true" />
              {t.dashboard.safeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706]" aria-hidden="true" />
              {t.dashboard.moderateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#DC2626]" aria-hidden="true" />
              {t.dashboard.attentionLabel}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-2.5 md:grid-cols-2">
          {sortedLocalities.map((loc) => {
            const val = loc[activeMetric];
            const widthPct = Math.min(100, Math.max(4, (val / metricMeta.maxScale) * 100));
            const statusMeta = getStatusMeta(loc.status, t);
            const isSelected = loc.id === selectedLocalityId;

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocality(loc.id)}
                className={`group flex flex-col gap-1.5 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  isSelected ? 'bg-[#EEF9FB]' : 'hover:bg-[#F4F9FC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#0B1F3A] group-hover:text-[#0F766E] truncate">
                    <span className="truncate">{getLocalityName(loc, lang)}</span>
                    <span className="text-xs font-normal text-[#647B96] shrink-0">
                      {t.explorer.clusterLabels[loc.cluster]}
                    </span>
                    {loc.isLiveOverride && (
                      <span className="rounded bg-[#E6F6F5] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E] shrink-0">
                        {t.dashboard.liveTag}
                      </span>
                    )}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 text-[#0D9488] shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-semibold text-[#0B1F3A] tabular-nums shrink-0">
                    {metricMeta.format(val)}{' '}
                    <span className="font-normal text-[#647B96]">{metricMeta.unit}</span>
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#E8F2F9]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: statusMeta.markerFill,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    title={metricStrings.limit}
                    className="absolute top-0 bottom-0 w-0.5 bg-[#0B1F3A]/50"
                    style={{ left: `${limitPercent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
