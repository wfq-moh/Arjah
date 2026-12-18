// Country config — single source of truth (REQ-08, REQ-10).
// Keys stay the English country names used by the old version, so saved data keeps working (REQ-09, REQ-11 AC2).
export const COUNTRY_CONFIG = {
    'Egypt': {
        code: 'eg',
        currency: 'EGP',
        name: { ar: 'مصر', en: 'Egypt' },
        bankName: { ar: 'البنك الأهلي', en: 'NBE' },
    },
    'Saudi Arabia': {
        code: 'sa',
        currency: 'SAR',
        name: { ar: 'السعودية', en: 'Saudi Arabia' },
        bankName: { ar: 'الراجحي', en: 'Al Rajhi' },
    },
    'UAE': {
        code: 'ae',
        currency: 'AED',
        name: { ar: 'الإمارات', en: 'UAE' },
        bankName: { ar: 'الإمارات دبي الوطني', en: 'Emirates NBD' },
    },
    'Kuwait': {
        code: 'kw',
        currency: 'KWD',
        name: { ar: 'الكويت', en: 'Kuwait' },
        bankName: { ar: 'بنك الكويت الوطني', en: 'NBK' },
    },
    'Jordan': {
        code: 'jo',
        currency: 'JOD',
        name: { ar: 'الأردن', en: 'Jordan' },
        bankName: { ar: 'البنك العربي', en: 'Arab Bank' },
    },
};

// Display order (spec: مصر · السعودية · الإمارات · الكويت · الأردن).
export const COUNTRIES = ['Egypt', 'Saudi Arabia', 'UAE', 'Kuwait', 'Jordan'];

export const DEFAULT_FROM = 'Saudi Arabia';
export const DEFAULT_TO = 'Egypt';

export function isCountry(name) {
    return Object.prototype.hasOwnProperty.call(COUNTRY_CONFIG, name);
}

export function currencyOf(country) {
    return isCountry(country) ? COUNTRY_CONFIG[country].currency : null;
}

export function countryName(country, lang) {
    return isCountry(country) ? COUNTRY_CONFIG[country].name[lang === 'en' ? 'en' : 'ar'] : country;
}
