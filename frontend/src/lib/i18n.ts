/**
 * Internationalization (i18n) support for regional languages
 * Supports major Indian languages as requested
 */

export interface Language {
  code: string;
  name: string;
  native: string;
  rtl?: boolean;
}

export const supportedLanguages: Language[] = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া' }
];

export const translations = {
  en: {
    // Navigation
    'nav.liveMap': 'Live Map',
    'nav.analytics': 'Analytics',
    'nav.alerts': 'Alerts',
    'nav.reports': 'Reports',
    'nav.cases': 'Cases',
    'nav.dashboard': 'Dashboard',
    
    // Live Map
    'liveMap.title': 'CyberGuard Live',
    'liveMap.subtitle': 'Real-time Fraud Monitoring',
    'liveMap.totalIncidents': 'Total Incidents',
    'liveMap.activeAlerts': 'Active Alerts',
    'liveMap.hotspots': 'Hotspots',
    'liveMap.lastUpdate': 'Last Updated',
    'liveMap.liveFeed': 'Live Feed',
    'liveMap.liveStats': 'Live Statistics',
    'liveMap.streaming': 'Live',
    'liveMap.paused': 'Paused',
    
    // Alerts
    'alerts.title': 'Fraud Alerts',
    'alerts.subtitle': 'Monitor and manage fraud detection alerts',
    'alerts.intelligent': 'Intelligent Alerts',
    'alerts.traditional': 'Traditional Alerts',
    'alerts.demoMode': 'Demo Mode',
    'alerts.offlineMode': 'Offline Mode',
    
    // Analytics
    'analytics.title': 'Cybercrime Analytics',
    'analytics.subtitle': 'Data insights from complaint records',
    'analytics.crimeTypeDistribution': 'Crime Type Distribution',
    'analytics.incidentsByCity': 'Incidents by City',
    'analytics.monthlyTrend': 'Monthly Trend',
    'analytics.recentIncidents': 'Recent Incidents',
    'analytics.totalIncidents': 'Total Incidents',
    'analytics.totalLoss': 'Total Loss',
    'analytics.averageLoss': 'Average Loss',
    'analytics.highestLoss': 'Highest Loss',
    
    // Crime Types
    'crimeType.upi': 'UPI Fraud',
    'crimeType.phishing': 'Phishing',
    'crimeType.cardSkimming': 'Card Skimming',
    'crimeType.loanApp': 'Loan App Fraud',
    
    // Severity Levels
    'severity.critical': 'Critical',
    'severity.high': 'High',
    'severity.medium': 'Medium',
    'severity.low': 'Low',
    
    // Cities
    'city.mumbai': 'Mumbai',
    'city.delhi': 'Delhi',
    'city.bangalore': 'Bangalore',
    'city.hyderabad': 'Hyderabad',
    'city.kolkata': 'Kolkata',
    'city.chennai': 'Chennai',
    'city.pune': 'Pune',
    'city.ahmedabad': 'Ahmedabad',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.retry': 'Retry',
    'common.refresh': 'Refresh',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.export': 'Export',
    'common.print': 'Print',
    'common.download': 'Download',
    'common.close': 'Close',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.submit': 'Submit',
    'common.date': 'Date',
    'common.time': 'Time',
    'common.location': 'Location',
    'common.amount': 'Amount',
    'common.status': 'Status',
    'common.type': 'Type'
  },
  
  hi: {
    // Navigation
    'nav.liveMap': 'लाइव मैप',
    'nav.analytics': 'विश्लेषण',
    'nav.alerts': 'अलर्ट',
    'nav.reports': 'रिपोर्ट',
    'nav.cases': 'मामले',
    'nav.dashboard': 'डैशबोर्ड',
    
    // Live Map
    'liveMap.title': 'साइबरगार्ड लाइव',
    'liveMap.subtitle': 'रियल-टाइम धोखाधड़ी निगरानी',
    'liveMap.totalIncidents': 'कुल घटनाएं',
    'liveMap.activeAlerts': 'सक्रिय अलर्ट',
    'liveMap.hotspots': 'हॉटस्पॉट',
    'liveMap.lastUpdate': 'अंतिम अपडेट',
    'liveMap.liveFeed': 'लाइव फीड',
    'liveMap.liveStats': 'लाइव आंकड़े',
    'liveMap.streaming': 'लाइव',
    'liveMap.paused': 'रोका गया',
    
    // Crime Types
    'crimeType.upi': 'यूपीआई धोखाधड़ी',
    'crimeType.phishing': 'फिशिंग',
    'crimeType.cardSkimming': 'कार्ड स्किमिंग',
    'crimeType.loanApp': 'लोन ऐप धोखाधड़ी',
    
    // Severity Levels
    'severity.critical': 'गंभीर',
    'severity.high': 'उच्च',
    'severity.medium': 'मध्यम',
    'severity.low': 'कम',
    
    // Cities
    'city.mumbai': 'मुंबई',
    'city.delhi': 'दिल्ली',
    'city.bangalore': 'बैंगलोर',
    'city.hyderabad': 'हैदराबाद',
    'city.kolkata': 'कोलकाता',
    'city.chennai': 'चेन्नई',
    'city.pune': 'पुणे',
    'city.ahmedabad': 'अहमदाबाद',
    
    // Common
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'त्रुटि',
    'common.retry': 'पुनः प्रयास',
    'common.refresh': 'रिफ्रेश',
    'common.search': 'खोजें',
    'common.filter': 'फिल्टर',
    'common.export': 'निर्यात',
    'common.print': 'प्रिंट',
    'common.download': 'डाउनलोड',
    'common.close': 'बंद करें',
    'common.save': 'सेव करें',
    'common.cancel': 'रद्द करें',
    'common.submit': 'जमा करें',
    'common.date': 'तारीख',
    'common.time': 'समय',
    'common.location': 'स्थान',
    'common.amount': 'राशि',
    'common.status': 'स्थिति',
    'common.type': 'प्रकार'
  },
  
  bn: {
    // Navigation
    'nav.liveMap': 'লাইভ ম্যাপ',
    'nav.analytics': 'বিশ্লেষণ',
    'nav.alerts': 'সতর্কতা',
    'nav.reports': 'রিপোর্ট',
    'nav.cases': 'মামলা',
    'nav.dashboard': 'ড্যাশবোর্ড',
    
    // Live Map
    'liveMap.title': 'সাইবারগার্ড লাইভ',
    'liveMap.subtitle': 'রিয়েল-টাইম জালিয়াতি নিরীক্ষণ',
    'liveMap.totalIncidents': 'মোট ঘটনা',
    'liveMap.activeAlerts': 'সক্রিয় সতর্কতা',
    'liveMap.hotspots': 'হটস্পট',
    'liveMap.lastUpdate': 'শেষ আপডেট',
    'liveMap.liveFeed': 'লাইভ ফিড',
    'liveMap.liveStats': 'লাইভ পরিসংখ্যান',
    'liveMap.streaming': 'লাইভ',
    'liveMap.paused': 'বিরতি',
    
    // Crime Types
    'crimeType.upi': 'ইউপিআই জালিয়াতি',
    'crimeType.phishing': 'ফিশিং',
    'crimeType.cardSkimming': 'কার্ড স্কিমিং',
    'crimeType.loanApp': 'ঋণ অ্যাপ জালিয়াতি',
    
    // Cities
    'city.mumbai': 'মুম্বাই',
    'city.delhi': 'দিল্লি',
    'city.bangalore': 'ব্যাঙ্গালোর',
    'city.hyderabad': 'হায়দরাবাদ',
    'city.kolkata': 'কলকাতা',
    
    // Common
    'common.loading': 'লোড হচ্ছে...',
    'common.error': 'ত্রুটি',
    'common.refresh': 'রিফ্রেশ',
    'common.search': 'অনুসন্ধান',
    'common.location': 'অবস্থান',
    'common.amount': 'পরিমাণ'
  }
};

// Translation hook
export function useTranslation(language: string = 'en') {
  const t = (key: string): string => {
    const langTranslations = translations[language as keyof typeof translations] || translations.en;
    return langTranslations[key as keyof typeof langTranslations] || key;
  };

  return { t };
}

// Get language direction (for RTL languages)
export function getLanguageDirection(language: string): 'ltr' | 'rtl' {
  const rtlLanguages = ['ar', 'ur', 'fa']; // Add RTL languages if needed
  return rtlLanguages.includes(language) ? 'rtl' : 'ltr';
}

// Format numbers according to Indian locale
export function formatIndianNumber(num: number, language: string = 'en'): string {
  if (language === 'hi' || language === 'bn') {
    return new Intl.NumberFormat('hi-IN').format(num);
  }
  return new Intl.NumberFormat('en-IN').format(num);
}

// Format currency according to Indian locale
export function formatIndianCurrency(amount: number, language: string = 'en'): string {
  if (language === 'hi' || language === 'bn') {
    return new Intl.NumberFormat('hi-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}