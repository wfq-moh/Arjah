// Awfar — unit tests for src/lib/format.js
// Owner: Tester (Developer does not edit this file).
// Source of truth: remit-balance-ba v1.4 (REQ-02, REQ-04, REQ-06, BR-04a, BR-05) and the UI spec v1.0 text table.
// TC ids refer to workspace/tester/awfar-v1-test-cases.md.

import {
    normalizeDigits,
    sanitizeNumberInput,
    parseNumber,
    formatMoney,
    formatAmount,
    formatRate,
    formatPercent,
    validateExpense,
    formatItemCount,
    formatDateTime,
    shareFileName,
} from './format';
import { calculatePaths, convertWithPath } from './calc';

const ctx = (from, to, input, total, direct, usdFrom, usdTo) => ({
    total,
    inputCurrency: input,
    fromCurrency: from,
    toCurrency: to,
    rates: { direct, usdFrom, usdTo },
});

const ARABIC_INDIC = /[٠-٩۰-۹]/;

// ---------------------------------------------------------------------------
// REQ-02 AC3 — Arabic-Indic / Persian digits typed from an Arabic keyboard
// ---------------------------------------------------------------------------
describe('REQ-02 AC3 digit conversion (TC-NUM-03, 04, 06)', () => {
    test.each([
        ['١٣', '13'],          // TC-NUM-03 Arabic-Indic
        ['۱۳', '13'],          // TC-NUM-04 Persian
        ['١٣٫٥', '13.5'],      // TC-NUM-05 Arabic decimal mark
        ['٨٠٬٠٠٠', '80000'],   // TC-NUM-06 Arabic thousands mark ignored
        ['1٢3', '123'],        // mixed
        ['٠١٢٣٤٥٦٧٨٩', '0123456789'],
        ['۰۱۲۳۴۵۶۷۸۹', '0123456789'],
    ])('normalizeDigits(%p) -> %p', (input, out) => {
        expect(normalizeDigits(input)).toBe(out);
    });

    test('normalizeDigits of null / undefined is an empty string', () => {
        expect(normalizeDigits(null)).toBe('');
        expect(normalizeDigits(undefined)).toBe('');
    });

    test.each([
        ['١٢٬٣٤٥٫٥', '12345.5'],
        ['1,000', '1000'],
        ['abc', ''],
        ['13.', '13.'],        // user still typing — keep the dot
        ['3.6725', '3.6725'],
    ])('sanitizeNumberInput(%p) -> %p', (input, out) => {
        expect(sanitizeNumberInput(input)).toBe(out);
    });

    test('sanitized text never keeps two decimal points', () => {
        expect(sanitizeNumberInput('1.2.3').split('.').length).toBeLessThanOrEqual(2);
    });
});

describe('parseNumber — never NaN (REQ-02 AC2, REQ-03)', () => {
    test.each([
        ['', null],
        ['.', null],
        ['abc', null],
        ['0', 0],
        ['13', 13],
        ['١٣٫٥', 13.5],
        ['٨٠٬٠٠٠', 80000],
        [13, 13],
        [NaN, null],
        [Infinity, null],
    ])('parseNumber(%p) -> %p', (input, out) => {
        expect(parseNumber(input)).toBe(out);
    });

    test('TC-NUM-05 typed ١٣٫٥ as direct rate flips best route to A', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, parseNumber('١٣٫٥'), parseNumber('3.75'), parseNumber('50')));
        expect(res.bestPath).toBe('A');
        expect(formatMoney(res.pathA.result)).toBe('5,925.93');
        expect(formatMoney(res.savings)).toBe('74.07');
        expect(formatPercent(res.savingsPercent)).toBe('1.23%');
    });
});

// ---------------------------------------------------------------------------
// REQ-02 AC1/AC2 + BR-04a — display
// ---------------------------------------------------------------------------
describe('BR-04a money: always 2 decimals (TC-FMT-01, TC-NUM-01)', () => {
    test.each([
        [6000, '6,000.00'],
        [6153.846153846, '6,153.85'],
        [5876, '5,876.00'],
        [0.1, '0.10'],
        [13333.333333, '13,333.33'],
        [1234.5, '1,234.50'],
    ])('formatMoney(%p) -> %p', (n, out) => {
        expect(formatMoney(n)).toBe(out);
    });

    test.each([[null], [undefined], [NaN], [Infinity], [-Infinity]])('formatMoney(%p) -> "—", never Infinity/NaN', (n) => {
        expect(formatMoney(n)).toBe('—');
    });

    test('Western digits only, never Arabic-Indic', () => {
        [formatMoney(80000), formatAmount(80000), formatRate(13), formatPercent(2.5)].forEach((s) => {
            expect(ARABIC_INDIC.test(s)).toBe(false);
        });
    });
});

describe('REQ-02 amounts and rates', () => {
    test.each([
        [80000, '80,000'],     // TC-NUM-01
        [80750.5, '80,750.5'], // TC-EXP-05 shown as typed
        [50000, '50,000'],
    ])('formatAmount(%p) -> %p', (n, out) => {
        expect(formatAmount(n)).toBe(out);
    });

    test.each([
        [13, '13.00'],
        [3.6725, '3.6725'],
        [50, '50.00'],
        [0.307, '0.307'],
    ])('formatRate(%p) -> %p', (n, out) => {
        expect(formatRate(n)).toBe(out);
    });
});

describe('BR-04a percent (TC-FMT-02, 03)', () => {
    test.each([
        [2.5, '2.5%'],
        [12, '12%'],
        [0.25, '0.25%'],
        [1.5770, '1.58%'],
        [0.005, '0.01%'],
        [0.0049, '<0.01%'],
        [0.000225, '<0.01%'],
    ])('formatPercent(%p) -> %p', (p, out) => {
        expect(formatPercent(p)).toBe(out);
    });

    test('formatPercent(null) -> "—"', () => {
        expect(formatPercent(null)).toBe('—');
    });
});

describe('BR-04a end-to-end with calc results', () => {
    test('TC-CALC-01 card: pay 6,000.00 SAR, save 153.85 SAR · 2.5%', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 13, 3.75, 50));
        expect(formatMoney(res.pathA.result)).toBe('6,153.85');
        expect(formatMoney(res.pathB.result)).toBe('6,000.00');
        expect(formatMoney(res.savings)).toBe('153.85');
        expect(formatPercent(res.savingsPercent)).toBe('2.5%');
    });

    test('TC-CALC-03 REQ-10 AC1: 5,970.15 vs 5,876.00, save 94.15 AED · 1.58%', () => {
        const res = calculatePaths(ctx('AED', 'EGP', 'EGP', 80000, 13.4, 3.6725, 50));
        expect(formatMoney(res.pathA.result)).toBe('5,970.15');
        expect(formatMoney(res.pathB.result)).toBe('5,876.00');
        expect(formatMoney(res.savings)).toBe('94.15');
        expect(formatPercent(res.savingsPercent)).toBe('1.58%');
    });

    test('TC-FMT-03 TC-TIE-01: best B with 0.03 saving shows <0.01%', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'SAR', 1000, 13.3333, 3.75, 50));
        expect(res.bestPath).toBe('B');
        expect(formatMoney(res.savings)).toBe('0.03');
        expect(formatPercent(res.savingsPercent)).toBe('<0.01%');
    });

    test('TC-RATE-01 invalid direct rate: path A shows "—"', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, parseNumber('0'), 3.75, 50));
        expect(formatMoney(res.pathA.result)).toBe('—');
        expect(formatMoney(res.pathB.result)).toBe('6,000.00');
    });

    test('TC-FMT-05 breakdown: rows rounded alone, TOTAL rounded once (6,153.85)', () => {
        const c = ctx('SAR', 'EGP', 'EGP', 80000, 13, 3.75, 50);
        expect(formatMoney(convertWithPath(50000, 'A', c))).toBe('3,846.15');
        expect(formatMoney(convertWithPath(30000, 'A', c))).toBe('2,307.69');
        expect(formatMoney(calculatePaths(c).pathA.result)).toBe('6,153.85');
    });
});

// ---------------------------------------------------------------------------
// BR-05 — expense validation (TC-EXP-01..05)
// ---------------------------------------------------------------------------
describe('BR-05 validateExpense', () => {
    test('TC-EXP-01 empty name -> nameRequired', () => {
        const v = validateExpense('', '500');
        expect(v.name).toBe('nameRequired');
        expect(v.amount).toBeNull();
        expect(v.valid).toBe(false);
    });

    test('TC-EXP-02 amount 0 -> amountPositive', () => {
        const v = validateExpense('Rent', '0');
        expect(v.amount).toBe('amountPositive');
        expect(v.valid).toBe(false);
    });

    test('TC-EXP-03 amount -100 as a number -> amountPositive', () => {
        const v = validateExpense('Rent', -100);
        expect(v.amount).toBe('amountPositive');
        expect(v.valid).toBe(false);
    });

    test('TC-EXP-03 amount "-100" as text -> amountPositive (BR-05: amount > 0)', () => {
        const v = validateExpense('Rent', '-100');
        expect(v.amount).toBe('amountPositive');
        expect(v.valid).toBe(false);
    });

    test('TC-EXP-04 name of spaces only -> nameRequired', () => {
        expect(validateExpense('   ', '100').name).toBe('nameRequired');
    });

    test('empty / non-numeric amount -> amountPositive', () => {
        expect(validateExpense('Rent', '').amount).toBe('amountPositive');
        expect(validateExpense('Rent', 'abc').amount).toBe('amountPositive');
    });

    test('TC-EXP-05 valid item is trimmed and parsed', () => {
        const v = validateExpense('  Gym ', '750.5');
        expect(v.valid).toBe(true);
        expect(v.value).toEqual({ name: 'Gym', amount: 750.5 });
    });

    test('Arabic name and Arabic-Indic amount are accepted', () => {
        const v = validateExpense('الإيجار', '٣٠٬٠٠٠');
        expect(v.valid).toBe(true);
        expect(v.value).toEqual({ name: 'الإيجار', amount: 30000 });
    });
});

// ---------------------------------------------------------------------------
// UI spec counters, REQ-04 date, REQ-06 file name
// ---------------------------------------------------------------------------
describe('TC-EXP-08 item count', () => {
    test.each([
        [0, 'ar', 'مفيش بنود'],
        [1, 'ar', 'بند واحد'],
        [2, 'ar', 'بندين'],
        [3, 'ar', '3 بنود'],
        [10, 'ar', '10 بنود'],
        [11, 'ar', '11 بند'],
        [25, 'ar', '25 بند'],
        [0, 'en', 'No items'],
        [1, 'en', '1 item'],
        [2, 'en', '2 items'],
        [11, 'en', '11 items'],
    ])('formatItemCount(%p, %p) -> %p', (n, lang, out) => {
        expect(formatItemCount(n, lang)).toBe(out);
    });
});

describe('REQ-04 last update date (TC-UPD-02)', () => {
    const evening = new Date(2026, 11, 18, 20, 15); // local time
    test('Arabic: "18 ديسمبر 2026، 8:15 م"', () => {
        expect(formatDateTime(evening, 'ar')).toBe('18 ديسمبر 2026، 8:15 م');
    });
    test('English: "18 Dec 2026, 8:15 PM"', () => {
        expect(formatDateTime(evening, 'en')).toBe('18 Dec 2026, 8:15 PM');
    });
    test('midnight and noon', () => {
        expect(formatDateTime(new Date(2026, 0, 5, 0, 5), 'ar')).toBe('5 يناير 2026، 12:05 ص');
        expect(formatDateTime(new Date(2026, 0, 5, 0, 5), 'en')).toBe('5 Jan 2026, 12:05 AM');
        expect(formatDateTime(new Date(2026, 0, 5, 12, 0), 'ar')).toBe('5 يناير 2026، 12:00 م');
        expect(formatDateTime(new Date(2026, 0, 5, 12, 0), 'en')).toBe('5 Jan 2026, 12:00 PM');
    });
    test('accepts ms and ISO string (same moment)', () => {
        expect(formatDateTime(evening.getTime(), 'en')).toBe('18 Dec 2026, 8:15 PM');
        expect(formatDateTime(evening.toISOString(), 'en')).toBe('18 Dec 2026, 8:15 PM');
    });
    test('invalid value -> null', () => {
        expect(formatDateTime('abc', 'ar')).toBeNull();
        expect(formatDateTime(null, 'ar')).toBeNull();
        expect(formatDateTime(undefined, 'en')).toBeNull();
    });
});

describe('REQ-06 AC3 share file name (TC-SHARE-03)', () => {
    test('awfar-result-YYYY-MM-DD.png with zero padding', () => {
        expect(shareFileName(new Date(2026, 11, 18, 20, 15))).toBe('awfar-result-2026-12-18.png');
        expect(shareFileName(new Date(2026, 0, 5))).toBe('awfar-result-2026-01-05.png');
    });
});
