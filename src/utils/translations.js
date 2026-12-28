export const LOCALE_STORAGE_KEY = "hema-locale";
export const DEFAULT_LOCALE = "en";

export const LOCALE_LABELS = {
  en: "English",
  hi: "हिन्दी",
  es: "Español",
};

export const TRANSLATIONS = {
  en: {
    home: "Home",
    findDonors: "Find Donors",
    becomeDonor: "Become a Donor",
    howItWorks: "How It Works",
    about: "About",
    heroTitle: "Connecting Lifesavers with Those in Critical Need",
  },
  hi: {
    home: "होम",
    findDonors: "रक्तदाता खोजें",
    becomeDonor: "रक्तदाता बनें",
    howItWorks: "यह कैसे काम करता है",
    about: "हमारे बारे में",
    heroTitle: "ज़रूरतमंदों को जीवनरक्षकों से जोड़ना",
  },
  es: {
    home: "Inicio",
    findDonors: "Buscar Donantes",
    becomeDonor: "Ser Donante",
    howItWorks: "Cómo Funciona",
    about: "Acerca de",
    heroTitle: "Conectando donantes con quienes más lo necesitan",
  },
};

/** Returns the saved locale if it is supported, otherwise the default. */
export function resolveLocale(value) {
  return Object.prototype.hasOwnProperty.call(TRANSLATIONS, value) ? value : DEFAULT_LOCALE;
}

/** Looks up a key in the given locale, falling back to English. */
export function translate(locale, key) {
  return TRANSLATIONS[locale]?.[key] ?? TRANSLATIONS[DEFAULT_LOCALE][key] ?? key;
}

/**
 * Syncs document.documentElement.lang with the resolved locale.
 * Guards against a missing document so it is safe in SSR and Node test environments.
 * Returns the resolved locale.
 */

const OG_LOCALE_MAP = {
  en: "en_US",
  hi: "hi_IN",
  es: "es_ES",
};

export function applyDocumentLang(locale, doc = typeof document !== "undefined" ? document : null) {
  const resolved = resolveLocale(locale);
  
  if (doc?.documentElement) {
    doc.documentElement.lang = resolved;
  }

  const ogLocale = typeof doc?.querySelector === "function"
    ? doc.querySelector('meta[property="og:locale"]')
    : null;

  if (ogLocale) {
    ogLocale.setAttribute("content", OG_LOCALE_MAP[resolved] ?? OG_LOCALE_MAP.en);
  }
  return resolved;
}
