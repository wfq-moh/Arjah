// Awfar — saved state, per-corridor rates and migration from the old version (REQ-04, REQ-08, REQ-09, REQ-11 AC2).
// Pure functions: every function takes/returns plain objects; `storage` is any object with
// getItem/setItem (window.localStorage in the app, a fake in tests). Nothing here touches the DOM.

import { COUNTRY_CONFIG, COUNTRIES, DEFAULT_FROM, DEFAULT_TO, isCountry, currencyOf } from './countries';

export const STORAGE_KEY = 'awfar:v1';
export const STATE_VERSION = 1;

// Defaults of the old version — Saudi Arabia -> Egypt only (REQ-09 AC2).
export const DEFAULT_RATES = { direct: '13', usdFrom: '3.75', usdTo: '50' };
export const EMPTY_RATES = { direct: '', usdFrom: '', usdTo: '' };

export const LEGACY_KEYS = {
    expenses: 'remittance-expenses',
    direct: 'remittance-direct-rate',
    sell: 'remittance-sell-rate',
    buy: 'remittance-buy-rate',
    from: 'remittance-transfer-from',
    to: 'remittance-transfer-to',
    inputCurrency: 'remittance-input-currency',
    selectedPath: 'remittance-selected-path',
    showBreakdown: 'remittance-show-breakdown',
};

export function corridorKey(from, to) {
    return `${from}>${to}`;
}

// Rates are kept as the text the user typed ('' = empty), so typing "13." works; parse before calculating.
function rateText(value) {
    if (value === null || value === undefined) return '';
    return String(value);
}

export function createDefaultState() {
    return {
        version: STATE_VERSION,
        lang: 'ar',              // REQ-01 AC1
        theme: null,             // REQ-05: null = follow the device until the user toggles
        from: DEFAULT_FROM,
        to: DEFAULT_TO,
        // REQ-12 (fixes GAP-06): first visit only, Arabic example expenses in the receiving country's currency
        // (EGP for Saudi Arabia > Egypt = Minimize). After that they are ordinary saved data, never translated.
        inputCurrency: currencyOf(DEFAULT_TO),
        expenses: [
            { id: 1, name: 'مصاريف المدرسة', amount: 50000 },
            { id: 2, name: 'الإيجار', amount: 30000 },
        ],
        selectedPath: 'A',
        showBreakdown: false,
        bankNames: {},           // REQ-08 AC2: user-edited names per country; missing = default name
        corridors: {
            [corridorKey(DEFAULT_FROM, DEFAULT_TO)]: { ...DEFAULT_RATES, updatedAt: null, isDefault: true },
        },
    };
}

function safeJson(text, fallback) {
    if (text === null || text === undefined) return fallback;
    try { return JSON.parse(text); } catch (e) { return fallback; }
}

function cleanExpenses(list) {
    if (!Array.isArray(list)) return [];
    return list
        .filter((e) => e && typeof e === 'object')
        .map((e, i) => ({
            id: Number.isFinite(e.id) ? e.id : i + 1,
            name: typeof e.name === 'string' ? e.name : '',
            amount: typeof e.amount === 'number' && Number.isFinite(e.amount) ? e.amount : 0,
        }));
}

// Makes any loaded object safe: valid countries (From != To, BR-06), valid currency, known fields only.
export function normalizeState(raw) {
    const base = createDefaultState();
    const s = raw && typeof raw === 'object' ? raw : {};
    let from = isCountry(s.from) ? s.from : base.from;
    let to = isCountry(s.to) ? s.to : base.to;
    if (from === to) to = COUNTRIES.find((c) => c !== from);

    const allowed = [currencyOf(from), currencyOf(to), 'USD'];
    const inputCurrency = allowed.includes(s.inputCurrency) ? s.inputCurrency : currencyOf(from);

    const corridors = {};
    if (s.corridors && typeof s.corridors === 'object') {
        for (const [key, r] of Object.entries(s.corridors)) {
            if (!r || typeof r !== 'object') continue;
            corridors[key] = {
                direct: rateText(r.direct),
                usdFrom: rateText(r.usdFrom),
                usdTo: rateText(r.usdTo),
                updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : null,
                isDefault: r.isDefault === true,
            };
        }
    } else {
        Object.assign(corridors, base.corridors);
    }

    const bankNames = {};
    if (s.bankNames && typeof s.bankNames === 'object') {
        for (const [country, name] of Object.entries(s.bankNames)) {
            if (isCountry(country) && typeof name === 'string' && name.trim()) bankNames[country] = name.trim();
        }
    }

    return {
        version: STATE_VERSION,
        lang: s.lang === 'en' ? 'en' : 'ar',
        theme: s.theme === 'dark' || s.theme === 'light' ? s.theme : null,
        from,
        to,
        inputCurrency,
        expenses: cleanExpenses(s.expenses),
        selectedPath: s.selectedPath === 'B' ? 'B' : 'A',
        showBreakdown: s.showBreakdown === true,
        bankNames,
        corridors,
    };
}

export function hasLegacyData(storage) {
    return Object.values(LEGACY_KEYS).some((k) => storage.getItem(k) !== null);
}

// TC-NAME-04 — data saved by the old version (keys "remittance-*", one set of rates).
// The old rates always meant: 1 SAR = direct EGP, 1 USD = sell SAR, 1 USD = buy EGP
// (the old code only knew SAR/EGP/USD), so they are migrated to the Saudi Arabia -> Egypt corridor,
// where they mean exactly the same. The countries, currency, expenses and path the user had are kept.
// If the user had another corridor selected, that corridor starts empty (REQ-03 message, REQ-09 AC3).
// Old keys are left in place (not deleted).
export function migrateLegacy(storage) {
    if (!hasLegacyData(storage)) return null;
    const get = (k) => storage.getItem(LEGACY_KEYS[k]);
    const state = createDefaultState();

    const expenses = safeJson(get('expenses'), null);
    // Keep exactly what the user had; when nothing was saved, the same 2 sample expenses as the old app.
    if (expenses !== null) state.expenses = expenses;

    if (get('from') !== null) state.from = get('from');
    if (get('to') !== null) state.to = get('to');
    if (get('inputCurrency') !== null) state.inputCurrency = get('inputCurrency');
    else state.inputCurrency = currencyOf(state.from);
    if (get('selectedPath') !== null) state.selectedPath = get('selectedPath');
    state.showBreakdown = safeJson(get('showBreakdown'), false) === true;

    const legacy = {
        direct: get('direct') !== null ? get('direct') : DEFAULT_RATES.direct,
        usdFrom: get('sell') !== null ? get('sell') : DEFAULT_RATES.usdFrom,
        usdTo: get('buy') !== null ? get('buy') : DEFAULT_RATES.usdTo,
    };
    const unchanged = ['direct', 'usdFrom', 'usdTo'].every((k) => parseFloat(legacy[k]) === parseFloat(DEFAULT_RATES[k]));
    state.corridors = {
        [corridorKey('Saudi Arabia', 'Egypt')]: {
            direct: rateText(legacy.direct),
            usdFrom: rateText(legacy.usdFrom),
            usdTo: rateText(legacy.usdTo),
            updatedAt: null,       // the old version never saved a date
            isDefault: unchanged,  // REQ-04 AC3 text only if the user never changed the defaults
        },
    };
    return normalizeState(state);
}

// Load order: new key -> migrate old keys -> defaults (first visit).
export function loadState(storage) {
    const saved = safeJson(storage.getItem(STORAGE_KEY), null);
    if (saved) return normalizeState(saved);
    const migrated = migrateLegacy(storage);
    if (migrated) return migrated;
    return createDefaultState();
}

export function saveState(storage, state) {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---- Corridor rates (REQ-09 AC3, REQ-04) ----

// Rates of a corridor; a corridor never seen before starts empty (REQ-09 AC3).
export function getCorridor(state, from, to) {
    const c = state.corridors[corridorKey(from, to)];
    return c ? c : { ...EMPTY_RATES, updatedAt: null, isDefault: false };
}

// field: 'direct' | 'usdFrom' | 'usdTo'. `now` = ISO string of the edit time (REQ-04 AC1).
export function setCorridorRate(state, field, text, now) {
    const key = corridorKey(state.from, state.to);
    const current = getCorridor(state, state.from, state.to);
    return {
        ...state,
        corridors: {
            ...state.corridors,
            [key]: { ...current, [field]: rateText(text), updatedAt: now, isDefault: false },
        },
    };
}

// ---- Bank names (REQ-08 AC1/AC2) ----

export function getBankName(state, country, lang) {
    if (state.bankNames[country]) return state.bankNames[country];
    return isCountry(country) ? COUNTRY_CONFIG[country].bankName[lang === 'en' ? 'en' : 'ar'] : '';
}

// Empty name is not allowed (REQ-08 AC1): returns the state unchanged.
export function setBankName(state, country, name) {
    const trimmed = (name || '').trim();
    if (!trimmed || !isCountry(country)) return state;
    return { ...state, bankNames: { ...state.bankNames, [country]: trimmed } };
}

// ---- Countries (BR-06, Q-07: one source of truth for the selectors and the rate cards) ----

// Choosing the same country on both sides swaps them; the expense currency resets like the old app.
export function setFromCountry(state, country) {
    if (!isCountry(country) || country === state.from) return state;
    const to = country === state.to ? state.from : state.to;
    return normalizeState({ ...state, from: country, to, inputCurrency: currencyOf(country) });
}

export function setToCountry(state, country) {
    if (!isCountry(country) || country === state.to) return state;
    if (country === state.from) {
        return normalizeState({ ...state, from: state.to, to: country, inputCurrency: currencyOf(state.to) });
    }
    const keep = [currencyOf(state.from), currencyOf(country), 'USD'].includes(state.inputCurrency);
    return normalizeState({ ...state, to: country, inputCurrency: keep ? state.inputCurrency : currencyOf(state.from) });
}

export function swapCountries(state) {
    return normalizeState({ ...state, from: state.to, to: state.from, inputCurrency: currencyOf(state.to) });
}
