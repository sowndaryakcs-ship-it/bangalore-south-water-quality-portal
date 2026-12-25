export type Language = 'en' | 'kn';

export interface LocalizedText {
  en: string;
  kn: string;
}

export function pickText(text: LocalizedText, lang: Language): string {
  return text[lang];
}

export interface UIStrings {
  brandTitle: string;
  tagline: string;
  regionTag: string;
  nav: {
    home: string;
    explorer: string;
    awareness: string;
    complaint: string;
    about: string;
    viewing: string;
    openMenu: string;
    closeMenu: string;
    backToHome: string;
    signIn: string;
    signOut: string;
    adminBadge: string;
    signingIn: string;
  };
  hero: {
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    searchNoMatchPrefix: string;
    searchNoMatchHint: string;
    matchingLocalities: string;
    southLocalities: string;
    liveOrBaselineTag: string;
    quickLookup: string;
    openExplorerLink: string;
    captionTitle: string;
    captionStat1: string;
    captionStat2: string;
    captionStat3: string;
    noFilterMatch: string;
    weatherLabel: string;
    weatherTemp: string;
    weatherHumidity: string;
    weatherRainToday: string;
    weatherRunoffLabel: string;
    runoffLow: string;
    runoffModerate: string;
    runoffHigh: string;
    weatherUpdated: string;
  };
  dashboard: {
    kicker: string;
    heading: string;
    syncNote: string;
    areasMonitored: string;
    areasMonitoredUnit: string;
    areasMonitoredNote: string;
    safeAreas: string;
    safeAreasUnitPrefix: string;
    safeAreasNote: string;
    attentionAreas: string;
    attentionAreasHighSuffix: string;
    attentionAreasNote: string;
    reportedIssues: string;
    reportedIssuesUnit: string;
    reportedIssuesNotePrefix: string;
    reportedIssuesObsSuffix: string;
    chartTitle: string;
    chartSubtitlePrefix: string;
    chartSubtitleSuffix: string;
    bisRef: string;
    safeLabel: string;
    moderateLabel: string;
    attentionLabel: string;
    liveTag: string;
    openInExplorer: string;
    metrics: {
      tds: { label: string; short: string; limit: string };
      ph: { label: string; short: string; limit: string };
      turbidity: { label: string; short: string; limit: string };
      residualChlorine: { label: string; short: string; limit: string };
    };
  };
  seasonalKnowledge: {
    kicker: string;
    heading: string;
    intro: string;
    studyBadge: string;
    viewPaperLink: string;
    stat1Label: string;
    stat1Detail: string;
    stat2Label: string;
    stat2Detail: string;
    stat3Label: string;
    stat3Detail: string;
    stat4Label: string;
    stat4Detail: string;
    seasonPrompt: string;
    keyTakeawayTitle: string;
    citizenActionTitle: string;
    parameterShiftTitle: string;
    nitrateAlertTitle: string;
    nitrateAlertBody: string;
    anovaTableHeading: string;
    anovaTableSub: string;
    colParameter: string;
    colFStat: string;
    colPValue: string;
    colSeasonalImpact: string;
    colCitizenMeaning: string;
    significantTag: string;
    persistentTag: string;
    citationNote: string;
  };
  alerts: {
    kicker: string;
    heading: string;
    intro: string;
    filterAll: string;
    filterAdvisory: string;
    filterCaution: string;
    filterMaintenance: string;
    liveSyncNote: string;
    precautionLabel: string;
    publishedPrefix: string;
    inspectButtonPrefix: string;
    emptyTitle: string;
    emptyBody: string;
    adminPublishBtn: string;
    adminCancelBtn: string;
    adminFormTitle: string;
    adminAlertTitleLabel: string;
    adminAlertTitlePlaceholder: string;
    adminLocalityLabel: string;
    adminSeverityLabel: string;
    adminSummaryLabel: string;
    adminSummaryPlaceholder: string;
    adminPrecautionLabel: string;
    adminPrecautionPlaceholder: string;
    adminSubmitBtn: string;
    adminDeactivateBtn: string;
  };
  awarenessPage: {
    kicker: string;
    heading: string;
    intro: string;
  };
  quickPortalCards: {
    heading: string;
    sub: string;
    explorerTitle: string;
    explorerDesc: string;
    explorerCta: string;
    awarenessTitle: string;
    awarenessDesc: string;
    awarenessCta: string;
    complaintTitle: string;
    complaintDesc: string;
    complaintCta: string;
    aboutTitle: string;
    aboutDesc: string;
    aboutCta: string;
  };
  explorer: {
    pageKicker: string;
    pageHeading: string;
    pageIntro: string;
    sourceBannerLiveStrong: string;
    sourceBannerLiveRest: string;
    sourceBannerBaseStrong: string;
    sourceBannerBaseRest: string;
    geoPromptTitle: string;
    geoPromptBody: string;
    geoAllowBtn: string;
    geoDismissBtn: string;
    geoDetectBtn: string;
    geoDetectingBtn: string;
    geoDetectedPrefix: string;
    geoDistanceSuffix: string;
    geoOutsideNote: string;
    geoDeniedMsg: string;
    geoUnavailableMsg: string;
    geoUnsupportedMsg: string;
    geoRetryBtn: string;
    geoMapTag: string;
    selectLocalityLabel: string;
    compareLocalityLabel: string;
    compareNone: string;
    filterPlaceholder: string;
    noLocalitiesFound: string;
    filterAll: string;
    filterSafe: string;
    filterModerate: string;
    filterAttention: string;
    atlasTitle: string;
    atlasMeta: string;
    legendTitle: string;
    legendSafe: string;
    legendModerate: string;
    legendAttention: string;
    clickMarkerHint: string;
    mapScale: string;
    clusterLabels: {
      'Core South': string;
      'Central-South': string;
      'South-East Corridor': string;
      'Outer South': string;
    };
    pinPrefix: string;
    supplyMixLabel: string;
    guidanceLabel: string;
    bbmpRefLabel: string;
    dataSourceLiveBadge: string;
    dataSourceBaseBadge: string;
    complaintForLocality: string;
    scrollToDetails: string;
    logReadingCta: string;
    trendTitle: string;
    trendSub: string;
    currentReadingPrefix: string;
    bisLimitLine: string;
    hoverPointHint: string;
    paramRangePrefix: string;
    shadedZoneNote: string;
    compareHeading: string;
    compareSub: string;
    statusWithin: string;
    statusBorderline: string;
    statusExceeds: string;
    statusBelowMin: string;
    obsPanelTitle: string;
    obsPanelSub: string;
    obsSignInPrompt: string;
    obsObserverName: string;
    obsWaterSource: string;
    obsNotesLabel: string;
    obsNotesPlaceholder: string;
    obsSubmitBtn: string;
    obsSubmitting: string;
    obsSuccessMsg: string;
    obsFeedTitle: string;
    obsFeedEmpty: string;
    obsDeleteBtn: string;
    params: {
      ph: { name: string; target: string; range: string; desc: string };
      tds: { name: string; target: string; range: string; desc: string };
      turbidity: { name: string; target: string; range: string; desc: string };
      chlorine: { name: string; target: string; range: string; desc: string };
    };
  };
  complaint: {
    kicker: string;
    heading: string;
    intro: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    successHeading: string;
    successSubBefore: string;
    successSubAfter: string;
    refIdLabel: string;
    localityLabel: string;
    categoryLabel: string;
    urgencyLabel: string;
    waterSourceLabel: string;
    householdsLabel: string;
    evidenceLabel: string;
    descriptionLabel: string;
    contactLabel: string;
    contactPrivateHint: string;
    liveSyncedNote: string;
    submitAnother: string;
    copyRef: string;
    copiedRef: string;
    formNameLabel: string;
    formNamePlaceholder: string;
    formNameHint: string;
    formPhoneLabel: string;
    formPhonePlaceholder: string;
    formAltPhoneLabel: string;
    formAltPhonePlaceholder: string;
    formEmailLabel: string;
    formEmailPlaceholder: string;
    formAddressLabel: string;
    formHouseFlatLabel: string;
    formHouseFlatPlaceholder: string;
    formStreetLabel: string;
    formStreetPlaceholder: string;
    formLocalityLabel: string;
    formPinCodeLabel: string;
    formPinCodePlaceholder: string;
    formCategoryLabel: string;
    formOtherCategoryLabel: string;
    formOtherCategoryPlaceholder: string;
    routedDepartmentLabel: string;
    routedDepartmentHint: string;
    formUrgencyLabel: string;
    urgencyOptions: { low: string; medium: string; high: string };
    formSourceLabel: string;
    sourceOptions: { cauvery: string; borewell: string; tanker: string; mixed: string };
    formHouseholdsLabel: string;
    formHouseholdsHint: string;
    formDescLabel: string;
    formDescPlaceholder: string;
    wordsLabel: string;
    minWordsRequired: string;
    wordsRemainingSuffix: string;
    minWordsMetLabel: string;
    formEvidenceLabel: string;
    formEvidencePlaceholder: string;
    formPhotoAttachBtn: string;
    formPhotoHint: string;
    formPhotoDropTitle: string;
    formPhotoSlotLabel: string;
    formPhotoLimitNotice: string;
    formPhotoRemoveAria: string;
    receiptPhotosLabel: string;
    receiptDepartmentLabel: string;
    receiptTalukDistrictLabel: string;
    forwardOfficialBtn: string;
    charsLabel: string;
    formContactLabel: string;
    optionalTag: string;
    formContactPlaceholder: string;
    privacyHint: string;
    submitBtn: string;
    submittingBtn: string;
    recentHeading: string;
    shownSuffix: string;
    recentIntro: string;
    searchRefPlaceholder: string;
    myComplaintsToggle: string;
    statusAll: string;
    statusPending: string;
    statusUnderReview: string;
    statusResolved: string;
    reportedByPrefix: string;
    householdsAffectedSuffix: string;
    filterAllLocalities: string;
    noFilteredReports: string;
    adminNotesLabel: string;
    adminPanelTitle: string;
    adminStatusLabel: string;
    adminNotesPlaceholder: string;
    adminSaveBtn: string;
    adminSavingBtn: string;
    adminViewContactBtn: string;
    adminNoContact: string;
    officialsKicker: string;
    officialsHeading: string;
    officialsIntro: string;
    officialsPaperBadge: string;
    officialsPaperLink: string;
    officialsHelplineLabel: string;
    officialsAltPhoneLabel: string;
    officialsEmailLabel: string;
    officialsAddressLabel: string;
    officialsHoursLabel: string;
    officialsWhenLabel: string;
    officialsVisitPortalBtn: string;
    errors: {
      name: string;
      phone: string;
      altPhone: string;
      email: string;
      houseFlat: string;
      street: string;
      locality: string;
      pinCode: string;
      category: string;
      otherCategory: string;
      households: string;
      description: string;
      contact: string;
    };
  };
  waterUsage: {
    kicker: string;
    heading: string;
    intro: string;
    benchmarkTitle: string;
    benchmarkSub: string;
    wastageTitle: string;
    wastageSub: string;
    ooruResearchKicker: string;
    ooruResearchHeading: string;
    ooruResearchBody1: string;
    ooruResearchBody2: string;
    ooruResearchLink: string;
  };
  about: {
    kicker: string;
    heading: string;
    intro: string;
    tipsTitle: string;
    labFallbackTitle: string;
    labFallbackSub: string;
    paramsHeading: string;
    paramsSub: string;
    tableParam: string;
    tableIsLimit: string;
    tableWhoLimit: string;
    tableMeaning: string;
    tableSign: string;
    stakeholdersKicker: string;
    stakeholdersHeading: string;
    stakeholdersIntro: string;
    researchKicker: string;
    researchHeading: string;
    researchBody1: string;
    researchBody2: string;
    projectKicker: string;
    projectHeading: string;
    projectBody1: string;
    projectBody2: string;
    viewSynopsisLink: string;
    teamHeading: string;
    institutionLine: string;
  };
  aboutEditor: {
    kicker: string;
    defaultTitle: string;
    editModeBtn: string;
    previewModeBtn: string;
    saveBtn: string;
    savedNotice: string;
    clearAllBtn: string;
    aboutSectionHeading: string;
    aboutTitleLabel: string;
    aboutTitlePlaceholder: string;
    aboutBodyLabel: string;
    aboutBodyPlaceholder: string;
    emptyAboutHint: string;
    teamSectionHeading: string;
    teamSectionSub: string;
    memberLabel: string;
    uploadPhotoBtn: string;
    changePhotoBtn: string;
    removePhotoBtn: string;
    photoSlotHint: string;
    nameLabel: string;
    namePlaceholder: string;
    roleLabel: string;
    rolePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    noContactSet: string;
    localSaveHint: string;
  };
  locationBar: {
    promptTitle: string;
    promptBody: string;
    allowBtn: string;
    enterStreetBtn: string;
    detectingText: string;
    yourLocationLabel: string;
    stationLabel: string;
    switchAreaLabel: string;
    pinpointBtn: string;
    redetectBtn: string;
    networkBtn: string;
    inactiveHint: string;
    pinInputPlaceholder: string;
    pinApplyBtn: string;
  };
  locationSpotlight: {
    kicker: string;
    heading: string;
    matchedStationPrefix: string;
    tailoredAwarenessLabel: string;
    localAlertsLabel: string;
    localComplaintsLabel: string;
    localReadingsLabel: string;
    fullDetailsBtn: string;
  };
  ieeeResources: {
    kicker: string;
    heading: string;
    intro: string;
    browseAllIeeeBtn: string;
    filterLabel: string;
    filterAll: string;
    filterLiveSync: string;
    filterBengaluru: string;
    filterQuality: string;
    filterConservation: string;
    recentBadge: string;
    portalReferenceTag: string;
    citizenActionLabel: string;
    attachedPdfNote: string;
    ieeeXploreNote: string;
    openPdfBtn: string;
    openIeeeBtn: string;
  };
  footer: {
    description: string;
    navHeading: string;
    noticeHeading: string;
    noticeBody: string;
    bottomLeft: string;
    bottomRight: string;
  };
  status: {
    safeFull: string;
    safeShort: string;
    moderateFull: string;
    moderateShort: string;
    attentionFull: string;
    attentionShort: string;
  };
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    brandTitle: 'Bangalore South Water Quality Portal',
    tagline: 'Know Your Water. Protect Your Health.',
    regionTag: 'Bangalore South Urban · Real-Time Portal',
    nav: {
      home: 'Home',
      explorer: 'Area Explorer',
      awareness: 'Awareness',
      complaint: 'Raise a Complaint',
      about: 'About',
      viewing: 'Active',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      backToHome: 'Back to Home',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      adminBadge: 'Admin',
      signingIn: 'Signing in...',
    },
    hero: {
      heading: 'Every Drop Tells a Story.',
      subtitle:
        'Monitor live water quality across Bangalore South Urban neighborhoods, log real-time pH/TDS observations, explore seasonal lake research, and track community complaints from submission to resolution.',
      searchPlaceholder: 'Search Bangalore South Urban (e.g., Jayanagar, Koramangala, Kudlu)',
      searchButton: 'Explore Water Quality',
      searchNoMatchPrefix: 'No Bangalore South Urban locality matched',
      searchNoMatchHint: 'Try Jayanagar, Koramangala, J.P. Nagar, BTM Layout, HSR Layout, or Kudlu.',
      matchingLocalities: 'Matching South Urban localities',
      southLocalities: 'Bangalore South Urban localities',
      liveOrBaselineTag: 'Live / 2025–26 Baseline',
      quickLookup: 'Quick lookup:',
      openExplorerLink: 'Open Area Explorer →',
      captionTitle: 'Real-Time Civic Water Portal · Bangalore South Urban',
      captionStat1: '14 South Urban Localities',
      captionStat2: 'IS 10500 & WHO Benchmarks',
      captionStat3: 'Live Firestore Sync',
      noFilterMatch: 'No South Urban localities match your search. Try searching by cluster, locality, or PIN.',
      weatherLabel: 'Live South Bengaluru Weather & Runoff Risk',
      weatherTemp: 'Temp',
      weatherHumidity: 'Humidity',
      weatherRainToday: 'Rain Today',
      weatherRunoffLabel: 'Turbidity Runoff Risk',
      runoffLow: 'Low (Dry)',
      runoffModerate: 'Moderate (Light Rain)',
      runoffHigh: 'Elevated (Heavy Rain)',
      weatherUpdated: 'Updated',
    },
    dashboard: {
      kicker: 'Bangalore South Urban · Live Firestore Sync & 2025–2026 BWSSB/KSPCB Baseline',
      heading: 'Dashboard Overview',
      syncNote: 'Real-time Firestore snapshot sync aligned with 2025–2026 IEEE IoT/cloud telemetry standards; live field readings override baseline values automatically.',
      areasMonitored: 'South Urban Areas',
      areasMonitoredUnit: 'localities',
      areasMonitoredNote: 'Dedicated Bangalore South Urban coverage (S1–S16)',
      safeAreas: 'Safe Areas',
      safeAreasUnitPrefix: 'of',
      safeAreasNote: 'Within BIS IS 10500 desirable limits',
      attentionAreas: 'Requiring Attention',
      attentionAreasHighSuffix: 'high priority',
      attentionAreasNote: 'Moderate or elevated dissolved solids / turbidity',
      reportedIssues: 'Live Citizen Complaints',
      reportedIssuesUnit: 'active logs',
      reportedIssuesNotePrefix: 'Plus',
      reportedIssuesObsSuffix: 'live water observations synced',
      chartTitle: 'Bangalore South Urban Parameter Comparison',
      chartSubtitlePrefix: 'Compare current',
      chartSubtitleSuffix:
        'across all 14 Bangalore South Urban neighborhoods. Click any area to inspect or log a live reading.',
      bisRef: 'Benchmarked against BIS IS 10500:2012 & WHO',
      safeLabel: 'Safe',
      moderateLabel: 'Moderate',
      attentionLabel: 'Attention Needed',
      liveTag: 'LIVE',
      openInExplorer: 'Open Area Explorer',
      metrics: {
        tds: {
          label: 'Total Dissolved Solids (TDS)',
          short: 'TDS (mg/L)',
          limit: 'BIS Acceptable Limit: 500 mg/L',
        },
        ph: {
          label: 'pH Balance',
          short: 'pH Level',
          limit: 'BIS Upper Limit: 8.5 pH',
        },
        turbidity: {
          label: 'Turbidity (Cloudiness)',
          short: 'Turbidity (NTU)',
          limit: 'BIS Acceptable Limit: 1.0 NTU',
        },
        residualChlorine: {
          label: 'Residual Chlorine',
          short: 'Chlorine (mg/L)',
          limit: 'BIS Minimum Target: 0.20 mg/L',
        },
      },
    },
    seasonalKnowledge: {
      kicker: 'Essential Citizen Science · Based on Bangalore Water Research',
      heading: 'Critical Knowledge: How Seasons Change Bangalore Water Quality',
      intro:
        'Many residents assume tap or local water stays the same year-round. A peer-reviewed One-Way ANOVA study of daily KSPCB data from Bangalore’s Varthur Lake (220 hectares, July 2022 – September 2023) proves that seasonal shifts dramatically alter water chemistry and contamination risk.',
      studyBadge: 'IEEE DISCOVER 2024 · Varthur Lake KSPCB Study',
      viewPaperLink: 'Open Research Paper (PDF)',
      stat1Label: '8 Core Parameters',
      stat1Detail: 'pH, Turbidity, Conductivity, DO, BOD, COD, Nitrate & Chloride tracked daily',
      stat2Label: '7 of 8 Vary by Season',
      stat2Detail: 'Statistically significant seasonal shifts confirmed via ANOVA (p < 0.001)',
      stat3Label: 'Monsoon = Peak Risk',
      stat3Detail: 'Highest turbidity, BOD/COD organic load, acidic pH dips & low-oxygen outliers',
      stat4Label: 'Nitrate Persists Year-Round',
      stat4Detail: 'No significant seasonal drop (p = 0.793)—requires continuous year-round vigilance',
      seasonPrompt: 'Select a season to explore what happens to Bangalore water and how to protect your household:',
      keyTakeawayTitle: 'What Happens to Water Quality',
      citizenActionTitle: 'How Citizens Should Respond',
      parameterShiftTitle: 'Observed Parameter Behavior (Varthur Lake Study)',
      nitrateAlertTitle: 'Critical Exception Citizens Must Know: Year-Round Nitrate Persistence',
      nitrateAlertBody:
        'Unlike turbidity, pH, BOD, COD, conductivity, chloride, and dissolved oxygen—which all shifted significantly across seasons (p < 0.001)—Nitrate levels showed no significant seasonal reduction (F = 0.23, p = 0.793). Because nitrate contamination from urban sewage and runoff persists even in dry months, households using borewell or lake-adjacent groundwater should never rely on seasonal clarity alone.',
      anovaTableHeading: 'Summary of One-Way ANOVA Seasonal Findings (Varthur Lake, KSPCB Data)',
      anovaTableSub:
        'Adapted from Teggi, Harivinod & Muralikrishna (IEEE DISCOVER 2024) to help citizens interpret which water indicators fluctuate seasonally.',
      colParameter: 'Parameter',
      colFStat: 'F-Statistic',
      colPValue: 'p-Value',
      colSeasonalImpact: 'Seasonal Effect',
      colCitizenMeaning: 'Why It Matters to Residents',
      significantTag: 'Significant Seasonal Shift',
      persistentTag: 'Year-Round Persistent',
      citationNote:
        'Source: P. P. Teggi, Harivinod N., & Muralikrishna S. N., "Assessing Variations in Water Quality Parameters: An Analysis of Variance Study for Environmental Monitoring," IEEE DISCOVER 2024 (KSPCB daily Varthur Lake dataset, 2022–2023).',
    },
    alerts: {
      kicker: 'Bangalore South Urban · Real-Time Advisories',
      heading: 'Live Water Quality Alerts',
      intro:
        'Active advisories, pipeline maintenance updates, and contamination cautions published for Bangalore South Urban localities.',
      filterAll: 'All',
      filterAdvisory: 'Advisory',
      filterCaution: 'Caution',
      filterMaintenance: 'Maintenance',
      liveSyncNote:
        'Alerts sync live from the portal database. Authorized administrators can publish or retire advisories for any Bangalore South Urban locality.',
      precautionLabel: 'Recommended precaution:',
      publishedPrefix: 'Live Advisory ·',
      inspectButtonPrefix: 'Inspect',
      emptyTitle: 'No active water advisories right now',
      emptyBody:
        'All Bangalore South Urban advisories are currently clear. Administrators can broadcast a new live advisory whenever a local water issue arises.',
      adminPublishBtn: 'Publish Live Advisory',
      adminCancelBtn: 'Cancel',
      adminFormTitle: 'Broadcast Live Advisory (Admin)',
      adminAlertTitleLabel: 'Advisory Headline',
      adminAlertTitlePlaceholder: 'e.g., Post-Rain Turbidity Caution in J.P. Nagar 8th Phase',
      adminLocalityLabel: 'South Urban Locality',
      adminSeverityLabel: 'Severity',
      adminSummaryLabel: 'Advisory Details',
      adminSummaryPlaceholder: 'Describe the observed water issue or pipeline maintenance schedule...',
      adminPrecautionLabel: 'Household Precaution',
      adminPrecautionPlaceholder: 'e.g., Boil drinking water or run sediment + UV filtration for 24 hours.',
      adminSubmitBtn: 'Publish Advisory',
      adminDeactivateBtn: 'Mark Resolved',
    },
    awarenessPage: {
      kicker: 'Public Water Literacy · Bangalore South Urban',
      heading: 'Water Awareness & Essential Citizen Knowledge',
      intro:
        'Learn how urban households use and save water, prevent everyday wastage, interpret BIS IS 10500 & WHO safety limits, and understand how Bengaluru’s seasons alter water quality.',
    },
    quickPortalCards: {
      heading: 'Explore the Portal',
      sub: 'Jump directly to any dedicated webpage in the Bangalore South Urban Water Quality Portal.',
      explorerTitle: 'Area Explorer (Map & Live Readings)',
      explorerDesc:
        'Auto-detect your nearest Bangalore South Urban locality, explore the interactive map, inspect pH/TDS/turbidity, and log real-time water observations.',
      explorerCta: 'Open Area Explorer',
      awarenessTitle: 'Water Awareness & Literacy',
      awarenessDesc:
        'Discover daily water usage benchmarks, wastage-prevention habits, household safety tips, IS 10500/WHO limits, and Varthur Lake seasonal research.',
      awarenessCta: 'Open Awareness Guide',
      complaintTitle: 'Raise a Complaint & Track Status',
      complaintDesc:
        'Report discolored water, foul odor, high hardness, or multi-household contamination with photos, official routing, and live status tracking.',
      complaintCta: 'Raise a Complaint',
      aboutTitle: 'About Us & Project Team',
      aboutDesc:
        'Customize the portal’s About overview and showcase your 4 team members with portraits, names, and contact details.',
      aboutCta: 'Open About & Team',
    },
    explorer: {
      pageKicker: 'Bangalore South Urban · Interactive Map, Readings & Live Logger',
      pageHeading: 'Area Explorer',
      pageIntro:
        'Click any neighborhood on the Bangalore South Urban map or select it below to inspect pH, TDS, turbidity, and chlorine—or submit a live reading from your home test kit.',
      sourceBannerLiveStrong: 'LIVE COMMUNITY & FIELD DATA:',
      sourceBannerLiveRest:
        'Readings shown below reflect real-time water quality observations synced from Firestore against BIS IS 10500:2012 & WHO benchmarks.',
      sourceBannerBaseStrong: '2025–2026 BWSSB / KSPCB SOUTH BENGALURU BASELINE:',
      sourceBannerBaseRest:
        'No live citizen reading has been submitted for this locality yet—showing 2025–2026 South Bengaluru monitoring baseline values. Log a live reading below to sync this area in real time.',
      geoPromptTitle: 'Allow location access to detect your Bangalore South Urban area automatically?',
      geoPromptBody:
        'With your permission, we match your device’s coordinates to the closest Bangalore South Urban monitoring locality on the map. Your location stays only in your browser and is never stored.',
      geoAllowBtn: 'Allow & Detect My Area',
      geoDismissBtn: 'Choose Manually',
      geoDetectBtn: 'Use My Location',
      geoDetectingBtn: 'Detecting Area...',
      geoDetectedPrefix: 'Auto-detected nearest locality:',
      geoDistanceSuffix: 'km away',
      geoOutsideNote:
        'You appear to be outside Bangalore South Urban, so we selected the closest South Bengaluru monitoring area for you.',
      geoDeniedMsg:
        'Location permission was declined. You can select your Bangalore South Urban locality manually below or retry anytime.',
      geoUnavailableMsg:
        'Could not determine your GPS position right now. Please select your locality manually or try again.',
      geoUnsupportedMsg:
        'Your browser does not support automatic location detection. Please select your locality below.',
      geoRetryBtn: 'Retry Detection',
      geoMapTag: 'Your nearest area',
      selectLocalityLabel: 'Select Bangalore South Urban Locality',
      compareLocalityLabel: 'Compare With Another South Area (Optional)',
      compareNone: 'None — Single Area View',
      filterPlaceholder: 'Filter by South locality, cluster, or PIN...',
      noLocalitiesFound: 'No South Urban localities found matching',
      filterAll: 'All',
      filterSafe: 'Safe',
      filterModerate: 'Moderate',
      filterAttention: 'Attention',
      atlasTitle: 'Bangalore South Urban Footprint (V.V. Puram to Electronic City)',
      atlasMeta: '12.9141° N, 77.5855° E · South Urban Only',
      legendTitle: 'Legend:',
      legendSafe: 'Circle · Safe',
      legendModerate: 'Diamond · Moderate',
      legendAttention: 'Triangle · Attention Needed',
      clickMarkerHint: 'Click any marker to inspect or log readings',
      mapScale: '~2.5 km (South Urban)',
      clusterLabels: {
        'Core South': 'Core South',
        'Central-South': 'Central-South',
        'South-East Corridor': 'South-East Corridor',
        'Outer South': 'Outer South',
      },
      pinPrefix: 'PIN',
      supplyMixLabel: 'Typical Supply Mix:',
      guidanceLabel: 'Household Guidance:',
      bbmpRefLabel: 'Reference Point:',
      dataSourceLiveBadge: 'Live Synced',
      dataSourceBaseBadge: '2025–26 Baseline',
      complaintForLocality: 'Raise a Complaint for',
      scrollToDetails: 'View Parameters & Log Reading',
      logReadingCta: 'Log Live Water Reading',
      trendTitle: '6-Month & Live TDS Trend',
      trendSub: 'Seasonal TDS profile (mg/L) with live update on the latest point',
      currentReadingPrefix: 'Current TDS:',
      bisLimitLine: 'BIS 500 mg/L limit',
      hoverPointHint: 'Hover over any point to compare TDS and pH across the cycle.',
      paramRangePrefix: 'BIS Desirable Range:',
      shadedZoneNote: 'Shaded band = BIS acceptable zone',
      compareHeading: 'Side-by-Side South Locality Comparison',
      compareSub: 'Contrast drinking water indicators between two Bangalore South Urban areas.',
      statusWithin: 'Within Acceptable Limit',
      statusBorderline: 'Borderline / Monitor',
      statusExceeds: 'Exceeds Desirable Limit',
      statusBelowMin: 'Below Minimum Target',
      obsPanelTitle: 'Log Live Water Quality Observation',
      obsPanelSub:
        'Tested tap, borewell, or tanker water with a TDS meter or strip kit? Submit readings to immediately update this locality on the live map.',
      obsSignInPrompt: 'Sign in with your email or Google account to record a live water quality reading.',
      obsObserverName: 'Observer Name',
      obsWaterSource: 'Water Source Tested',
      obsNotesLabel: 'Observation Notes (Optional)',
      obsNotesPlaceholder: 'e.g., Tested kitchen Cauvery tap with handheld TDS meter after rain...',
      obsSubmitBtn: 'Save Live Reading',
      obsSubmitting: 'Saving...',
      obsSuccessMsg: 'Live water observation saved and synced to the Bangalore South Urban map.',
      obsFeedTitle: 'Live Community & Field Readings',
      obsFeedEmpty: 'No live readings recorded for this locality yet. Be the first to log one above.',
      obsDeleteBtn: 'Delete',
      params: {
        ph: {
          name: 'pH Level',
          target: 'Target 6.5–8.5',
          range: '6.5 – 8.5 pH',
          desc: 'Indicates whether water is acidic or alkaline. Balanced pH protects plumbing from corrosion and prevents bitter taste.',
        },
        tds: {
          name: 'Total Dissolved Solids (TDS)',
          target: 'Target ≤ 500',
          range: '≤ 500 mg/L (Desirable)',
          desc: 'Measures dissolved minerals like calcium, magnesium, and sodium. Higher values are common in South Bengaluru borewells.',
        },
        turbidity: {
          name: 'Turbidity',
          target: 'Target ≤ 1.0',
          range: '≤ 1.0 NTU (Desirable)',
          desc: 'Measures suspended silt and fine particles causing cloudiness. Low turbidity ensures effective UV and chlorine disinfection.',
        },
        chlorine: {
          name: 'Residual Chlorine',
          target: 'Target 0.2–0.5',
          range: '0.20 – 0.50 mg/L',
          desc: 'Protective trace of disinfectant remaining in municipal lines that inhibits bacterial regrowth during piped transit.',
        },
      },
    },
    complaint: {
      kicker: 'Bangalore South Urban · Real-Time Grievance Registration & Tracking',
      heading: 'Raise a Complaint',
      intro:
        'Report discolored water, unusual odor (even in clear water), visible particles, high hardness, or pipeline leakage across Bangalore South Urban. Every submission generates a live Report ID synced in real time.',
      signInRequiredTitle: 'Sign in with Google to raise a complaint',
      signInRequiredBody:
        'Signing in links your complaint to your account so you can track status updates (Pending → Under Review → Resolved) while keeping optional contact details private.',
      successHeading: 'Complaint Registered & Synced Live',
      successSubBefore: 'Thank you,',
      successSubAfter:
        'Your complaint is now live in the Bangalore South Urban tracker and visible to administrators for review.',
      refIdLabel: 'Live Report ID',
      localityLabel: 'South Urban Locality',
      categoryLabel: 'Issue Category',
      urgencyLabel: 'Reported Urgency',
      waterSourceLabel: 'Affected Water Source',
      householdsLabel: 'Affected Households',
      evidenceLabel: 'Evidence / Photo Note',
      descriptionLabel: 'Description',
      contactLabel: 'Private Contact Saved',
      contactPrivateHint: 'Stored privately for administrator follow-up only (not displayed publicly).',
      liveSyncedNote:
        'Use your Report ID anytime in the tracker on the right to check real-time status updates and official notes.',
      submitAnother: 'Raise Another Complaint',
      copyRef: 'Copy Report ID',
      copiedRef: 'Copied',
      formNameLabel: 'Citizen Full Name (Alphabets Only)',
      formNamePlaceholder: 'e.g., Priya Subramanian',
      formNameHint: 'Alphabets and spaces only (no numbers or symbols).',
      formPhoneLabel: 'Phone Number (10 Digits)',
      formPhonePlaceholder: '10-digit mobile number (e.g., 9845012345)',
      formAltPhoneLabel: 'Alternative Phone Number',
      formAltPhonePlaceholder: 'Optional 10-digit backup number',
      formEmailLabel: 'Email Address',
      formEmailPlaceholder: 'e.g., citizen@example.com',
      formAddressLabel: 'Incident / Residential Location',
      formHouseFlatLabel: 'House / Flat Number',
      formHouseFlatPlaceholder: 'e.g., #42, 2nd Floor, Sai Residency',
      formStreetLabel: 'Street',
      formStreetPlaceholder: 'e.g., 11th Cross, 4th Main Road',
      formLocalityLabel: 'Area',
      formPinCodeLabel: 'PIN Code',
      formPinCodePlaceholder: '6-digit PIN (e.g., 560078)',
      formCategoryLabel: 'Issue Category',
      formOtherCategoryLabel: 'Specify Your Other Water Issue',
      formOtherCategoryPlaceholder: 'Describe the specific water issue you are facing...',
      routedDepartmentLabel: 'Official Escalation Authority (Auto-Routed):',
      routedDepartmentHint:
        'Automated civic department mapping inspired by the Ooru Alert (IEEE IDCIoT-2026) Bengaluru reporting framework.',
      formUrgencyLabel: 'Urgency Level',
      urgencyOptions: {
        low: 'Standard Observation',
        medium: 'Moderate Concern',
        high: 'Urgent Health / Contamination Risk',
      },
      formSourceLabel: 'Affected Water Source',
      sourceOptions: {
        cauvery: 'Cauvery Piped Supply',
        borewell: 'Apartment / Private Borewell',
        tanker: 'Water Tanker Supply',
        mixed: 'Mixed / Overhead Tank',
      },
      formHouseholdsLabel: 'Approx. Affected Households',
      formHouseholdsHint: 'Helps water supply teams prioritize multi-home pipeline faults (1–5000).',
      formDescLabel: 'Issue Description',
      formDescPlaceholder:
        'Describe the water issue — include water color/odor, exact time, pipeline or tank source, and household impact so officials can act quickly...',
      wordsLabel: 'words',
      minWordsRequired: '',
      wordsRemainingSuffix: '',
      minWordsMetLabel: '',
      formEvidenceLabel: 'Water Issue Photos (Up to 4 Photos · Optional)',
      formEvidencePlaceholder: 'Optional visual note (e.g., brownish silt settled at bottom of bucket)',
      formPhotoAttachBtn: 'Add Photos',
      formPhotoHint: 'Upload up to 4 photos (JPG, PNG, WebP) inside the rectangular frames below, or drag & drop.',
      formPhotoDropTitle: 'Click any rectangular box or drop up to 4 photos here',
      formPhotoSlotLabel: 'Photo',
      formPhotoLimitNotice: 'Maximum 4 photos allowed per complaint. Extra files were skipped.',
      formPhotoRemoveAria: 'Remove photo',
      receiptPhotosLabel: 'Uploaded Photos',
      receiptDepartmentLabel: 'Routed Civic Authority',
      receiptTalukDistrictLabel: 'Taluk & District',
      forwardOfficialBtn: 'Email Official Copy to Department',
      charsLabel: 'chars',
      formContactLabel: 'Private Contact Information',
      optionalTag: '(Optional)',
      formContactPlaceholder: 'Email address or 10-digit mobile number',
      privacyHint:
        'Phone, alternate phone, email, and street address are isolated in an admin-only subcollection and never shown publicly.',
      submitBtn: 'Submit Complaint & Route to Officials',
      submittingBtn: 'Submitting...',
      recentHeading: 'Live Complaint Status Tracker',
      shownSuffix: 'tracked',
      recentIntro:
        'Search by Report ID or filter by status to follow real-time verification and official routing progress.',
      searchRefPlaceholder: 'Search by Report ID (e.g., BLR-S-2026-...) or keyword',
      myComplaintsToggle: 'My Complaints Only',
      statusAll: 'All Statuses',
      statusPending: 'Pending',
      statusUnderReview: 'Under Review',
      statusResolved: 'Resolved',
      reportedByPrefix: 'Raised by',
      householdsAffectedSuffix: 'households',
      filterAllLocalities: 'All South Urban Localities',
      noFilteredReports: 'No complaints match your current search or filter yet.',
      adminNotesLabel: 'Official Verification Note:',
      adminPanelTitle: 'Admin Verification Controls',
      adminStatusLabel: 'Update Status',
      adminNotesPlaceholder: 'Add inspection findings or resolution notes...',
      adminSaveBtn: 'Save Status',
      adminSavingBtn: 'Saving...',
      adminViewContactBtn: 'View Private Citizen Details',
      adminNoContact: 'No private contact details recorded.',
      officialsKicker: 'Direct Civic Escalation · Bangalore South Urban Authorities',
      officialsHeading: 'Official Contacts & Office Addresses for Unresolved Issues',
      officialsIntro:
        'Complaints submitted above are categorized and routed toward the appropriate Bengaluru civic authority (BWSSB, BBMP South Zone, or KSPCB). If your issue is not addressed promptly, contact these official helplines or visit the physical offices below with your Report ID.',
      officialsPaperBadge: 'Department Routing Informed by Ooru Alert (IEEE IDCIoT-2026)',
      officialsPaperLink: 'Read Ooru Alert Paper (PDF)',
      officialsHelplineLabel: 'Primary Helpline',
      officialsAltPhoneLabel: 'Office Telephone',
      officialsEmailLabel: 'Official Email',
      officialsAddressLabel: 'Physical Office Address (Walk-in Escalation)',
      officialsHoursLabel: 'Visiting Hours',
      officialsWhenLabel: 'When to Approach:',
      officialsVisitPortalBtn: 'Official Portal',
      errors: {
        name: 'Enter a valid name using alphabets and spaces only (minimum 2 letters).',
        phone: 'Phone number must be exactly 10 numeric digits.',
        altPhone: 'Alternative phone number must be exactly 10 numeric digits, or leave it blank.',
        email: 'Please enter a valid email address.',
        houseFlat: 'Please enter your house or flat number.',
        street: 'Please enter your street name or road (at least 3 characters).',
        locality: 'Please select an area.',
        pinCode: 'Please enter a valid 6-digit PIN code.',
        category: 'Please choose an issue category.',
        otherCategory: 'Please type the specific water issue you are facing (at least 3 characters).',
        households: 'Enter an estimated household count between 1 and 5000.',
        description: 'Please enter an issue description (minimum 15 characters, maximum 100 words).',
        contact:
          'Enter a valid email address or 10-digit phone number.',
      },
    },
    waterUsage: {
      kicker: 'Everyday Water Literacy · Conservation, Usage & Wastage Prevention',
      heading: 'Basic Water Knowledge: Smart Usage & Stopping Everyday Wastage',
      intro:
        'Safe water starts with responsible daily habits. In rapidly growing Bangalore South Urban neighborhoods facing summer groundwater stress, cutting hidden household wastage and reusing greywater protects both supply reliability and water quality.',
      benchmarkTitle: 'Where Household Water Goes (Average Urban Bengaluru Usage)',
      benchmarkSub: 'Typical daily per-person consumption benchmark (~135 litres/day under BIS guidelines):',
      wastageTitle: '6 High-Impact Ways to Stop Water Wastage at Home',
      wastageSub: 'Simple daily changes that save thousands of litres per Bangalore household every month:',
      ooruResearchKicker: 'Civic Issue Routing Architecture · IEEE IDCIoT-2026 Reference',
      ooruResearchHeading: 'Ooru Alert: Crowdsourced Urban Issue Reporting for Bengaluru',
      ooruResearchBody1:
        'Our complaint workflow incorporates principles from "Ooru Alert – A Crowdsourced Urban Issue Reporting System for Bengaluru" (R. J. Anandhi et al., IEEE IDCIoT 2026), which addresses delays in municipal grievance redressal through structured categorization, visual image evidence, urgency ranking, and direct civic department mapping (BWSSB, BBMP, KSPCB).',
      ooruResearchBody2:
        'Combining visual photographic verification with exact locality/taluk details and real-time status tracking reduces ambiguity for officers and strengthens public accountability.',
      ooruResearchLink: 'Open Ooru Alert Paper (PDF)',
    },
    about: {
      kicker: 'Public Water Literacy · Standards, Field Insights & BIT Project',
      heading: 'Understanding Safe Drinking Water in Bangalore South',
      intro:
        'South Bengaluru households depend on a mix of Cauvery piped supply, community borewells, and tankers. Understanding IS 10500 and WHO indicators helps families select proper filtration and report hazards accurately.',
      tipsTitle: 'Practical Household Water Safety Tips',
      labFallbackTitle: 'Standardized Parameter Testing',
      labFallbackSub: 'Benchmarked on BIS IS 10500:2012 & WHO Guidelines',
      paramsHeading: 'Key Drinking Water Parameters (IS 10500 & WHO)',
      paramsSub:
        'Reference limits used across this portal, aligned with Bureau of Indian Standards (IS 10500:2012), WHO, and ICMR drinking water standards.',
      tableParam: 'Parameter',
      tableIsLimit: 'IS 10500 Limit',
      tableWhoLimit: 'WHO Guideline',
      tableMeaning: 'What It Means',
      tableSign: 'Everyday Household Sign',
      stakeholdersKicker: 'Field Research · Bangalore South Urban Stakeholder Visits',
      stakeholdersHeading: 'Designed With Local Water Operations Staff',
      stakeholdersIntro:
        'Workflows such as affected-household counts, odor reporting for clear-looking water, and optional (non-mandatory) photo evidence were shaped directly by field interviews across South Bengaluru.',
      researchKicker: 'Scientific Evidence Integrated Into This Portal',
      researchHeading: 'Varthur Lake Seasonal Variability Study (IEEE DISCOVER 2024)',
      researchBody1:
        'The seasonal awareness guide on the Home page incorporates public-interest findings from "Assessing Variations in Water Quality Parameters: An Analysis of Variance Study for Environmental Monitoring" by Pralhad P. Teggi, Harivinod N., and Muralikrishna S. N., analyzing daily KSPCB observations across Monsoon, Winter, and Summer.',
      researchBody2:
        'Their One-Way ANOVA analysis proved statistically significant seasonal shifts (p < 0.001) across pH, turbidity, conductivity, dissolved oxygen, BOD, COD, and chloride, while highlighting year-round nitrate persistence (p = 0.793).',
      projectKicker: 'Community Project (1BCP308) · Bangalore Institute of Technology',
      projectHeading: 'Community Water Quality Reporting & Awareness Portal',
      projectBody1:
        'Built by III Semester CSE-2 students at Bangalore Institute of Technology (V.V. Pura, K.R. Road, Bengaluru), this live portal bridges the gap between South Bengaluru residents and transparent water quality awareness using real-time Firestore sync, 2025–2026 BWSSB/KSPCB South Bengaluru baseline references (S1–S16), 2025–2026 IEEE telemetry frameworks, and bilingual English/Kannada access.',
      projectBody2:
        'Live complaints, field water observations, and advisories are stored in real time. For certified legal/medical laboratory testing of household tap or borewell water, consult an NABL-accredited testing laboratory or BWSSB water quality services.',
      viewSynopsisLink: 'View Project Synopsis',
      teamHeading: 'Project Team (Dept. of CSE · Section CSE-2)',
      institutionLine: 'Bangalore Institute of Technology (Autonomous under VTU), K.R. Road, V.V. Pura, Bengaluru – 560 004',
    },
    aboutEditor: {
      kicker: 'Editable About & Team Page',
      defaultTitle: 'About Us',
      editModeBtn: 'Edit About & Team',
      previewModeBtn: 'Preview Page',
      saveBtn: 'Save Changes',
      savedNotice: 'Saved to your browser.',
      clearAllBtn: 'Clear All',
      aboutSectionHeading: 'About Section',
      aboutTitleLabel: 'Page Heading',
      aboutTitlePlaceholder: 'Enter your About section heading...',
      aboutBodyLabel: 'About Description',
      aboutBodyPlaceholder:
        'Write about your project, mission, institution, or community goals here...',
      emptyAboutHint: 'This About section is currently empty. Click "Edit About & Team" above to write your own description.',
      teamSectionHeading: 'Our Team (4 Members)',
      teamSectionSub: 'Upload a photo and add the name, role, phone number, and email for each of your 4 team members.',
      memberLabel: 'Team Member',
      uploadPhotoBtn: 'Upload Photo',
      changePhotoBtn: 'Change Photo',
      removePhotoBtn: 'Remove',
      photoSlotHint: 'Click to upload team member photo',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter member name',
      roleLabel: 'Role / USN (Optional)',
      rolePlaceholder: 'e.g., CSE-2 · 1BI25CS...',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'e.g., 9876543210',
      emailLabel: 'Email Address',
      emailPlaceholder: 'e.g., member@example.com',
      noContactSet: 'Add details in Edit mode',
      localSaveHint: 'Your custom About text, 4 team photos, names, and contacts are saved automatically on this device.',
    },
    locationBar: {
      promptTitle: 'Allow location access to personalize all pages for your exact area?',
      promptBody:
        'Works on both laptops and phones (device location with automatic laptop network fallback, or pinpoint your exact street/PIN). You can still view all 14 Bangalore South areas anytime.',
      allowBtn: 'Allow & Detect Location',
      enterStreetBtn: 'Enter Street / PIN',
      detectingText: 'Detecting your specific location (with laptop network support)...',
      yourLocationLabel: 'Your Location:',
      stationLabel: 'Station:',
      switchAreaLabel: 'Switch to another Bangalore South Urban locality',
      pinpointBtn: 'Street / PIN',
      redetectBtn: 'Re-Detect',
      networkBtn: 'Network Detect',
      inactiveHint: 'Set your specific Bangalore South location to see tailored water details across all pages, or browse all 14 areas freely.',
      pinInputPlaceholder: 'Enter street, block, or PIN (e.g., Jayanagar 4th Block, 560078, Koramangala)...',
      pinApplyBtn: 'Pinpoint Area',
    },
    locationSpotlight: {
      kicker: 'Personalized For Your Specific Location · Live Sync',
      heading: 'Water Quality Details For Your Area',
      matchedStationPrefix: 'Nearest Bangalore South Monitoring Station:',
      tailoredAwarenessLabel: 'Tailored Filtration & Safety Advice For Your Area:',
      localAlertsLabel: 'Active Alerts in Your Area',
      localComplaintsLabel: 'Logged Complaints Here',
      localReadingsLabel: 'Live Citizen Readings Here',
      fullDetailsBtn: 'Full Area Map & Trends',
    },
    ieeeResources: {
      kicker: 'Peer-Reviewed IEEE Research Library (2025–2026 Live Sync Focus)',
      heading: 'IEEE Live Data Syncing, Water Quality & Conservation Resources',
      intro:
        'Explore recent 2025–2026 peer-reviewed IEEE conference and journal papers powering real-time IoT/cloud water telemetry, LoRaWAN digital twins, Bengaluru civic reporting (IEEE IDCIoT 2026), explainable water quality AI, and smart pipeline leak detection.',
      browseAllIeeeBtn: 'Browse 2025–2026 IEEE Xplore',
      filterLabel: 'Topic:',
      filterAll: 'All IEEE Papers',
      filterLiveSync: 'Live Data Sync (2025–2026)',
      filterBengaluru: 'Bengaluru Studies',
      filterQuality: 'Water Quality & AI',
      filterConservation: 'Leakage & Conservation',
      recentBadge: '2025–2026 Live Sync Ref',
      portalReferenceTag: 'Attached IEEE PDF',
      citizenActionLabel: 'Citizen Takeaway:',
      attachedPdfNote: 'Full PDF hosted directly in this portal',
      ieeeXploreNote: 'Published on IEEE Xplore (DOI verified)',
      openPdfBtn: 'Open IEEE PDF',
      openIeeeBtn: 'View on IEEE / DOI',
    },
    footer: {
      description:
        'A real-time bilingual civic-tech portal for Bangalore South Urban residents offering live water quality monitoring, seasonal water literacy, citizen complaint tracking, and administrator verification.',
      navHeading: 'Portal Pages',
      noticeHeading: 'Data Transparency & Safety Notice',
      noticeBody:
        'Complaints, field readings, and advisories sync live via Firebase Firestore following 2025–2026 IEEE IoT/cloud telemetry standards, while unlogged areas display 2025–2026 BWSSB/KSPCB South Bengaluru baseline benchmarks (IS 10500 / WHO). For certified lab testing, contact an NABL-accredited lab or BWSSB.',
      bottomLeft: 'Bangalore South Water Quality Portal · BIT CSE-2 Community Project',
      bottomRight: 'Standards: BIS IS 10500 · WHO · IEEE 2025–2026 Live Sync',
    },
    status: {
      safeFull: 'Safe (Within IS 10500 Limits)',
      safeShort: 'Safe',
      moderateFull: 'Moderate — Monitor Closely',
      moderateShort: 'Moderate',
      attentionFull: 'Attention Needed (Elevated)',
      attentionShort: 'Attention Needed',
    },
  },

  kn: {
    brandTitle: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಜಲ ಗುಣಮಟ್ಟ ಪೋರ್ಟಲ್',
    tagline: 'ನಿಮ್ಮ ನೀರನ್ನು ತಿಳಿಯಿರಿ. ನಿಮ್ಮ ಆರೋಗ್ಯವನ್ನು ರಕ್ಷಿಸಿ.',
    regionTag: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ · ನೈಜ-ಸಮಯದ ಪೋರ್ಟಲ್',
    nav: {
      home: 'ಮುಖಪುಟ',
      explorer: 'ಪ್ರದೇಶ ಪರಿಶೀಲನೆ',
      awareness: 'ಜಲ ಅರಿವು',
      complaint: 'ದೂರು ದಾಖಲಿಸಿ',
      about: 'ನಮ್ಮ ಬಗ್ಗೆ',
      viewing: 'ಸಕ್ರಿಯ',
      openMenu: 'ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ತೆರೆಯಿರಿ',
      closeMenu: 'ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ಮುಚ್ಚಿರಿ',
      backToHome: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
      signIn: 'ಸೈನ್ ಇನ್',
      signOut: 'ಸೈನ್ ಔಟ್',
      adminBadge: 'ನಿರ್ವಾಹಕ',
      signingIn: 'ಸೈನ್ ಇನ್ ಆಗುತ್ತಿದೆ...',
    },
    hero: {
      heading: 'ಪ್ರತಿ ಹನಿಗೂ ಒಂದು ಕಥೆಯಿದೆ.',
      subtitle:
        'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳ ನೈಜ-ಸಮಯದ ನೀರಿನ ಗುಣಮಟ್ಟವನ್ನು ಪರಿಶೀಲಿಸಿ, pH/TDS ಅಳತೆಗಳನ್ನು ದಾಖಲಿಸಿ, ಋತುಮಾನದ ಜಲ ಸಂಶೋಧನೆಯನ್ನು ತಿಳಿಯಿರಿ ಮತ್ತು ದೂರುಗಳ ಸ್ಥಿತಿಯನ್ನು ನೇರವಾಗಿ ಗಮನಿಸಿ.',
      searchPlaceholder: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಪ್ರದೇಶ ಹುಡುಕಿ (ಉದಾ: ಜಯನಗರ, ಕೋರಮಂಗಲ, ಕೂಡ್ಲು)',
      searchButton: 'ನೀರಿನ ಗುಣಮಟ್ಟ ಪರಿಶೀಲಿಸಿ',
      searchNoMatchPrefix: 'ಯಾವುದೇ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಪ್ರದೇಶ ಕಂಡುಬಂದಿಲ್ಲ:',
      searchNoMatchHint: 'ಜಯನಗರ, ಕೋರಮಂಗಲ, ಜೆ.ಪಿ ನಗರ, ಬಿ.ಟಿ.ಎಂ ಲೇಔಟ್, ಎಚ್.ಎಸ್.ಆರ್ ಅಥವಾ ಕೂಡ್ಲು ಪ್ರಯತ್ನಿಸಿ.',
      matchingLocalities: 'ಹೊಂದಿಕೆಯಾಗುವ ದಕ್ಷಿಣ ಪ್ರದೇಶಗಳು',
      southLocalities: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳು',
      liveOrBaselineTag: 'ನೇರ / 2025–26 ಮೂಲ',
      quickLookup: 'ತ್ವರಿತ ಹುಡುಕಾಟ:',
      openExplorerLink: 'ಪ್ರದೇಶ ಪರಿಶೀಲನೆ ತೆರೆಯಿರಿ →',
      captionTitle: 'ನೈಜ-ಸಮಯದ ನಾಗರಿಕ ಜಲ ಪೋರ್ಟಲ್ · ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ',
      captionStat1: '14 ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳು',
      captionStat2: 'IS 10500 ಮತ್ತು WHO ಮಾನದಂಡ',
      captionStat3: 'ನೇರ ಫೈರ್‌ಸ್ಟೋರ್ ಸಿಂಕ್',
      noFilterMatch: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವ ದಕ್ಷಿಣ ಪ್ರದೇಶಗಳಿಲ್ಲ. ಪ್ರದೇಶ ಅಥವಾ ಪಿನ್‌ಕೋಡ್ ಹುಡುಕಿ.',
      weatherLabel: 'ನೇರ ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಹವಾಮಾನ ಮತ್ತು ಮಳೆನೀರಿನ ಅಪಾಯ',
      weatherTemp: 'ತಾಪಮಾನ',
      weatherHumidity: 'ತೇವಾಂಶ',
      weatherRainToday: 'ಇಂದಿನ ಮಳೆ',
      weatherRunoffLabel: 'ಕದರುತನದ ಅಪಾಯ',
      runoffLow: 'ಕಡಿಮೆ (ಒಣ ಹವಾಮಾನ)',
      runoffModerate: 'ಮಧ್ಯಮ (ಸಾಧಾರಣ ಮಳೆ)',
      runoffHigh: 'ಹೆಚ್ಚು (ಭಾರೀ ಮಳೆ)',
      weatherUpdated: 'ನವೀಕರಿಸಲಾಗಿದೆ',
    },
    dashboard: {
      kicker: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ · ನೇರ ಫೈರ್‌ಸ್ಟೋರ್ ಸಿಂಕ್ ಮತ್ತು 2025–2026 BWSSB/KSPCB ಮೂಲ',
      heading: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಅವಲೋಕನ',
      syncNote: '2025–2026 IEEE IoT/ಕ್ಲೌಡ್ ಮಾನದಂಡಗಳಂತೆ ಫೈರ್‌ಸ್ಟೋರ್ ನೇರ ಸಿಂಕ್; ಹೊಸ ಕ್ಷೇತ್ರ ಅಳತೆಗಳು ಮೂಲ ಮೌಲ್ಯಗಳನ್ನು ತಕ್ಷಣ ನವೀಕರಿಸುತ್ತವೆ.',
      areasMonitored: 'ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳು',
      areasMonitoredUnit: 'ಪ್ರದೇಶಗಳು',
      areasMonitoredNote: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ವಿಶೇಷ ವ್ಯಾಪ್ತಿ (S1–S16)',
      safeAreas: 'ಸುರಕ್ಷಿತ ಪ್ರದೇಶಗಳು',
      safeAreasUnitPrefix: 'ಒಟ್ಟು',
      safeAreasNote: 'BIS IS 10500 ಸ್ವೀಕಾರಾರ್ಹ ಮಿತಿಗಳ ಒಳಗಿವೆ',
      attentionAreas: 'ಗಮನ ಅಗತ್ಯವಿರುವ ಪ್ರದೇಶಗಳು',
      attentionAreasHighSuffix: 'ಅಧಿಕ ಆದ್ಯತೆ',
      attentionAreasNote: 'ಮಧ್ಯಮ ಅಥವಾ ಹೆಚ್ಚಿನ ಲವಣ / ಕದರುತನ ಮಟ್ಟ',
      reportedIssues: 'ನೇರ ನಾಗರಿಕ ದೂರುಗಳು',
      reportedIssuesUnit: 'ದೂರುಗಳು',
      reportedIssuesNotePrefix: 'ಮತ್ತು',
      reportedIssuesObsSuffix: 'ನೇರ ನೀರಿನ ಅಳತೆಗಳು ಸಿಂಕ್ ಆಗಿವೆ',
      chartTitle: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಮಾನದಂಡಗಳ ಹೋಲಿಕೆ',
      chartSubtitlePrefix: 'ಎಲ್ಲಾ 14 ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳಲ್ಲಿ ಪ್ರಸ್ತುತ',
      chartSubtitleSuffix:
        'ಹೋಲಿಕೆ ಮಾಡಿ. ವಿವರ ನೋಡಲು ಅಥವಾ ನೇರ ಅಳತೆ ದಾಖಲಿಸಲು ಯಾವುದೇ ಪ್ರದೇಶದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.',
      bisRef: 'BIS IS 10500:2012 ಮತ್ತು WHO ಮಾನದಂಡಗಳ ಆಧಾರಿತ',
      safeLabel: 'ಸುರಕ್ಷಿತ',
      moderateLabel: 'ಮಧ್ಯಮ',
      attentionLabel: 'ಗಮನ ಅಗತ್ಯ',
      liveTag: 'ನೇರ',
      openInExplorer: 'ಪ್ರದೇಶ ಪರಿಶೀಲನೆ ತೆರೆಯಿರಿ',
      metrics: {
        tds: {
          label: 'ಒಟ್ಟು ಕರಗಿದ ಘನಪದಾರ್ಥಗಳು (TDS)',
          short: 'TDS (mg/L)',
          limit: 'BIS ಸ್ವೀಕಾರಾರ್ಹ ಮಿತಿ: 500 mg/L',
        },
        ph: {
          label: 'pH ಸಮತೋಲನ',
          short: 'pH ಮಟ್ಟ',
          limit: 'BIS ಗರಿಷ್ಠ ಮಿತಿ: 8.5 pH',
        },
        turbidity: {
          label: 'ಕದರುತನ (Turbidity)',
          short: 'ಕದರುತನ (NTU)',
          limit: 'BIS ಸ್ವೀಕಾರಾರ್ಹ ಮಿತಿ: 1.0 NTU',
        },
        residualChlorine: {
          label: 'ಉಳಿಕೆ ಕ್ಲೋರಿನ್',
          short: 'ಕ್ಲೋರಿನ್ (mg/L)',
          limit: 'BIS ಕನಿಷ್ಠ ಗುರಿ: 0.20 mg/L',
        },
      },
    },
    seasonalKnowledge: {
      kicker: 'ಅಗತ್ಯ ನಾಗರಿಕ ವಿಜ್ಞಾನ · ಬೆಂಗಳೂರು ಜಲ ಸಂಶೋಧನೆ ಆಧಾರಿತ',
      heading: 'ಪ್ರಮುಖ ಮಾಹಿತಿ: ಋತುಮಾನಗಳು ಬೆಂಗಳೂರಿನ ನೀರಿನ ಗುಣಮಟ್ಟವನ್ನು ಹೇಗೆ ಬದಲಿಸುತ್ತವೆ',
      intro:
        'ಅನೇಕ ನಾಗರಿಕರು ನೀರಿನ ಗುಣಮಟ್ಟ ವರ್ಷಪೂರ್ತಿ ಒಂದೇ ರೀತಿ ಇರುತ್ತದೆ ಎಂದು ಭಾವಿಸುತ್ತಾರೆ. ಬೆಂಗಳೂರಿನ ವರ್ತೂರು ಕೆರೆಯ (220 ಹೆಕ್ಟೇರ್) KSPCB ದೈನಂದಿನ ದತ್ತಾಂಶದ (ಜುಲೈ 2022 – ಸೆಪ್ಟೆಂಬರ್ 2023) One-Way ANOVA ಸಂಶೋಧನೆಯು ಋತುಮಾನಗಳಿಗೆ ತಕ್ಕಂತೆ ನೀರಿನ ಗುಣಮಟ್ಟ ಮತ್ತು ಮಾಲಿನ್ಯದ ಅಪಾಯವು ಗಣನೀಯವಾಗಿ ಬದಲಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ಸಾಬೀತುಪಡಿಸಿದೆ.',
      studyBadge: 'IEEE DISCOVER 2024 · ವರ್ತೂರು ಕೆರೆ KSPCB ಅಧ್ಯಯನ',
      viewPaperLink: 'ಸಂಶೋಧನಾ ಪತ್ರ ತೆರೆಯಿರಿ (PDF)',
      stat1Label: '8 ಪ್ರಮುಖ ಮಾನದಂಡಗಳು',
      stat1Detail: 'pH, ಕದರುತನ, ವಾಹಕತೆ, DO, BOD, COD, ನೈಟ್ರೇಟ್ ಮತ್ತು ಕ್ಲೋರೈಡ್ ದೈನಂದಿನ ಪರಿಶೀಲನೆ',
      stat2Label: '8ರಲ್ಲಿ 7 ಋತುಮಾನಕ್ಕೆ ತಕ್ಕಂತೆ ಬದಲು',
      stat2Detail: 'ANOVA ವಿಶ್ಲೇಷಣೆಯಿಂದ ಸಾಬೀತಾದ ಗಮನಾರ್ಹ ಋತುಮಾನದ ಬದಲಾವಣೆ (p < 0.001)',
      stat3Label: 'ಮುಂಗಾರು = ಗರಿಷ್ಠ ಅಪಾಯ',
      stat3Detail: 'ಅತಿ ಹೆಚ್ಚು ಕದರುತನ, BOD/COD ಸಾವಯವ ಮಾಲಿನ್ಯ, ಆಮ್ಲೀಯ pH ಮತ್ತು ಕಡಿಮೆ ಆಮ್ಲಜನಕ',
      stat4Label: 'ನೈಟ್ರೇಟ್ ವರ್ಷಪೂರ್ತಿ ಸ್ಥಿರ',
      stat4Detail: 'ಋತುಮಾನದ ಇಳಿಕೆ ಇಲ್ಲ (p = 0.793) — ವರ್ಷವಿಡೀ ನಿರಂತರ ಎಚ್ಚರಿಕೆ ಅಗತ್ಯ',
      seasonPrompt: 'ಬೆಂಗಳೂರಿನ ನೀರಿನ ಮೇಲೆ ಋತುಮಾನದ ಪರಿಣಾಮ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳನ್ನು ತಿಳಿಯಲು ಋತುವನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
      keyTakeawayTitle: 'ನೀರಿನ ಗುಣಮಟ್ಟದಲ್ಲಿ ಆಗುವ ಬದಲಾವಣೆ',
      citizenActionTitle: 'ನಾಗರಿಕರು ತೆಗೆದುಕೊಳ್ಳಬೇಕಾದ ಎಚ್ಚರಿಕೆಗಳು',
      parameterShiftTitle: 'ಗಮನಿಸಿದ ಮಾನದಂಡಗಳ ವರ್ತನೆ (ವರ್ತೂರು ಕೆರೆ ಅಧ್ಯಯನ)',
      nitrateAlertTitle: 'ನಾಗರಿಕರು ತಿಳಿಯಲೇಬೇಕಾದ ಪ್ರಮುಖ ಅಂಶ: ವರ್ಷಪೂರ್ತಿ ಇರುವ ನೈಟ್ರೇಟ್',
      nitrateAlertBody:
        'ಕದರುತನ, pH, BOD, COD, ವಾಹಕತೆ, ಕ್ಲೋರೈಡ್ ಮತ್ತು ಕರಗಿದ ಆಮ್ಲಜನಕಗಳು ಋತುಮಾನಕ್ಕೆ ತಕ್ಕಂತೆ ಗಣನೀಯವಾಗಿ ಬದಲಾದರೂ (p < 0.001), ನೈಟ್ರೇಟ್ ಮಟ್ಟದಲ್ಲಿ ಋತುಮಾನದ ಗಮನಾರ್ಹ ವ್ಯತ್ಯಾಸ ಕಂಡುಬಂದಿಲ್ಲ (F = 0.23, p = 0.793). ಆದ್ದರಿಂದ ಬೋರ್‌ವೆಲ್ ಅಥವಾ ಕೆರೆ ಸಮೀಪದ ಅಂತರ್ಜಲ ಬಳಸುವವರು ಬೇಸಿಗೆ ಅಥವಾ ಚಳಿಗಾಲದಲ್ಲೂ ನೀರು ಸ್ಪಷ್ಟವಾಗಿದ್ದರೂ ನಿಯಮಿತ ಶುದ್ಧೀಕರಣವನ್ನು ಮುಂದುವರಿಸಬೇಕು.',
      anovaTableHeading: 'One-Way ANOVA ಋತುಮಾನದ ಫಲಿತಾಂಶಗಳ ಸಾರಾಂಶ (ವರ್ತೂರು ಕೆರೆ, KSPCB ದತ್ತಾಂಶ)',
      anovaTableSub:
        'ಯಾವ ಜಲ ಮಾನದಂಡಗಳು ಋತುಮಾನಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಬದಲಾಗುತ್ತವೆ ಎಂಬುದನ್ನು ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು Teggi, Harivinod & Muralikrishna (IEEE DISCOVER 2024) ಅಧ್ಯಯನದಿಂದ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ.',
      colParameter: 'ಮಾನದಂಡ',
      colFStat: 'F-ಮೌಲ್ಯ',
      colPValue: 'p-ಮೌಲ್ಯ',
      colSeasonalImpact: 'ಋತುಮಾನದ ಪ್ರಭಾವ',
      colCitizenMeaning: 'ನಾಗರಿಕರಿಗೆ ಇದರ ಮಹತ್ವ',
      significantTag: 'ಗಮನಾರ್ಹ ಋತುಮಾನದ ಬದಲಾವಣೆ',
      persistentTag: 'ವರ್ಷಪೂರ್ತಿ ಸ್ಥಿರ',
      citationNote:
        'ಮೂಲ: P. P. Teggi, Harivinod N., & Muralikrishna S. N., "Assessing Variations in Water Quality Parameters: An Analysis of Variance Study for Environmental Monitoring," IEEE DISCOVER 2024 (KSPCB ದೈನಂದಿನ ವರ್ತೂರು ಕೆರೆ ದತ್ತಾಂಶ, 2022–2023).',
    },
    alerts: {
      kicker: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ · ನೈಜ-ಸಮಯದ ಸೂಚನೆಗಳು',
      heading: 'ನೇರ ನೀರಿನ ಗುಣಮಟ್ಟದ ಎಚ್ಚರಿಕೆಗಳು',
      intro:
        'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳಿಗಾಗಿ ಪ್ರಕಟಿಸಲಾದ ಸಕ್ರಿಯ ಸೂಚನೆಗಳು, ಪೈಪ್‌ಲೈನ್ ನಿರ್ವಹಣೆ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು.',
      filterAll: 'ಎಲ್ಲಾ',
      filterAdvisory: 'ಸಲಹೆ',
      filterCaution: 'ಎಚ್ಚರಿಕೆ',
      filterMaintenance: 'ನಿರ್ವಹಣೆ',
      liveSyncNote:
        'ಸೂಚನೆಗಳು ಡೇಟಾಬೇಸ್‌ನಿಂದ ನೇರವಾಗಿ ಸಿಂಕ್ ಆಗುತ್ತವೆ. ಅಧಿಕೃತ ನಿರ್ವಾಹಕರು ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನ ಯಾವುದೇ ಪ್ರದೇಶಕ್ಕೆ ಹೊಸ ಎಚ್ಚರಿಕೆ ಪ್ರಕಟಿಸಬಹುದು.',
      precautionLabel: 'ಶಿಫಾರಸು ಮಾಡಿದ ಮುನ್ನೆಚ್ಚರಿಕೆ:',
      publishedPrefix: 'ನೇರ ಸೂಚನೆ ·',
      inspectButtonPrefix: 'ಪರಿಶೀಲಿಸಿ:',
      emptyTitle: 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ',
      emptyBody:
        'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರದಲ್ಲಿ ಸದ್ಯಕ್ಕೆ ಯಾವುದೇ ತುರ್ತು ಸೂಚನೆಗಳಿಲ್ಲ. ಸಮಸ್ಯೆ ಕಂಡುಬಂದಾಗ ನಿರ್ವಾಹಕರು ನೇರ ಎಚ್ಚರಿಕೆಯನ್ನು ಪ್ರಕಟಿಸಬಹುದು.',
      adminPublishBtn: 'ನೇರ ಸೂಚನೆ ಪ್ರಕಟಿಸಿ',
      adminCancelBtn: 'ರದ್ದುಮಾಡಿ',
      adminFormTitle: 'ನೇರ ಸೂಚನೆ ಪ್ರಕಟಿಸಿ (ನಿರ್ವಾಹಕ)',
      adminAlertTitleLabel: 'ಸೂಚನೆಯ ಶೀರ್ಷಿಕೆ',
      adminAlertTitlePlaceholder: 'ಉದಾ: ಜೆ.ಪಿ ನಗರ 8ನೇ ಹಂತದಲ್ಲಿ ಮಳೆಯ ನಂತರ ಕದರುತನ ಎಚ್ಚರಿಕೆ',
      adminLocalityLabel: 'ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶ',
      adminSeverityLabel: 'ತೀವ್ರತೆ',
      adminSummaryLabel: 'ಸೂಚನೆಯ ವಿವರ',
      adminSummaryPlaceholder: 'ಗಮನಿಸಿದ ನೀರಿನ ಸಮಸ್ಯೆ ಅಥವಾ ಪೈಪ್ ನಿರ್ವಹಣೆ ವೇಳಾಪಟ್ಟಿ ಬರೆಯಿರಿ...',
      adminPrecautionLabel: 'ಮನೆಬಳಕೆ ಮುನ್ನೆಚ್ಚರಿಕೆ',
      adminPrecautionPlaceholder: 'ಉದಾ: 24 ಗಂಟೆಗಳ ಕಾಲ ನೀರನ್ನು ಕುದಿಸಿ ಅಥವಾ UV ಫಿಲ್ಟರ್ ಬಳಸಿ ಕುಡಿಯಿರಿ.',
      adminSubmitBtn: 'ಪ್ರಕಟಿಸಿ',
      adminDeactivateBtn: 'ಪರಿಹಾರವಾಗಿದೆ',
    },
    awarenessPage: {
      kicker: 'ಸಾರ್ವಜನಿಕ ಜಲ ಸಾಕ್ಷರತೆ · ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ',
      heading: 'ಜಲ ಅರಿವು ಮತ್ತು ಅಗತ್ಯ ನಾಗರಿಕ ಜ್ಞಾನ',
      intro:
        'ನಗರ ಕುಟುಂಬಗಳು ನೀರನ್ನು ಹೇಗೆ ಬಳಸುತ್ತವೆ, ದೈನಂದಿನ ನೀರಿನ ಪೋಲನ್ನು ಹೇಗೆ ತಡೆಯಬಹುದು, BIS IS 10500 ಮತ್ತು WHO ಮಾನದಂಡಗಳು ಹಾಗೂ ಬೆಂಗಳೂರಿನ ಋತುಮಾನಗಳು ನೀರಿನ ಗುಣಮಟ್ಟವನ್ನು ಹೇಗೆ ಬದಲಾಯಿಸುತ್ತವೆ ಎಂಬುದನ್ನು ತಿಳಿಯಿರಿ.',
    },
    quickPortalCards: {
      heading: 'ಪೋರ್ಟಲ್ ವಿಭಾಗಗಳನ್ನು ಅನ್ವೇಷಿಸಿ',
      sub: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಜಲ ಗುಣಮಟ್ಟ ಪೋರ್ಟಲ್‌ನ ಪ್ರತ್ಯೇಕ ವೆಬ್‌ಪುಟಗಳಿಗೆ ನೇರವಾಗಿ ಭೇಟಿ ನೀಡಿ.',
      explorerTitle: 'ಪ್ರದೇಶ ಪರಿಶೀಲನೆ (ನಕ್ಷೆ ಮತ್ತು ನೇರ ಅಳತೆ)',
      explorerDesc:
        'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗುರುತಿಸಿ, ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಕ್ಷೆಯಲ್ಲಿ pH, TDS, ಕದರುತನ ನೋಡಿ ಮತ್ತು ನೇರ ಅಳತೆಗಳನ್ನು ದಾಖಲಿಸಿ.',
      explorerCta: 'ಪ್ರದೇಶ ಪರಿಶೀಲನೆ ತೆರೆಯಿರಿ',
      awarenessTitle: 'ಜಲ ಅರಿವು ಮತ್ತು ಸಾಕ್ಷರತೆ',
      awarenessDesc:
        'ದೈನಂದಿನ ನೀರಿನ ಬಳಕೆ, ಪೋಲು ತಡೆಯುವ ವಿಧಾನಗಳು, ಮನೆಬಳಕೆ ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು, IS 10500/WHO ಮಿತಿಗಳು ಮತ್ತು ವರ್ತೂರು ಕೆರೆ ಋತುಮಾನದ ಸಂಶೋಧನೆ ತಿಳಿಯಿರಿ.',
      awarenessCta: 'ಜಲ ಅರಿವು ತೆರೆಯಿರಿ',
      complaintTitle: 'ದೂರು ದಾಖಲಿಸಿ ಮತ್ತು ಸ್ಥಿತಿ ಗಮನಿಸಿ',
      complaintDesc:
        'ಮಣ್ಣು ಮಿಶ್ರಿತ ನೀರು, ದುರ್ವಾಸನೆ, ಗಡಸುತನ ಅಥವಾ ಕಲುಷಿತ ನೀರಿನ ದೂರು ನೀಡಿ ಮತ್ತು ನೇರ ವರದಿ ಸಂಖ್ಯೆಯಿಂದ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.',
      complaintCta: 'ದೂರು ದಾಖಲಿಸಿ',
      aboutTitle: 'ನಮ್ಮ ಬಗ್ಗೆ ಮತ್ತು ಯೋಜನಾ ತಂಡ',
      aboutDesc:
        'ನಮ್ಮ ಬಗ್ಗೆ ವಿವರವನ್ನು ಸಂಪಾದಿಸಿ ಮತ್ತು ನಿಮ್ಮ 4 ತಂಡದ ಸದಸ್ಯರ ಫೋಟೋ, ಹೆಸರು ಹಾಗೂ ಸಂಪರ್ಕ ಮಾಹಿತಿಯನ್ನು ಸೇರಿಸಿ.',
      aboutCta: 'ನಮ್ಮ ಬಗ್ಗೆ ತೆರೆಯಿರಿ',
    },
    explorer: {
      pageKicker: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ · ಸಂಯೋಜಿತ ನಕ್ಷೆ, ಅಳತೆಗಳು ಮತ್ತು ನೇರ ದಾಖಲಾತಿ',
      pageHeading: 'ಪ್ರದೇಶ ಪರಿಶೀಲನೆ',
      pageIntro:
        'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ನಕ್ಷೆಯಲ್ಲಿ ಯಾವುದೇ ಪ್ರದೇಶವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ pH, TDS, ಕದರುತನ ಮತ್ತು ಕ್ಲೋರಿನ್ ಪರಿಶೀಲಿಸಿ ಅಥವಾ ನಿಮ್ಮ ಮನೆಯ ಪರೀಕ್ಷಾ ಅಳತೆಯನ್ನು ನೇರವಾಗಿ ದಾಖಲಿಸಿ.',
      sourceBannerLiveStrong: 'ನೇರ ನಾಗರಿಕ ಮತ್ತು ಕ್ಷೇತ್ರ ದತ್ತಾಂಶ:',
      sourceBannerLiveRest:
        'ಕೆಳಗಿನ ಮೌಲ್ಯಗಳು ಫೈರ್‌ಸ್ಟೋರ್‌ನಲ್ಲಿ ದಾಖಲಾದ ನೈಜ-ಸಮಯದ ನೀರಿನ ಪರೀಕ್ಷಾ ಅಳತೆಗಳನ್ನು BIS IS 10500 ಮತ್ತು WHO ಮಾನದಂಡಗಳಿಗೆ ಹೋಲಿಸಿ ತೋರಿಸುತ್ತವೆ.',
      sourceBannerBaseStrong: '2025–2026 BWSSB / KSPCB ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೂಲ ದತ್ತಾಂಶ:',
      sourceBannerBaseRest:
        'ಈ ಪ್ರದೇಶಕ್ಕೆ ಇನ್ನೂ ನೇರ ಅಳತೆ ದಾಖಲಾಗಿಲ್ಲ—2025–2026 ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೂಲ ಮೌಲ್ಯಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ. ನೈಜ ಸಮಯದಲ್ಲಿ ಸಿಂಕ್ ಮಾಡಲು ಕೆಳಗೆ ಅಳತೆ ದಾಖಲಿಸಿ.',
      geoPromptTitle: 'ನಿಮ್ಮ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗುರುತಿಸಲು ಸ್ಥಳ ಅನುಮತಿ ನೀಡುವಿರಾ?',
      geoPromptBody:
        'ನಿಮ್ಮ ಅನುಮತಿಯೊಂದಿಗೆ, ನಿಮ್ಮ ಸಾಧನದ ಸ್ಥಳವನ್ನು ನಕ್ಷೆಯಲ್ಲಿರುವ ಹತ್ತಿರದ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಮೇಲ್ವಿಚಾರಣಾ ಪ್ರದೇಶಕ್ಕೆ ಹೊಂದಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಎಲ್ಲಿಯೂ ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.',
      geoAllowBtn: 'ಅನುಮತಿಸಿ ಮತ್ತು ಪ್ರದೇಶ ಗುರುತಿಸಿ',
      geoDismissBtn: 'ಸ್ವತಃ ಆಯ್ಕೆಮಾಡಿ',
      geoDetectBtn: 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ',
      geoDetectingBtn: 'ಸ್ಥಳ ಗುರುತಿಸಲಾಗುತ್ತಿದೆ...',
      geoDetectedPrefix: 'ಸ್ವಯಂ ಗುರುತಿಸಲಾದ ಹತ್ತಿರದ ಪ್ರದೇಶ:',
      geoDistanceSuffix: 'ಕಿ.ಮೀ ದೂರದಲ್ಲಿ',
      geoOutsideNote:
        'ನೀವು ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರದ ಹೊರಗಿರುವಂತೆ ತೋರುತ್ತಿದೆ, ಆದ್ದರಿಂದ ಹತ್ತಿರದ ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೇಲ್ವಿಚಾರಣಾ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ.',
      geoDeniedMsg:
        'ಸ್ಥಳ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಕೆಳಗೆ ನಿಮ್ಮ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಪ್ರದೇಶವನ್ನು ಸ್ವತಃ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      geoUnavailableMsg:
        'ಈಗ ನಿಮ್ಮ GPS ಸ್ಥಳವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪ್ರದೇಶವನ್ನು ಸ್ವತಃ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      geoUnsupportedMsg:
        'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಸ್ವಯಂಚಾಲಿತ ಸ್ಥಳ ಗುರುತಿಸುವಿಕೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ.',
      geoRetryBtn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      geoMapTag: 'ನಿಮ್ಮ ಹತ್ತಿರದ ಪ್ರದೇಶ',
      selectLocalityLabel: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ',
      compareLocalityLabel: 'ಮತ್ತೊಂದು ದಕ್ಷಿಣ ಪ್ರದೇಶದೊಂದಿಗೆ ಹೋಲಿಸಿ (ಐಚ್ಛಿಕ)',
      compareNone: 'ಯಾವುದೂ ಇಲ್ಲ — ಒಂದೇ ಪ್ರದೇಶದ ನೋಟ',
      filterPlaceholder: 'ದಕ್ಷಿಣ ಪ್ರದೇಶ, ವಲಯ ಅಥವಾ ಪಿನ್‌ಕೋಡ್ ಹುಡುಕಿ...',
      noLocalitiesFound: 'ಹೊಂದಿಕೆಯಾಗುವ ದಕ್ಷಿಣ ಪ್ರದೇಶಗಳು ಕಂಡುಬಂದಿಲ್ಲ:',
      filterAll: 'ಎಲ್ಲಾ',
      filterSafe: 'ಸುರಕ್ಷಿತ',
      filterModerate: 'ಮಧ್ಯಮ',
      filterAttention: 'ಗಮನ ಅಗತ್ಯ',
      atlasTitle: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ನಕ್ಷೆ (ವಿ.ವಿ ಪುರಂ ನಿಂದ ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ)',
      atlasMeta: '12.9141° N, 77.5855° E · ದಕ್ಷಿಣ ನಗರ ಮಾತ್ರ',
      legendTitle: 'ಸೂಚಿ:',
      legendSafe: 'ವೃತ್ತ · ಸುರಕ್ಷಿತ',
      legendModerate: 'ವಜ್ರ · ಮಧ್ಯಮ',
      legendAttention: 'ತ್ರಿಕೋನ · ಗಮನ ಅಗತ್ಯ',
      clickMarkerHint: 'ವಿವರ ನೋಡಲು ಅಥವಾ ಅಳತೆ ದಾಖಲಿಸಲು ಗುರುತಿನ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ',
      mapScale: '~2.5 ಕಿ.ಮೀ (ದಕ್ಷಿಣ ನಗರ)',
      clusterLabels: {
        'Core South': 'ಮುಖ್ಯ ದಕ್ಷಿಣ',
        'Central-South': 'ಮಧ್ಯ-ದಕ್ಷಿಣ',
        'South-East Corridor': 'ಆಗ್ನೇಯ ಕಾರಿಡಾರ್',
        'Outer South': 'ಹೊರ ದಕ್ಷಿಣ',
      },
      pinPrefix: 'ಪಿನ್',
      supplyMixLabel: 'ಸಾಮಾನ್ಯ ನೀರು ಪೂರೈಕೆ:',
      guidanceLabel: 'ಮನೆಬಳಕೆ ಸಲಹೆ:',
      bbmpRefLabel: 'ಉಲ್ಲೇಖ ಬಿಂದು:',
      dataSourceLiveBadge: 'ನೇರ ಸಿಂಕ್',
      dataSourceBaseBadge: '2025–26 ಮೂಲ',
      complaintForLocality: 'ಈ ಪ್ರದೇಶಕ್ಕಾಗಿ ದೂರು ದಾಖಲಿಸಿ:',
      scrollToDetails: 'ಮಾನದಂಡಗಳು ಮತ್ತು ನೇರ ದಾಖಲಾತಿ ನೋಡಿ',
      logReadingCta: 'ನೇರ ನೀರಿನ ಅಳತೆ ದಾಖಲಿಸಿ',
      trendTitle: '6 ತಿಂಗಳ ಮತ್ತು ನೇರ TDS ಪ್ರವೃತ್ತಿ',
      trendSub: 'ಋತುಮಾನದ TDS ಬದಲಾವಣೆ (mg/L) — ಕೊನೆಯ ಬಿಂದು ನೇರ ಅಳತೆಯೊಂದಿಗೆ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ',
      currentReadingPrefix: 'ಪ್ರಸ್ತುತ TDS:',
      bisLimitLine: 'BIS 500 mg/L ಮಿತಿ',
      hoverPointHint: 'TDS ಮತ್ತು pH ಹೋಲಿಸಲು ಯಾವುದೇ ಬಿಂದುವಿನ ಮೇಲೆ ಮೌಸ್ ಇರಿಸಿ.',
      paramRangePrefix: 'BIS ಅಪೇಕ್ಷಿತ ಮಿತಿ:',
      shadedZoneNote: 'ಬಣ್ಣದ ಪಟ್ಟಿ = BIS ಸುರಕ್ಷಿತ ವಲಯ',
      compareHeading: 'ಎರಡು ದಕ್ಷಿಣ ಪ್ರದೇಶಗಳ ನೇರ ಹೋಲಿಕೆ',
      compareSub: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣದ ಎರಡು ಪ್ರದೇಶಗಳ ನೀರಿನ ಗುಣಮಟ್ಟವನ್ನು ಒಂದೇ ನೋಟದಲ್ಲಿ ಹೋಲಿಸಿ.',
      statusWithin: 'ಸ್ವೀಕಾರಾರ್ಹ ಮಿತಿಯಲ್ಲಿದೆ',
      statusBorderline: 'ಗಡಿ ಮಟ್ಟ / ನಿಗಾ ಅಗತ್ಯ',
      statusExceeds: 'ಅಪೇಕ್ಷಿತ ಮಿತಿಗಿಂತ ಹೆಚ್ಚು',
      statusBelowMin: 'ಕನಿಷ್ಠ ಗುರಿಗಿಂತ ಕಡಿಮೆ',
      obsPanelTitle: 'ನೇರ ನೀರಿನ ಗುಣಮಟ್ಟದ ಅಳತೆ ದಾಖಲಿಸಿ',
      obsPanelSub:
        'TDS ಮೀಟರ್ ಅಥವಾ ಪರೀಕ್ಷಾ ಕಿಟ್‌ನಿಂದ ನೀರನ್ನು ಪರೀಕ್ಷಿಸಿದ್ದೀರಾ? ನಿಮ್ಮ ಅಳತೆಯನ್ನು ದಾಖಲಿಸಿ ದಕ್ಷಿಣ ನಕ್ಷೆಯನ್ನು ತಕ್ಷಣ ನವೀಕರಿಸಿ.',
      obsSignInPrompt: 'ನೇರ ನೀರಿನ ಅಳತೆಯನ್ನು ದಾಖಲಿಸಲು ನಿಮ್ಮ ಇಮೇಲ್ ಅಥವಾ ಗೂಗಲ್ ಖಾತೆಯೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      obsObserverName: 'ಪರೀಕ್ಷಕರ ಹೆಸರು',
      obsWaterSource: 'ಪರೀಕ್ಷಿಸಿದ ನೀರಿನ ಮೂಲ',
      obsNotesLabel: 'ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)',
      obsNotesPlaceholder: 'ಉದಾ: ಮಳೆಯ ನಂತರ ಅಡುಗೆಮನೆಯ ಕಾವೇರಿ ನಲ್ಲಿ ನೀರನ್ನು TDS ಮೀಟರ್‌ನಲ್ಲಿ ಪರೀಕ್ಷಿಸಲಾಗಿದೆ...',
      obsSubmitBtn: 'ನೇರ ಅಳತೆ ಉಳಿಸಿ',
      obsSubmitting: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
      obsSuccessMsg: 'ನೇರ ನೀರಿನ ಅಳತೆ ಉಳಿಸಲಾಗಿದೆ ಮತ್ತು ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ನಕ್ಷೆಯಲ್ಲಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
      obsFeedTitle: 'ನೇರ ನಾಗರಿಕ ಮತ್ತು ಕ್ಷೇತ್ರ ಅಳತೆಗಳು',
      obsFeedEmpty: 'ಈ ಪ್ರದೇಶಕ್ಕೆ ಇನ್ನೂ ನೇರ ಅಳತೆಗಳು ದಾಖಲಾಗಿಲ್ಲ. ಮೊದಲ ಅಳತೆಯನ್ನು ಮೇಲೆ ದಾಖಲಿಸಿ.',
      obsDeleteBtn: 'ಅಳಿಸಿ',
      params: {
        ph: {
          name: 'pH ಮಟ್ಟ',
          target: 'ಗುರಿ 6.5–8.5',
          range: '6.5 – 8.5 pH',
          desc: 'ನೀರು ಆಮ್ಲೀಯವಾಗಿದೆಯೇ ಅಥವಾ ಕ್ಷಾರೀಯವಾಗಿದೆಯೇ ಎಂಬುದನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಸಮತೋಲಿತ pH ಪೈಪ್ ತುಕ್ಕು ಮತ್ತು ಕಹಿ ರುಚಿಯನ್ನು ತಡೆಯುತ್ತದೆ.',
        },
        tds: {
          name: 'ಒಟ್ಟು ಕರಗಿದ ಘನಪದಾರ್ಥಗಳು (TDS)',
          target: 'ಗುರಿ ≤ 500',
          range: '≤ 500 mg/L (ಅಪೇಕ್ಷಿತ)',
          desc: 'ಕ್ಯಾಲ್ಸಿಯಂ, ಮೆಗ್ನೀಸಿಯಂ, ಸೋಡಿಯಂ ಮುಂತಾದ ಕರಗಿದ ಲವಣಗಳನ್ನು ಅಳೆಯುತ್ತದೆ. ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನ ಬೋರ್‌ವೆಲ್‌ಗಳಲ್ಲಿ ಹೆಚ್ಚು ಕಂಡುಬರುತ್ತದೆ.',
        },
        turbidity: {
          name: 'ಕದರುತನ (Turbidity)',
          target: 'ಗುರಿ ≤ 1.0',
          range: '≤ 1.0 NTU (ಅಪೇಕ್ಷಿತ)',
          desc: 'ನೀರನ್ನು ಮಬ್ಬಾಗಿಸುವ ಹೂಳು ಮತ್ತು ಕಣಗಳನ್ನು ಅಳೆಯುತ್ತದೆ. ಕಡಿಮೆ ಕದರುತನ ಪರಿಣಾಮಕಾರಿ UV/ಕ್ಲೋರಿನ್ ಶುದ್ಧೀಕರಣಕ್ಕೆ ಅಗತ್ಯ.',
        },
        chlorine: {
          name: 'ಉಳಿಕೆ ಕ್ಲೋರಿನ್',
          target: 'ಗುರಿ 0.2–0.5',
          range: '0.20 – 0.50 mg/L',
          desc: 'ಪೈಪ್‌ಲೈನ್‌ನಲ್ಲಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಬೆಳವಣಿಗೆಯನ್ನು ತಡೆಯಲು ಉಳಿದಿರುವ ಸುರಕ್ಷಿತ ಸೋಂಕುನಿವಾರಕ ಪ್ರಮಾಣ.',
        },
      },
    },
    complaint: {
      kicker: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ · ನೈಜ-ಸಮಯದ ದೂರು ನೋಂದಣಿ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್',
      heading: 'ದೂರು ದಾಖಲಿಸಿ',
      intro:
        'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರದಲ್ಲಿ ಬಣ್ಣ ಬದಲಾದ ನೀರು, ದುರ್ವಾಸನೆ (ಸ್ಪಷ್ಟ ನೀರಿನಲ್ಲೂ), ಕಣಗಳು, ಗಡಸುತನ ಅಥವಾ ಪೈಪ್ ಸೋರಿಕೆ ಬಗ್ಗೆ ದೂರು ದಾಖಲಿಸಿ. ಪ್ರತಿ ದೂರಿಗೂ ನೇರ ವರದಿ ಸಂಖ್ಯೆ ಸಿಗುತ್ತದೆ.',
      signInRequiredTitle: 'ದೂರು ದಾಖಲಿಸಲು ಗೂಗಲ್ ಮೂಲಕ ಸೈನ್ ಇನ್ ಆಗಿ',
      signInRequiredBody:
        'ಸೈನ್ ಇನ್ ಆಗುವುದರಿಂದ ನಿಮ್ಮ ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು (ಬಾಕಿ → ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ → ಪರಿಹಾರವಾಗಿದೆ) ನೇರವಾಗಿ ಗಮನಿಸಬಹುದು ಹಾಗೂ ನಿಮ್ಮ ಸಂಪರ್ಕ ಮಾಹಿತಿ ಖಾಸಗಿಯಾಗಿ ಉಳಿಯುತ್ತದೆ.',
      successHeading: 'ದೂರು ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ ಮತ್ತು ನೇರ ಸಿಂಕ್ ಆಗಿದೆ',
      successSubBefore: 'ಧನ್ಯವಾದಗಳು,',
      successSubAfter:
        'ನಿಮ್ಮ ದೂರು ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಟ್ರ್ಯಾಕರ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ದಾಖಲಾಗಿದೆ ಮತ್ತು ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆಗೆ ಲಭ್ಯವಿದೆ.',
      refIdLabel: 'ನೇರ ವರದಿ ಸಂಖ್ಯೆ',
      localityLabel: 'ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶ',
      categoryLabel: 'ಸಮಸ್ಯೆಯ ವರ್ಗ',
      urgencyLabel: 'ತುರ್ತು ಮಟ್ಟ',
      waterSourceLabel: 'ಬಾಧಿತ ನೀರಿನ ಮೂಲ',
      householdsLabel: 'ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆ',
      evidenceLabel: 'ಪುರಾವೆ / ಫೋಟೋ ಟಿಪ್ಪಣಿ',
      descriptionLabel: 'ವಿವರಣೆ',
      contactLabel: 'ಖಾಸಗಿ ಸಂಪರ್ಕ ಉಳಿಸಲಾಗಿದೆ',
      contactPrivateHint: 'ನಿರ್ವಾಹಕರ ಸಂಪರ್ಕಕ್ಕಾಗಿ ಮಾತ್ರ ಖಾಸಗಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ (ಸಾರ್ವಜನಿಕವಾಗಿ ಕಾಣಿಸುವುದಿಲ್ಲ).',
      liveSyncedNote:
        'ನಿಮ್ಮ ವರದಿ ಸಂಖ್ಯೆಯನ್ನು ಬಲಭಾಗದ ಟ್ರ್ಯಾಕರ್‌ನಲ್ಲಿ ಹುಡುಕಿ ಯಾವಾಗ ಬೇಕಾದರೂ ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.',
      submitAnother: 'ಮತ್ತೊಂದು ದೂರು ದಾಖಲಿಸಿ',
      copyRef: 'ಸಂಖ್ಯೆ ನಕಲಿಸಿ',
      copiedRef: 'ನಕಲಿಸಲಾಗಿದೆ',
      formNameLabel: 'ನಾಗರಿಕರ ಪೂರ್ಣ ಹೆಸರು (ಅಕ್ಷರಗಳು ಮಾತ್ರ)',
      formNamePlaceholder: 'ಉದಾ: Priya Subramanian',
      formNameHint: 'ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳು ಮತ್ತು ಅಂತರಗಳು ಮಾತ್ರ (ಸಂಖ್ಯೆಗಳು ಅಥವಾ ಚಿಹ್ನೆಗಳಿಲ್ಲ).',
      formPhoneLabel: 'ಫೋನ್ ಸಂಖ್ಯೆ (10 ಅಂಕಿಗಳು)',
      formPhonePlaceholder: '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ಉದಾ: 9845012345)',
      formAltPhoneLabel: 'ಪರ್ಯಾಯ ಫೋನ್ ಸಂಖ್ಯೆ',
      formAltPhonePlaceholder: 'ಐಚ್ಛಿಕ 10 ಅಂಕಿಯ ಪರ್ಯಾಯ ಸಂಖ್ಯೆ',
      formEmailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
      formEmailPlaceholder: 'ಉದಾ: citizen@example.com',
      formAddressLabel: 'ಘಟನೆಯ / ವಾಸಸ್ಥಳದ ವಿಳಾಸ',
      formHouseFlatLabel: 'ಮನೆ / ಫ್ಲ್ಯಾಟ್ ಸಂಖ್ಯೆ',
      formHouseFlatPlaceholder: 'ಉದಾ: #42, 2ನೇ ಮಹಡಿ, ಸಾಯಿ ರೆಸಿಡೆನ್ಸಿ',
      formStreetLabel: 'ಬೀದಿ / ರಸ್ತೆ',
      formStreetPlaceholder: 'ಉದಾ: 11ನೇ ಕ್ರಾಸ್, 4ನೇ ಮೇನ್ ರಸ್ತೆ',
      formLocalityLabel: 'ಪ್ರದೇಶ',
      formPinCodeLabel: 'ಪಿನ್ ಕೋಡ್',
      formPinCodePlaceholder: '6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ (ಉದಾ: 560078)',
      formCategoryLabel: 'ಸಮಸ್ಯೆಯ ವರ್ಗ',
      formOtherCategoryLabel: 'ನಿಮ್ಮ ಇತರೆ ನೀರಿನ ಸಮಸ್ಯೆಯನ್ನು ಬರೆಯಿರಿ',
      formOtherCategoryPlaceholder: 'ನೀವು ಎದುರಿಸುತ್ತಿರುವ ನಿರ್ದಿಷ್ಟ ನೀರಿನ ಸಮಸ್ಯೆಯನ್ನು ಇಲ್ಲಿ ನಮೂದಿಸಿ...',
      routedDepartmentLabel: 'ಅಧಿಕೃತ ಇಲಾಖೆ (ಸ್ವಯಂ ರವಾನೆ):',
      routedDepartmentHint:
        'Ooru Alert (IEEE IDCIoT-2026) ಮಾದರಿಯಂತೆ ಸೂಕ್ತ ಬೆಂಗಳೂರು ನಾಗರಿಕ ಇಲಾಖೆಗೆ ಸ್ವಯಂಚಾಲಿತ ವರ್ಗೀಕರಣ.',
      formUrgencyLabel: 'ತುರ್ತು ಮಟ್ಟ',
      urgencyOptions: {
        low: 'ಸಾಮಾನ್ಯ ವೀಕ್ಷಣೆ',
        medium: 'ಮಧ್ಯಮ ಸಮಸ್ಯೆ',
        high: 'ತುರ್ತು ಆರೋಗ್ಯ / ಕಲುಷಿತ ಅಪಾಯ',
      },
      formSourceLabel: 'ಬಾಧಿತ ನೀರಿನ ಮೂಲ',
      sourceOptions: {
        cauvery: 'ಕಾವೇರಿ ಪೈಪ್ ನೀರು',
        borewell: 'ಅಪಾರ್ಟ್‌ಮೆಂಟ್ / ಖಾಸಗಿ ಬೋರ್‌ವೆಲ್',
        tanker: 'ನೀರಿನ ಟ್ಯಾಂಕರ್ ಪೂರೈಕೆ',
        mixed: 'ಮಿಶ್ರ / ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್',
      },
      formHouseholdsLabel: 'ಅಂದಾಜು ಬಾಧಿತ ಮನೆಗಳು',
      formHouseholdsHint: 'ಹಲವು ಮನೆಗಳ ಪೈಪ್ ಸಮಸ್ಯೆಗೆ ಆದ್ಯತೆ ನೀಡಲು ಸಹಾಯವಾಗುತ್ತದೆ (1–5000).',
      formDescLabel: 'ಸಮಸ್ಯೆಯ ವಿವರಣೆ',
      formDescPlaceholder:
        'ನೀರಿನ ಬಣ್ಣ, ವಾಸನೆ, ಸಮಯ, ಪೈಪ್‌ಲೈನ್/ಟ್ಯಾಂಕ್ ಮೂಲ ಮತ್ತು ಸಮಸ್ಯೆಯ ವಿವರವನ್ನು ಅಧಿಕಾರಿಗಳಿಗೆ ಅರ್ಥವಾಗುವಂತೆ ಬರೆಯಿರಿ...',
      wordsLabel: 'ಪದಗಳು',
      minWordsRequired: '',
      wordsRemainingSuffix: '',
      minWordsMetLabel: '',
      formEvidenceLabel: 'ನೀರಿನ ಸಮಸ್ಯೆಯ ಫೋಟೋಗಳು (ಗರಿಷ್ಠ 4 ಫೋಟೋಗಳು · ಐಚ್ಛಿಕ)',
      formEvidencePlaceholder: 'ಐಚ್ಛಿಕ ದೃಶ್ಯ ಟಿಪ್ಪಣಿ (ಉದಾ: ಬಕೆಟ್ ತಳದಲ್ಲಿ ಕಂದು ಹೂಳು ಕಂಡುಬಂದಿದೆ)',
      formPhotoAttachBtn: 'ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ',
      formPhotoHint: 'ಕೆಳಗಿನ ಆಯತಾಕಾರದ ಚೌಕಟ್ಟಿನಲ್ಲಿ ಗರಿಷ್ಠ 4 ಫೋಟೋಗಳನ್ನು (JPG, PNG, WebP) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      formPhotoDropTitle: 'ಯಾವುದೇ ಆಯತಾಕಾರದ ಬಾಕ್ಸ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ 4 ಫೋಟೋಗಳನ್ನು ಇಲ್ಲಿ ಹಾಕಿ',
      formPhotoSlotLabel: 'ಫೋಟೋ',
      formPhotoLimitNotice: 'ಪ್ರತಿ ದೂರಿಗೆ ಗರಿಷ್ಠ 4 ಫೋಟೋಗಳಿಗೆ ಮಾತ್ರ ಅವಕಾಶವಿದೆ. ಹೆಚ್ಚುವರಿ ಫೈಲ್‌ಗಳನ್ನು ಕೈಬಿಡಲಾಗಿದೆ.',
      formPhotoRemoveAria: 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
      receiptPhotosLabel: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋಗಳು',
      receiptDepartmentLabel: 'ರವಾನಿಸಿದ ಅಧಿಕೃತ ಇಲಾಖೆ',
      receiptTalukDistrictLabel: 'ತಾಲೂಕು ಮತ್ತು ಜಿಲ್ಲೆ',
      forwardOfficialBtn: 'ಇಲಾಖೆಗೆ ಅಧಿಕೃತ ಇಮೇಲ್ ಪ್ರತಿ ಕಳುಹಿಸಿ',
      charsLabel: 'ಅಕ್ಷರಗಳು',
      formContactLabel: 'ಖಾಸಗಿ ಸಂಪರ್ಕ ಮಾಹಿತಿ',
      optionalTag: '(ಐಚ್ಛಿಕ)',
      formContactPlaceholder: 'ಇಮೇಲ್ ಅಥವಾ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      privacyHint:
        'ಫೋನ್, ಪರ್ಯಾಯ ಫೋನ್, ಇಮೇಲ್ ಮತ್ತು ವಿಳಾಸವನ್ನು ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ ಕಾಣಿಸುವ ಖಾಸಗಿ ವಿಭಾಗದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ.',
      submitBtn: 'ದೂರು ಸಲ್ಲಿಸಿ ಮತ್ತು ಅಧಿಕಾರಿಗಳಿಗೆ ರವಾನಿಸಿ',
      submittingBtn: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
      recentHeading: 'ನೇರ ದೂರು ಸ್ಥಿತಿ ಟ್ರ್ಯಾಕರ್',
      shownSuffix: 'ದಾಖಲಾಗಿದೆ',
      recentIntro: 'ವರದಿ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ ಅಥವಾ ಸ್ಥಿತಿ ಫಿಲ್ಟರ್ ಬಳಸಿ ನೇರ ಪ್ರಗತಿ ಮತ್ತು ಇಲಾಖಾ ರವಾನೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      searchRefPlaceholder: 'ವರದಿ ಸಂಖ್ಯೆ (BLR-S-2026-...) ಅಥವಾ ಪದ ಹುಡುಕಿ',
      myComplaintsToggle: 'ನನ್ನ ದೂರುಗಳು ಮಾತ್ರ',
      statusAll: 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು',
      statusPending: 'ಬಾಕಿ ಇದೆ',
      statusUnderReview: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ',
      statusResolved: 'ಪರಿಹಾರವಾಗಿದೆ',
      reportedByPrefix: 'ದೂರುದಾರರು:',
      householdsAffectedSuffix: 'ಮನೆಗಳು',
      filterAllLocalities: 'ಎಲ್ಲಾ ದಕ್ಷಿಣ ನಗರ ಪ್ರದೇಶಗಳು',
      noFilteredReports: 'ನಿಮ್ಮ ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುವ ದೂರುಗಳಿಲ್ಲ.',
      adminNotesLabel: 'ಅಧಿಕೃತ ಪರಿಶೀಲನಾ ಟಿಪ್ಪಣಿ:',
      adminPanelTitle: 'ನಿರ್ವಾಹಕ ಪರಿಶೀಲನಾ ನಿಯಂತ್ರಣಗಳು',
      adminStatusLabel: 'ಸ್ಥಿತಿ ನವೀಕರಿಸಿ',
      adminNotesPlaceholder: 'ತಪಾಸಣೆಯ ವಿವರ ಅಥವಾ ಪರಿಹಾರ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ...',
      adminSaveBtn: 'ಸ್ಥಿತಿ ಉಳಿಸಿ',
      adminSavingBtn: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
      adminViewContactBtn: 'ಖಾಸಗಿ ನಾಗರಿಕ ವಿವರ ನೋಡಿ',
      adminNoContact: 'ಖಾಸಗಿ ಸಂಪರ್ಕ ಮಾಹಿತಿ ದಾಖಲಾಗಿಲ್ಲ.',
      officialsKicker: 'ನೇರ ಅಧಿಕೃತ ಸಂಪರ್ಕ · ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಇಲಾಖೆಗಳು',
      officialsHeading: 'ಸಮಸ್ಯೆ ಪರಿಹಾರವಾಗದಿದ್ದರೆ ಸಂಪರ್ಕಿಸಬೇಕಾದ ಅಧಿಕಾರಿಗಳು ಮತ್ತು ಕಚೇರಿ ವಿಳಾಸಗಳು',
      officialsIntro:
        'ಮೇಲೆ ದಾಖಲಿಸಿದ ದೂರುಗಳನ್ನು ಸೂಕ್ತ ಬೆಂಗಳೂರು ಇಲಾಖೆಗೆ (BWSSB, BBMP ದಕ್ಷಿಣ ವಲಯ, KSPCB) ವರ್ಗೀಕರಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಸಮಸ್ಯೆ ಶೀಘ್ರವಾಗಿ ಪರಿಹಾರವಾಗದಿದ್ದರೆ ನಿಮ್ಮ ವರದಿ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಕೆಳಗಿನ ಸಹಾಯವಾಣಿ ಅಥವಾ ಕಚೇರಿಗಳನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.',
      officialsPaperBadge: 'Ooru Alert (IEEE IDCIoT-2026) ಇಲಾಖಾ ರವಾನೆ ವಿನ್ಯಾಸ',
      officialsPaperLink: 'Ooru Alert ಪತ್ರ ಓದಿ (PDF)',
      officialsHelplineLabel: 'ಮುಖ್ಯ ಸಹಾಯವಾಣಿ',
      officialsAltPhoneLabel: 'ಕಚೇರಿ ದೂರವಾಣಿ',
      officialsEmailLabel: 'ಅಧಿಕೃತ ಇಮೇಲ್',
      officialsAddressLabel: 'ಕಚೇರಿ ವಿಳಾಸ (ನೇರ ಭೇಟಿಗಾಗಿ)',
      officialsHoursLabel: 'ಭೇಟಿ ಸಮಯ',
      officialsWhenLabel: 'ಯಾವಾಗ ಸಂಪರ್ಕಿಸಬೇಕು:',
      officialsVisitPortalBtn: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್',
      errors: {
        name: 'ಅಕ್ಷರಗಳು ಮತ್ತು ಅಂತರಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ ಹೆಸರು ನಮೂದಿಸಿ (ಸಂಖ್ಯೆಗಳಿಲ್ಲ, ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).',
        phone: 'ಫೋನ್ ಸಂಖ್ಯೆ ನಿಖರವಾಗಿ 10 ಅಂಕಿಗಳಿರಬೇಕು.',
        altPhone: 'ಪರ್ಯಾಯ ಫೋನ್ ಸಂಖ್ಯೆ ನಿಖರವಾಗಿ 10 ಅಂಕಿಗಳಿರಬೇಕು ಅಥವಾ ಖಾಲಿ ಬಿಡಿ.',
        email: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
        houseFlat: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಮನೆ ಅಥವಾ ಫ್ಲ್ಯಾಟ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
        street: 'ದಯವಿಟ್ಟು ಬೀದಿ ಅಥವಾ ರಸ್ತೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳು).',
        locality: 'ದಯವಿಟ್ಟು ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        pinCode: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ.',
        category: 'ದಯವಿಟ್ಟು ಸಮಸ್ಯೆಯ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        otherCategory: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇತರೆ ನೀರಿನ ಸಮಸ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳು).',
        households: 'ದಯವಿಟ್ಟು 1 ರಿಂದ 5000 ರ ಒಳಗೆ ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
        description: 'ದಯವಿಟ್ಟು ಸಮಸ್ಯೆಯ ವಿವರಣೆಯನ್ನು ಬರೆಯಿರಿ (ಕನಿಷ್ಠ 15 ಅಕ್ಷರಗಳು, ಗರಿಷ್ಠ 100 ಪದಗಳು).',
        contact: 'ಮಾನ್ಯ ಇಮೇಲ್ ಅಥವಾ 10 ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
      },
    },
    waterUsage: {
      kicker: 'ದೈನಂದಿನ ಜಲ ಅರಿವು · ನೀರಿನ ಬಳಕೆ, ಉಳಿತಾಯ ಮತ್ತು ಪೋಲು ತಡೆಗಟ್ಟುವಿಕೆ',
      heading: 'ಮೂಲಭೂತ ಜಲ ಜ್ಞಾನ: ಸಮರ್ಪಕ ಬಳಕೆ ಮತ್ತು ನೀರಿನ ಪೋಲು ತಡೆಯುವುದು ಹೇಗೆ',
      intro:
        'ಸುರಕ್ಷಿತ ನೀರು ಜವಾಬ್ದಾರಿಯುತ ದೈನಂದಿನ ಬಳಕೆಯಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ. ಬೇಸಿಗೆಯಲ್ಲಿ ಅಂತರ್ಜಲ ಕೊರತೆ ಎದುರಿಸುವ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರದಲ್ಲಿ ನೀರಿನ ಪೋಲು ತಡೆಯುವುದು ಮತ್ತು ಮರುಬಳಕೆ ಮಾಡುವುದು ಅತ್ಯಗತ್ಯ.',
      benchmarkTitle: 'ಮನೆಯಲ್ಲಿ ನೀರು ಹೇಗೆ ಬಳಕೆಯಾಗುತ್ತದೆ (ಸರಾಸರಿ ಬೆಂಗಳೂರು ಬಳಕೆ)',
      benchmarkSub: 'BIS ಮಾರ್ಗಸೂಚಿಯಂತೆ ಪ್ರತಿ ವ್ಯಕ್ತಿಗೆ ದಿನಕ್ಕೆ ~135 ಲೀಟರ್ ನೀರಿನ ಬಳಕೆ:',
      wastageTitle: 'ಮನೆಯಲ್ಲಿ ನೀರಿನ ಪೋಲು ತಡೆಯಲು 6 ಪ್ರಮುಖ ಕ್ರಮಗಳು',
      wastageSub: 'ಪ್ರತಿ ತಿಂಗಳು ಸಾವಿರಾರು ಲೀಟರ್ ನೀರನ್ನು ಉಳಿಸುವ ಸರಳ ಅಭ್ಯಾಸಗಳು:',
      ooruResearchKicker: 'ನಾಗರಿಕ ದೂರು ರವಾನೆ ವಿನ್ಯಾಸ · IEEE IDCIoT-2026 ಉಲ್ಲೇಖ',
      ooruResearchHeading: 'Ooru Alert: ಬೆಂಗಳೂರಿಗಾಗಿ ಸಮುದಾಯ ನಗರ ಸಮಸ್ಯೆ ವರದಿ ವ್ಯವಸ್ಥೆ',
      ooruResearchBody1:
        'ನಮ್ಮ ದೂರು ವ್ಯವಸ್ಥೆಯು "Ooru Alert – A Crowdsourced Urban Issue Reporting System for Bengaluru" (R. J. Anandhi et al., IEEE IDCIoT 2026) ಸಂಶೋಧನಾ ಪತ್ರದ ತತ್ವಗಳನ್ನು ಒಳಗೊಂಡಿದೆ—ವರ್ಗೀಕರಣ, ಫೋಟೋ ಪುರಾವೆ, ತುರ್ತು ಆದ್ಯತೆ ಮತ್ತು BWSSB, BBMP, KSPCB ಇಲಾಖಾ ರವಾನೆ.',
      ooruResearchBody2:
        'ಫೋಟೋ ಪುರಾವೆ, ನಿಖರ ವಿಳಾಸ/ತಾಲೂಕು ಮತ್ತು ನೈಜ-ಸಮಯದ ಸ್ಥಿತಿ ಟ್ರ್ಯಾಕಿಂಗ್ ಅಧಿಕಾರಿಗಳಿಗೆ ತ್ವರಿತ ಕ್ರಮ ಕೈಗೊಳ್ಳಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      ooruResearchLink: 'Ooru Alert ಸಂಶೋಧನಾ ಪತ್ರ ತೆರೆಯಿರಿ (PDF)',
    },
    about: {
      kicker: 'ಸಾರ್ವಜನಿಕ ಜಲ ಅರಿವು · ಮಾನದಂಡಗಳು, ಕ್ಷೇತ್ರ ಅನುಭವ ಮತ್ತು BIT ಯೋಜನೆ',
      heading: 'ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನಲ್ಲಿ ಸುರಕ್ಷಿತ ಕುಡಿಯುವ ನೀರನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
      intro:
        'ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನ ಮನೆಗಳು ಕಾವೇರಿ ನೀರು, ಬೋರ್‌ವೆಲ್ ಮತ್ತು ಟ್ಯಾಂಕರ್ ನೀರನ್ನು ಅವಲಂಬಿಸಿವೆ. IS 10500 ಮತ್ತು WHO ಮಾನದಂಡಗಳನ್ನು ಅರಿಯುವುದು ಸೂಕ್ತ ಶುದ್ಧೀಕರಣ ಆಯ್ಕೆಗೆ ನೆರವಾಗುತ್ತದೆ.',
      tipsTitle: 'ಪ್ರಾಯೋಗಿಕ ಮನೆಬಳಕೆ ಜಲ ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು',
      labFallbackTitle: 'ಪ್ರಮಾಣೀಕೃತ ಜಲ ಪರೀಕ್ಷೆ',
      labFallbackSub: 'BIS IS 10500:2012 ಮತ್ತು WHO ಮಾರ್ಗಸೂಚಿಗಳ ಆಧಾರಿತ',
      paramsHeading: 'ಪ್ರಮುಖ ಕುಡಿಯುವ ನೀರಿನ ಮಾನದಂಡಗಳು (IS 10500 & WHO)',
      paramsSub:
        'ಈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಬಳಸಲಾದ ಪ್ರಮುಖ ಮಾನದಂಡಗಳು — BIS IS 10500:2012, WHO ಮತ್ತು ICMR ಮಿತಿಗಳೊಂದಿಗೆ.',
      tableParam: 'ಮಾನದಂಡ',
      tableIsLimit: 'IS 10500 ಮಿತಿ',
      tableWhoLimit: 'WHO ಮಾರ್ಗಸೂಚಿ',
      tableMeaning: 'ಇದರ ಅರ್ಥ',
      tableSign: 'ಮನೆಬಳಕೆಯ ಲಕ್ಷಣ',
      stakeholdersKicker: 'ಕ್ಷೇತ್ರ ಅಧ್ಯಯನ · ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ಸಿಬ್ಬಂದಿ ಭೇಟಿ',
      stakeholdersHeading: 'ಸ್ಥಳೀಯ ಜಲ ಪೂರೈಕೆ ಸಿಬ್ಬಂದಿಯ ಸಲಹೆಗಳೊಂದಿಗೆ ರೂಪಿಸಲಾಗಿದೆ',
      stakeholdersIntro:
        'ಬಾಧಿತ ಮನೆಗಳ ಸಂಖ್ಯೆ, ಸ್ಪಷ್ಟ ನೀರಿನಲ್ಲೂ ವಾಸನೆ ದೂರು, ಮತ್ತು ಕಡ್ಡಾಯವಲ್ಲದ ಐಚ್ಛಿಕ ಫೋಟೋ ಪುರಾವೆಯಂತಹ ಸೌಲಭ್ಯಗಳನ್ನು ದಕ್ಷಿಣ ಬೆಂಗಳೂರಿನ ಕ್ಷೇತ್ರ ಸಂದರ್ಶನಗಳ ಆಧಾರದಲ್ಲಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.',
      researchKicker: 'ಈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಸೇರಿಸಲಾದ ವೈಜ್ಞಾನಿಕ ಸಂಶೋಧನೆ',
      researchHeading: 'ವರ್ತೂರು ಕೆರೆ ಋತುಮಾನದ ಬದಲಾವಣೆ ಅಧ್ಯಯನ (IEEE DISCOVER 2024)',
      researchBody1:
        'ಮುಖಪುಟದ ಋತುಮಾನದ ಮಾರ್ಗದರ್ಶಿಯು Pralhad P. Teggi, Harivinod N. ಮತ್ತು Muralikrishna S. N. ಅವರ KSPCB ದೈನಂದಿನ ವರ್ತೂರು ಕೆರೆ ಅಧ್ಯಯನದ ಪ್ರಮುಖ ಅಂಶಗಳನ್ನು ಒಳಗೊಂಡಿದೆ.',
      researchBody2:
        'ಅವರ One-Way ANOVA ವಿಶ್ಲೇಷಣೆಯು pH, ಕದರುತನ, ವಾಹಕತೆ, DO, BOD, COD ಮತ್ತು ಕ್ಲೋರೈಡ್ ಋತುಮಾನಕ್ಕೆ ತಕ್ಕಂತೆ ಬದಲಾಗುತ್ತವೆ (p < 0.001) ಹಾಗೂ ನೈಟ್ರೇಟ್ ವರ್ಷಪೂರ್ತಿ ಸ್ಥಿರವಾಗಿರುತ್ತದೆ (p = 0.793) ಎಂದು ಸಾಬೀತುಪಡಿಸಿದೆ.',
      projectKicker: 'ಸಮುದಾಯ ಯೋಜನೆ (1BCP308) · ಬೆಂಗಳೂರು ಇನ್‌ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಟೆಕ್ನಾಲಜಿ',
      projectHeading: 'ಸಮುದಾಯ ಜಲ ಗುಣಮಟ್ಟ ವರದಿ ಮತ್ತು ಜಾಗೃತಿ ಪೋರ್ಟಲ್',
      projectBody1:
        'ಬೆಂಗಳೂರು ಇನ್‌ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಟೆಕ್ನಾಲಜಿ (ವಿ.ವಿ ಪುರಂ, ಕೆ.ಆರ್ ರಸ್ತೆ, ಬೆಂಗಳೂರು) ಯ III ಸೆಮಿಸ್ಟರ್ CSE-2 ವಿದ್ಯಾರ್ಥಿಗಳು ರೂಪಿಸಿರುವ ಈ ನೇರ ಪೋರ್ಟಲ್, ಫೈರ್‌ಸ್ಟೋರ್ ನೈಜ-ಸಮಯದ ಸಿಂಕ್, 2025–2026 BWSSB/KSPCB ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೂಲ ದತ್ತಾಂಶ, 2025–2026 IEEE ಟೆಲಿಮೆಟ್ರಿ ಉಲ್ಲೇಖಗಳು ಮತ್ತು ಕನ್ನಡ/ಇಂಗ್ಲಿಷ್ ಬೆಂಬಲವನ್ನು ಒದಗಿಸುತ್ತದೆ.',
      projectBody2:
        'ನೇರ ದೂರುಗಳು, ಕ್ಷೇತ್ರ ಅಳತೆಗಳು ಮತ್ತು ಸೂಚನೆಗಳು ನೈಜ ಸಮಯದಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ಅಧಿಕೃತ ಪ್ರಯೋಗಾಲಯ ಪರೀಕ್ಷೆಗಾಗಿ NABL ಮಾನ್ಯತೆ ಪಡೆದ ಪ್ರಯೋಗಾಲಯ ಅಥವಾ BWSSB ಅನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      viewSynopsisLink: 'ಯೋಜನಾ ಸಾರಾಂಶ ನೋಡಿ',
      teamHeading: 'ಯೋಜನಾ ತಂಡ (ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ ವಿಭಾಗ · CSE-2)',
      institutionLine: 'ಬೆಂಗಳೂರು ಇನ್‌ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಟೆಕ್ನಾಲಜಿ (VTU ಸ್ವಾಯತ್ತ ಸಂಸ್ಥೆ), ಕೆ.ಆರ್ ರಸ್ತೆ, ವಿ.ವಿ ಪುರಂ, ಬೆಂಗಳೂರು – 560 004',
    },
    aboutEditor: {
      kicker: 'ಸಂಪಾದಿಸಬಹುದಾದ ನಮ್ಮ ಬಗ್ಗೆ ಮತ್ತು ತಂಡದ ಪುಟ',
      defaultTitle: 'ನಮ್ಮ ಬಗ್ಗೆ',
      editModeBtn: 'ಸಂಪಾದಿಸಿ',
      previewModeBtn: 'ಮುನ್ನೋಟ ನೋಡಿ',
      saveBtn: 'ಬದಲಾವಣೆ ಉಳಿಸಿ',
      savedNotice: 'ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.',
      clearAllBtn: 'ಎಲ್ಲವನ್ನೂ ತೆರವುಗೊಳಿಸಿ',
      aboutSectionHeading: 'ನಮ್ಮ ಬಗ್ಗೆ ವಿಭಾಗ',
      aboutTitleLabel: 'ಪುಟದ ಶೀರ್ಷಿಕೆ',
      aboutTitlePlaceholder: 'ನಿಮ್ಮ ಶೀರ್ಷಿಕೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...',
      aboutBodyLabel: 'ನಮ್ಮ ಬಗ್ಗೆ ವಿವರಣೆ',
      aboutBodyPlaceholder:
        'ನಿಮ್ಮ ಯೋಜನೆ, ಉದ್ದೇಶ, ಕಾಲೇಜು ಅಥವಾ ಸಮುದಾಯದ ಗುರಿಗಳ ಬಗ್ಗೆ ಇಲ್ಲಿ ಬರೆಯಿರಿ...',
      emptyAboutHint: 'ಈ ವಿಭಾಗವು ಪ್ರಸ್ತುತ ಖಾಲಿಯಾಗಿದೆ. ನಿಮ್ಮ ವಿವರಣೆಯನ್ನು ಸೇರಿಸಲು ಮೇಲಿನ "ಸಂಪಾದಿಸಿ" ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.',
      teamSectionHeading: 'ನಮ್ಮ ತಂಡ (4 ಸದಸ್ಯರು)',
      teamSectionSub: 'ನಿಮ್ಮ 4 ತಂಡದ ಸದಸ್ಯರ ಫೋಟೋ, ಹೆಸರು, ಪಾತ್ರ, ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇಮೇಲ್ ಸೇರಿಸಿ.',
      memberLabel: 'ತಂಡದ ಸದಸ್ಯರು',
      uploadPhotoBtn: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್',
      changePhotoBtn: 'ಫೋಟೋ ಬದಲಿಸಿ',
      removePhotoBtn: 'ತೆಗೆಯಿರಿ',
      photoSlotHint: 'ತಂಡದ ಸದಸ್ಯರ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ',
      nameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
      namePlaceholder: 'ಸದಸ್ಯರ ಹೆಸರು ನಮೂದಿಸಿ',
      roleLabel: 'ಪಾತ್ರ / USN (ಐಚ್ಛಿಕ)',
      rolePlaceholder: 'ಉದಾ: CSE-2 · 1BI25CS...',
      phoneLabel: 'ಫೋನ್ ಸಂಖ್ಯೆ',
      phonePlaceholder: 'ಉದಾ: 9876543210',
      emailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
      emailPlaceholder: 'ಉದಾ: member@example.com',
      noContactSet: 'ಸಂಪಾದನೆ ಮೋಡ್‌ನಲ್ಲಿ ವಿವರ ಸೇರಿಸಿ',
      localSaveHint: 'ನಿಮ್ಮ ವಿವರಣೆ, 4 ತಂಡದ ಫೋಟೋಗಳು, ಹೆಸರು ಮತ್ತು ಸಂಪರ್ಕ ಮಾಹಿತಿ ಈ ಸಾಧನದಲ್ಲಿ ಸ್ವಯಂ ಉಳಿಯುತ್ತದೆ.',
    },
    locationBar: {
      promptTitle: 'ಎಲ್ಲಾ ಪುಟಗಳಲ್ಲಿ ನಿಮ್ಮ ನಿಖರ ಪ್ರದೇಶದ ವಿವರ ಪಡೆಯಲು ಸ್ಥಳ ಅನುಮತಿ ನೀಡುವಿರಾ?',
      promptBody:
        'ಲ್ಯಾಪ್‌ಟಾಪ್ ಮತ್ತು ಮೊಬೈಲ್ ಎರಡರಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ (ಸಾಧನ ಸ್ಥಳ + ಸ್ವಯಂ ನೆಟ್‌ವರ್ಕ್ ಪತ್ತೆ ಅಥವಾ ನಿಖರ ಬೀದಿ/ಪಿನ್‌ಕೋಡ್). ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ಇತರ 14 ಪ್ರದೇಶಗಳನ್ನು ನೋಡಬಹುದು.',
      allowBtn: 'ಅನುಮತಿಸಿ ಮತ್ತು ಸ್ಥಳ ಪತ್ತೆಹಚ್ಚಿ',
      enterStreetBtn: 'ಬೀದಿ / ಪಿನ್‌ಕೋಡ್ ನಮೂದಿಸಿ',
      detectingText: 'ನಿಮ್ಮ ನಿಖರ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಲಾಗುತ್ತಿದೆ (ಲ್ಯಾಪ್‌ಟಾಪ್ ಬೆಂಬಲದೊಂದಿಗೆ)...',
      yourLocationLabel: 'ನಿಮ್ಮ ಸ್ಥಳ:',
      stationLabel: 'ಕೇಂದ್ರ:',
      switchAreaLabel: 'ಬೇರೆ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ',
      pinpointBtn: 'ಬೀದಿ / ಪಿನ್',
      redetectBtn: 'ಮತ್ತೆ ಪತ್ತೆಹಚ್ಚಿ',
      networkBtn: 'ನೆಟ್‌ವರ್ಕ್ ಪತ್ತೆ',
      inactiveHint: 'ಎಲ್ಲಾ ಪುಟಗಳಲ್ಲಿ ನಿಮ್ಮ ಪ್ರದೇಶದ ನೀರಿನ ವಿವರ ನೋಡಲು ಸ್ಥಳವನ್ನು ಗುರುತಿಸಿ, ಅಥವಾ ಎಲ್ಲಾ 14 ಪ್ರದೇಶಗಳನ್ನು ವೀಕ್ಷಿಸಿ.',
      pinInputPlaceholder: 'ಬೀದಿ, ಬ್ಲಾಕ್ ಅಥವಾ ಪಿನ್‌ಕೋಡ್ ನಮೂದಿಸಿ (ಉದಾ: ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್, 560078)...',
      pinApplyBtn: 'ಪ್ರದೇಶ ಗುರುತಿಸಿ',
    },
    locationSpotlight: {
      kicker: 'ನಿಮ್ಮ ನಿಖರ ಸ್ಥಳಕ್ಕಾಗಿ ವೈಯಕ್ತಿಕ ವಿವರ · ನೇರ ಸಿಂಕ್',
      heading: 'ನಿಮ್ಮ ಪ್ರದೇಶದ ನೀರಿನ ಗುಣಮಟ್ಟದ ವಿವರಗಳು',
      matchedStationPrefix: 'ಹತ್ತಿರದ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಮೇಲ್ವಿಚಾರಣಾ ಕೇಂದ್ರ:',
      tailoredAwarenessLabel: 'ನಿಮ್ಮ ಪ್ರದೇಶಕ್ಕಾಗಿ ಶುದ್ಧೀಕರಣ ಮತ್ತು ಸುರಕ್ಷತಾ ಸಲಹೆ:',
      localAlertsLabel: 'ನಿಮ್ಮ ಪ್ರದೇಶದ ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳು',
      localComplaintsLabel: 'ಇಲ್ಲಿನ ದಾಖಲಾದ ದೂರುಗಳು',
      localReadingsLabel: 'ಇಲ್ಲಿನ ನೇರ ನಾಗರಿಕ ಅಳತೆಗಳು',
      fullDetailsBtn: 'ಪೂರ್ಣ ನಕ್ಷೆ ಮತ್ತು ಪ್ರವೃತ್ತಿ',
    },
    ieeeResources: {
      kicker: 'ನಾಗರಿಕರಿಗಾಗಿ ಪರಿಶೀಲಿತ IEEE ಸಂಶೋಧನಾ ಗ್ರಂಥಾಲಯ (2025–2026 ನೇರ ಸಿಂಕ್)',
      heading: 'IEEE ನೇರ ಡೇಟಾ ಸಿಂಕ್, ಜಲ ಗುಣಮಟ್ಟ ಮತ್ತು ಸಂರಕ್ಷಣಾ ಸಂಪನ್ಮೂಲಗಳು',
      intro:
        'ನೈಜ-ಸಮಯದ IoT/ಕ್ಲೌಡ್ ಜಲ ಟೆಲಿಮೆಟ್ರಿ, LoRaWAN ಡಿಜಿಟಲ್ ಟ್ವಿನ್, ಬೆಂಗಳೂರು ನಾಗರಿಕ ವರದಿ (IEEE IDCIoT 2026), ಜಲ ಗುಣಮಟ್ಟ AI ಮತ್ತು ಪೈಪ್ ಸೋರಿಕೆ ಪತ್ತೆಯ ಕುರಿತ ಇತ್ತೀಚಿನ 2025–2026 IEEE ಸಂಶೋಧನಾ ಪ್ರಬಂಧಗಳನ್ನು ಅಧ್ಯಯನ ಮಾಡಿ.',
      browseAllIeeeBtn: '2025–2026 IEEE Xplore ವೀಕ್ಷಿಸಿ',
      filterLabel: 'ವಿಷಯ:',
      filterAll: 'ಎಲ್ಲಾ IEEE ಪ್ರಬಂಧಗಳು',
      filterLiveSync: 'ನೇರ ಡೇಟಾ ಸಿಂಕ್ (2025–2026)',
      filterBengaluru: 'ಬೆಂಗಳೂರು ಅಧ್ಯಯನಗಳು',
      filterQuality: 'ಜಲ ಗುಣಮಟ್ಟ ಮತ್ತು AI',
      filterConservation: 'ಸೋರಿಕೆ ಮತ್ತು ಸಂರಕ್ಷಣೆ',
      recentBadge: '2025–2026 ನೇರ ಸಿಂಕ್',
      portalReferenceTag: 'ಲಗತ್ತಿಸಲಾದ IEEE PDF',
      citizenActionLabel: 'ನಾಗರಿಕರಿಗೆ ಮುಖ್ಯ ಸಲಹೆ:',
      attachedPdfNote: 'ಪೂರ್ಣ PDF ಈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿಯೇ ಲಭ್ಯವಿದೆ',
      ieeeXploreNote: 'IEEE Xplore ನಲ್ಲಿ ಪ್ರಕಟಿತ (DOI ಪರಿಶೀಲಿತ)',
      openPdfBtn: 'IEEE PDF ತೆರೆಯಿರಿ',
      openIeeeBtn: 'IEEE / DOI ನಲ್ಲಿ ನೋಡಿ',
    },
    footer: {
      description:
        'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ನಗರ ನಿವಾಸಿಗಳಿಗಾಗಿ ನೇರ ಜಲ ಗುಣಮಟ್ಟ ಪರಿಶೀಲನೆ, ಋತುಮಾನದ ಜಾಗೃತಿ, ದೂರು ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ನಿರ್ವಾಹಕ ಪರಿಶೀಲನೆ ಒದಗಿಸುವ ದ್ವಿಭಾಷಾ ನಾಗರಿಕ-ತಂತ್ರಜ್ಞಾನ ಪೋರ್ಟಲ್.',
      navHeading: 'ಪೋರ್ಟಲ್ ಪುಟಗಳು',
      noticeHeading: 'ದತ್ತಾಂಶ ಪಾರದರ್ಶಕತೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಸೂಚನೆ',
      noticeBody:
        'ದೂರುಗಳು, ನೇರ ಅಳತೆಗಳು ಮತ್ತು ಸೂಚನೆಗಳು 2025–2026 IEEE IoT/ಕ್ಲೌಡ್ ಮಾನದಂಡಗಳಂತೆ Firebase Firestore ಮೂಲಕ ನೇರ ಸಿಂಕ್ ಆಗುತ್ತವೆ; ಹೊಸ ಅಳತೆ ಇಲ್ಲದ ಪ್ರದೇಶಗಳಲ್ಲಿ 2025–2026 BWSSB/KSPCB ದಕ್ಷಿಣ ಬೆಂಗಳೂರು ಮೂಲ ಮೌಲ್ಯಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತದೆ.',
      bottomLeft: 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಜಲ ಗುಣಮಟ್ಟ ಪೋರ್ಟಲ್ · BIT CSE-2 ಸಮುದಾಯ ಯೋಜನೆ',
      bottomRight: 'ಮಾನದಂಡಗಳು: BIS IS 10500 · WHO · IEEE 2025–2026 ನೇರ ಸಿಂಕ್',
    },
    status: {
      safeFull: 'ಸುರಕ್ಷಿತ (IS 10500 ಮಿತಿಯಲ್ಲಿದೆ)',
      safeShort: 'ಸುರಕ್ಷಿತ',
      moderateFull: 'ಮಧ್ಯಮ — ನಿಗಾ ಅಗತ್ಯ',
      moderateShort: 'ಮಧ್ಯಮ',
      attentionFull: 'ಗಮನ ಅಗತ್ಯ (ಹೆಚ್ಚಿನ ಮಟ್ಟ)',
      attentionShort: 'ಗಮನ ಅಗತ್ಯ',
    },
  },
};
