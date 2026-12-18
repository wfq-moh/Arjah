// Awfar — unit tests for src/lib/calc.js
// Owner: Tester (Developer does not edit this file).
// Source of truth: remit-balance-ba v0.9 (BR-01..BR-04, REQ-03, REQ-10) and
// workspace/tester/awfar-v1-test-cases.md (TC ids below).
// Expected values are computed by hand from the BA formulas, rounded to 2 decimals.

import {
    MODE_MAXIMIZE,
    MODE_MINIMIZE,
    sumExpenses,
    isValidExpenseAmount,
    sumValidExpenses,
    hasInvalidExpense,
    getResultCurrency,
    getMode,
    isValidRate,
    getInvalidRates,
    getExchangeRate,
    convertWithPath,
    calculatePaths,
} from './calc';

const r2 = (x) => Math.round(x * 100) / 100;

// ctx builder: corridor From -> To, the input currency, total, and the 3 corridor rates.
const ctx = (from, to, input, total, direct, usdFrom, usdTo) => ({
    total,
    inputCurrency: input,
    fromCurrency: from,
    toCurrency: to,
    rates: { direct, usdFrom, usdTo },
});

const CURRENCIES = ['EGP', 'SAR', 'AED', 'KWD', 'JOD'];

// ---------------------------------------------------------------------------
// 1. Calculation with numbers — BR-01..BR-04, REQ-10
// ---------------------------------------------------------------------------
describe('calculatePaths — worked examples (TC-CALC-01..14)', () => {
    // [id, from, to, input, total, direct, usdFrom, usdTo, mode, resultCur, A, B, best, savings, percent]
    const cases = [
        ['TC-CALC-01 SA->EG pay (BA worked example)', 'SAR', 'EGP', 'EGP', 80000, 13, 3.75, 50, MODE_MINIMIZE, 'SAR', 6153.85, 6000.0, 'B', 153.85, 2.5],
        ['TC-CALC-02 SA->EG receive', 'SAR', 'EGP', 'SAR', 1000, 13, 3.75, 50, MODE_MAXIMIZE, 'EGP', 13000.0, 13333.33, 'B', 333.33, 2.5],
        ['TC-CALC-03 AE->EG pay (REQ-10 AC1)', 'AED', 'EGP', 'EGP', 80000, 13.4, 3.6725, 50, MODE_MINIMIZE, 'AED', 5970.15, 5876.0, 'B', 94.15, 1.58],
        ['TC-CALC-04 AE->EG receive', 'AED', 'EGP', 'AED', 1000, 13.4, 3.6725, 50, MODE_MAXIMIZE, 'EGP', 13400.0, 13614.7, 'B', 214.7, 1.58],
        ['TC-CALC-05 KW->EG receive', 'KWD', 'EGP', 'KWD', 100, 160, 0.307, 50, MODE_MAXIMIZE, 'EGP', 16000.0, 16286.64, 'B', 286.64, 1.76],
        ['TC-CALC-06 KW->EG pay', 'KWD', 'EGP', 'EGP', 80000, 160, 0.307, 50, MODE_MINIMIZE, 'KWD', 500.0, 491.2, 'B', 8.8, 1.76],
        ['TC-CALC-07 JO->EG receive', 'JOD', 'EGP', 'JOD', 100, 70, 0.709, 50, MODE_MAXIMIZE, 'EGP', 7000.0, 7052.19, 'B', 52.19, 0.74],
        ['TC-CALC-08 JO->EG pay', 'JOD', 'EGP', 'EGP', 80000, 70, 0.709, 50, MODE_MINIMIZE, 'JOD', 1142.86, 1134.4, 'B', 8.46, 0.74],
        ['TC-CALC-09 EG->SA receive (reversed)', 'EGP', 'SAR', 'EGP', 10000, 0.075, 50.5, 3.75, MODE_MAXIMIZE, 'SAR', 750.0, 742.57, 'A', 7.43, 0.99],
        ['TC-CALC-10 EG->SA pay (reversed)', 'EGP', 'SAR', 'SAR', 1000, 0.075, 50.5, 3.75, MODE_MINIMIZE, 'EGP', 13333.33, 13466.67, 'A', 133.33, 0.99],
        ['TC-CALC-11 AE->SA receive (tiny gap)', 'AED', 'SAR', 'AED', 1000, 1.021, 3.6725, 3.75, MODE_MAXIMIZE, 'SAR', 1021.0, 1021.1, 'B', 0.1, 0.01],
        ['TC-CALC-12 AE->SA pay (tiny gap)', 'AED', 'SAR', 'SAR', 1000, 1.021, 3.6725, 3.75, MODE_MINIMIZE, 'AED', 979.43, 979.33, 'B', 0.1, 0.01],
        ['TC-CALC-13 SA->KW receive', 'SAR', 'KWD', 'SAR', 1000, 0.0815, 3.75, 0.307, MODE_MAXIMIZE, 'KWD', 81.5, 81.87, 'B', 0.37, 0.45],
        ['TC-CALC-14 JO->AE pay', 'JOD', 'AED', 'AED', 1000, 5.17, 0.709, 3.6725, MODE_MINIMIZE, 'JOD', 193.42, 193.06, 'B', 0.37, 0.19],
    ];

    test.each(cases)('%s', (id, from, to, input, total, d, uf, ut, mode, resultCur, A, B, best, savings, percent) => {
        const res = calculatePaths(ctx(from, to, input, total, d, uf, ut));
        expect(res.mode).toBe(mode);
        expect(res.resultCurrency).toBe(resultCur);
        expect(res.isEmpty).toBe(false);
        expect(r2(res.pathA.result)).toBe(A);
        expect(r2(res.pathB.result)).toBe(B);
        expect(res.bestPath).toBe(best);
        expect(r2(res.savings)).toBe(savings);
        expect(r2(res.savingsPercent)).toBe(percent);
    });
});

describe('calculatePaths — all 20 From -> To pairs (TC-CALC-15, REQ-10 AC2)', () => {
    const pairs = [];
    CURRENCIES.forEach((from) => CURRENCIES.forEach((to) => {
        if (from !== to) pairs.push([from, to]);
    }));

    test('there are exactly 20 ordered pairs', () => {
        expect(pairs.length).toBe(20);
    });

    // d = 2, usdFrom = 4, usdTo = 10, total = 100
    test.each(pairs)('%s -> %s receive: A = 200, B = 250, best B', (from, to) => {
        const res = calculatePaths(ctx(from, to, from, 100, 2, 4, 10));
        expect(res.mode).toBe(MODE_MAXIMIZE);
        expect(res.resultCurrency).toBe(to);
        expect(r2(res.pathA.result)).toBe(200);
        expect(r2(res.pathB.result)).toBe(250);
        expect(res.bestPath).toBe('B');
    });

    test.each(pairs)('%s -> %s pay: A = 50, B = 40, best B', (from, to) => {
        const res = calculatePaths(ctx(from, to, to, 100, 2, 4, 10));
        expect(res.mode).toBe(MODE_MINIMIZE);
        expect(res.resultCurrency).toBe(from);
        expect(r2(res.pathA.result)).toBe(50);
        expect(r2(res.pathB.result)).toBe(40);
        expect(res.bestPath).toBe('B');
    });
});

describe('never falls back silently to rate 1 (TC-CALC-16, GAP-01)', () => {
    test('KWD -> JOD result is not equal to the total and follows the direct rate', () => {
        const res1 = calculatePaths(ctx('KWD', 'JOD', 'KWD', 100, 2.3, 0.307, 0.709));
        const res2 = calculatePaths(ctx('KWD', 'JOD', 'KWD', 100, 2.4, 0.307, 0.709));
        expect(r2(res1.pathA.result)).toBe(230);
        expect(r2(res2.pathA.result)).toBe(240);
        expect(r2(res1.pathB.result)).toBe(230.94); // 100 / 0.307 * 0.709 = 230.9446
    });

    test('a currency outside the corridor gives null, not 1', () => {
        const c = ctx('SAR', 'EGP', 'SAR', 100, 13, 3.75, 50);
        expect(getExchangeRate('KWD', 'EGP', c)).toBeNull();
        expect(getExchangeRate('SAR', 'AED', c)).toBeNull();
    });
});

// ---------------------------------------------------------------------------
// 2. Modes, ties and best path — BR-01, BR-04, GAP-05
// ---------------------------------------------------------------------------
describe('BR-01 modes and result currency', () => {
    test.each([
        ['SAR', MODE_MAXIMIZE, 'EGP'],
        ['EGP', MODE_MINIMIZE, 'SAR'],
        ['USD', MODE_MAXIMIZE, 'EGP'],
    ])('SA->EG with input %s -> %s, result in %s', (input, mode, resultCur) => {
        expect(getMode(input, 'SAR', 'EGP')).toBe(mode);
        expect(getResultCurrency(input, 'SAR', 'EGP')).toBe(resultCur);
    });
});

describe('BR-04 best path, ties and percent', () => {
    test('TC-MODE-02 USD input: both routes equal (GAP-05), no best', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'USD', 100, 13, 3.75, 50));
        expect(r2(res.pathA.result)).toBe(5000);
        expect(r2(res.pathB.result)).toBe(5000);
        expect(res.bestPath).toBeNull();
        expect(res.savings).toBe(0);
        expect(res.savingsPercent).toBe(0);
    });

    test('TC-TIE-01 diff 0.03 (> 0.01) -> best B, savings 0.03', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'SAR', 1000, 13.3333, 3.75, 50));
        expect(r2(res.pathA.result)).toBe(13333.3);
        expect(r2(res.pathB.result)).toBe(13333.33);
        expect(res.bestPath).toBe('B');
        expect(r2(res.savings)).toBe(0.03);
    });

    test('TC-TIE-02 diff 0.0033 (<= 0.01) -> no best', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'SAR', 1000, 13.33333, 3.75, 50));
        expect(res.bestPath).toBeNull();
        expect(res.savings).toBe(0);
        expect(res.savingsPercent).toBe(0);
    });

    test('TC-TIE-03 exact tie 13,000 = 13,000 -> no best', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'SAR', 1000, 13, 4, 52));
        expect(r2(res.pathA.result)).toBe(13000);
        expect(r2(res.pathB.result)).toBe(13000);
        expect(res.bestPath).toBeNull();
    });

    test('TC-BEST-02 percent divides by the larger result, not the best one', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 13, 3.75, 50));
        expect(r2(res.savingsPercent)).toBe(2.5); // 153.85 / 6,153.85, not 153.85 / 6,000 (= 2.56)
    });

    test('TC-NUM-05 direct 13.5 flips the best route to A in pay mode', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 13.5, 3.75, 50));
        expect(r2(res.pathA.result)).toBe(5925.93);
        expect(r2(res.pathB.result)).toBe(6000);
        expect(res.bestPath).toBe('A');
        expect(r2(res.savings)).toBe(74.07);
        expect(r2(res.savingsPercent)).toBe(1.23);
    });

    test('TC-EXP-06 total 70,000 after editing an expense', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 70000, 13, 3.75, 50));
        expect(r2(res.pathA.result)).toBe(5384.62);
        expect(r2(res.pathB.result)).toBe(5250);
        expect(res.bestPath).toBe('B');
        expect(r2(res.savings)).toBe(134.62);
        expect(r2(res.savingsPercent)).toBe(2.5);
    });
});

// ---------------------------------------------------------------------------
// 3. Invalid rates and empty list — REQ-03
// ---------------------------------------------------------------------------
describe('REQ-03 rate validation', () => {
    test.each([
        [13, true],
        [0.0001, true],
        [0, false],
        [-13, false],
        [NaN, false],
        [Infinity, false],
        [null, false],
        [undefined, false],
        ['13', false], // UI must parse input text to a number before calling calc
    ])('isValidRate(%p) -> %p', (rate, valid) => {
        expect(isValidRate(rate)).toBe(valid);
    });

    test('getInvalidRates flags only the bad rate', () => {
        expect(getInvalidRates({ direct: 13, usdFrom: 0, usdTo: 50 })).toEqual({ direct: false, usdFrom: true, usdTo: false });
        expect(getInvalidRates(undefined)).toEqual({ direct: true, usdFrom: true, usdTo: true });
    });
});

describe('REQ-03 invalid rate -> that path is null, no best (TC-RATE-01..04)', () => {
    const noBadNumber = (res) => {
        [res.pathA.result, res.pathB.result, res.savings, res.savingsPercent].forEach((v) => {
            if (v !== null) expect(Number.isFinite(v)).toBe(true);
        });
    };

    test('TC-RATE-01 direct = 0: A null, B still 6,000.00', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 0, 3.75, 50));
        expect(res.pathA.result).toBeNull();
        expect(r2(res.pathB.result)).toBe(6000);
        expect(res.bestPath).toBeNull();
        expect(res.savings).toBe(0);
        expect(res.savingsPercent).toBe(0);
        noBadNumber(res);
    });

    test('TC-RATE-02 usdFrom = 0: B null, A still 6,153.85', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 13, 0, 50));
        expect(res.pathB.result).toBeNull();
        expect(r2(res.pathA.result)).toBe(6153.85);
        expect(res.bestPath).toBeNull();
        noBadNumber(res);
    });

    test('TC-RATE-03 usdTo empty: B null', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 13, 3.75, undefined));
        expect(res.pathB.result).toBeNull();
        expect(res.bestPath).toBeNull();
        noBadNumber(res);
    });

    test('TC-RATE-04 direct negative behaves like 0', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, -13, 3.75, 50));
        expect(res.pathA.result).toBeNull();
        expect(res.bestPath).toBeNull();
        noBadNumber(res);
    });

    test('all rates invalid: both null, no best, nothing infinite', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 80000, 0, NaN, Infinity));
        expect(res.pathA.result).toBeNull();
        expect(res.pathB.result).toBeNull();
        expect(res.bestPath).toBeNull();
        noBadNumber(res);
    });
});

describe('REQ-03 AC4 no expenses (TC-RATE-06)', () => {
    test('total 0 -> isEmpty, no best, no savings', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', 0, 13, 3.75, 50));
        expect(res.isEmpty).toBe(true);
        expect(res.bestPath).toBeNull();
        expect(res.savings).toBe(0);
        expect(res.savingsPercent).toBe(0);
    });

    test('total not a number -> treated as empty', () => {
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', NaN, 13, 3.75, 50));
        expect(res.isEmpty).toBe(true);
        expect(res.bestPath).toBeNull();
    });
});

// ---------------------------------------------------------------------------
// 4. Expenses total
// ---------------------------------------------------------------------------
describe('sumExpenses', () => {
    test('default expenses 50,000 + 30,000 = 80,000', () => {
        expect(sumExpenses([{ name: 'School Fees', amount: 50000 }, { name: 'Rent', amount: 30000 }])).toBe(80000);
    });

    test('empty / missing list = 0', () => {
        expect(sumExpenses([])).toBe(0);
        expect(sumExpenses(undefined)).toBe(0);
    });

    test('non-numeric or missing amounts count as 0', () => {
        expect(sumExpenses([{ amount: 100 }, { amount: 'abc' }, {}, null, { amount: 750.5 }])).toBe(850.5);
    });
});

describe('BR-05a invalid edited item is left out of the total', () => {
    test.each([
        [50000, true],
        [0.01, true],
        [0, false],
        [-30000, false],
        [NaN, false],
        [Infinity, false],
        [null, false],
        [undefined, false],
        ['50000', false],
    ])('isValidExpenseAmount(%p) -> %p', (amount, valid) => {
        expect(isValidExpenseAmount(amount)).toBe(valid);
    });

    test('one item edited to -30,000: total 50,000 and the list is flagged', () => {
        const list = [{ name: 'School Fees', amount: 50000 }, { name: 'Rent', amount: -30000 }];
        expect(sumValidExpenses(list)).toBe(50000);
        expect(hasInvalidExpense(list)).toBe(true);
        // SA->EG pay mode on the valid total: B = 50,000 / 50 x 3.75 = 3,750.00 SAR
        const res = calculatePaths(ctx('SAR', 'EGP', 'EGP', sumValidExpenses(list), 13, 3.75, 50));
        expect(r2(res.pathB.result)).toBe(3750);
    });

    test('every item invalid -> total 0 -> empty state (REQ-03 AC4)', () => {
        const list = [{ amount: 0 }, { amount: -5 }];
        expect(sumValidExpenses(list)).toBe(0);
        expect(hasInvalidExpense(list)).toBe(true);
        expect(calculatePaths(ctx('SAR', 'EGP', 'EGP', sumValidExpenses(list), 13, 3.75, 50)).isEmpty).toBe(true);
    });

    test('all valid -> same total as before, not flagged', () => {
        const list = [{ amount: 50000 }, { amount: 30000 }];
        expect(sumValidExpenses(list)).toBe(80000);
        expect(hasInvalidExpense(list)).toBe(false);
        expect(hasInvalidExpense([])).toBe(false);
        expect(sumValidExpenses(undefined)).toBe(0);
    });
});

// ---------------------------------------------------------------------------
// 5. Exchange rate lookup and per-expense breakdown
// ---------------------------------------------------------------------------
describe('getExchangeRate', () => {
    const c = ctx('SAR', 'EGP', 'SAR', 0, 13, 3.75, 50);

    test.each([
        ['SAR', 'EGP', 13],
        ['EGP', 'SAR', 1 / 13],
        ['USD', 'SAR', 3.75],
        ['SAR', 'USD', 1 / 3.75],
        ['USD', 'EGP', 50],
        ['EGP', 'USD', 1 / 50],
        ['SAR', 'SAR', 1],
    ])('%s -> %s = %p', (from, to, rate) => {
        expect(getExchangeRate(from, to, c)).toBeCloseTo(rate, 10);
    });

    test('invalid needed rate -> null, never Infinity', () => {
        const bad = ctx('SAR', 'EGP', 'SAR', 0, 0, 3.75, 50);
        expect(getExchangeRate('EGP', 'SAR', bad)).toBeNull();
        expect(getExchangeRate('SAR', 'EGP', bad)).toBeNull();
    });
});

describe('convertWithPath — breakdown rows (TC-BRK-01..03)', () => {
    const c = ctx('SAR', 'EGP', 'EGP', 80000, 13, 3.75, 50);

    test('TC-BRK-01 via USD: 50,000 -> 3,750.00 and 30,000 -> 2,250.00', () => {
        expect(r2(convertWithPath(50000, 'B', c))).toBe(3750);
        expect(r2(convertWithPath(30000, 'B', c))).toBe(2250);
    });

    test('TC-BRK-02 direct: 50,000 -> 3,846.15 and 30,000 -> 2,307.69', () => {
        expect(r2(convertWithPath(50000, 'A', c))).toBe(3846.15);
        expect(r2(convertWithPath(30000, 'A', c))).toBe(2307.69);
        // O-03 (open with BA): rounded rows sum to 6,153.84 while the exact total rounds to 6,153.85.
    });

    test('TC-BRK-03 invalid rate -> null rows', () => {
        const bad = ctx('SAR', 'EGP', 'EGP', 80000, 0, 3.75, 0);
        expect(convertWithPath(50000, 'A', bad)).toBeNull();
        expect(convertWithPath(50000, 'B', bad)).toBeNull();
    });

    test('row results match calculatePaths for the same amount', () => {
        const res = calculatePaths(c);
        expect(convertWithPath(80000, 'A', c)).toBeCloseTo(res.pathA.result, 10);
        expect(convertWithPath(80000, 'B', c)).toBeCloseTo(res.pathB.result, 10);
    });
});
