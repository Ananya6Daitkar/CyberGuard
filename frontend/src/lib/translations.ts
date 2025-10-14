// Translation system for Legal India Map
// Supports Hindi, English, and other Indian languages

export type Language = 'en' | 'hi' | 'bn';

// Legal service types enum for translations
export enum LegalServiceType {
  COURT = 'COURT',
  LEGAL_AID = 'LEGAL_AID',
  POLICE_STATION = 'POLICE_STATION',
  LAWYER_OFFICE = 'LAWYER_OFFICE'
}

// Page-specific translations interface
export interface PageTranslations {
  title: string;
  subtitle: string;
  description: string;
  content: Record<string, string>;
}

export interface Translations {
  // Navigation
  nav: {
    title: string;
    subtitle: string;
    backToMap: string;
    about: string;
    documentation: string;
    analytics: string;
    home: string;
  };
  
  // Common UI
  common: {
    loading: string;
    error: string;
    close: string;
    clear: string;
    search: string;
    filter: string;
    export: string;
    generate: string;
    view: string;
    select: string;
    reset: string;
    apply: string;
    cancel: string;
    all: string;
    none: string;
  };

  // Filter-specific translations
  filters: {
    title: string;
    serviceTypes: string;
    jurisdictionLevels: string;
    serviceLevels: string;
    courtTypes: string;
    location: string;
    accessibility: string;
    languageSupport: string;
    clearAll: string;
    applyFilters: string;
    activeFilters: string;
    noResults: string;
    searchPlaceholder: string;
    accessibilityFeatures: {
      wheelchairAccessible: string;
      signLanguage: string;
      brailleSupport: string;
      audioAssistance: string;
    };
  };
  
  // Map Interface
  map: {
    title: string;
    description: string;
    totalHotspots: string;
    criticalAreas: string;
    statesCovered: string;
    legalCoverage: string;
    overview: string;
    riskDistribution: string;
    currentSelection: string;
    mapLegend: string;
    quickActions: string;
    viewAnalytics: string;
    generateReports: string;
    exportData: string;
    clearSelection: string;
    resetView: string;
    showStats: string;
    hideStats: string;
  };
  
  // Risk Levels
  risk: {
    low: string;
    medium: string;
    high: string;
    critical: string;
  };
  
  // Jurisdictions
  jurisdiction: {
    state: string;
    district: string;
    courtJurisdiction: string;
    jurisdiction: string;
    population: string;
    area: string;
    headquarters: string;
    contact: string;
  };
  
  // Hotspots
  hotspot: {
    hotspot: string;
    incidents: string;
    amount: string;
    riskLevel: string;
    type: string;
    confidence: string;
    investigatingAgency: string;
  };
  
  // Analytics
  analytics: {
    title: string;
    description: string;
    keyMetrics: string;
    totalIncidents: string;
    financialImpact: string;
    topStates: string;
    timeRange: string;
    lastWeek: string;
    lastMonth: string;
    last3Months: string;
    lastYear: string;
    requiresAttention: string;
  };
  
  // About Page
  about: {
    title: string;
    subtitle: string;
    mission: string;
    missionText: string;
    coverage: string;
    coverageText: string;
    keyFeatures: string;
    technicalSpecs: string;
    territorialIntegrity: string;
    territorialText: string;
    exploreMap: string;
  };
  
  // Features
  features: {
    interactiveMapping: string;
    interactiveMappingDesc: string;
    hotspotAnalysis: string;
    hotspotAnalysisDesc: string;
    legalJurisdictions: string;
    legalJurisdictionsDesc: string;
    analyticsDashboard: string;
    analyticsDashboardDesc: string;
    advancedSearch: string;
    advancedSearchDesc: string;
    mobileReady: string;
    mobileReadyDesc: string;
  };
  
  // Territories
  territories: {
    jammukashmir: string;
    jammukashmirDesc: string;
    ladakh: string;
    ladakhDesc: string;
    arunachalPradesh: string;
    arunachalPradeshDesc: string;
  };
  
  // Footer
  footer: {
    copyright: string;
    officialBoundaries: string;
    completeTerritorialIntegrity: string;
    privacyPolicy: string;
    termsOfUse: string;
    contact: string;
  };

  // Legal terminology
  legal: {
    serviceTypes: {
      [LegalServiceType.COURT]: string;
      [LegalServiceType.LEGAL_AID]: string;
      [LegalServiceType.POLICE_STATION]: string;
      [LegalServiceType.LAWYER_OFFICE]: string;
    };
    courtTypes: {
      civil: string;
      criminal: string;
      family: string;
      commercial: string;
      supreme: string;
      high: string;
      district: string;
      session: string;
    };
    jurisdictionLevels: {
      district: string;
      state: string;
      highCourt: string;
      supremeCourt: string;
    };
    serviceLevels: {
      basic: string;
      intermediate: string;
      comprehensive: string;
      specialized: string;
    };
    legalTerms: {
      jurisdiction: string;
      plaintiff: string;
      defendant: string;
      petition: string;
      appeal: string;
      verdict: string;
      hearing: string;
      case: string;
      lawyer: string;
      judge: string;
      court: string;
      legal: string;
      law: string;
      justice: string;
      rights: string;
      procedure: string;
      evidence: string;
      witness: string;
      trial: string;
      settlement: string;
    };
  };

  // Page-specific translations
  pages: {
    home: PageTranslations;
    about: PageTranslations;
    analytics: PageTranslations;
    documentation: PageTranslations;
    demo: PageTranslations;
  };
}

// English translations
export const en: Translations = {
  nav: {
    title: "Legal India Map",
    subtitle: "Official GoI map • Kashmir, Ladakh, Arunachal Pradesh included",
    backToMap: "← Back to Map",
    about: "About",
    documentation: "Docs",
    analytics: "Analytics",
    home: "Home"
  },
  
  common: {
    loading: "Loading...",
    error: "Error",
    close: "Close",
    clear: "Clear",
    search: "Search",
    filter: "Filter",
    export: "Export",
    generate: "Generate",
    view: "View",
    select: "Select",
    reset: "Reset",
    apply: "Apply",
    cancel: "Cancel",
    all: "All",
    none: "None"
  },

  filters: {
    title: "Filter Legal Services",
    serviceTypes: "Service Types",
    jurisdictionLevels: "Jurisdiction Levels",
    serviceLevels: "Service Levels",
    courtTypes: "Court Types",
    location: "Location",
    accessibility: "Accessibility",
    languageSupport: "Language Support",
    clearAll: "Clear All Filters",
    applyFilters: "Apply Filters",
    activeFilters: "Active Filters",
    noResults: "No results found with current filters",
    searchPlaceholder: "Search by city, state, or district...",
    accessibilityFeatures: {
      wheelchairAccessible: "Wheelchair Accessible",
      signLanguage: "Sign Language Support",
      brailleSupport: "Braille Support",
      audioAssistance: "Audio Assistance"
    }
  },
  
  map: {
    title: "🇮🇳 Legal India Map",
    description: "Interactive legal jurisdiction mapping system covering all Indian territories including disputed regions.",
    totalHotspots: "Total Hotspots",
    criticalAreas: "Critical Areas",
    statesCovered: "States & UTs",
    legalCoverage: "High Courts",
    overview: "Overview",
    riskDistribution: "Risk Distribution",
    currentSelection: "Current Selection",
    mapLegend: "Map Legend",
    quickActions: "Quick Actions",
    viewAnalytics: "📊 View Analytics",
    generateReports: "📋 Generate Reports",
    exportData: "💾 Export Data",
    clearSelection: "Clear Selection",
    resetView: "Reset View",
    showStats: "Show Stats",
    hideStats: "Hide Stats"
  },
  
  risk: {
    low: "Low",
    medium: "Medium",
    high: "High",
    critical: "Critical"
  },
  
  jurisdiction: {
    state: "State",
    district: "District",
    courtJurisdiction: "Court Jurisdiction",
    jurisdiction: "Jurisdiction",
    population: "Population",
    area: "Area",
    headquarters: "Headquarters",
    contact: "Contact"
  },
  
  hotspot: {
    hotspot: "Hotspot",
    incidents: "Incidents",
    amount: "Amount",
    riskLevel: "Risk Level",
    type: "Type",
    confidence: "Confidence",
    investigatingAgency: "Investigating Agency"
  },
  
  analytics: {
    title: "Analytics Dashboard",
    description: "Comprehensive legal statistics and trends across India",
    keyMetrics: "Key Metrics",
    totalIncidents: "Total Incidents",
    financialImpact: "Financial Impact",
    topStates: "Top States by Incidents",
    timeRange: "Time Range",
    lastWeek: "Last 7 days",
    lastMonth: "Last 30 days",
    last3Months: "Last 90 days",
    lastYear: "Last year",
    requiresAttention: "Requires immediate attention"
  },
  
  about: {
    title: "About Legal India Map",
    subtitle: "Comprehensive legal jurisdiction mapping system for law enforcement and legal professionals",
    mission: "🎯 Mission",
    missionText: "To provide law enforcement agencies, legal professionals, and legal investigators with accurate, real-time jurisdiction mapping across all Indian territories including disputed regions like Kashmir, Ladakh, and Arunachal Pradesh.",
    coverage: "🗺️ Coverage",
    coverageText: "Complete coverage of India's 28 states, 8 union territories, 766 districts, and all high court jurisdictions. Includes official Government of India boundaries with full territorial integrity representation.",
    keyFeatures: "Key Features",
    technicalSpecs: "Technical Specifications",
    territorialIntegrity: "Territorial Integrity",
    territorialText: "This system represents the complete territorial integrity of India as per the Government of India's official position. All disputed territories including Pakistan Occupied Kashmir (POK), Aksai Chin, and Arunachal Pradesh are shown as integral parts of India.",
    exploreMap: "Explore the Map →"
  },
  
  features: {
    interactiveMapping: "Interactive Mapping",
    interactiveMappingDesc: "Explore detailed maps with state, district, and court jurisdiction boundaries. Pan, zoom, and interact with real-time data.",
    hotspotAnalysis: "Hotspot Analysis",
    hotspotAnalysisDesc: "Identify legal service hotspots with service level classification, case tracking, and trend analysis.",
    legalJurisdictions: "Legal Jurisdictions",
    legalJurisdictionsDesc: "Automatic jurisdiction assignment with complete coverage of Indian legal territories and court systems.",
    analyticsDashboard: "Analytics Dashboard",
    analyticsDashboardDesc: "Comprehensive statistics, trend analysis, and reporting tools for data-driven decision making.",
    advancedSearch: "Advanced Search",
    advancedSearchDesc: "Search and filter by location, jurisdiction type, service level, and case categories.",
    mobileReady: "Mobile Ready",
    mobileReadyDesc: "Fully responsive design optimized for desktop, tablet, and mobile devices."
  },
  
  territories: {
    jammukashmir: "🏔️ Jammu & Kashmir",
    jammukashmirDesc: "Complete J&K including Pakistan Occupied Kashmir (POK) regions as per Indian territorial claims.",
    ladakh: "🏔️ Ladakh",
    ladakhDesc: "Full Ladakh territory including Aksai Chin region with complete boundary representation.",
    arunachalPradesh: "🌲 Arunachal Pradesh",
    arunachalPradeshDesc: "Complete Arunachal Pradesh territory as per McMahon Line and Indian sovereignty."
  },
  
  footer: {
    copyright: "© 2024 Legal India Map • Official Government of India Boundaries •",
    officialBoundaries: "Official Government of India Boundaries",
    completeTerritorialIntegrity: "Complete Territorial Integrity",
    privacyPolicy: "Privacy Policy",
    termsOfUse: "Terms of Use",
    contact: "Contact"
  },

  legal: {
    serviceTypes: {
      [LegalServiceType.COURT]: "Court",
      [LegalServiceType.LEGAL_AID]: "Legal Aid Center",
      [LegalServiceType.POLICE_STATION]: "Police Station",
      [LegalServiceType.LAWYER_OFFICE]: "Lawyer Office"
    },
    courtTypes: {
      civil: "Civil Court",
      criminal: "Criminal Court",
      family: "Family Court",
      commercial: "Commercial Court",
      supreme: "Supreme Court",
      high: "High Court",
      district: "District Court",
      session: "Sessions Court"
    },
    jurisdictionLevels: {
      district: "District Level",
      state: "State Level",
      highCourt: "High Court Level",
      supremeCourt: "Supreme Court Level"
    },
    serviceLevels: {
      basic: "Basic Services",
      intermediate: "Intermediate Services",
      comprehensive: "Comprehensive Services",
      specialized: "Specialized Services"
    },
    legalTerms: {
      jurisdiction: "Jurisdiction",
      plaintiff: "Plaintiff",
      defendant: "Defendant",
      petition: "Petition",
      appeal: "Appeal",
      verdict: "Verdict",
      hearing: "Hearing",
      case: "Case",
      lawyer: "Lawyer",
      judge: "Judge",
      court: "Court",
      legal: "Legal",
      law: "Law",
      justice: "Justice",
      rights: "Rights",
      procedure: "Procedure",
      evidence: "Evidence",
      witness: "Witness",
      trial: "Trial",
      settlement: "Settlement"
    }
  },

  pages: {
    home: {
      title: "Legal India Map - Home",
      subtitle: "Comprehensive Legal Jurisdiction Mapping System",
      description: "Interactive legal jurisdiction mapping system covering all Indian territories including disputed regions.",
      content: {
        welcomeMessage: "Welcome to India's most comprehensive legal jurisdiction mapping platform",
        exploreFeatures: "Explore comprehensive legal mapping features",
        realTimeStats: "Real-Time Legal Statistics",
        liveData: "Live data from across India's legal landscape",
        keyFeatures: "Key Features",
        comprehensiveTools: "Comprehensive tools for law enforcement and legal professionals",
        territorialCoverage: "Complete Territorial Coverage",
        officialBoundaries: "Official Government of India boundaries with full territorial integrity",
        readyToExplore: "Ready to Explore?",
        startExploring: "Start exploring India's legal landscape with our comprehensive mapping system",
        launchMap: "Launch Interactive Map",
        viewAnalytics: "View Analytics"
      }
    },
    about: {
      title: "About Legal India Map",
      subtitle: "Comprehensive legal jurisdiction mapping system for law enforcement and legal professionals",
      description: "Learn about our mission, coverage, and technical specifications for legal jurisdiction mapping across India.",
      content: {
        missionTitle: "Mission",
        missionDescription: "To provide law enforcement agencies, legal professionals, and legal investigators with accurate, real-time jurisdiction mapping across all Indian territories including disputed regions like Kashmir, Ladakh, and Arunachal Pradesh.",
        coverageTitle: "Coverage",
        coverageDescription: "Complete coverage of India's 28 states, 8 union territories, 766 districts, and all high court jurisdictions. Includes official Government of India boundaries with full territorial integrity representation.",
        keyFeaturesTitle: "Key Features",
        technicalSpecsTitle: "Technical Specifications",
        territorialIntegrityTitle: "Territorial Integrity",
        territorialIntegrityDescription: "This system represents the complete territorial integrity of India as per the Government of India's official position. All disputed territories including Pakistan Occupied Kashmir (POK), Aksai Chin, and Arunachal Pradesh are shown as integral parts of India.",
        exploreMapButton: "Explore the Map"
      }
    },
    analytics: {
      title: "Analytics Dashboard",
      subtitle: "Comprehensive Legal Statistics and Trends",
      description: "Comprehensive legal statistics and trends across India's legal jurisdiction system.",
      content: {
        keyMetricsTitle: "Key Metrics",
        totalHotspots: "Total Legal Service Points",
        totalIncidents: "Total Legal Cases",
        financialImpact: "Legal Service Capacity",
        criticalAreas: "Priority Areas",
        riskDistribution: "Service Level Distribution",
        topStates: "Top States by Legal Activity",
        timeRangeLabel: "Time Range",
        generateReports: "Generate Reports",
        exportData: "Export Data",
        viewOnMap: "View on Map"
      }
    },
    documentation: {
      title: "Documentation",
      subtitle: "Complete Guide to Legal India Map",
      description: "Comprehensive documentation for using the Legal India Map system effectively.",
      content: {
        gettingStarted: "Getting Started",
        quickStartGuide: "Quick Start Guide",
        keyboardShortcuts: "Keyboard Shortcuts",
        features: "Features",
        interactiveMapping: "Interactive Mapping",
        legalAnalysis: "Legal Service Analysis",
        jurisdictions: "Legal Jurisdictions",
        apiReference: "API Reference",
        troubleshooting: "Troubleshooting",
        support: "Support"
      }
    },
    demo: {
      title: "Multilingual Support Demo",
      subtitle: "Experience Legal India Map in Multiple Languages",
      description: "Experience the Legal India Map in multiple Indian languages with full translation support.",
      content: {
        currentLanguage: "Current Language",
        languageShowcase: "Language Showcase",
        riskLevels: "Service Levels",
        jurisdictionTypes: "Jurisdiction Types",
        territorialIntegrity: "Territorial Integrity",
        actionButtons: "Action Buttons",
        exploreMap: "Explore Map",
        viewAnalytics: "View Analytics"
      }
    }
  }
};

// Hindi translations
export const hi: Translations = {
  nav: {
    title: "कानूनी भारत मानचित्र",
    subtitle: "आधिकारिक भारत सरकार मानचित्र • कश्मीर, लद्दाख, अरुणाचल प्रदेश शामिल",
    backToMap: "← मानचित्र पर वापस",
    about: "के बारे में",
    documentation: "दस्तावेज़",
    analytics: "विश्लेषण",
    home: "होम"
  },
  
  common: {
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    close: "बंद करें",
    clear: "साफ़ करें",
    search: "खोजें",
    filter: "फ़िल्टर",
    export: "निर्यात",
    generate: "उत्पन्न करें",
    view: "देखें",
    select: "चुनें",
    reset: "रीसेट",
    apply: "लागू करें",
    cancel: "रद्द करें",
    all: "सभी",
    none: "कोई नहीं"
  },

  filters: {
    title: "कानूनी सेवाओं को फ़िल्टर करें",
    serviceTypes: "सेवा प्रकार",
    jurisdictionLevels: "न्यायाधिकार स्तर",
    serviceLevels: "सेवा स्तर",
    courtTypes: "न्यायालय प्रकार",
    location: "स्थान",
    accessibility: "पहुंच",
    languageSupport: "भाषा समर्थन",
    clearAll: "सभी फ़िल्टर साफ़ करें",
    applyFilters: "फ़िल्टर लागू करें",
    activeFilters: "सक्रिय फ़िल्टर",
    noResults: "वर्तमान फ़िल्टर के साथ कोई परिणाम नहीं मिला",
    searchPlaceholder: "शहर, राज्य या जिले के आधार पर खोजें...",
    accessibilityFeatures: {
      wheelchairAccessible: "व्हीलचेयर सुलभ",
      signLanguage: "सांकेतिक भाषा समर्थन",
      brailleSupport: "ब्रेल समर्थन",
      audioAssistance: "ऑडियो सहायता"
    }
  },
  
  map: {
    title: "🇮🇳 कानूनी भारत मानचित्र",
    description: "विवादित क्षेत्रों सहित सभी भारतीय क्षेत्रों को कवर करने वाला इंटरैक्टिव कानूनी न्यायाधिकार मैपिंग सिस्टम।",
    totalHotspots: "कुल हॉटस्पॉट",
    criticalAreas: "गंभीर क्षेत्र",
    statesCovered: "राज्य और केंद्र शासित प्रदेश",
    legalCoverage: "उच्च न्यायालय",
    overview: "अवलोकन",
    riskDistribution: "जोखिम वितरण",
    currentSelection: "वर्तमान चयन",
    mapLegend: "मानचित्र किंवदंती",
    quickActions: "त्वरित कार्य",
    viewAnalytics: "📊 विश्लेषण देखें",
    generateReports: "📋 रिपोर्ट बनाएं",
    exportData: "💾 डेटा निर्यात करें",
    clearSelection: "चयन साफ़ करें",
    resetView: "दृश्य रीसेट करें",
    showStats: "आंकड़े दिखाएं",
    hideStats: "आंकड़े छुपाएं"
  },
  
  risk: {
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    critical: "गंभीर"
  },
  
  jurisdiction: {
    state: "राज्य",
    district: "जिला",
    courtJurisdiction: "न्यायालय क्षेत्राधिकार",
    jurisdiction: "न्यायाधिकार",
    population: "जनसंख्या",
    area: "क्षेत्रफल",
    headquarters: "मुख्यालय",
    contact: "संपर्क"
  },
  
  hotspot: {
    hotspot: "हॉटस्पॉट",
    incidents: "घटनाएं",
    amount: "राशि",
    riskLevel: "जोखिम स्तर",
    type: "प्रकार",
    confidence: "विश्वास",
    investigatingAgency: "जांच एजेंसी"
  },
  
  analytics: {
    title: "विश्लेषण डैशबोर्ड",
    description: "भारत भर में व्यापक कानूनी आंकड़े और रुझान",
    keyMetrics: "मुख्य मेट्रिक्स",
    totalIncidents: "कुल घटनाएं",
    financialImpact: "वित्तीय प्रभाव",
    topStates: "घटनाओं के आधार पर शीर्ष राज्य",
    timeRange: "समय सीमा",
    lastWeek: "पिछले 7 दिन",
    lastMonth: "पिछले 30 दिन",
    last3Months: "पिछले 90 दिन",
    lastYear: "पिछला साल",
    requiresAttention: "तत्काल ध्यान देने की आवश्यकता"
  },
  
  about: {
    title: "कानूनी भारत मानचित्र के बारे में",
    subtitle: "कानून प्रवर्तन और कानूनी पेशेवरों के लिए व्यापक कानूनी न्यायाधिकार मैपिंग सिस्टम",
    mission: "🎯 मिशन",
    missionText: "कानून प्रवर्तन एजेंसियों, कानूनी पेशेवरों और कानूनी जांचकर्ताओं को कश्मीर, लद्दाख और अरुणाचल प्रदेश जैसे विवादित क्षेत्रों सहित सभी भारतीय क्षेत्रों में सटीक, वास्तविक समय न्यायाधिकार मैपिंग प्रदान करना।",
    coverage: "🗺️ कवरेज",
    coverageText: "भारत के 28 राज्यों, 8 केंद्र शासित प्रदेशों, 766 जिलों और सभी उच्च न्यायालय न्यायाधिकारों का पूर्ण कवरेज। पूर्ण क्षेत्रीय अखंडता प्रतिनिधित्व के साथ आधिकारिक भारत सरकार की सीमाएं शामिल हैं।",
    keyFeatures: "मुख्य विशेषताएं",
    technicalSpecs: "तकनीकी विनिर्देश",
    territorialIntegrity: "क्षेत्रीय अखंडता",
    territorialText: "यह सिस्टम भारत सरकार की आधिकारिक स्थिति के अनुसार भारत की पूर्ण क्षेत्रीय अखंडता का प्रतिनिधित्व करता है। पाकिस्तान अधिकृत कश्मीर (पीओके), अक्साई चिन और अरुणाचल प्रदेश सहित सभी विवादित क्षेत्रों को भारत के अभिन्न अंग के रूप में दिखाया गया है।",
    exploreMap: "मानचित्र देखें →"
  },
  
  features: {
    interactiveMapping: "इंटरैक्टिव मैपिंग",
    interactiveMappingDesc: "राज्य, जिला और न्यायालय न्यायाधिकार सीमाओं के साथ विस्तृत मानचित्र देखें। वास्तविक समय डेटा के साथ पैन, ज़ूम और इंटरैक्ट करें।",
    hotspotAnalysis: "हॉटस्पॉट विश्लेषण",
    hotspotAnalysisDesc: "सेवा स्तर वर्गीकरण, मामले की ट्रैकिंग और ट्रेंड विश्लेषण के साथ कानूनी सेवा हॉटस्पॉट की पहचान करें।",
    legalJurisdictions: "कानूनी न्यायाधिकार",
    legalJurisdictionsDesc: "भारतीय कानूनी क्षेत्रों और न्यायालय प्रणालियों के पूर्ण कवरेज के साथ स्वचालित न्यायाधिकार असाइनमेंट।",
    analyticsDashboard: "विश्लेषण डैशबोर्ड",
    analyticsDashboardDesc: "डेटा-संचालित निर्णय लेने के लिए व्यापक आंकड़े, ट्रेंड विश्लेषण और रिपोर्टिंग उपकरण।",
    advancedSearch: "उन्नत खोज",
    advancedSearchDesc: "स्थान, न्यायाधिकार प्रकार, सेवा स्तर और मामले की श्रेणियों के आधार पर खोजें और फ़िल्टर करें।",
    mobileReady: "मोबाइल तैयार",
    mobileReadyDesc: "डेस्कटॉप, टैबलेट और मोबाइल उपकरणों के लिए अनुकूलित पूर्ण उत्तरदायी डिज़ाइन।"
  },
  
  territories: {
    jammukashmir: "🏔️ जम्मू और कश्मीर",
    jammukashmirDesc: "भारतीय क्षेत्रीय दावों के अनुसार पाकिस्तान अधिकृत कश्मीर (पीओके) क्षेत्रों सहित पूर्ण जम्मू और कश्मीर।",
    ladakh: "🏔️ लद्दाख",
    ladakhDesc: "पूर्ण सीमा प्रतिनिधित्व के साथ अक्साई चिन क्षेत्र सहित पूर्ण लद्दाख क्षेत्र।",
    arunachalPradesh: "🌲 अरुणाचल प्रदेश",
    arunachalPradeshDesc: "मैकमोहन लाइन और भारतीय संप्रभुता के अनुसार पूर्ण अरुणाचल प्रदेश क्षेत्र।"
  },
  
  footer: {
    copyright: "© 2024 कानूनी भारत मानचित्र • आधिकारिक भारत सरकार सीमाएं •",
    officialBoundaries: "आधिकारिक भारत सरकार सीमाएं",
    completeTerritorialIntegrity: "पूर्ण क्षेत्रीय अखंडता",
    privacyPolicy: "गोपनीयता नीति",
    termsOfUse: "उपयोग की शर्तें",
    contact: "संपर्क"
  },

  legal: {
    serviceTypes: {
      [LegalServiceType.COURT]: "न्यायालय",
      [LegalServiceType.LEGAL_AID]: "कानूनी सहायता केंद्र",
      [LegalServiceType.POLICE_STATION]: "पुलिस स्टेशन",
      [LegalServiceType.LAWYER_OFFICE]: "वकील कार्यालय"
    },
    courtTypes: {
      civil: "दीवानी न्यायालय",
      criminal: "फौजदारी न्यायालय",
      family: "पारिवारिक न्यायालय",
      commercial: "वाणिज्यिक न्यायालय",
      supreme: "सर्वोच्च न्यायालय",
      high: "उच्च न्यायालय",
      district: "जिला न्यायालय",
      session: "सत्र न्यायालय"
    },
    jurisdictionLevels: {
      district: "जिला स्तर",
      state: "राज्य स्तर",
      highCourt: "उच्च न्यायालय स्तर",
      supremeCourt: "सर्वोच्च न्यायालय स्तर"
    },
    serviceLevels: {
      basic: "बुनियादी सेवाएं",
      intermediate: "मध्यम सेवाएं",
      comprehensive: "व्यापक सेवाएं",
      specialized: "विशेषज्ञ सेवाएं"
    },
    legalTerms: {
      jurisdiction: "न्यायाधिकार",
      plaintiff: "वादी",
      defendant: "प्रतिवादी",
      petition: "याचिका",
      appeal: "अपील",
      verdict: "फैसला",
      hearing: "सुनवाई",
      case: "मामला",
      lawyer: "वकील",
      judge: "न्यायाधीश",
      court: "न्यायालय",
      legal: "कानूनी",
      law: "कानून",
      justice: "न्याय",
      rights: "अधिकार",
      procedure: "प्रक्रिया",
      evidence: "साक्ष्य",
      witness: "गवाह",
      trial: "मुकदमा",
      settlement: "समझौता"
    }
  },

  pages: {
    home: {
      title: "कानूनी भारत मानचित्र - होम",
      subtitle: "व्यापक कानूनी न्यायाधिकार मैपिंग सिस्टम",
      description: "विवादित क्षेत्रों सहित सभी भारतीय क्षेत्रों को कवर करने वाला इंटरैक्टिव कानूनी न्यायाधिकार मैपिंग सिस्टम।",
      content: {
        welcomeMessage: "भारत के सबसे व्यापक कानूनी न्यायाधिकार मैपिंग प्लेटफॉर्म में आपका स्वागत है",
        exploreFeatures: "व्यापक कानूनी मैपिंग सुविधाओं का अन्वेषण करें",
        realTimeStats: "वास्तविक समय कानूनी आंकड़े",
        liveData: "भारत के कानूनी परिदृश्य से लाइव डेटा",
        keyFeatures: "मुख्य विशेषताएं",
        comprehensiveTools: "कानून प्रवर्तन और कानूनी पेशेवरों के लिए व्यापक उपकरण",
        territorialCoverage: "पूर्ण क्षेत्रीय कवरेज",
        officialBoundaries: "पूर्ण क्षेत्रीय अखंडता के साथ आधिकारिक भारत सरकार की सीमाएं",
        readyToExplore: "अन्वेषण के लिए तैयार?",
        startExploring: "हमारे व्यापक मैपिंग सिस्टम के साथ भारत के कानूनी परिदृश्य का अन्वेषण शुरू करें",
        launchMap: "इंटरैक्टिव मानचित्र लॉन्च करें",
        viewAnalytics: "विश्लेषण देखें"
      }
    },
    about: {
      title: "कानूनी भारत मानचित्र के बारे में",
      subtitle: "कानून प्रवर्तन और कानूनी पेशेवरों के लिए व्यापक कानूनी न्यायाधिकार मैपिंग सिस्टम",
      description: "भारत भर में कानूनी न्यायाधिकार मैपिंग के लिए हमारे मिशन, कवरेज और तकनीकी विनिर्देशों के बारे में जानें।",
      content: {
        missionTitle: "मिशन",
        missionDescription: "कानून प्रवर्तन एजेंसियों, कानूनी पेशेवरों और कानूनी जांचकर्ताओं को कश्मीर, लद्दाख और अरुणाचल प्रदेश जैसे विवादित क्षेत्रों सहित सभी भारतीय क्षेत्रों में सटीक, वास्तविक समय न्यायाधिकार मैपिंग प्रदान करना।",
        coverageTitle: "कवरेज",
        coverageDescription: "भारत के 28 राज्यों, 8 केंद्र शासित प्रदेशों, 766 जिलों और सभी उच्च न्यायालय न्यायाधिकारों का पूर्ण कवरेज। पूर्ण क्षेत्रीय अखंडता प्रतिनिधित्व के साथ आधिकारिक भारत सरकार की सीमाएं शामिल हैं।",
        keyFeaturesTitle: "मुख्य विशेषताएं",
        technicalSpecsTitle: "तकनीकी विनिर्देश",
        territorialIntegrityTitle: "क्षेत्रीय अखंडता",
        territorialIntegrityDescription: "यह सिस्टम भारत सरकार की आधिकारिक स्थिति के अनुसार भारत की पूर्ण क्षेत्रीय अखंडता का प्रतिनिधित्व करता है। पाकिस्तान अधिकृत कश्मीर (पीओके), अक्साई चिन और अरुणाचल प्रदेश सहित सभी विवादित क्षेत्रों को भारत के अभिन्न अंग के रूप में दिखाया गया है।",
        exploreMapButton: "मानचित्र देखें"
      }
    },
    analytics: {
      title: "विश्लेषण डैशबोर्ड",
      subtitle: "व्यापक कानूनी आंकड़े और रुझान",
      description: "भारत की कानूनी न्यायाधिकार प्रणाली में व्यापक कानूनी आंकड़े और रुझान।",
      content: {
        keyMetricsTitle: "मुख्य मेट्रिक्स",
        totalHotspots: "कुल कानूनी सेवा बिंदु",
        totalIncidents: "कुल कानूनी मामले",
        financialImpact: "कानूनी सेवा क्षमता",
        criticalAreas: "प्राथमिकता क्षेत्र",
        riskDistribution: "सेवा स्तर वितरण",
        topStates: "कानूनी गतिविधि के आधार पर शीर्ष राज्य",
        timeRangeLabel: "समय सीमा",
        generateReports: "रिपोर्ट बनाएं",
        exportData: "डेटा निर्यात करें",
        viewOnMap: "मानचित्र पर देखें"
      }
    },
    documentation: {
      title: "दस्तावेज़",
      subtitle: "कानूनी भारत मानचित्र के लिए पूर्ण गाइड",
      description: "कानूनी भारत मानचित्र सिस्टम का प्रभावी रूप से उपयोग करने के लिए व्यापक दस्तावेज़।",
      content: {
        gettingStarted: "शुरुआत करना",
        quickStartGuide: "त्वरित प्रारंभ गाइड",
        keyboardShortcuts: "कीबोर्ड शॉर्टकट",
        features: "विशेषताएं",
        interactiveMapping: "इंटरैक्टिव मैपिंग",
        legalAnalysis: "कानूनी सेवा विश्लेषण",
        jurisdictions: "कानूनी न्यायाधिकार",
        apiReference: "API संदर्भ",
        troubleshooting: "समस्या निवारण",
        support: "सहायता"
      }
    },
    demo: {
      title: "बहुभाषी समर्थन डेमो",
      subtitle: "कई भाषाओं में कानूनी भारत मानचित्र का अनुभव करें",
      description: "पूर्ण अनुवाद समर्थन के साथ कई भारतीय भाषाओं में कानूनी भारत मानचित्र का अनुभव करें।",
      content: {
        currentLanguage: "वर्तमान भाषा",
        languageShowcase: "भाषा प्रदर्शन",
        riskLevels: "सेवा स्तर",
        jurisdictionTypes: "न्यायाधिकार प्रकार",
        territorialIntegrity: "क्षेत्रीय अखंडता",
        actionButtons: "कार्य बटन",
        exploreMap: "मानचित्र देखें",
        viewAnalytics: "विश्लेषण देखें"
      }
    }
  }
};
// Tamil translations
export const ta: Translations = {
  nav: {
    title: "சட்டப்பூர்வ இந்திய வரைபடம்",
    subtitle: "அதிகாரப்பூர்வ இந்திய அரசாங்க வரைபடம் • காஷ்மீர், லடாக், அருணாச்சல பிரதேசம் அடங்கும்",
    backToMap: "← வரைபடத்திற்குத் திரும்பு",
    about: "பற்றி",
    documentation: "ஆவணம்",
    analytics: "பகுப்பாய்வு",
    home: "முகப்பு"
  },
  
  common: {
    loading: "ஏற்றுகிறது...",
    error: "பிழை",
    close: "மூடு",
    clear: "அழி",
    search: "தேடு",
    filter: "வடிகட்டு",
    export: "ஏற்றுமதி",
    generate: "உருவாக்கு",
    view: "பார்",
    select: "தேர்ந்தெடு",
    reset: "மீட்டமை"
  },
  
  map: {
    title: "🇮🇳 சட்டப்பூர்வ இந்திய வரைபடம்",
    description: "சர்ச்சைக்குரிய பகுதிகள் உட்பட அனைத்து இந்தியப் பகுதிகளையும் உள்ளடக்கிய ஊடாடும் சட்ட அதிகார வரம்பு மேப்பிங் அமைப்பு.",
    totalHotspots: "மொத்த ஹாட்ஸ்பாட்கள்",
    criticalAreas: "முக்கியமான பகுதிகள்",
    statesCovered: "மாநிலங்கள் மற்றும் யூனியன் பிரதேசங்கள்",
    legalCoverage: "உயர் நீதிமன்றம்",
    overview: "கண்ணோட்டம்",
    riskDistribution: "இடர் விநியோகம்",
    currentSelection: "தற்போதைய தேர்வு",
    mapLegend: "வரைபட விளக்கம்",
    quickActions: "விரைவான செயல்பாடுகள்",
    viewAnalytics: "📊 பகுப்பாய்வுகளைக் காண்க",
    generateReports: "📋 அறிக்கைகளை உருவாக்கு",
    exportData: "💾 தரவை ஏற்றுமதி செய்",
    clearSelection: "தேர்வை அழி",
    resetView: "காட்சியை மீட்டமை",
    showStats: "புள்ளிவிவரங்களைக் காட்டு",
    hideStats: "புள்ளிவிவரங்களை மறை"
  },
  
  risk: {
    low: "குறைவு",
    medium: "நடுத்தரம்",
    high: "அதிகம்",
    critical: "மிக அதிகம்"
  },
  
  jurisdiction: {
    state: "மாநிலம்",
    district: "மாவட்டம்",
    courtJurisdiction: "நீதிமன்ற அதிகார வரம்பு",
    jurisdiction: "அதிகார வரம்பு",
    population: "மக்கள் தொகை",
    area: "பரப்பளவு",
    headquarters: "தலைமையகம்",
    contact: "தொடர்பு"
  },
  
  hotspot: {
    hotspot: "ஹாட்ஸ்பாட்",
    incidents: "சம்பவங்கள்",
    amount: "தொகை",
    riskLevel: "இடர் நிலை",
    type: "வகை",
    confidence: "நம்பிக்கை",
    investigatingAgency: "விசாரணை நிறுவனம்"
  },
  
  analytics: {
    title: "பகுப்பாய்வு டாஷ்போர்டு",
    description: "இந்தியா முழுவதும் விரிவான சட்டப் புள்ளிவிவரங்கள் மற்றும் போக்குகள்",
    keyMetrics: "முக்கிய அளவீடுகள்",
    totalIncidents: "மொத்த சம்பவங்கள்",
    financialImpact: "நிதித் தாக்கம்",
    topStates: "சம்பவங்களின் அடிப்படையில் சிறந்த மாநிலங்கள்",
    timeRange: "கால வரம்பு",
    lastWeek: "கடந்த 7 நாட்கள்",
    lastMonth: "கடந்த 30 நாட்கள்",
    last3Months: "கடந்த 90 நாட்கள்",
    lastYear: "கடந்த ஆண்டு",
    requiresAttention: "உடனடி கவனம் தேவை"
  },
  
  about: {
    title: "சட்டப்பூர்வ இந்திய வரைபடம் பற்றி",
    subtitle: "சட்ட அமலாக்கம் மற்றும் சட்ட வல்லுநர்களுக்கான விரிவான சட்ட அதிகார வரம்பு மேப்பிங் அமைப்பு",
    mission: "🎯 நோக்கம்",
    missionText: "காஷ்மீர், லடாக் மற்றும் அருணாச்சல பிரதேசம் போன்ற சர்ச்சைக்குரிய பகுதிகள் உட்பட அனைத்து இந்தியப் பகுதிகளிலும் சட்ட அமலாக்க முகவர், சட்ட வல்லுநர்கள் மற்றும் சட்ட ஆய்வாளர்களுக்கு துல்லியமான, நிகழ்நேர அதிகார வரம்பு மேப்பிங்கை வழங்குதல்.",
    coverage: "🗺️ பாதுகாப்பு",
    coverageText: "இந்தியாவின் 28 மாநிலங்கள், 8 யூனியன் பிரதேசங்கள், 766 மாவட்டங்கள் மற்றும் அனைத்து உயர் நீதிமன்ற அதிகார வரம்புகளின் முழுமையான பாதுகாப்பு. முழுமையான பிராந்திய ஒருமைப்பாடு பிரதிநிதித்துவத்துடன் அதிகாரப்பூர்வ இந்திய அரசாங்க எல்லைகள் சேர்க்கப்பட்டுள்ளன.",
    keyFeatures: "முக்கிய அம்சங்கள்",
    technicalSpecs: "தொழில்நுட்ப விவரக்குறிப்புகள்",
    territorialIntegrity: "பிராந்திய ஒருமைப்பாடு",
    territorialText: "இந்த அமைப்பு இந்திய அரசாங்கத்தின் அதிகாரப்பூர்வ நிலைப்பாட்டின்படி இந்தியாவின் முழுமையான பிராந்திய ஒருமைப்பாட்டைக் குறிக்கிறது. பாகிஸ்தான் ஆக்கிரமிப்பு காஷ்மீர் (POK), அக்சாய் சின் மற்றும் அருணாச்சல பிரதேசம் உள்ளிட்ட அனைத்து சர்ச்சைக்குரிய பகுதிகளும் இந்தியாவின் ஒருங்கிணைந்த பகுதிகளாகக் காட்டப்பட்டுள்ளன.",
    exploreMap: "வரைபடத்தைக் காண்க →"
  },
  
  features: {
    interactiveMapping: "ஊடாடும் மேப்பிங்",
    interactiveMappingDesc: "மாநில, மாவட்ட மற்றும் நீதிமன்ற அதிகார வரம்பு எல்லைகளுடன் விரிவான வரைபடங்களைக் காண்க. நிகழ்நேர தரவுகளுடன் பான், பெரிதாக்கு மற்றும் தொடர்பு கொள்ளுங்கள்.",
    hotspotAnalysis: "ஹாட்ஸ்பாட் பகுப்பாய்வு",
    hotspotAnalysisDesc: "சேவை நிலை வகைப்பாடு, வழக்கு கண்காணிப்பு மற்றும் போக்கு பகுப்பாய்வு மூலம் சட்ட சேவை ஹாட்ஸ்பாட்களை அடையாளம் காணவும்.",
    legalJurisdictions: "சட்ட அதிகார வரம்புகள்",
    legalJurisdictionsDesc: "இந்திய சட்டப் பகுதிகள் மற்றும் நீதிமன்ற அமைப்புகளின் முழுமையான பாதுகாப்புடன் தானியங்கு அதிகார வரம்பு ஒதுக்கீடு.",
    analyticsDashboard: "பகுப்பாய்வு டாஷ்போர்டு",
    analyticsDashboardDesc: "தரவு சார்ந்த முடிவெடுப்பதற்கான விரிவான புள்ளிவிவரங்கள், போக்கு பகுப்பாய்வு மற்றும் அறிக்கையிடல் கருவிகள்.",
    advancedSearch: "மேம்பட்ட தேடல்",
    advancedSearchDesc: "இடம், அதிகார வரம்பு வகை, சேவை நிலை மற்றும் வழக்கு வகைகளின் அடிப்படையில் தேடவும் மற்றும் வடிகட்டவும்.",
    mobileReady: "மொபைல் தயார்",
    mobileReadyDesc: "டெஸ்க்டாப்புகள், டேப்லெட்டுகள் மற்றும் மொபைல் சாதனங்களுக்கு உகந்ததாக்கப்பட்ட முழுமையான பதிலளிக்கக்கூடிய வடிவமைப்பு."
  },
  
  territories: {
    jammukashmir: "🏔️ ஜம்மு மற்றும் காஷ்மீர்",
    jammukashmirDesc: "இந்திய பிராந்திய கோரிக்கைகளின்படி பாகிஸ்தான் ஆக்கிரமிப்பு காஷ்மீர் (POK) பகுதிகள் உட்பட முழு ஜம்மு மற்றும் காஷ்மீர்.",
    ladakh: "🏔️ லடாக்",
    ladakhDesc: "முழு எல்லைப் பிரதிநிதித்துவத்துடன் அக்சாய் சின் பகுதி உட்பட முழு லடாக் பகுதி.",
    arunachalPradesh: "🌲 அருணாச்சல பிரதேசம்",
    arunachalPradeshDesc: "மக்மஹோன் கோடு மற்றும் இந்திய இறையாண்மைக்கு ஏற்ப முழுமையான அருணாச்சல பிரதேசப் பகுதி."
  },
  
  footer: {
    copyright: "© 2024 சட்டப்பூர்வ இந்திய வரைபடம் • அதிகாரப்பூர்வ இந்திய அரசாங்க எல்லைகள் •",
    officialBoundaries: "அதிகாரப்பூர்வ இந்திய அரசாங்க எல்லைகள்",
    completeTerritorialIntegrity: "முழுமையான பிராந்திய ஒருமைப்பாடு",
    privacyPolicy: "தனியுரிமைக் கொள்கை",
    termsOfUse: "பயன்பாட்டு விதிமுறைகள்",
    contact: "தொடர்பு"
  },

  legal: {
    serviceTypes: {
      [LegalServiceType.COURT]: "நீதிமன்றம்",
      [LegalServiceType.LEGAL_AID]: "சட்ட உதவி மையம்",
      [LegalServiceType.POLICE_STATION]: "காவல் நிலையம்",
      [LegalServiceType.LAWYER_OFFICE]: "வழக்கறிஞர் அலுவலகம்"
    },
    courtTypes: {
      civil: "சிவில் நீதிமன்றம்",
      criminal: "குற்றவியல் நீதிமன்றம்",
      family: "குடும்ப நீதிமன்றம்",
      commercial: "வர்த்தக நீதிமன்றம்",
      supreme: "உச்ச நீதிமன்றம்",
      high: "உயர் நீதிமன்றம்",
      district: "மாவட்ட நீதிமன்றம்",
      session: "அமர்வு நீதிமன்றம்"
    },
    jurisdictionLevels: {
      district: "மாவட்ட நிலை",
      state: "மாநில நிலை",
      highCourt: "உயர் நீதிமன்ற நிலை",
      supremeCourt: "உச்ச நீதிமன்ற நிலை"
    },
    serviceLevels: {
      basic: "அடிப்படை சேவைகள்",
      intermediate: "இடைநிலை சேவைகள்",
      comprehensive: "விரிவான சேவைகள்",
      specialized: "சிறப்பு சேவைகள்"
    },
    legalTerms: {
      jurisdiction: "அதிகார வரம்பு",
      plaintiff: "வாதி",
      defendant: "பிரதிவாதி",
      petition: "மனு",
      appeal: "மேல்முறையீடு",
      verdict: "தீர்ப்பு",
      hearing: "விசாரணை",
      case: "வழக்கு",
      lawyer: "வழக்கறிஞர்",
      judge: "நீதிபதி",
      court: "நீதிமன்றம்",
      legal: "சட்டப்பூர்வ",
      law: "சட்டம்",
      justice: "நீதி",
      rights: "உரிமைகள்",
      procedure: "செயல்முறை",
      evidence: "சாட்சியம்",
      witness: "சாட்சி",
      trial: "விசாரணை",
      settlement: "தீர்வு"
    }
  },

  pages: {
    home: {
      title: "சட்டப்பூர்வ இந்திய வரைபடம் - முகப்பு",
      subtitle: "விரிவான சட்ட அதிகார வரம்பு மேப்பிங் அமைப்பு",
      description: "சர்ச்சைக்குரிய பகுதிகள் உட்பட அனைத்து இந்தியப் பகுதிகளையும் உள்ளடக்கிய ஊடாடும் சட்ட அதிகார வரம்பு மேப்பிங் அமைப்பு.",
      content: {
        welcomeMessage: "இந்தியாவின் மிக விரிவான சட்ட அதிகார வரம்பு மேப்பிங் தளத்திற்கு வரவேற்கிறோம்",
        exploreFeatures: "விரிவான சட்ட மேப்பிங் அம்சங்களை ஆராயுங்கள்",
        realTimeStats: "நிகழ்நேர சட்டப் புள்ளிவிவரங்கள்",
        liveData: "இந்தியாவின் சட்ட நிலப்பரப்பிலிருந்து நேரடி தரவு",
        keyFeatures: "முக்கிய அம்சங்கள்",
        comprehensiveTools: "சட்ட அமலாக்கம் மற்றும் சட்ட வல்லுநர்களுக்கான விரிவான கருவிகள்",
        territorialCoverage: "முழுமையான பிராந்திய பாதுகாப்பு",
        officialBoundaries: "முழுமையான பிராந்திய ஒருமைப்பாட்டுடன் அதிகாரப்பூர்வ இந்திய அரசாங்க எல்லைகள்",
        readyToExplore: "ஆராயத் தயாரா?",
        startExploring: "எங்கள் விரிவான மேப்பிங் அமைப்புடன் இந்தியாவின் சட்ட நிலப்பரப்பை ஆராயத் தொடங்குங்கள்",
        launchMap: "ஊடாடும் வரைபடத்தைத் தொடங்குங்கள்",
        viewAnalytics: "பகுப்பாய்வுகளைக் காண்க"
      }
    },
    about: {
      title: "சட்டப்பூர்வ இந்திய வரைபடம் பற்றி",
      subtitle: "சட்ட அமலாக்கம் மற்றும் சட்ட வல்லுநர்களுக்கான விரிவான சட்ட அதிகார வரம்பு மேப்பிங் அமைப்பு",
      description: "இந்தியா முழுவதும் சட்ட அதிகார வரம்பு மேப்பிங்கிற்கான எங்கள் நோக்கம், பாதுகாப்பு மற்றும் தொழில்நுட்ப விவரக்குறிப்புகள் பற்றி அறிக.",
      content: {
        missionTitle: "நோக்கம்",
        missionDescription: "காஷ்மீர், லடாக் மற்றும் அருணாச்சல பிரதேசம் போன்ற சர்ச்சைக்குரிய பகுதிகள் உட்பட அனைத்து இந்தியப் பகுதிகளிலும் சட்ட அமலாக்க முகவர், சட்ட வல்லுநர்கள் மற்றும் சட்ட ஆய்வாளர்களுக்கு துல்லியமான, நிகழ்நேர அதிகார வரம்பு மேப்பிங்கை வழங்குதல்.",
        coverageTitle: "பாதுகாப்பு",
        coverageDescription: "இந்தியாவின் 28 மாநிலங்கள், 8 யூனியன் பிரதேசங்கள், 766 மாவட்டங்கள் மற்றும் அனைத்து உயர் நீதிமன்ற அதிகார வரம்புகளின் முழுமையான பாதுகாப்பு. முழுமையான பிராந்திய ஒருமைப்பாடு பிரதிநிதித்துவத்துடன் அதிகாரப்பூர்வ இந்திய அரசாங்க எல்லைகள் சேர்க்கப்பட்டுள்ளன.",
        keyFeaturesTitle: "முக்கிய அம்சங்கள்",
        technicalSpecsTitle: "தொழில்நுட்ப விவரக்குறிப்புகள்",
        territorialIntegrityTitle: "பிராந்திய ஒருமைப்பாடு",
        territorialIntegrityDescription: "இந்த அமைப்பு இந்திய அரசாங்கத்தின் அதிகாரப்பூர்வ நிலைப்பாட்டின்படி இந்தியாவின் முழுமையான பிராந்திய ஒருமைப்பாட்டைக் குறிக்கிறது. பாகிஸ்தான் ஆக்கிரமிப்பு காஷ்மீர் (POK), அக்சாய் சின் மற்றும் அருணாச்சல பிரதேசம் உள்ளிட்ட அனைத்து சர்ச்சைக்குரிய பகுதிகளும் இந்தியாவின் ஒருங்கிணைந்த பகுதிகளாகக் காட்டப்பட்டுள்ளன.",
        exploreMapButton: "வரைபடத்தைக் காண்க"
      }
    },
    analytics: {
      title: "பகுப்பாய்வு டாஷ்போர்டு",
      subtitle: "விரிவான சட்டப் புள்ளிவிவரங்கள் மற்றும் போக்குகள்",
      description: "இந்தியாவின் சட்ட அதிகார வரம்பு அமைப்பில் விரிவான சட்டப் புள்ளிவிவரங்கள் மற்றும் போக்குகள்.",
      content: {
        keyMetricsTitle: "முக்கிய அளவீடுகள்",
        totalHotspots: "மொத்த சட்ட சேவை புள்ளிகள்",
        totalIncidents: "மொத்த சட்ட வழக்குகள்",
        financialImpact: "சட்ட சேவை திறன்",
        criticalAreas: "முன்னுரிமைப் பகுதிகள்",
        riskDistribution: "சேவை நிலை விநியோகம்",
        topStates: "சட்ட செயல்பாட்டின் அடிப்படையில் சிறந்த மாநிலங்கள்",
        timeRangeLabel: "கால வரம்பு",
        generateReports: "அறிக்கைகளை உருவாக்கு",
        exportData: "தரவை ஏற்றுமதி செய்",
        viewOnMap: "வரைபடத்தில் காண்க"
      }
    },
    documentation: {
      title: "ஆவணம்",
      subtitle: "சட்டப்பூர்வ இந்திய வரைபடத்திற்கான முழுமையான வழிகாட்டி",
      description: "சட்டப்பூர்வ இந்திய வரைபட அமைப்பை திறம்பட பயன்படுத்த விரிவான ஆவணம்.",
      content: {
        gettingStarted: "தொடங்குதல்",
        quickStartGuide: "விரைவு தொடக்க வழிகாட்டி",
        keyboardShortcuts: "விசைப்பலகை குறுக்குவழிகள்",
        features: "அம்சங்கள்",
        interactiveMapping: "ஊடாடும் மேப்பிங்",
        legalAnalysis: "சட்ட சேவை பகுப்பாய்வு",
        jurisdictions: "சட்ட அதிகார வரம்புகள்",
        apiReference: "API குறிப்பு",
        troubleshooting: "சரிசெய்தல்",
        support: "ஆதரவு"
      }
    },
    demo: {
      title: "பன்மொழி ஆதரவு டெமோ",
      subtitle: "பல மொழிகளில் சட்டப்பூர்வ இந்திய வரைபடத்தை அனுபவிக்கவும்",
      description: "முழு மொழிபெயர்ப்பு ஆதரவுடன் பல இந்திய மொழிகளில் சட்டப்பூர்வ இந்திய வரைபடத்தை அனுபவிக்கவும்.",
      content: {
        currentLanguage: "தற்போதைய மொழி",
        languageShowcase: "மொழி காட்சி",
        riskLevels: "சேவை நிலைகள்",
        jurisdictionTypes: "அதிகார வரம்பு வகைகள்",
        territorialIntegrity: "பிராந்திய ஒருமைப்பாடு",
        actionButtons: "செயல்பாடு பொத்தான்கள்",
        exploreMap: "வரைபடத்தைக் காண்க",
        viewAnalytics: "பகுப்பாய்வுகளைக் காண்க"
      }
    }
  }
};

// Bengali translations (basic implementation)
export const bn: Translations = {
  nav: {
    title: "আইনি ভারত মানচিত্র",
    subtitle: "সরকারি ভারত সরকার মানচিত্র • কাশ্মীর, লাদাখ, অরুণাচল প্রদেশ অন্তর্ভুক্ত",
    backToMap: "← মানচিত্রে ফিরে যান",
    about: "সম্পর্কে",
    documentation: "ডকুমেন্টেশন",
    analytics: "বিশ্লেষণ",
    home: "হোম"
  },
  
  common: {
    loading: "লোড হচ্ছে...",
    error: "ত্রুটি",
    close: "বন্ধ করুন",
    clear: "পরিষ্কার করুন",
    search: "অনুসন্ধান",
    filter: "ফিল্টার",
    export: "রপ্তানি",
    generate: "তৈরি করুন",
    view: "দেখুন",
    select: "নির্বাচন করুন",
    reset: "রিসেট"
  },
  
  map: {
    title: "🇮🇳 আইনি ভারত মানচিত্র",
    description: "বিতর্কিত অঞ্চল সহ সমস্ত ভারতীয় অঞ্চল কভার করে ইন্টারঅ্যাক্টিভ আইনি এখতিয়ার ম্যাপিং সিস্টেম।",
    totalHotspots: "মোট হটস্পট",
    criticalAreas: "গুরুত্বপূর্ণ এলাকা",
    statesCovered: "রাজ্য ও কেন্দ্রশাসিত অঞ্চল",
    legalCoverage: "উচ্চ আদালত",
    overview: "সংক্ষিপ্ত বিবরণ",
    riskDistribution: "ঝুঁকি বিতরণ",
    currentSelection: "বর্তমান নির্বাচন",
    mapLegend: "মানচিত্র কিংবদন্তি",
    quickActions: "দ্রুত কর্ম",
    viewAnalytics: "📊 বিশ্লেষণ দেখুন",
    generateReports: "📋 রিপোর্ট তৈরি করুন",
    exportData: "💾 ডেটা রপ্তানি করুন",
    clearSelection: "নির্বাচন পরিষ্কার করুন",
    resetView: "দৃশ্য রিসেট করুন",
    showStats: "পরিসংখ্যান দেখান",
    hideStats: "পরিসংখ্যান লুকান"
  },
  
  risk: {
    low: "কম",
    medium: "মাঝারি",
    high: "উচ্চ",
    critical: "গুরুতর"
  },
  
  jurisdiction: {
    state: "রাজ্য",
    district: "জেলা",
    courtJurisdiction: "আদালতের এখতিয়ার",
    jurisdiction: "এখতিয়ার",
    population: "জনসংখ্যা",
    area: "এলাকা",
    headquarters: "সদর দপ্তর",
    contact: "যোগাযোগ"
  },
  
  hotspot: {
    hotspot: "হটস্পট",
    incidents: "ঘটনা",
    amount: "পরিমাণ",
    riskLevel: "ঝুঁকির মাত্রা",
    type: "ধরন",
    confidence: "আস্থা",
    investigatingAgency: "তদন্তকারী সংস্থা"
  },
  
  analytics: {
    title: "বিশ্লেষণ ড্যাশবোর্ড",
    description: "ভারত জুড়ে ব্যাপক আইনি পরিসংখ্যান এবং প্রবণতা",
    keyMetrics: "মূল মেট্রিক্স",
    totalIncidents: "মোট ঘটনা",
    financialImpact: "আর্থিক প্রভাব",
    topStates: "ঘটনার ভিত্তিতে শীর্ষ রাজ্য",
    timeRange: "সময়সীমা",
    lastWeek: "গত ৭ দিন",
    lastMonth: "গত ৩০ দিন",
    last3Months: "গত ৯০ দিন",
    lastYear: "গত বছর",
    requiresAttention: "তাৎক্ষণিক মনোযোগ প্রয়োজন"
  },
  
  about: {
    title: "আইনি ভারত মানচিত্র সম্পর্কে",
    subtitle: "আইন প্রয়োগকারী এবং আইনি পেশাদারদের জন্য ব্যাপক আইনি এখতিয়ার ম্যাপিং সিস্টেম",
    mission: "🎯 মিশন",
    missionText: "আইন প্রয়োগকারী সংস্থা, আইনি পেশাদার এবং আইনি তদন্তকারীদের কাশ্মীর, লাদাখ এবং অরুণাচল প্রদেশের মতো বিতর্কিত অঞ্চল সহ সমস্ত ভারতীয় অঞ্চলে নির্ভুল, রিয়েল-টাইম এখতিয়ার ম্যাপিং প্রদান করা।",
    coverage: "🗺️ কভারেজ",
    coverageText: "ভারতের ২৮টি রাজ্য, ৮টি কেন্দ্রশাসিত অঞ্চল, ৭৬৬টি জেলা এবং সমস্ত উচ্চ আদালতের এখতিয়ারের সম্পূর্ণ কভারেজ। সম্পূর্ণ আঞ্চলিক অখণ্ডতা প্রতিনিধিত্ব সহ সরকারি ভারত সরকারের সীমানা অন্তর্ভুক্ত।",
    keyFeatures: "মূল বৈশিষ্ট্য",
    technicalSpecs: "প্রযুক্তিগত বিশেষ বিবরণ",
    territorialIntegrity: "আঞ্চলিক অখণ্ডতা",
    territorialText: "এই সিস্টেমটি ভারত সরকারের সরকারি অবস্থান অনুযায়ী ভারতের সম্পূর্ণ আঞ্চলিক অখণ্ডতার প্রতিনিধিত্ব করে। পাকিস্তান অধিকৃত কাশ্মীর (পিওকে), আকসাই চিন এবং অরুণাচল প্রদেশ সহ সমস্ত বিতর্কিত অঞ্চলকে ভারতের অবিচ্ছেদ্য অংশ হিসাবে দেখানো হয়েছে।",
    exploreMap: "মানচিত্র দেখুন →"
  },
  
  features: {
    interactiveMapping: "ইন্টারঅ্যাক্টিভ ম্যাপিং",
    interactiveMappingDesc: "রাজ্য, জেলা এবং আদালতের এখতিয়ার সীমানা সহ বিস্তারিত মানচিত্র দেখুন। রিয়েল-টাইম ডেটা সহ প্যান, জুম এবং ইন্টারঅ্যাক্ট করুন।",
    hotspotAnalysis: "হটস্পট বিশ্লেষণ",
    hotspotAnalysisDesc: "সেবা স্তর শ্রেণীবিভাগ, কেস ট্র্যাকিং এবং ট্রেন্ড বিশ্লেষণ সহ আইনি সেবা হটস্পট চিহ্নিত করুন।",
    legalJurisdictions: "আইনি এখতিয়ার",
    legalJurisdictionsDesc: "ভারতীয় আইনি অঞ্চল এবং আদালত ব্যবস্থার সম্পূর্ণ কভারেজ সহ স্বয়ংক্রিয় এখতিয়ার বরাদ্দ।",
    analyticsDashboard: "বিশ্লেষণ ড্যাশবোর্ড",
    analyticsDashboardDesc: "ডেটা-চালিত সিদ্ধান্ত গ্রহণের জন্য ব্যাপক পরিসংখ্যান, ট্রেন্ড বিশ্লেষণ এবং রিপোর্টিং সরঞ্জাম।",
    advancedSearch: "উন্নত অনুসন্ধান",
    advancedSearchDesc: "অবস্থান, এখতিয়ার ধরন, সেবা স্তর এবং কেস বিভাগ অনুযায়ী অনুসন্ধান এবং ফিল্টার করুন।",
    mobileReady: "মোবাইল প্রস্তুত",
    mobileReadyDesc: "ডেস্কটপ, ট্যাবলেট এবং মোবাইল ডিভাইসের জন্য অপ্টিমাইজ করা সম্পূর্ণ প্রতিক্রিয়াশীল ডিজাইন।"
  },
  
  territories: {
    jammukashmir: "🏔️ জম্মু ও কাশ্মীর",
    jammukashmirDesc: "ভারতীয় আঞ্চলিক দাবি অনুযায়ী পাকিস্তান অধিকৃত কাশ্মীর (পিওকে) অঞ্চল সহ সম্পূর্ণ জম্মু ও কাশ্মীর।",
    ladakh: "🏔️ লাদাখ",
    ladakhDesc: "সম্পূর্ণ সীমানা প্রতিনিধিত্ব সহ আকসাই চিন অঞ্চল সহ সম্পূর্ণ লাদাখ অঞ্চল।",
    arunachalPradesh: "🌲 অরুণাচল প্রদেশ",
    arunachalPradeshDesc: "ম্যাকমোহন লাইন এবং ভারতীয় সার্বভৌমত্ব অনুযায়ী সম্পূর্ণ অরুণাচল প্রদেশ অঞ্চল।"
  },
  
  footer: {
    copyright: "© ২০২৪ আইনি ভারত মানচিত্র • সরকারি ভারত সরকার সীমানা •",
    officialBoundaries: "সরকারি ভারত সরকার সীমানা",
    completeTerritorialIntegrity: "সম্পূর্ণ আঞ্চলিক অখণ্ডতা",
    privacyPolicy: "গোপনীয়তা নীতি",
    termsOfUse: "ব্যবহারের শর্তাবলী",
    contact: "যোগাযোগ"
  },

  legal: {
    serviceTypes: {
      [LegalServiceType.COURT]: "আদালত",
      [LegalServiceType.LEGAL_AID]: "আইনি সহায়তা কেন্দ্র",
      [LegalServiceType.POLICE_STATION]: "পুলিশ স্টেশন",
      [LegalServiceType.LAWYER_OFFICE]: "আইনজীবী অফিস"
    },
    courtTypes: {
      civil: "দেওয়ানি আদালত",
      criminal: "ফৌজদারি আদালত",
      family: "পারিবারিক আদালত",
      commercial: "বাণিজ্যিক আদালত",
      supreme: "সুপ্রিম কোর্ট",
      high: "হাইকোর্ট",
      district: "জেলা আদালত",
      session: "সেশন আদালত"
    },
    jurisdictionLevels: {
      district: "জেলা স্তর",
      state: "রাজ্য স্তর",
      highCourt: "হাইকোর্ট স্তর",
      supremeCourt: "সুপ্রিম কোর্ট স্তর"
    },
    serviceLevels: {
      basic: "মৌলিক সেবা",
      intermediate: "মধ্যম সেবা",
      comprehensive: "ব্যাপক সেবা",
      specialized: "বিশেষায়িত সেবা"
    },
    legalTerms: {
      jurisdiction: "এখতিয়ার",
      plaintiff: "বাদী",
      defendant: "বিবাদী",
      petition: "আবেদন",
      appeal: "আপিল",
      verdict: "রায়",
      hearing: "শুনানি",
      case: "মামলা",
      lawyer: "আইনজীবী",
      judge: "বিচারক",
      court: "আদালত",
      legal: "আইনি",
      law: "আইন",
      justice: "ন্যায়বিচার",
      rights: "অধিকার",
      procedure: "পদ্ধতি",
      evidence: "প্রমাণ",
      witness: "সাক্ষী",
      trial: "বিচার",
      settlement: "নিষ্পত্তি"
    }
  },

  pages: {
    home: {
      title: "আইনি ভারত মানচিত্র - হোম",
      subtitle: "ব্যাপক আইনি এখতিয়ার ম্যাপিং সিস্টেম",
      description: "বিতর্কিত অঞ্চল সহ সমস্ত ভারতীয় অঞ্চল কভার করে ইন্টারঅ্যাক্টিভ আইনি এখতিয়ার ম্যাপিং সিস্টেম।",
      content: {
        welcomeMessage: "ভারতের সবচেয়ে ব্যাপক আইনি এখতিয়ার ম্যাপিং প্ল্যাটফর্মে আপনাকে স্বাগতম",
        exploreFeatures: "ব্যাপক আইনি ম্যাপিং বৈশিষ্ট্য অন্বেষণ করুন",
        realTimeStats: "রিয়েল-টাইম আইনি পরিসংখ্যান",
        liveData: "ভারতের আইনি ল্যান্ডস্কেপ থেকে লাইভ ডেটা",
        keyFeatures: "মূল বৈশিষ্ট্য",
        comprehensiveTools: "আইন প্রয়োগকারী এবং আইনি পেশাদারদের জন্য ব্যাপক সরঞ্জাম",
        territorialCoverage: "সম্পূর্ণ আঞ্চলিক কভারেজ",
        officialBoundaries: "সম্পূর্ণ আঞ্চলিক অখণ্ডতা সহ সরকারি ভারত সরকারের সীমানা",
        readyToExplore: "অন্বেষণের জন্য প্রস্তুত?",
        startExploring: "আমাদের ব্যাপক ম্যাপিং সিস্টেম দিয়ে ভারতের আইনি ল্যান্ডস্কেপ অন্বেষণ শুরু করুন",
        launchMap: "ইন্টারঅ্যাক্টিভ মানচিত্র চালু করুন",
        viewAnalytics: "বিশ্লেষণ দেখুন"
      }
    },
    about: {
      title: "আইনি ভারত মানচিত্র সম্পর্কে",
      subtitle: "আইন প্রয়োগকারী এবং আইনি পেশাদারদের জন্য ব্যাপক আইনি এখতিয়ার ম্যাপিং সিস্টেম",
      description: "ভারত জুড়ে আইনি এখতিয়ার ম্যাপিংয়ের জন্য আমাদের মিশন, কভারেজ এবং প্রযুক্তিগত বিশেষ বিবরণ সম্পর্কে জানুন।",
      content: {
        missionTitle: "মিশন",
        missionDescription: "আইন প্রয়োগকারী সংস্থা, আইনি পেশাদার এবং আইনি তদন্তকারীদের কাশ্মীর, লাদাখ এবং অরুণাচল প্রদেশের মতো বিতর্কিত অঞ্চল সহ সমস্ত ভারতীয় অঞ্চলে নির্ভুল, রিয়েল-টাইম এখতিয়ার ম্যাপিং প্রদান করা।",
        coverageTitle: "কভারেজ",
        coverageDescription: "ভারতের ২৮টি রাজ্য, ৮টি কেন্দ্রশাসিত অঞ্চল, ৭৬৬টি জেলা এবং সমস্ত উচ্চ আদালতের এখতিয়ারের সম্পূর্ণ কভারেজ। সম্পূর্ণ আঞ্চলিক অখণ্ডতা প্রতিনিধিত্ব সহ সরকারি ভারত সরকারের সীমানা অন্তর্ভুক্ত।",
        keyFeaturesTitle: "মূল বৈশিষ্ট্য",
        technicalSpecsTitle: "প্রযুক্তিগত বিশেষ বিবরণ",
        territorialIntegrityTitle: "আঞ্চলিক অখণ্ডতা",
        territorialIntegrityDescription: "এই সিস্টেমটি ভারত সরকারের সরকারি অবস্থান অনুযায়ী ভারতের সম্পূর্ণ আঞ্চলিক অখণ্ডতার প্রতিনিধিত্ব করে। পাকিস্তান অধিকৃত কাশ্মীর (পিওকে), আকসাই চিন এবং অরুণাচল প্রদেশ সহ সমস্ত বিতর্কিত অঞ্চলকে ভারতের অবিচ্ছেদ্য অংশ হিসাবে দেখানো হয়েছে।",
        exploreMapButton: "মানচিত্র দেখুন"
      }
    },
    analytics: {
      title: "বিশ্লেষণ ড্যাশবোর্ড",
      subtitle: "ব্যাপক আইনি পরিসংখ্যান এবং প্রবণতা",
      description: "ভারতের আইনি এখতিয়ার ব্যবস্থায় ব্যাপক আইনি পরিসংখ্যান এবং প্রবণতা।",
      content: {
        keyMetricsTitle: "মূল মেট্রিক্স",
        totalHotspots: "মোট আইনি সেবা পয়েন্ট",
        totalIncidents: "মোট আইনি মামলা",
        financialImpact: "আইনি সেবা ক্ষমতা",
        criticalAreas: "অগ্রাধিকার এলাকা",
        riskDistribution: "সেবা স্তর বিতরণ",
        topStates: "আইনি কার্যকলাপের ভিত্তিতে শীর্ষ রাজ্য",
        timeRangeLabel: "সময়সীমা",
        generateReports: "রিপোর্ট তৈরি করুন",
        exportData: "ডেটা রপ্তানি করুন",
        viewOnMap: "মানচিত্রে দেখুন"
      }
    },
    documentation: {
      title: "ডকুমেন্টেশন",
      subtitle: "আইনি ভারত মানচিত্রের সম্পূর্ণ গাইড",
      description: "আইনি ভারত মানচিত্র সিস্টেম কার্যকরভাবে ব্যবহার করার জন্য ব্যাপক ডকুমেন্টেশন।",
      content: {
        gettingStarted: "শুরু করা",
        quickStartGuide: "দ্রুত শুরুর গাইড",
        keyboardShortcuts: "কীবোর্ড শর্টকাট",
        features: "বৈশিষ্ট্য",
        interactiveMapping: "ইন্টারঅ্যাক্টিভ ম্যাপিং",
        legalAnalysis: "আইনি সেবা বিশ্লেষণ",
        jurisdictions: "আইনি এখতিয়ার",
        apiReference: "API রেফারেন্স",
        troubleshooting: "সমস্যা সমাধান",
        support: "সহায়তা"
      }
    },
    demo: {
      title: "বহুভাষিক সহায়তা ডেমো",
      subtitle: "একাধিক ভাষায় আইনি ভারত মানচিত্রের অভিজ্ঞতা নিন",
      description: "সম্পূর্ণ অনুবাদ সহায়তা সহ একাধিক ভারতীয় ভাষায় আইনি ভারত মানচিত্রের অভিজ্ঞতা নিন।",
      content: {
        currentLanguage: "বর্তমান ভাষা",
        languageShowcase: "ভাষা প্রদর্শনী",
        riskLevels: "সেবা স্তর",
        jurisdictionTypes: "এখতিয়ার ধরন",
        territorialIntegrity: "আঞ্চলিক অখণ্ডতা",
        actionButtons: "কর্ম বোতাম",
        exploreMap: "মানচিত্র দেখুন",
        viewAnalytics: "বিশ্লেষণ দেখুন"
      }
    }
  }
};
// Marathi translations
export const mr: Translations = {
  nav: {
    title: "कायदेशीर भारत नकाशा",
    subtitle: "अधिकृत भारत सरकार नकाशा • काश्मीर, लडाख, अरुणाचल प्रदेश समाविष्ट",
    backToMap: "← नकाशावर परत जा",
    about: "बद्दल",
    documentation: "दस्तऐवज",
    analytics: "विश्लेषण",
    home: "मुख्यपृष्ठ"
  },
  
  common: {
    loading: "लोड होत आहे...",
    error: "त्रुटी",
    close: "बंद करा",
    clear: "साफ करा",
    search: "शोधा",
    filter: "फिल्टर करा",
    export: "निर्यात करा",
    generate: "तयार करा",
    view: "पहा",
    select: "निवडा",
    reset: "रीसेट करा"
  },
  
  map: {
    title: "🇮🇳 कायदेशीर भारत नकाशा",
    description: "वादग्रस्त प्रदेशांसह सर्व भारतीय प्रदेशांना व्यापणारी परस्परसंवादी कायदेशीर अधिकारक्षेत्र मॅपिंग प्रणाली.",
    totalHotspots: "एकूण हॉटस्पॉट",
    criticalAreas: "गंभीर क्षेत्रे",
    statesCovered: "राज्ये आणि केंद्रशासित प्रदेश",
    legalCoverage: "उच्च न्यायालय",
    overview: "आढावा",
    riskDistribution: "जोखीम वितरण",
    currentSelection: "सध्याची निवड",
    mapLegend: "नकाशा Legenda",
    quickActions: "त्वरित कृती",
    viewAnalytics: "📊 विश्लेषण पहा",
    generateReports: "📋 अहवाल तयार करा",
    exportData: "💾 डेटा निर्यात करा",
    clearSelection: "निवड साफ करा",
    resetView: "दृश्य रीसेट करा",
    showStats: "आकडेवारी दर्शवा",
    hideStats: "आकडेवारी लपवा"
  },
  
  risk: {
    low: "कमी",
    medium: "मध्यम",
    high: "उच्च",
    critical: "गंभीर"
  },
  
  jurisdiction: {
    state: "राज्य",
    district: "जिल्हा",
    courtJurisdiction: "न्यायालयीन अधिकारक्षेत्र",
    jurisdiction: "अधिकारक्षेत्र",
    population: "लोकसंख्या",
    area: "क्षेत्रफळ",
    headquarters: "मुख्यालय",
    contact: "संपर्क"
  },
  
  hotspot: {
    hotspot: "हॉटस्पॉट",
    incidents: "घटना",
    amount: "रक्कम",
    riskLevel: "जोखीम पातळी",
    type: "प्रकार",
    confidence: "विश्वास",
    investigatingAgency: "तपास यंत्रणा"
  },
  
  analytics: {
    title: "विश्लेषण डॅशबोर्ड",
    description: "भारतभरातील व्यापक कायदेशीर आकडेवारी आणि ट्रेंड",
    keyMetrics: "मुख्य मेट्रिक्स",
    totalIncidents: "एकूण घटना",
    financialImpact: "आर्थिक परिणाम",
    topStates: "घटनेनुसार शीर्ष राज्ये",
    timeRange: "वेळेची श्रेणी",
    lastWeek: "गेले ७ दिवस",
    lastMonth: "गेले ३० दिवस",
    last3Months: "गेले ९० दिवस",
    lastYear: "गेले वर्ष",
    requiresAttention: "त्वरित लक्ष देण्याची गरज आहे"
  },
  
  about: {
    title: "कायदेशीर भारत नकाशाबद्दल",
    subtitle: "कायदा अंमलबजावणी आणि कायदेशीर व्यावसायिकांसाठी व्यापक कायदेशीर अधिकारक्षेत्र मॅपिंग प्रणाली",
    mission: "🎯 ध्येय",
    missionText: "कायदा अंमलबजावणी संस्था, कायदेशीर व्यावसायिक आणि कायदेशीर तपासकर्त्यांना काश्मीर, लडाख आणि अरुणाचल प्रदेश यासारख्या वादग्रस्त प्रदेशांसह सर्व भारतीय प्रदेशांमध्ये अचूक, रिअल-टाइम अधिकारक्षेत्र मॅपिंग प्रदान करणे.",
    coverage: "🗺️ व्याप्ती",
    coverageText: "भारतातील 28 राज्ये, 8 केंद्रशासित प्रदेश, 766 जिल्हे आणि सर्व उच्च न्यायालयांच्या अधिकारक्षेत्रांची संपूर्ण व्याप्ती. संपूर्ण प्रादेशिक अखंडतेच्या प्रतिनिधित्वासह अधिकृत भारत सरकारच्या सीमांचा समावेश आहे.",
    keyFeatures: "मुख्य वैशिष्ट्ये",
    technicalSpecs: "तांत्रिक तपशील",
    territorialIntegrity: "प्रादेशिक अखंडता",
    territorialText: "ही प्रणाली भारत सरकारच्या अधिकृत भूमिकेनुसार भारताच्या संपूर्ण प्रादेशिक अखंडतेचे प्रतिनिधित्व करते. पाकव्याप्त काश्मीर (पीओके), अक्साई चिन आणि अरुणाचल प्रदेश यासह सर्व वादग्रस्त प्रदेश भारताचे अविभाज्य भाग म्हणून दर्शविले आहेत.",
    exploreMap: "नकाशा एक्सप्लोर करा →"
  },
  
  features: {
    interactiveMapping: "परस्परसंवादी मॅपिंग",
    interactiveMappingDesc: "राज्य, जिल्हा आणि न्यायालयीन अधिकारक्षेत्राच्या सीमांसह तपशीलवार नकाशे पहा. रिअल-टाइम डेटासह पॅन, झूम आणि संवाद साधा.",
    hotspotAnalysis: "हॉटस्पॉट विश्लेषण",
    hotspotAnalysisDesc: "सेवा स्तर वर्गीकरण, केस ट्रॅकिंग आणि ट्रेंड विश्लेषणासह कायदेशीर सेवा हॉटस्पॉट ओळखा.",
    legalJurisdictions: "कायदेशीर अधिकारक्षेत्र",
    legalJurisdictionsDesc: "भारतीय कायदेशीर प्रदेश आणि न्यायालयीन प्रणालींच्या संपूर्ण व्याप्तीसह स्वयंचलित अधिकारक्षेत्र नियुक्ती.",
    analyticsDashboard: "विश्लेषण डॅशबोर्ड",
    analyticsDashboardDesc: "डेटा-आधारित निर्णय घेण्यासाठी व्यापक आकडेवारी, ट्रेंड विश्लेषण आणि अहवाल साधने.",
    advancedSearch: "प्रगत शोध",
    advancedSearchDesc: "स्थान, अधिकारक्षेत्र प्रकार, सेवा स्तर आणि केस श्रेणीनुसार शोधा आणि फिल्टर करा.",
    mobileReady: "मोबाइल तयार",
    mobileReadyDesc: "डेस्कटॉप, टॅब्लेट आणि मोबाइल उपकरणांसाठी ऑप्टिमाइझ केलेली पूर्णपणे प्रतिसाद देणारी रचना."
  },
  
  territories: {
    jammukashmir: "🏔️ जम्मू आणि काश्मीर",
    jammukashmirDesc: "भारतीय प्रादेशिक दाव्यांनुसार पाकव्याप्त काश्मीर (पीओके) प्रदेशांसह संपूर्ण जम्मू आणि काश्मीर.",
    ladakh: "🏔️ लडाख",
    ladakhDesc: "संपूर्ण सीमा प्रतिनिधित्वासह अक्साई चिन प्रदेशासह संपूर्ण लडाख प्रदेश.",
    arunachalPradesh: "🌲 अरुणाचल प्रदेश",
    arunachalPradeshDesc: "मॅकमोहन रेषा आणि भारतीय सार्वभौमत्वानुसार संपूर्ण अरुणाचल प्रदेश."
  },
  
  footer: {
    copyright: "© २०२४ कायदेशीर भारत नकाशा • अधिकृत भारत सरकारच्या सीमा •",
    officialBoundaries: "अधिकृत भारत सरकारच्या सीमा",
    completeTerritorialIntegrity: "संपूर्ण प्रादेशिक अखंडता",
    privacyPolicy: "गोपनीयता धोरण",
    termsOfUse: "वापराच्या अटी",
    contact: "संपर्क"
  },

  legal: {
    serviceTypes: {
      [LegalServiceType.COURT]: "न्यायालय",
      [LegalServiceType.LEGAL_AID]: "कायदेशीर मदत केंद्र",
      [LegalServiceType.POLICE_STATION]: "पोलीस स्टेशन",
      [LegalServiceType.LAWYER_OFFICE]: "वकील कार्यालय"
    },
    courtTypes: {
      civil: "दिवाणी न्यायालय",
      criminal: "फौजदारी न्यायालय",
      family: "कौटुंबिक न्यायालय",
      commercial: "व्यावसायिक न्यायालय",
      supreme: "सर्वोच्च न्यायालय",
      high: "उच्च न्यायालय",
      district: "जिल्हा न्यायालय",
      session: "सत्र न्यायालय"
    },
    jurisdictionLevels: {
      district: "जिल्हा स्तर",
      state: "राज्य स्तर",
      highCourt: "उच्च न्यायालय स्तर",
      supremeCourt: "सर्वोच्च न्यायालय स्तर"
    },
    serviceLevels: {
      basic: "मूलभूत सेवा",
      intermediate: "मध्यम सेवा",
      comprehensive: "व्यापक सेवा",
      specialized: "विशेष सेवा"
    },
    legalTerms: {
      jurisdiction: "अधिकारक्षेत्र",
      plaintiff: "वादी",
      defendant: "प्रतिवादी",
      petition: "याचिका",
      appeal: "अपील",
      verdict: "निकाल",
      hearing: "सुनावणी",
      case: "खटला",
      lawyer: "वकील",
      judge: "न्यायाधीश",
      court: "न्यायालय",
      legal: "कायदेशीर",
      law: "कायदा",
      justice: "न्याय",
      rights: "हक्क",
      procedure: "प्रक्रिया",
      evidence: "पुरावा",
      witness: "साक्षीदार",
      trial: "खटला",
      settlement: "तडजोड"
    }
  },

  pages: {
    home: {
      title: "कायदेशीर भारत नकाशा - मुख्यपृष्ठ",
      subtitle: "व्यापक कायदेशीर अधिकारक्षेत्र मॅपिंग प्रणाली",
      description: "वादग्रस्त प्रदेशांसह सर्व भारतीय प्रदेशांना व्यापणारी परस्परसंवादी कायदेशीर अधिकारक्षेत्र मॅपिंग प्रणाली.",
      content: {
        welcomeMessage: "भारताच्या सर्वात व्यापक कायदेशीर अधिकारक्षेत्र मॅपिंग प्लॅटफॉर्मवर आपले स्वागत आहे",
        exploreFeatures: "व्यापक कायदेशीर मॅपिंग वैशिष्ट्ये एक्सप्लोर करा",
        realTimeStats: "रिअल-टाइम कायदेशीर आकडेवारी",
        liveData: "भारताच्या कायदेशीर परिदृश्यातून थेट डेटा",
        keyFeatures: "मुख्य वैशिष्ट्ये",
        comprehensiveTools: "कायदा अंमलबजावणी आणि कायदेशीर व्यावसायिकांसाठी व्यापक साधने",
        territorialCoverage: "संपूर्ण प्रादेशिक व्याप्ती",
        officialBoundaries: "संपूर्ण प्रादेशिक अखंडतेसह अधिकृत भारत सरकारच्या सीमा",
        readyToExplore: "एक्सप्लोर करण्यासाठी तयार आहात?",
        startExploring: "आमच्या व्यापक मॅपिंग प्रणालीसह भारताचे कायदेशीर परिदृश्य एक्सप्लोर करण्यास प्रारंभ करा",
        launchMap: "परस्परसंवादी नकाशा लाँच करा",
        viewAnalytics: "विश्लेषण पहा"
      }
    },
    about: {
      title: "कायदेशीर भारत नकाशाबद्दल",
      subtitle: "कायदा अंमलबजावणी आणि कायदेशीर व्यावसायिकांसाठी व्यापक कायदेशीर अधिकारक्षेत्र मॅपिंग प्रणाली",
      description: "भारतभरातील कायदेशीर अधिकारक्षेत्र मॅपिंगसाठी आमचे ध्येय, व्याप्ती आणि तांत्रिक तपशील जाणून घ्या.",
      content: {
        missionTitle: "ध्येय",
        missionDescription: "कायदा अंमलबजावणी संस्था, कायदेशीर व्यावसायिक आणि कायदेशीर तपासकर्त्यांना काश्मीर, लडाख आणि अरुणाचल प्रदेश यासारख्या वादग्रस्त प्रदेशांसह सर्व भारतीय प्रदेशांमध्ये अचूक, रिअल-टाइम अधिकारक्षेत्र मॅपिंग प्रदान करणे.",
        coverageTitle: "व्याप्ती",
        coverageDescription: "भारतातील 28 राज्ये, 8 केंद्रशासित प्रदेश, 766 जिल्हे आणि सर्व उच्च न्यायालयांच्या अधिकारक्षेत्रांची संपूर्ण व्याप्ती. संपूर्ण प्रादेशिक अखंडतेच्या प्रतिनिधित्वासह अधिकृत भारत सरकारच्या सीमांचा समावेश आहे.",
        keyFeaturesTitle: "मुख्य वैशिष्ट्ये",
        technicalSpecsTitle: "तांत्रिक तपशील",
        territorialIntegrityTitle: "प्रादेशिक अखंडता",
        territorialIntegrityDescription: "ही प्रणाली भारत सरकारच्या अधिकृत भूमिकेनुसार भारताच्या संपूर्ण प्रादेशिक अखंडतेचे प्रतिनिधित्व करते. पाकव्याप्त काश्मीर (पीओके), अक्साई चिन आणि अरुणाचल प्रदेश यासह सर्व वादग्रस्त प्रदेश भारताचे अविभाज्य भाग म्हणून दर्शविले आहेत.",
        exploreMapButton: "नकाशा एक्सप्लोर करा"
      }
    },
    analytics: {
      title: "विश्लेषण डॅशबोर्ड",
      subtitle: "व्यापक कायदेशीर आकडेवारी आणि ट्रेंड",
      description: "भारताच्या कायदेशीर अधिकारक्षेत्र प्रणालीमध्ये व्यापक कायदेशीर आकडेवारी आणि ट्रेंड.",
      content: {
        keyMetricsTitle: "मुख्य मेट्रिक्स",
        totalHotspots: "एकूण कायदेशीर सेवा पॉइंट्स",
        totalIncidents: "एकूण कायदेशीर प्रकरणे",
        financialImpact: "कायदेशीर सेवा क्षमता",
        criticalAreas: "प्राधान्य क्षेत्रे",
        riskDistribution: "सेवा स्तर वितरण",
        topStates: "कायदेशीर क्रियाकलापानुसार शीर्ष राज्ये",
        timeRangeLabel: "वेळेची श्रेणी",
        generateReports: "अहवाल तयार करा",
        exportData: "डेटा निर्यात करा",
        viewOnMap: "नकाशावर पहा"
      }
    },
    documentation: {
      title: "दस्तऐवज",
      subtitle: "कायदेशीर भारत नकाशासाठी संपूर्ण मार्गदर्शक",
      description: "कायदेशीर भारत नकाशा प्रणाली प्रभावीपणे वापरण्यासाठी व्यापक दस्तऐवज.",
      content: {
        gettingStarted: "सुरुवात करणे",
        quickStartGuide: "त्वरित प्रारंभ मार्गदर्शक",
        keyboardShortcuts: "कीबोर्ड शॉर्टकट",
        features: "वैशिष्ट्ये",
        interactiveMapping: "परस्परसंवादी मॅपिंग",
        legalAnalysis: "कायदेशीर सेवा विश्लेषण",
        jurisdictions: "कायदेशीर अधिकारक्षेत्र",
        apiReference: "API संदर्भ",
        troubleshooting: "समस्यानिवारण",
        support: "समर्थन"
      }
    },
    demo: {
      title: "बहुभाषिक समर्थन डेमो",
      subtitle: "एकाधिक भाषांमध्ये कायदेशीर भारत नकाशाचा अनुभव घ्या",
      description: "संपूर्ण भाषांतर समर्थनासह एकाधिक भारतीय भाषांमध्ये कायदेशीर भारत नकाशाचा अनुभव घ्या.",
      content: {
        currentLanguage: "सध्याची भाषा",
        languageShowcase: "भाषा प्रदर्शन",
        riskLevels: "सेवा स्तर",
        jurisdictionTypes: "अधिकारक्षेत्राचे प्रकार",
        territorialIntegrity: "प्रादेशिक अखंडता",
        actionButtons: "कृती बटणे",
        exploreMap: "नकाशा एक्सप्लोर करा",
        viewAnalytics: "विश्लेषण पहा"
      }
    }
  }
};


// Available languages
export const languages = {
  en: { name: 'English', nativeName: 'English', flag: '🇬🇧' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  bn: { name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩' }
};

// Main translations object
export const translations = {
  en,
  hi,
  bn
};

// Default export
export default translations;