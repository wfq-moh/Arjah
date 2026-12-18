// Awfar — calculation core (pure functions, no React, no storage).
// Business rules: see remit-balance-ba §5 (BR-01..BR-04).
//
// Terms
//   fromCurrency / toCurrency : currencies of the From / To countries of the corridor.
//   rates = { direct, usdFrom, usdTo } for that corridor:
//     direct  : 1 fromCurrency = `direct` toCurrency      (Direct transfer, Path A)
//     usdFrom : 1 USD          = `usdFrom` fromCurrency   (USD sell rate in the From bank)
//     usdTo   : 1 USD          = `usdTo` toCurrency       (USD buy rate in the To bank)

export const MODE_MAXIMIZE = 'maximize';
export const MODE_MINIMIZE = 'minimize';

// Sum of expense amounts; non-numeric / missing amounts count as 0.
export function sumExpenses(expenses) {
    return (expenses || []).reduce((sum, exp) => sum + (Number(exp && exp.amount) || 0), 0);
}

// BR-05a: an expense counts only when its amount is a finite number > 0.
export function isValidExpenseAmount(amount) {
    return typeof amount === 'number' && Number.isFinite(amount) && amount > 0;
}

// BR-05a: total of the valid expenses only (amount <= 0, empty or not a number are left out until fixed).
export function sumValidExpenses(expenses) {
    return (expenses || []).reduce((sum, exp) => sum + (exp && isValidExpenseAmount(exp.amount) ? exp.amount : 0), 0);
}

// BR-05a: true when at least one expense has an amount that is not > 0.
export function hasInvalidExpense(expenses) {
    return (expenses || []).some((exp) => !exp || !isValidExpenseAmount(exp.amount));
}

// BR-01: which currency the result is shown in.
export function getResultCurrency(inputCurrency, fromCurrency, toCurrency) {
    if (inputCurrency === fromCurrency) return toCurrency;
    if (inputCurrency === toCurrency) return fromCurrency;
    return toCurrency; // USD input
}

// BR-01: input = To-currency -> minimize what you pay; otherwise maximize what is received.
export function getMode(inputCurrency, fromCurrency, toCurrency) {
    if (inputCurrency === toCurrency && inputCurrency !== fromCurrency) return MODE_MINIMIZE;
    return MODE_MAXIMIZE;
}

// REQ-03: a rate is valid only if it is a finite number > 0 (empty, 0, negative, NaN are invalid).
export function isValidRate(rate) {
    return typeof rate === 'number' && Number.isFinite(rate) && rate > 0;
}

// REQ-03: which of the 3 corridor rates are invalid, e.g. { direct: false, usdFrom: true, usdTo: false }.
export function getInvalidRates(rates) {
    const r = rates || {};
    return {
        direct: !isValidRate(r.direct),
        usdFrom: !isValidRate(r.usdFrom),
        usdTo: !isValidRate(r.usdTo),
    };
}

// REQ-10: rate for converting 1 `from` into `to`, using the corridor's 3 rates.
// Works for every From/To pair; returns null (never 1, never Infinity) when the pair is
// unknown for this corridor or the needed rate is invalid.
// ctx = { fromCurrency, toCurrency, rates: { direct, usdFrom, usdTo } }
export function getExchangeRate(from, to, ctx) {
    const { fromCurrency, toCurrency, rates = {} } = ctx;
    if (from === to) return 1;
    const pick = (value, invert) => (isValidRate(value) ? (invert ? 1 / value : value) : null);
    if (from === fromCurrency && to === toCurrency) return pick(rates.direct, false);
    if (from === toCurrency && to === fromCurrency) return pick(rates.direct, true);
    if (from === 'USD' && to === fromCurrency) return pick(rates.usdFrom, false);
    if (from === fromCurrency && to === 'USD') return pick(rates.usdFrom, true);
    if (from === 'USD' && to === toCurrency) return pick(rates.usdTo, false);
    if (from === toCurrency && to === 'USD') return pick(rates.usdTo, true);
    return null;
}

// Converts `amount` of inputCurrency to the result currency through one path
// ('A' direct, 'B' USD bridge). Returns null when a needed rate is invalid.
// ctx = { inputCurrency, fromCurrency, toCurrency, rates }
export function convertWithPath(amount, path, ctx) {
    const { inputCurrency, fromCurrency, toCurrency } = ctx;
    const resultCurrency = getResultCurrency(inputCurrency, fromCurrency, toCurrency);
    if (path === 'A') {
        const rate = getExchangeRate(inputCurrency, resultCurrency, ctx);
        return rate === null ? null : amount * rate;
    }
    const toUsd = getExchangeRate(inputCurrency, 'USD', ctx);
    const fromUsd = getExchangeRate('USD', resultCurrency, ctx);
    return toUsd === null || fromUsd === null ? null : amount * toUsd * fromUsd;
}

// BR-02..BR-04 + REQ-03: full comparison for a total amount.
// ctx = { total, inputCurrency, fromCurrency, toCurrency, rates }
// Returns:
//   mode            'maximize' | 'minimize'
//   resultCurrency  currency of the results
//   pathA           { rate, result }                 rate/result null if a needed rate is invalid
//   pathB           { inputToUsd, usdToResult, result }
//   isEmpty         true when total <= 0 (no expenses) -> UI shows "—" + hint
//   bestPath        'A' | 'B' | null  (null if empty, a path invalid, or |A-B| <= 0.01)
//   savings         |A - B| when bestPath, else 0
//   savingsPercent  savings / max(A, B) * 100 when bestPath, else 0
export function calculatePaths(ctx) {
    const { total, inputCurrency, fromCurrency, toCurrency } = ctx;
    const resultCurrency = getResultCurrency(inputCurrency, fromCurrency, toCurrency);
    const mode = getMode(inputCurrency, fromCurrency, toCurrency);
    const safeTotal = Number.isFinite(total) ? total : 0;

    const directRate = getExchangeRate(inputCurrency, resultCurrency, ctx);
    const inputToUsd = getExchangeRate(inputCurrency, 'USD', ctx);
    const usdToResult = getExchangeRate('USD', resultCurrency, ctx);

    const a = directRate === null ? null : safeTotal * directRate;
    const b = inputToUsd === null || usdToResult === null ? null : safeTotal * inputToUsd * usdToResult;

    let bestPath = null;
    if (a !== null && b !== null && a > 0 && b > 0 && Math.abs(a - b) > 0.01) {
        if (mode === MODE_MINIMIZE) bestPath = a < b ? 'A' : 'B';
        else bestPath = a > b ? 'A' : 'B';
    }
    const savings = bestPath ? Math.abs(a - b) : 0;
    const savingsPercent = bestPath ? (savings / Math.max(a, b)) * 100 : 0;

    return {
        mode,
        resultCurrency,
        pathA: { rate: directRate, result: a },
        pathB: { inputToUsd, usdToResult, result: b },
        isEmpty: safeTotal <= 0,
        bestPath,
        savings,
        savingsPercent,
    };
}
