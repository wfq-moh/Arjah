import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Moon, Sun, ArrowLeftRight, Plus, X, Pencil, Share2, ChevronDown, ChevronUp, Star } from 'lucide-react';

import { sumValidExpenses, hasInvalidExpense, isValidExpenseAmount, calculatePaths, convertWithPath, getInvalidRates, MODE_MINIMIZE } from './lib/calc';
import { sanitizeNumberInput, parseNumber, formatMoney, formatAmount, formatRate, formatPercent, validateExpense, formatItemCount, formatDateTime } from './lib/format';
import { COUNTRIES, currencyOf, countryName } from './lib/countries';
import {
    loadState, saveState, getCorridor, setCorridorRate, getBankName, setBankName,
    setFromCountry, setToCountry, swapCountries,
} from './lib/store';
import { t } from './i18n';
import { APP_VERSION } from './version';
import { shareResultImage } from './share';
import Flag from './components/Flag';
import awfarIcon from './assets/awfar-icon.svg';

const APP_TITLE = 'Arjah أرجح';

function useMediaQuery(query) {
    const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
    useEffect(() => {
        if (!window.matchMedia) return undefined;
        const mq = window.matchMedia(query);
        const onChange = (e) => setMatch(e.matches);
        setMatch(mq.matches);
        if (mq.addEventListener) mq.addEventListener('change', onChange); else mq.addListener(onChange);
        return () => { if (mq.removeEventListener) mq.removeEventListener('change', onChange); else mq.removeListener(onChange); };
    }, [query]);
    return match;
}

function useDeviceDark() {
    const query = '(prefers-color-scheme: dark)';
    const [dark, setDark] = useState(() => typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
    useEffect(() => {
        if (!window.matchMedia) return undefined;
        const mq = window.matchMedia(query);
        const onChange = (e) => setDark(e.matches);
        if (mq.addEventListener) mq.addEventListener('change', onChange); else mq.addListener(onChange);
        return () => { if (mq.removeEventListener) mq.removeEventListener('change', onChange); else mq.removeListener(onChange); };
    }, []);
    return dark;
}

// Numbers / currency codes inside Arabic text stay left-to-right (spec: "بيتعزل بـ bdi").
const Num = ({ children, className }) => <bdi dir="ltr" className={className}>{children}</bdi>;

// ---------- Small building blocks ----------

function Segmented({ label, options, value, onChange, name }) {
    return (
        <div className="segmented" role="radiogroup" aria-label={label}>
            {options.map((opt) => (
                <label key={opt.value} className={`seg-item${value === opt.value ? ' is-on' : ''}`}>
                    <input type="radio" name={name} value={opt.value} checked={value === opt.value} onChange={() => onChange(opt.value)} />
                    <span>{opt.label}</span>
                </label>
            ))}
        </div>
    );
}

// Text field for amounts: keeps what the user types, converts Arabic/Persian digits (REQ-02 AC3).
function AmountInput({ value, onValue, invalid, describedBy, ariaLabel, placeholder, id, onEnter }) {
    const [text, setText] = useState(value === null || value === undefined ? '' : String(value));
    const last = useRef(value);
    useEffect(() => {
        if (value !== last.current && parseNumber(text) !== value) setText(value === null || value === undefined ? '' : String(value));
        last.current = value;
    }, [value, text]);
    return (
        <input
            id={id}
            type="text"
            inputMode="decimal"
            dir="ltr"
            autoComplete="off"
            className={`field num${invalid ? ' is-invalid' : ''}`}
            value={text}
            placeholder={placeholder}
            aria-label={ariaLabel}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(e) => {
                const clean = sanitizeNumberInput(e.target.value);
                setText(clean);
                last.current = parseNumber(clean);
                onValue(clean);
            }}
            onKeyDown={(e) => { if (e.key === 'Enter' && onEnter) onEnter(); }}
        />
    );
}

// ---------- Country picker on the flag (REQ-07, REQ-08) ----------

let menuSeq = 0;
function FlagCountryButton({ country, lang, ariaLabel, onSelect }) {
    const [menuId] = useState(() => `country-menu-${++menuSeq}`);
    const [open, setOpen] = useState(false);
    const [tip, setTip] = useState(false);
    const pressTimer = useRef(null);
    const longPressed = useRef(false);
    const wrapRef = useRef(null);
    const listRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', onDoc);
        document.addEventListener('keydown', onKey);
        const first = listRef.current && listRef.current.querySelector('[aria-selected="true"]');
        if (first) first.focus();
        return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
    }, [open]);

    const startPress = (e) => {
        if (e.pointerType === 'mouse') return;
        longPressed.current = false;
        pressTimer.current = setTimeout(() => { longPressed.current = true; setTip(true); }, 500);
    };
    const endPress = () => { clearTimeout(pressTimer.current); if (longPressed.current) setTimeout(() => setTip(false), 1500); };

    return (
        <div className="flag-wrap" ref={wrapRef}>
            <button
                type="button"
                className="flag-btn"
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => { if (longPressed.current) { longPressed.current = false; return; } setOpen((o) => !o); }}
                onMouseEnter={() => setTip(true)}
                onMouseLeave={() => setTip(false)}
                onFocus={() => setTip(true)}
                onBlur={() => setTip(false)}
                onPointerDown={startPress}
                onPointerUp={endPress}
                onPointerCancel={endPress}
                onContextMenu={(e) => e.preventDefault()}
            >
                <Flag country={country} alt="" />
                <ChevronDown className="icon-xs" aria-hidden="true" />
            </button>
            {tip && !open && <span className="tooltip" role="tooltip">{countryName(country, lang)}</span>}
            {open && (
                <>
                    <div className="sheet-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
                    <div className="country-menu">
                    <p className="menu-title" id={`${menuId}-title`}>{t(lang, 'chooseCountry')}</p>
                    <ul className="country-list" role="listbox" aria-label={t(lang, 'chooseCountry')} ref={listRef}>
                        {COUNTRIES.map((c) => (
                            <li
                                key={c}
                                role="option"
                                tabIndex={0}
                                aria-selected={c === country}
                                className={c === country ? 'is-on' : ''}
                                onClick={() => { onSelect(c); setOpen(false); }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(c); setOpen(false); }
                                    if (e.key === 'ArrowDown' && e.currentTarget.nextSibling) { e.preventDefault(); e.currentTarget.nextSibling.focus(); }
                                    if (e.key === 'ArrowUp' && e.currentTarget.previousSibling) { e.preventDefault(); e.currentTarget.previousSibling.focus(); }
                                }}
                            >
                                <Flag country={c} alt="" />
                                <span>{countryName(c, lang)}</span>
                            </li>
                        ))}
                    </ul>
                    </div>
                </>
            )}
        </div>
    );
}

function BankName({ name, lang, onSave, idBase, editLabel }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(name);
    const inputRef = useRef(null);
    useEffect(() => { if (editing && inputRef.current) inputRef.current.focus(); }, [editing]);
    const empty = draft.trim() === '';
    const save = () => { if (!empty) { onSave(draft.trim()); setEditing(false); } };
    const cancel = () => { setDraft(name); setEditing(false); };

    if (!editing) {
        return (
            <div className="bank-name">
                <span className="bank-title">{name}</span>
                <button type="button" className="icon-btn" aria-label={editLabel} onClick={() => { setDraft(name); setEditing(true); }}>
                    <Pencil className="icon-sm" aria-hidden="true" />
                </button>
            </div>
        );
    }
    const errId = `${idBase}-bank-err`;
    return (
        <div className="bank-edit">
            <input
                ref={inputRef}
                type="text"
                className={`field${empty ? ' is-invalid' : ''}`}
                value={draft}
                aria-label={editLabel}
                aria-invalid={empty || undefined}
                aria-describedby={empty ? errId : undefined}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel(); }}
            />
            <div className="bank-edit-actions">
                <button type="button" className="btn btn-primary btn-sm" disabled={empty} onClick={save}>{t(lang, 'save')}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={cancel}>{t(lang, 'cancel')}</button>
            </div>
            {empty && <p className="err" id={errId}>{t(lang, 'errBank')}</p>}
        </div>
    );
}

// One rate row: "label  1 X = [ value ] Y" (REQ-08 AC4: never hard-coded currencies).
function RateRow({ id, label, base, quote, value, invalid, lang, onChange }) {
    const errId = `${id}-err`;
    return (
        <div className="rate-row">
            <label htmlFor={id} className="rate-label">{label}</label>
            <div className="rate-eq" dir="ltr">
                <span className="rate-unit num">1 {base} =</span>
                <input
                    id={id}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    className={`field num${invalid ? ' is-invalid' : ''}`}
                    value={value}
                    aria-invalid={invalid || undefined}
                    aria-describedby={invalid ? errId : undefined}
                    onChange={(e) => onChange(sanitizeNumberInput(e.target.value))}
                />
                <span className="rate-unit num">{quote}</span>
            </div>
            {invalid && <p className="err" id={errId}>{t(lang, 'errRate')}</p>}
        </div>
    );
}

// ---------- App ----------

const App = () => {
    const [state, setState] = useState(() => loadState(window.localStorage));
    const deviceDark = useDeviceDark();
    const wide = useMediaQuery('(min-width: 1024px)');
    const tablet = useMediaQuery('(min-width: 768px)');
    const [newName, setNewName] = useState('');
    const [newAmount, setNewAmount] = useState('');
    const [addErrors, setAddErrors] = useState({ name: null, amount: null });
    const [sharing, setSharing] = useState(false);
    const [shareError, setShareError] = useState(false);

    const lang = state.lang;
    const theme = state.theme || (deviceDark ? 'dark' : 'light');

    useEffect(() => { saveState(window.localStorage, state); }, [state]);

    useEffect(() => {
        const root = document.documentElement;
        root.lang = lang;
        root.dir = lang === 'en' ? 'ltr' : 'rtl';
        root.dataset.theme = theme;
        document.title = APP_TITLE;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#0E1715' : '#0B7A63');
    }, [lang, theme]);

    const update = useCallback((fn) => setState((s) => fn(s)), []);

    // ---- calculation ----
    const fromCur = currencyOf(state.from);
    const toCur = currencyOf(state.to);
    const corridor = getCorridor(state, state.from, state.to);
    const rates = { direct: parseNumber(corridor.direct), usdFrom: parseNumber(corridor.usdFrom), usdTo: parseNumber(corridor.usdTo) };
    const invalid = getInvalidRates(rates);
    const anyInvalid = invalid.direct || invalid.usdFrom || invalid.usdTo;
    // BR-05a: expenses with amount <= 0 are left out of every total/result until fixed.
    const total = sumValidExpenses(state.expenses);
    const badExpense = hasInvalidExpense(state.expenses);
    const ctx = { total, inputCurrency: state.inputCurrency, fromCurrency: fromCur, toCurrency: toCur, rates };
    const cmp = calculatePaths(ctx);
    const res = cmp.resultCurrency;
    const minimize = cmp.mode === MODE_MINIMIZE;
    const resultState = anyInvalid ? 'invalid' : cmp.isEmpty ? 'empty' : cmp.bestPath ? 'best' : 'equal';
    const pathName = (p) => t(lang, p === 'A' ? 'pathA' : 'pathB');

    // "How is it calculated?" — shown with ÷ when the calculation divides by a rate (spec, step 4).
    const totalTxt = `${formatAmount(total)} ${state.inputCurrency}`;
    const formulaA = () => {
        if (cmp.pathA.result === null) return null;
        if (state.inputCurrency === fromCur) return `${totalTxt} × ${formatRate(rates.direct)} = ${formatMoney(cmp.pathA.result)} ${res}`;
        if (state.inputCurrency === toCur) return `${totalTxt} ÷ ${formatRate(rates.direct)} = ${formatMoney(cmp.pathA.result)} ${res}`;
        return `${totalTxt} × ${formatRate(rates.usdTo)} = ${formatMoney(cmp.pathA.result)} ${res}`;
    };
    const formulaB = () => {
        if (cmp.pathB.result === null) return null;
        let s = totalTxt;
        if (state.inputCurrency === fromCur) s += ` ÷ ${formatRate(rates.usdFrom)}`;
        else if (state.inputCurrency === toCur) s += ` ÷ ${formatRate(rates.usdTo)}`;
        s += res === toCur ? ` × ${formatRate(rates.usdTo)}` : ` × ${formatRate(rates.usdFrom)}`;
        return `${s} = ${formatMoney(cmp.pathB.result)} ${res}`;
    };

    // ---- actions ----
    const setRate = (field) => (text) => update((s) => {
        const current = getCorridor(s, s.from, s.to)[field];
        if (current === text) return s;
        return setCorridorRate(s, field, text, new Date().toISOString());
    });

    const addExpense = () => {
        const v = validateExpense(newName, newAmount);
        setAddErrors({ name: v.name, amount: v.amount });
        if (!v.valid) return;
        update((s) => {
            const id = s.expenses.length ? Math.max(...s.expenses.map((e) => e.id)) + 1 : 1;
            return { ...s, expenses: [...s.expenses, { id, name: v.value.name, amount: v.value.amount }] };
        });
        setNewName('');
        setNewAmount('');
    };
    const updateExpense = (id, patch) => update((s) => ({ ...s, expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
    const removeExpense = (id) => update((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }));

    // REQ-06 AC4/AC5 + BR-05a: no sharing with invalid rates, no expenses, or an invalid expense.
    const shareDisabled = resultState === 'invalid' || resultState === 'empty' || badExpense;
    const shareWhy = resultState === 'invalid' ? 'shareDisabledRates' : resultState === 'empty' ? 'shareDisabledEmpty' : 'shareDisabledExpenses';
    const onShare = async () => {
        if (shareDisabled || sharing) return;
        setSharing(true);
        setShareError(false);
        try {
            await shareResultImage({
                lang, theme, from: state.from, to: state.to, inputCurrency: state.inputCurrency, total,
                cmp, rates, fromCur, toCur, updatedAt: corridor.updatedAt, isDefault: corridor.isDefault,
            });
        } catch (e) {
            if (!e || e.name !== 'AbortError') setShareError(true);
        } finally {
            setSharing(false);
        }
    };

    // REQ-04 AC1/AC3/AC5/AC6: real date, "default rates", "unknown" (rates entered but no saved date, e.g. migrated data),
    // or no line at all for a corridor that never had any rate (AC6: only the REQ-03 messages show).
    const hasAnyRate = ['direct', 'usdFrom', 'usdTo'].some((f) => String(corridor[f] ?? '').trim() !== '');
    const updateLine = corridor.isDefault
        ? t(lang, 'defaultRates')
        : corridor.updatedAt
            ? t(lang, 'lastUpdated', { datetime: formatDateTime(corridor.updatedAt, lang) })
            : hasAnyRate ? t(lang, 'lastUpdated', { datetime: t(lang, 'unknownDate') }) : null;

    const currencyOptions = [toCur, fromCur, 'USD'].map((c) => ({ value: c, label: c }));
    const pathOptions = ['A', 'B'].map((p) => ({ value: p, label: `${pathName(p)}${cmp.bestPath === p ? ' ★' : ''}` }));

    // ---------- render ----------
    const resultCard = (
        <section className={`card result-card is-${resultState}`} aria-live="polite" aria-labelledby="result-title">
            <h2 id="result-title" className="result-title">
                {resultState === 'best' ? t(lang, 'resultBestTitle') : t(lang, 'resultTitle')}
            </h2>
            {resultState === 'best' && <p className="result-path">{pathName(cmp.bestPath)}</p>}
            {resultState === 'equal' && <p className="result-path">{t(lang, 'equal')}</p>}
            {resultState === 'invalid' && <p className="result-path">{t(lang, 'fixRates')}</p>}
            {resultState === 'empty' && <p className="result-path">{t(lang, 'addExpenseHint')}</p>}

            {(resultState === 'best' || resultState === 'equal') && (
                <>
                    <p className="result-action">{minimize ? t(lang, 'youPay') : t(lang, 'youReceive')}</p>
                    <p className="result-amount"><Num>{formatMoney(cmp.bestPath === 'B' ? cmp.pathB.result : cmp.pathA.result)} {res}</Num></p>
                </>
            )}
            {(resultState === 'invalid' || resultState === 'empty') && <p className="result-amount">—</p>}

            {resultState === 'best' && (
                <p className="result-savings">
                    <span className="savings-chip">
                        {t(lang, minimize ? 'youSave' : 'youGetMore', { x: '⁨' + formatMoney(cmp.savings), cur: res + '⁩', p: '⁨' + formatPercent(cmp.savingsPercent) + '⁩' })}
                    </span>
                </p>
            )}

            <div className="share-row">
                <button type="button" className="share-btn" onClick={onShare} disabled={shareDisabled || sharing} aria-describedby={shareDisabled ? 'share-why' : undefined}>
                    <Share2 className="icon-sm" aria-hidden="true" />
                    {t(lang, 'share')}
                </button>
                {shareDisabled && <span id="share-why" className="muted small">{t(lang, shareWhy)}</span>}
                {shareError && <span className="err small" role="alert">{t(lang, 'shareFailed')}</span>}
            </div>
        </section>
    );

    const step1 = (
        <section className="card step" aria-labelledby="s1-title">
            <h2 id="s1-title" className="step-title"><span className="step-no">1</span>{t(lang, 'step1')}</h2>
            <div className="corridor">
                <div className="field-group">
                    <label htmlFor="from-country" className="field-label">{t(lang, 'from')}</label>
                    <select id="from-country" className="field select" value={state.from} onChange={(e) => update((s) => setFromCountry(s, e.target.value))}>
                        {COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c, lang)}</option>)}
                    </select>
                </div>
                <button type="button" className="icon-btn swap-btn" aria-label={t(lang, 'swapAria')} onClick={() => update(swapCountries)}>
                    <ArrowLeftRight className="icon-sm" aria-hidden="true" />
                </button>
                <div className="field-group">
                    <label htmlFor="to-country" className="field-label">{t(lang, 'to')}</label>
                    <select id="to-country" className="field select" value={state.to} onChange={(e) => update((s) => setToCountry(s, e.target.value))}>
                        {COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c, lang)}</option>)}
                    </select>
                </div>
            </div>
            <div className="currency-pick">
                <span className="field-label" id="cur-label">{t(lang, 'expensesIn')}</span>
                <Segmented name="input-currency" label={t(lang, 'expensesIn')} options={currencyOptions} value={state.inputCurrency} onChange={(c) => update((s) => ({ ...s, inputCurrency: c }))} />
            </div>
            <p className="muted small">
                {minimize ? t(lang, 'explainPay', { from: fromCur }) : t(lang, 'explainReceive', { to: toCur })}
            </p>
        </section>
    );

    const step2 = (
        <section className="card step" aria-labelledby="s2-title">
            <div className="step-head">
                <h2 id="s2-title" className="step-title"><span className="step-no">2</span>{t(lang, 'step2')}</h2>
                <span className="count-chip">{formatItemCount(state.expenses.length, lang)}</span>
            </div>
            {state.expenses.length === 0 ? (
                <p className="muted small empty-line">{t(lang, 'noExpenses')}</p>
            ) : (
                <ul className="expense-list">
                    {state.expenses.map((exp) => (
                        <li key={exp.id} className="expense-row">
                            <input
                                type="text"
                                dir="auto"
                                className="field expense-name"
                                value={exp.name}
                                aria-label={t(lang, 'expenseName')}
                                onChange={(e) => updateExpense(exp.id, { name: e.target.value })}
                            />
                            <div className="amount-wrap">
                                <AmountInput
                                    value={exp.amount}
                                    ariaLabel={`${t(lang, 'amount')} — ${exp.name}`}
                                    invalid={!(exp.amount > 0)}
                                    describedBy={!(exp.amount > 0) ? `err-amount-${exp.id}` : undefined}
                                    onValue={(txt) => updateExpense(exp.id, { amount: parseNumber(txt) || 0 })}
                                />
                                <span className="unit num" aria-hidden="true">{state.inputCurrency}</span>
                            </div>
                            <button type="button" className="icon-btn danger" aria-label={t(lang, 'deleteAria', { name: exp.name })} onClick={() => removeExpense(exp.id)}>
                                <X className="icon-sm" aria-hidden="true" />
                            </button>
                            {!(exp.amount > 0) && <p className="err row-err" id={`err-amount-${exp.id}`}>⚠ {t(lang, 'errAmount')}</p>}
                        </li>
                    ))}
                </ul>
            )}
            <div className="expense-add">
                <div className="add-field">
                    <input
                        id="new-expense-name"
                        type="text"
                        dir={newName ? "auto" : undefined /* L1: empty field follows the page direction, so the placeholder is not cut at its start */}
                        className={`field${addErrors.name ? ' is-invalid' : ''}`}
                        placeholder={t(lang, 'expenseName')}
                        aria-label={t(lang, 'expenseName')}
                        aria-invalid={!!addErrors.name || undefined}
                        aria-describedby={addErrors.name ? 'err-new-name' : undefined}
                        value={newName}
                        onChange={(e) => { setNewName(e.target.value); if (addErrors.name && e.target.value.trim()) setAddErrors((x) => ({ ...x, name: null })); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') addExpense(); }}
                    />
                </div>
                <div className="add-field amount-wrap">
                    <input
                        id="new-expense-amount"
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        autoComplete="off"
                        className={`field num${addErrors.amount ? ' is-invalid' : ''}`}
                        placeholder={t(lang, 'amount')}
                        aria-label={t(lang, 'amount')}
                        aria-invalid={!!addErrors.amount || undefined}
                        aria-describedby={addErrors.amount ? 'err-new-amount' : undefined}
                        value={newAmount}
                        onChange={(e) => {
                            const clean = sanitizeNumberInput(e.target.value);
                            setNewAmount(clean);
                            if (addErrors.amount && parseNumber(clean) > 0) setAddErrors((x) => ({ ...x, amount: null }));
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter') addExpense(); }}
                    />
                    <span className="unit num" aria-hidden="true">{state.inputCurrency}</span>
                </div>
                <button type="button" className="btn btn-primary" onClick={addExpense}>
                    <Plus className="icon-sm" aria-hidden="true" />{t(lang, 'add')}
                </button>
            </div>
            {addErrors.name && <p className="err" id="err-new-name">⚠ {t(lang, 'errName')}</p>}
            {addErrors.amount && <p className="err" id="err-new-amount">⚠ {t(lang, 'errAmount')}</p>}
            <div className="total-row">
                <span>{t(lang, 'total')}</span>
                <Num className="total-num">{formatAmount(total)} {state.inputCurrency}</Num>
            </div>
        </section>
    );

    const bankCard = (side) => {
        const isSend = side === 'send';
        const country = isSend ? state.from : state.to;
        return (
            <div className="bank-card">
                <div className="bank-head">
                    <FlagCountryButton
                        country={country}
                        lang={lang}
                        ariaLabel={t(lang, isSend ? 'sendingCountryAria' : 'receivingCountryAria', { country: countryName(country, lang) })}
                        onSelect={(c) => update((s) => (isSend ? setFromCountry(s, c) : setToCountry(s, c)))}
                    />
                    <BankName
                        key={`${country}-${lang}`}
                        idBase={side}
                        lang={lang}
                        editLabel={t(lang, isSend ? 'editSendingBankAria' : 'editReceivingBankAria')}
                        name={getBankName(state, country, lang)}
                        onSave={(name) => update((s) => setBankName(s, country, name))}
                    />
                </div>
                <p className="muted small bank-role">{t(lang, isSend ? 'sendingBank' : 'receivingBank')}</p>
                {isSend ? (
                    <>
                        <RateRow id="rate-direct" lang={lang} label={t(lang, 'rateDirect')} base={fromCur} quote={toCur} value={corridor.direct} invalid={invalid.direct} onChange={setRate('direct')} />
                        <RateRow id="rate-usd-from" lang={lang} label={t(lang, 'rateUsdFrom')} base="USD" quote={fromCur} value={corridor.usdFrom} invalid={invalid.usdFrom} onChange={setRate('usdFrom')} />
                    </>
                ) : (
                    <RateRow id="rate-usd-to" lang={lang} label={t(lang, 'rateUsdTo')} base="USD" quote={toCur} value={corridor.usdTo} invalid={invalid.usdTo} onChange={setRate('usdTo')} />
                )}
            </div>
        );
    };

    const step3 = (
        <section className="card step" aria-labelledby="s3-title">
            <h2 id="s3-title" className="step-title"><span className="step-no">3</span>{t(lang, 'step3')}</h2>
            <p className="muted small">{t(lang, 'step3Hint')}</p>
            <div className="bank-grid">
                {bankCard('send')}
                {bankCard('receive')}
            </div>
            {updateLine && <p className="update-line">{updateLine}</p>}
        </section>
    );

    const pathCard = (p) => {
        const result = p === 'A' ? cmp.pathA.result : cmp.pathB.result;
        const formula = p === 'A' ? formulaA() : formulaB();
        const isBest = cmp.bestPath === p && resultState === 'best';
        return (
            <div className={`path-card${isBest ? ' is-best' : ''}`}>
                <div className="path-head">
                    <h3 className="path-name">{pathName(p)}</h3>
                    {isBest && <span className="best-badge">{t(lang, 'best')}</span>}
                </div>
                {result === null ? (
                    <>
                        <p className="path-amount">—</p>
                        <p className="muted small">{t(lang, 'needsRate')}</p>
                    </>
                ) : (
                    <>
                        <p className="path-amount"><Num>{cmp.isEmpty ? '—' : `${formatMoney(result)} ${res}`}</Num></p>
                        {!cmp.isEmpty && (
                            <p className="formula small">
                                <span className="muted">{t(lang, 'howCalculated')}</span>{' '}
                                <Num className="num">{formula}</Num>
                            </p>
                        )}
                    </>
                )}
            </div>
        );
    };

    const step4 = (
        <section className="card step" aria-labelledby="s4-title">
            <h2 id="s4-title" className="step-title"><span className="step-no">4</span>{t(lang, 'step4')}</h2>
            <div className="path-grid">
                {cmp.bestPath === 'B' && resultState === 'best' ? <>{pathCard('B')}{pathCard('A')}</> : <>{pathCard('A')}{pathCard('B')}</>}
            </div>
        </section>
    );

    const selectedResult = state.selectedPath === 'B' ? cmp.pathB.result : cmp.pathA.result;
    const step5 = (
        <section className="card step" aria-labelledby="s5-title">
            <button
                type="button"
                className="collapse-btn"
                aria-expanded={state.showBreakdown}
                aria-controls="breakdown-body"
                onClick={() => update((s) => ({ ...s, showBreakdown: !s.showBreakdown }))}
            >
                <h2 id="s5-title" className="step-title"><span className="step-no">5</span>{t(lang, 'step5')}</h2>
                {state.showBreakdown ? <ChevronUp className="icon-sm" aria-hidden="true" /> : <ChevronDown className="icon-sm" aria-hidden="true" />}
            </button>
            {state.showBreakdown && (
                <div id="breakdown-body" className="breakdown">
                    <Segmented name="breakdown-path" label={t(lang, 'step5')} options={pathOptions} value={state.selectedPath} onChange={(p) => update((s) => ({ ...s, selectedPath: p }))} />
                    <table className="bd-table">
                        <thead>
                            <tr>
                                <th scope="col">{t(lang, 'expense')}</th>
                                <th scope="col" className="num-col">{state.inputCurrency}</th>
                                <th scope="col" className="num-col">{res}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.expenses.map((exp) => {
                                const v = isValidExpenseAmount(exp.amount) ? convertWithPath(exp.amount, state.selectedPath, ctx) : null;
                                return (
                                    <tr key={exp.id}>
                                        <td dir="auto">{exp.name}</td>
                                        <td className="num-col"><Num>{isValidExpenseAmount(exp.amount) ? formatAmount(exp.amount) : '—'}</Num></td>
                                        <td className="num-col"><Num>{v === null ? '—' : formatMoney(v)}</Num></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th scope="row">{t(lang, 'total')}</th>
                                <td className="num-col"><Num>{total > 0 ? formatAmount(total) : '—'}</Num></td>
                                <td className="num-col"><Num>{selectedResult === null || !(total > 0) ? '—' : formatMoney(selectedResult)}</Num></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </section>
    );

    return (
        <div className="app">
            <header className="topbar">
                <div className="brand">
                    <img src={awfarIcon} alt="" className="brand-icon" width="32" height="32" />
                    <span className="brand-name">{t(lang, 'appName')}</span>
                    <span className="brand-slogan">{t(lang, 'slogan')}</span>
                </div>
                <div className="tools">
                    <button
                        type="button"
                        className="icon-btn"
                        aria-label={theme === 'dark' ? t(lang, 'themeAriaToLight') : t(lang, 'themeAriaToDark')}
                        onClick={() => update((s) => ({ ...s, theme: theme === 'dark' ? 'light' : 'dark' }))}
                    >
                        {theme === 'dark' ? <Sun className="icon-sm" aria-hidden="true" /> : <Moon className="icon-sm" aria-hidden="true" />}
                    </button>
                    <button
                        type="button"
                        className="icon-btn lang-btn"
                        aria-label={t(lang, 'langAria')}
                        lang={lang === 'en' ? 'ar' : 'en'}
                        onClick={() => update((s) => ({ ...s, lang: s.lang === 'en' ? 'ar' : 'en' }))}
                    >
                        {t(lang, 'langButton')}
                    </button>
                </div>
            </header>

            {/* Layout v1.1. DOM order = visual order at every size, so Tab follows the screen (BUG-04).
                Desktop >= 1024: 3 equal columns (inputs | rates | results). Tablet 768-1023: 2x2 (inputs | rates, then result | compare+details).
                Mobile < 768: one column, result first (UI-01). */}
            {wide ? (
                <main className="layout layout-3">
                    <div className="col">{step1}{step2}</div>
                    <div className="col">{step3}</div>
                    <div className="col">{resultCard}{step4}{step5}</div>
                </main>
            ) : tablet ? (
                <main className="layout layout-2">
                    <div className="col">{step1}{step2}</div>
                    <div className="col">{step3}</div>
                    <div className="col">{resultCard}</div>
                    <div className="col">{step4}{step5}</div>
                </main>
            ) : (
                <main className="layout">
                    {resultCard}
                    {step1}
                    {step2}
                    {step3}
                    {step4}
                    {step5}
                </main>
            )}

            <footer className="footer">
                <p className="muted small">{lang === 'ar'
                    ? <>{t(lang, 'rightsReserved')} · <bdi dir="ltr">© {new Date().getFullYear()} Wafiq M. Abdulrahman</bdi></>
                    : <>© {new Date().getFullYear()} Wafiq M. Abdulrahman. {t(lang, 'rightsReserved')}</>}</p>
                <p className="muted small version-line">{t(lang, 'version')} <bdi dir="ltr">{APP_VERSION}</bdi></p>
            </footer>
        </div>
    );
};

export default App;
