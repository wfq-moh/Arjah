// Awfar — number / text formatting and input helpers (pure functions, no React, no DOM).
// Rules: REQ-02 (Western digits, thousands separator), BR-04a (rounding & % display), BR-05, REQ-04.

const EMPTY = '—';

const ARABIC_INDIC_ZERO = 0x0660; // ٠..٩
const PERSIAN_ZERO = 0x06f0;      // ۰..۹

// REQ-02 AC3: Arabic-Indic / Persian digits -> Western; Arabic decimal mark ٫ -> "."; Arabic thousands mark ٬ removed.
export function normalizeDigits(text) {
    if (text === null || text === undefined) return '';
    let out = '';
    for (const ch of String(text)) {
        const code = ch.codePointAt(0);
        if (code >= ARABIC_INDIC_ZERO && code <= ARABIC_INDIC_ZERO + 9) out += String(code - ARABIC_INDIC_ZERO);
        else if (code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9) out += String(code - PERSIAN_ZERO);
        else if (ch === '٫') out += '.';  // ٫ Arabic decimal separator
        else if (ch === '٬') continue;    // ٬ Arabic thousands separator
        else out += ch;
    }
    return out;
}

// What a numeric field keeps while the user types: normalized digits, at most one ".", and a minus
// only at the very start (BUG-01: "-100" must stay negative so BR-05 / REQ-03 show their error).
// "١٢٬٣٤٥٫٥" -> "12345.5", "1,000" -> "1000", "abc" -> "", "1.2.3" -> "1.23", "-13" -> "-13", "1-3" -> "13"
export function sanitizeNumberInput(text) {
    const normalized = normalizeDigits(text).trim();
    let out = '';
    let seenDot = false;
    let start = 0;
    if (normalized.startsWith('-') || normalized.startsWith('−')) { out = '-'; start = 1; }
    for (const ch of normalized.slice(start)) {
        if (ch >= '0' && ch <= '9') out += ch;
        else if (ch === '.' && !seenDot) { out += ch; seenDot = true; }
    }
    return out;
}

// Text from a field -> number, or null when empty / not a number. Never NaN.
// A leading minus is kept ("-100" -> -100), so BR-05 / REQ-03 can reject it.
export function parseNumber(text) {
    if (typeof text === 'number') return Number.isFinite(text) ? text : null;
    const clean = sanitizeNumberInput(text);
    if (clean === '' || clean === '.' || clean === '-' || clean === '-.') return null;
    const n = parseFloat(clean);
    return Number.isFinite(n) ? n : null;
}

const groupFormatters = {};
function grouped(minFrac, maxFrac) {
    const key = `${minFrac}-${maxFrac}`;
    if (!groupFormatters[key]) {
        groupFormatters[key] = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: minFrac,
            maximumFractionDigits: maxFrac,
            useGrouping: true,
        });
    }
    return groupFormatters[key];
}

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

// BR-04a: money results always 2 decimals: 6000 -> "6,000.00", 6153.846 -> "6,153.85". null/NaN -> "—".
export function formatMoney(n) {
    return isNum(n) ? grouped(2, 2).format(n) : EMPTY;
}

// Amounts the user typed: shown as typed, grouped, up to 2 decimals: 80000 -> "80,000", 123.456 -> "123.46".
export function formatAmount(n) {
    return isNum(n) ? grouped(0, 2).format(n) : EMPTY;
}

// Rates in labels / formulas: at least 2 decimals, up to 6: 13 -> "13.00", 3.6725 -> "3.6725".
export function formatRate(n) {
    return isNum(n) ? grouped(2, 6).format(n) : EMPTY;
}

// BR-04a: percent up to 2 decimals, trailing zeros dropped: 2.5 -> "2.5%", 12 -> "12%", 0.25 -> "0.25%".
// A positive value that rounds below 0.01 -> "<0.01%". 0 -> "0%". null/NaN -> "—".
export function formatPercent(p) {
    if (!isNum(p)) return EMPTY;
    if (p > 0 && p < 0.005) return '<0.01%';
    return `${grouped(0, 2).format(p)}%`;
}

// BR-05: returns error keys (null = ok). Amount may be text (from the field) or a number.
// { name: 'nameRequired' | null, amount: 'amountPositive' | null, valid: boolean, value: { name, amount } }
export function validateExpense(name, amount) {
    const trimmed = (name === null || name === undefined) ? '' : String(name).trim();
    const value = parseNumber(amount);
    const nameError = trimmed === '' ? 'nameRequired' : null;
    const amountError = value === null || value <= 0 ? 'amountPositive' : null;
    return {
        name: nameError,
        amount: amountError,
        valid: !nameError && !amountError,
        value: { name: trimmed, amount: value },
    };
}

// Item count label (spec, "العدد"):
// ar: 0 "مفيش بنود", 1 "بند واحد", 2 "بندين", 3..10 "{n} بنود", 11+ "{n} بند"
// en: 0 "No items", 1 "1 item", n "{n} items"
export function formatItemCount(n, lang) {
    const count = Number(n) || 0;
    if (lang === 'en') {
        if (count === 0) return 'No items';
        if (count === 1) return '1 item';
        return `${count} items`;
    }
    if (count === 0) return 'مفيش بنود';
    if (count === 1) return 'بند واحد';
    if (count === 2) return 'بندين';
    if (count <= 10) return `${count} بنود`;
    return `${count} بند`;
}

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// REQ-04: date + time in local time, Western digits.
// ar: "18 ديسمبر 2026، 8:15 م"   en: "18 Dec 2026, 8:15 PM". Accepts Date, ms or ISO string; invalid -> null.
export function formatDateTime(value, lang) {
    const d = value instanceof Date ? value : new Date(value);
    if (value === null || value === undefined || Number.isNaN(d.getTime())) return null;
    const h24 = d.getHours();
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const mm = String(d.getMinutes()).padStart(2, '0');
    const isPm = h24 >= 12;
    if (lang === 'en') {
        return `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}, ${h12}:${mm} ${isPm ? 'PM' : 'AM'}`;
    }
    return `${d.getDate()} ${MONTHS_AR[d.getMonth()]} ${d.getFullYear()}، ${h12}:${mm} ${isPm ? 'م' : 'ص'}`;
}

// REQ-06 AC3: share file name "arjah-result-YYYY-MM-DD.png" (local date).
export function shareFileName(value) {
    const d = value instanceof Date ? value : new Date(value);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `arjah-result-${y}-${m}-${day}.png`;
}
