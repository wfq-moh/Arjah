// Awfar — unit tests for src/lib/store.js (+ countries.js)
// Owner: Tester (Developer does not edit this file).
// Source of truth: remit-balance-ba v1.8 (adds REQ-12) (REQ-01 AC3, REQ-04, REQ-05 AC2, REQ-08, REQ-09, REQ-11 AC2, BR-06, O-02).
// TC ids refer to workspace/tester/awfar-v1-test-cases.md.

import {
    STORAGE_KEY,
    LEGACY_KEYS,
    createDefaultState,
    normalizeState,
    loadState,
    saveState,
    migrateLegacy,
    getCorridor,
    setCorridorRate,
    getBankName,
    setBankName,
    setFromCountry,
    setToCountry,
    swapCountries,
} from './store';
import { COUNTRY_CONFIG, COUNTRIES, currencyOf } from './countries';
import { calculatePaths } from './calc';
import { parseNumber, formatMoney, formatDateTime } from './format';

// In-memory stand-in for window.localStorage.
const fakeStorage = (initial = {}) => {
    const data = { ...initial };
    return {
        data,
        getItem: (k) => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null),
        setItem: (k, v) => { data[k] = String(v); },
    };
};

// Result of the current state, the way the app computes it (rates parsed from the saved text).
const resultOf = (state) => {
    const c = getCorridor(state, state.from, state.to);
    const total = state.expenses.reduce((s, e) => s + e.amount, 0);
    return calculatePaths({
        total,
        inputCurrency: state.inputCurrency,
        fromCurrency: currencyOf(state.from),
        toCurrency: currencyOf(state.to),
        rates: { direct: parseNumber(c.direct), usdFrom: parseNumber(c.usdFrom), usdTo: parseNumber(c.usdTo) },
    });
};

const NOW = '2026-12-18T18:15:00.000Z';

// ---------------------------------------------------------------------------
// countries.js
// ---------------------------------------------------------------------------
describe('countries (REQ-10, spec step 1)', () => {
    test('5 countries in spec order with their currencies', () => {
        expect(COUNTRIES).toEqual(['Egypt', 'Saudi Arabia', 'UAE', 'Kuwait', 'Jordan']);
        expect(COUNTRIES.map(currencyOf)).toEqual(['EGP', 'SAR', 'AED', 'KWD', 'JOD']);
    });

    test('every country has an Arabic + English name and default bank name', () => {
        COUNTRIES.forEach((c) => {
            const cfg = COUNTRY_CONFIG[c];
            expect(typeof cfg.name.ar === 'string' && cfg.name.ar.length > 0).toBe(true);
            expect(typeof cfg.name.en === 'string' && cfg.name.en.length > 0).toBe(true);
            expect(typeof cfg.bankName.ar === 'string' && cfg.bankName.ar.length > 0).toBe(true);
            expect(typeof cfg.bankName.en === 'string' && cfg.bankName.en.length > 0).toBe(true);
        });
    });
});

// ---------------------------------------------------------------------------
// First visit — REQ-09 AC2, REQ-04 AC3, REQ-01 AC1, REQ-05
// ---------------------------------------------------------------------------
describe('first visit defaults (TC-PERS-04, TC-UPD-01)', () => {
    test('empty storage -> Arabic, device theme, Saudi -> Egypt, 13 / 3.75 / 50 marked default', () => {
        const s = loadState(fakeStorage());
        expect(s.lang).toBe('ar');
        expect(s.theme).toBeNull();
        expect(s.from).toBe('Saudi Arabia');
        expect(s.to).toBe('Egypt');
        const c = getCorridor(s, 'Saudi Arabia', 'Egypt');
        expect([c.direct, c.usdFrom, c.usdTo]).toEqual(['13', '3.75', '50']);
        expect(c.isDefault).toBe(true);
        expect(c.updatedAt).toBeNull();
    });

    test('REQ-12 AC1/AC2 (TC-SEED-01): Arabic sample items 50,000 + 30,000 in EGP (Minimize)', () => {
        const s = loadState(fakeStorage());
        expect(s.expenses.map((e) => [e.name, e.amount])).toEqual([['مصاريف المدرسة', 50000], ['الإيجار', 30000]]);
        expect(s.inputCurrency).toBe('EGP');
        expect(s.expenses.reduce((t, e) => t + e.amount, 0)).toBe(80000);
    });

    test('REQ-12 AC3 (TC-SEED-03): first visit as-is -> via USD 6,000.00 SAR, direct 6,153.85, saves 153.85 / 2.5%', () => {
        const r = resultOf(loadState(fakeStorage()));
        expect(formatMoney(r.pathB.result)).toBe('6,000.00');
        expect(formatMoney(r.pathA.result)).toBe('6,153.85');
        expect(r.bestPath).toBe('B');
        expect(formatMoney(r.savings)).toBe('153.85');
        expect(Math.round(r.savingsPercent * 100) / 100).toBe(2.5);
    });

    test('REQ-12 AC4 (TC-SEED-02/04): sample names are user data — kept after EN + reload, edits saved', () => {
        const storage = fakeStorage();
        let s = { ...loadState(storage), lang: 'en' };
        s = { ...s, expenses: [{ ...s.expenses[1], amount: 20000 }] };
        saveState(storage, s);
        const back = loadState(storage);
        expect(back.lang).toBe('en');
        expect(back.expenses.map((e) => [e.name, e.amount])).toEqual([['الإيجار', 20000]]);
    });

    test('REQ-12 AC5 (TC-SEED-05): saved data -> no sample items (also an empty saved list)', () => {
        const one = fakeStorage();
        saveState(one, { ...createDefaultState(), expenses: [{ id: 9, name: 'Rent', amount: 1000 }] });
        expect(loadState(one).expenses.map((e) => e.name)).toEqual(['Rent']);
        const empty = fakeStorage();
        saveState(empty, { ...createDefaultState(), expenses: [] });
        expect(loadState(empty).expenses).toEqual([]);
    });

    test('REQ-12 AC5 (TC-SEED-05b): old remittance-* expenses -> migrated items only, no sample items', () => {
        const s = loadState(fakeStorage({ [LEGACY_KEYS.expenses]: JSON.stringify([{ id: 1, name: 'Rent', amount: 1000 }]) }));
        expect(s.expenses.map((e) => [e.name, e.amount])).toEqual([['Rent', 1000]]);
    });

    test('BA worked example works on the default state once input = EGP', () => {
        const s = { ...createDefaultState(), inputCurrency: 'EGP' };
        const r = resultOf(s);
        expect(formatMoney(r.pathA.result)).toBe('6,153.85');
        expect(formatMoney(r.pathB.result)).toBe('6,000.00');
        expect(r.bestPath).toBe('B');
    });

    test('corrupted saved JSON does not crash -> defaults', () => {
        const s = loadState(fakeStorage({ [STORAGE_KEY]: '{not json' }));
        expect(s.from).toBe('Saudi Arabia');
        expect(s.to).toBe('Egypt');
    });
});

// ---------------------------------------------------------------------------
// Save / reload — REQ-09 AC1, AC4, REQ-01 AC3, REQ-05 AC2
// ---------------------------------------------------------------------------
describe('save and reload (TC-PERS-01, TC-PERS-05, TC-UPD-03)', () => {
    test('TC-PERS-01 Kuwait -> Egypt with rates, bank name, KWD and one expense survives reload', () => {
        let s = createDefaultState();
        s = setFromCountry(s, 'Kuwait');
        s = setCorridorRate(s, 'direct', '160', NOW);
        s = setCorridorRate(s, 'usdFrom', '0.307', NOW);
        s = setCorridorRate(s, 'usdTo', '50', NOW);
        s = setBankName(s, 'Kuwait', 'Boubyan');
        s = { ...s, inputCurrency: 'KWD', expenses: [{ id: 1, name: 'Tuition', amount: 100 }] };

        const storage = fakeStorage();
        saveState(storage, s);
        const back = loadState(storage);

        expect(back.from).toBe('Kuwait');
        expect(back.to).toBe('Egypt');
        expect(back.inputCurrency).toBe('KWD');
        expect(back.expenses).toEqual([{ id: 1, name: 'Tuition', amount: 100 }]);
        expect(getBankName(back, 'Kuwait', 'ar')).toBe('Boubyan');
        expect(getCorridor(back, 'Kuwait', 'Egypt').updatedAt).toBe(NOW); // REQ-09 AC4
        expect(formatMoney(resultOf(back).pathB.result)).toBe('16,286.64'); // TC-CALC-05
    });

    test('TC-PERS-05 language and theme survive reload; null theme stays "follow device"', () => {
        const storage = fakeStorage();
        saveState(storage, { ...createDefaultState(), lang: 'en', theme: 'dark' });
        const back = loadState(storage);
        expect(back.lang).toBe('en');
        expect(back.theme).toBe('dark');

        saveState(storage, { ...createDefaultState(), theme: null });
        expect(loadState(storage).theme).toBeNull();
    });

    test('selected path and breakdown open state survive reload (spec step 5)', () => {
        const storage = fakeStorage();
        saveState(storage, { ...createDefaultState(), selectedPath: 'B', showBreakdown: true });
        const back = loadState(storage);
        expect(back.selectedPath).toBe('B');
        expect(back.showBreakdown).toBe(true);
    });
});

// ---------------------------------------------------------------------------
// Rates per corridor — REQ-09 AC3, REQ-04, BA O-02
// ---------------------------------------------------------------------------
describe('rates per corridor (TC-PERS-02, TC-PERS-03)', () => {
    test('TC-PERS-02 a new corridor starts empty — never reuses 13 / 3.75 / 50', () => {
        const s = setFromCountry(createDefaultState(), 'UAE');
        expect(s.from).toBe('UAE');
        const c = getCorridor(s, 'UAE', 'Egypt');
        expect([c.direct, c.usdFrom, c.usdTo]).toEqual(['', '', '']);
        expect(c.isDefault).toBe(false);
        const r = resultOf(s);
        expect(r.pathA.result).toBeNull();
        expect(r.pathB.result).toBeNull();
        expect(r.bestPath).toBeNull();
    });

    test('TC-PERS-03 going back to Saudi -> Egypt brings its rates back', () => {
        let s = setFromCountry(createDefaultState(), 'UAE');
        s = setCorridorRate(s, 'direct', '13.4', NOW);
        s = setFromCountry(s, 'Saudi Arabia');
        const c = getCorridor(s, 'Saudi Arabia', 'Egypt');
        expect([c.direct, c.usdFrom, c.usdTo]).toEqual(['13', '3.75', '50']);
        expect(getCorridor(s, 'UAE', 'Egypt').direct).toBe('13.4');
    });

    test('BA O-02 Egypt -> Saudi never uses the Saudi -> Egypt rates', () => {
        const s = swapCountries(createDefaultState());
        expect(s.from).toBe('Egypt');
        expect(s.to).toBe('Saudi Arabia');
        const c = getCorridor(s, 'Egypt', 'Saudi Arabia');
        expect([c.direct, c.usdFrom, c.usdTo]).toEqual(['', '', '']);
    });

    test('REQ-04 editing a rate records the time and drops the "default" flag, only for that corridor', () => {
        let s = setFromCountry(createDefaultState(), 'UAE');
        s = setCorridorRate(s, 'usdFrom', '3.6725', NOW);
        const uae = getCorridor(s, 'UAE', 'Egypt');
        expect(uae.usdFrom).toBe('3.6725');
        expect(uae.updatedAt).toBe(NOW);
        expect(uae.isDefault).toBe(false);
        const sa = getCorridor(s, 'Saudi Arabia', 'Egypt');
        expect(sa.isDefault).toBe(true);
        expect(sa.updatedAt).toBeNull();
        expect(formatDateTime(uae.updatedAt, 'en')).not.toBeNull();
    });

    test('TC-CALC-03 via the store: UAE -> Egypt with 13.4 / 3.6725 / 50, need 80,000 EGP', () => {
        let s = setFromCountry(createDefaultState(), 'UAE');
        s = setCorridorRate(s, 'direct', '13.4', NOW);
        s = setCorridorRate(s, 'usdFrom', '3.6725', NOW);
        s = setCorridorRate(s, 'usdTo', '50', NOW);
        s = { ...s, inputCurrency: 'EGP' };
        const r = resultOf(s);
        expect(formatMoney(r.pathA.result)).toBe('5,970.15');
        expect(formatMoney(r.pathB.result)).toBe('5,876.00');
        expect(formatMoney(r.savings)).toBe('94.15');
    });

    test('rates typed with Arabic digits are stored as typed and still calculate', () => {
        let s = setCorridorRate({ ...createDefaultState(), inputCurrency: 'EGP' }, 'direct', '١٣٫٥', NOW);
        expect(resultOf(s).bestPath).toBe('A'); // TC-NUM-05
    });
});

// ---------------------------------------------------------------------------
// Countries — BR-06, swap, REQ-08 AC6
// ---------------------------------------------------------------------------
describe('countries in state (TC-CTRY-01, TC-CTRY-02)', () => {
    test('TC-CTRY-01 choosing To = From swaps them (BR-06)', () => {
        const s = setToCountry(createDefaultState(), 'Saudi Arabia');
        expect(s.from).toBe('Egypt');
        expect(s.to).toBe('Saudi Arabia');
    });

    test('choosing From = To swaps them (BR-06)', () => {
        const s = setFromCountry(createDefaultState(), 'Egypt');
        expect(s.from).toBe('Egypt');
        expect(s.to).toBe('Saudi Arabia');
    });

    test('TC-CTRY-02 swap: Egypt -> Saudi, input currency becomes the new From currency (EGP)', () => {
        const s = swapCountries({ ...createDefaultState(), inputCurrency: 'EGP' });
        expect(s.from).toBe('Egypt');
        expect(s.to).toBe('Saudi Arabia');
        expect(s.inputCurrency).toBe('EGP');
    });

    test('changing To keeps a still-valid input currency, resets an invalid one', () => {
        const keepUsd = setToCountry({ ...createDefaultState(), inputCurrency: 'USD' }, 'Jordan');
        expect(keepUsd.inputCurrency).toBe('USD');
        const resetEgp = setToCountry({ ...createDefaultState(), inputCurrency: 'EGP' }, 'Jordan');
        expect(['SAR', 'JOD', 'USD']).toContain(resetEgp.inputCurrency);
        expect(resetEgp.inputCurrency).toBe('SAR');
    });

    test('From never equals To after any change', () => {
        let s = createDefaultState();
        COUNTRIES.forEach((c) => {
            s = setFromCountry(s, c);
            expect(s.from).not.toBe(s.to);
            s = setToCountry(s, c);
            expect(s.from).not.toBe(s.to);
        });
    });
});

// ---------------------------------------------------------------------------
// Bank names — REQ-08 AC1, AC2
// ---------------------------------------------------------------------------
describe('bank names (TC-BANK-01..03)', () => {
    test('default bank names follow the UI language', () => {
        const s = createDefaultState();
        expect(getBankName(s, 'Saudi Arabia', 'ar')).toBe('الراجحي');
        expect(getBankName(s, 'Saudi Arabia', 'en')).toBe('Al Rajhi');
        expect(getBankName(s, 'UAE', 'en')).toBe('Emirates NBD');
    });

    test('TC-BANK-01 saved name survives reload', () => {
        const storage = fakeStorage();
        saveState(storage, setBankName(createDefaultState(), 'Saudi Arabia', 'SNB'));
        expect(getBankName(loadState(storage), 'Saudi Arabia', 'ar')).toBe('SNB');
    });

    test('TC-BANK-02 empty or spaces-only name is refused (state unchanged)', () => {
        const s = setBankName(createDefaultState(), 'Saudi Arabia', 'SNB');
        expect(getBankName(setBankName(s, 'Saudi Arabia', ''), 'Saudi Arabia', 'ar')).toBe('SNB');
        expect(getBankName(setBankName(s, 'Saudi Arabia', '   '), 'Saudi Arabia', 'ar')).toBe('SNB');
    });

    test('TC-BANK-03 name is kept per country across country switches', () => {
        let s = setBankName(createDefaultState(), 'Saudi Arabia', 'SNB');
        s = setFromCountry(s, 'UAE');
        expect(getBankName(s, 'UAE', 'en')).toBe('Emirates NBD');
        s = setFromCountry(s, 'Saudi Arabia');
        expect(getBankName(s, 'Saudi Arabia', 'en')).toBe('SNB');
    });
});

// ---------------------------------------------------------------------------
// normalizeState — safety of loaded data
// ---------------------------------------------------------------------------
describe('normalizeState', () => {
    test('unknown country -> default; From = To fixed; bad currency -> From currency', () => {
        const s = normalizeState({ from: 'Mars', to: 'Saudi Arabia', inputCurrency: 'XYZ' });
        expect(s.from).toBe('Saudi Arabia');
        expect(s.to).not.toBe('Saudi Arabia');
        expect(s.inputCurrency).toBe('SAR');
    });

    test('bad expenses are cleaned, empty bank names dropped', () => {
        const s = normalizeState({ expenses: [{ id: 1, name: 'Rent', amount: 'x' }, null], bankNames: { Egypt: '  ', Mars: 'X' } });
        expect(s.expenses).toEqual([{ id: 1, name: 'Rent', amount: 0 }]);
        expect(s.bankNames).toEqual({});
    });
});

// ---------------------------------------------------------------------------
// REQ-11 AC2 — data saved by the old version (TC-NAME-04)
// Old rates always go to Saudi -> Egypt: design approved by the Boss (via PM, 2026-12-18).
// These tests follow the Developer's current design and may change.
// ---------------------------------------------------------------------------
describe('migration from the old "remittance-*" keys (TC-NAME-04) — approved design', () => {
    const legacy = (extra = {}) => ({
        [LEGACY_KEYS.expenses]: JSON.stringify([{ id: 1, name: 'School Fees', amount: 50000 }, { id: 2, name: 'Rent', amount: 25000 }]),
        [LEGACY_KEYS.direct]: '13.5',
        [LEGACY_KEYS.sell]: '3.75',
        [LEGACY_KEYS.buy]: '50',
        [LEGACY_KEYS.from]: 'Saudi Arabia',
        [LEGACY_KEYS.to]: 'Egypt',
        [LEGACY_KEYS.inputCurrency]: 'EGP',
        [LEGACY_KEYS.selectedPath]: 'B',
        [LEGACY_KEYS.showBreakdown]: 'true',
        ...extra,
    });

    test('returning user keeps expenses, countries, currency, path and rates', () => {
        const s = loadState(fakeStorage(legacy()));
        expect(s.from).toBe('Saudi Arabia');
        expect(s.to).toBe('Egypt');
        expect(s.inputCurrency).toBe('EGP');
        expect(s.selectedPath).toBe('B');
        expect(s.showBreakdown).toBe(true);
        expect(s.expenses.reduce((t, e) => t + e.amount, 0)).toBe(75000);
        const c = getCorridor(s, 'Saudi Arabia', 'Egypt');
        expect([c.direct, c.usdFrom, c.usdTo]).toEqual(['13.5', '3.75', '50']);
        expect(c.isDefault).toBe(false);
        expect(c.updatedAt).toBeNull();
        // 75,000 EGP: A = 75,000 / 13.5 = 5,555.56 SAR; B = 75,000 / 50 x 3.75 = 5,625.00 SAR -> A best
        const r = resultOf(s);
        expect(formatMoney(r.pathA.result)).toBe('5,555.56');
        expect(formatMoney(r.pathB.result)).toBe('5,625.00');
        expect(r.bestPath).toBe('A');
    });

    test('old default rates 13 / 3.75 / 50 stay marked as default', () => {
        const s = migrateLegacy(fakeStorage(legacy({ [LEGACY_KEYS.direct]: '13' })));
        expect(getCorridor(s, 'Saudi Arabia', 'Egypt').isDefault).toBe(true);
    });

    test('old keys are not deleted', () => {
        const storage = fakeStorage(legacy());
        loadState(storage);
        expect(storage.getItem(LEGACY_KEYS.direct)).toBe('13.5');
        expect(storage.getItem(LEGACY_KEYS.expenses)).not.toBeNull();
    });

    test('new key wins over old keys', () => {
        const storage = fakeStorage(legacy());
        saveState(storage, { ...createDefaultState(), lang: 'en' });
        const s = loadState(storage);
        expect(s.lang).toBe('en');
        expect(getCorridor(s, 'Saudi Arabia', 'Egypt').direct).toBe('13');
    });

    test('no old keys -> migrateLegacy returns null', () => {
        expect(migrateLegacy(fakeStorage())).toBeNull();
    });

    test('old user on Kuwait -> Egypt: countries kept, that corridor starts empty (REQ-03)', () => {
        const s = loadState(fakeStorage(legacy({ [LEGACY_KEYS.from]: 'Kuwait', [LEGACY_KEYS.inputCurrency]: 'KWD' })));
        expect(s.from).toBe('Kuwait');
        expect(s.inputCurrency).toBe('KWD');
        const c = getCorridor(s, 'Kuwait', 'Egypt');
        expect([c.direct, c.usdFrom, c.usdTo]).toEqual(['', '', '']);
    });

    test('old rate saved as "NaN" (cleared field in the old app) -> invalid rate, no crash', () => {
        const s = loadState(fakeStorage(legacy({ [LEGACY_KEYS.direct]: 'NaN' })));
        const r = resultOf(s);
        expect(r.pathA.result).toBeNull();
        expect(formatMoney(r.pathA.result)).toBe('—');
    });
});
