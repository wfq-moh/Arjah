// REQ-06 — share the result as an image, drawn on a <canvas> (no extra package).
// 1080×1350 PNG, current language + theme, totals only (no expense names, Q-06).
import { t } from './i18n';
import { countryName } from './lib/countries';
import { formatMoney, formatAmount, formatRate, formatPercent, formatDateTime, shareFileName } from './lib/format';
import { MODE_MINIMIZE } from './lib/calc';

const W = 1080;
const H = 1350;
const PAD = 84;

const THEMES = {
    light: { bg: '#F7F6F2', card: '#FFFFFF', ink: '#0F1F1C', ink2: '#4A5A56', line: '#E4E2DB', brand: '#0B7A63', tint: '#E3F2EC', gold: '#F4B740', onBrand: '#FFFFFF' },
    dark: { bg: '#0E1715', card: '#16221F', ink: '#E8EFEC', ink2: '#A9B8B3', line: '#2A3A36', brand: '#3CC3A0', tint: '#12342C', gold: '#F4B740', onBrand: '#FFFFFF' },
};

const HEAD = "'Readex Pro', 'IBM Plex Sans Arabic', system-ui, sans-serif";
const BODY = "'IBM Plex Sans Arabic', 'Readex Pro', system-ui, sans-serif";

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}

// Awfar mark: green rounded square + white bar + shorter gold bar (identity v1.0, never recoloured).
function drawIcon(ctx, x, y, size) {
    const k = size / 100;
    roundRect(ctx, x, y, size, size, 24 * k, '#0B7A63');
    roundRect(ctx, x + 22 * k, y + 35 * k, 56 * k, 11 * k, 5.5 * k, '#FFFFFF');
    roundRect(ctx, x + 33 * k, y + 55 * k, 34 * k, 11 * k, 5.5 * k, '#F4B740');
}

export async function buildResultImage(data) {
    const { lang, theme, from, to, inputCurrency, total, cmp, rates, fromCur, toCur, updatedAt, isDefault } = data;
    const c = THEMES[theme === 'dark' ? 'dark' : 'light'];
    const rtl = lang !== 'en';

    if (document.fonts && document.fonts.load) {
        // The fonts are split into arabic + latin files (unicode-range), so the sample text asks for both.
        const sample = 'أوفر Awfar 0123';
        await Promise.all([
            document.fonts.load(`700 40px 'Readex Pro'`, sample),
            document.fonts.load(`500 40px 'Readex Pro'`, sample),
            document.fonts.load(`400 30px 'IBM Plex Sans Arabic'`, sample),
            document.fonts.load(`500 30px 'IBM Plex Sans Arabic'`, sample),
            document.fonts.load(`600 30px 'IBM Plex Sans Arabic'`, sample),
        ]).catch(() => {});
    }

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.direction = rtl ? 'rtl' : 'ltr';
    const startX = rtl ? W - PAD : PAD;   // "start" side of the text
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';

    const text = (str, x, y, font, color, align) => {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = align || 'start';
        ctx.fillText(str, x, y);
    };
    // Numbers + currency codes are drawn as their own left-to-right run.
    // N1: largest font size (<= max) that fits the width, so long numbers never touch the card border.
    const fitFont = (str, weight, max, family, maxW) => {
        let size = max;
        ctx.font = `${weight} ${size}px ${family}`;
        while (size > 24 && ctx.measureText(str).width > maxW) {
            size -= 2;
            ctx.font = `${weight} ${size}px ${family}`;
        }
        return ctx.font;
    };
    const ltr = (str, x, y, font, color, align) => {
        const prev = ctx.direction;
        ctx.direction = 'ltr';
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = align || 'left';
        ctx.fillText(str, x, y);
        ctx.direction = prev;
    };

    // background
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    // header: icon + name + slogan
    const iconSize = 96;
    const iconX = rtl ? W - PAD - iconSize : PAD;
    drawIcon(ctx, iconX, PAD, iconSize);
    const nameX = rtl ? iconX - 28 : iconX + iconSize + 28;
    text(t(lang, 'appName'), nameX, PAD + 58, `700 56px ${HEAD}`, c.ink);
    text(t(lang, 'slogan'), nameX, PAD + 100, `400 30px ${BODY}`, c.ink2);

    // corridor + total
    // W2: content is spread over the full height; a footer line (icon + slogan) sits 84px from the bottom.
    const best = cmp.bestPath;
    const heroH = best ? 330 : 260;
    const gap = Math.max(0, (6 + (330 - heroH)) / 4); // spare height shared by the 4 gaps between sections
    let y = PAD + iconSize + 80 + gap;
    const corridorTxt = `${countryName(from, lang)} ${rtl ? '←' : '→'} ${countryName(to, lang)}`;
    text(corridorTxt, startX, y, `600 34px ${BODY}`, c.ink);
    y += 50;
    text(`${t(lang, 'sharedTotal')}: ⁦${formatAmount(total)} ${inputCurrency}⁩`, startX, y, `400 30px ${BODY}`, c.ink2);

    // hero card — spec: solid brand green + white text (dark theme: card colour, like the app)
    y += 40 + gap;
    const minimize = cmp.mode === MODE_MINIMIZE;
    const action = minimize ? t(lang, 'youPay') : t(lang, 'youReceive');
    const dark = theme === 'dark';
    const heroBg = dark ? c.card : '#0B7A63';
    const heroText = dark ? c.ink : '#FFFFFF';
    const heroLabel = dark ? c.brand : '#FFFFFF';
    roundRect(ctx, PAD, y, W - 2 * PAD, heroH, 44, heroBg, dark ? c.line : null);
    const inX = rtl ? W - PAD - 48 : PAD + 48;
    let hy = y + 80;
    const pathName = (p) => t(lang, p === 'A' ? 'pathA' : 'pathB');
    if (best) text(t(lang, 'sharedBest', { path: pathName(best), action }), inX, hy, `600 34px ${BODY}`, heroLabel);
    else text(`${t(lang, 'equal')} · ${action}`, inX, hy, `600 34px ${BODY}`, heroLabel);
    hy += 100;
    const amount = best === 'B' ? cmp.pathB.result : cmp.pathA.result;
    // BUG-07: the hero number shrinks to the card width (same as the two small cards, N1)
    const heroTxt = `${formatMoney(amount)} ${cmp.resultCurrency}`;
    ltr(heroTxt, inX, hy, fitFont(heroTxt, 700, 84, HEAD, W - 2 * PAD - 96), heroText, rtl ? 'right' : 'left');
    if (best) {
        hy += 50;
        const sav = t(lang, minimize ? 'youSave' : 'youGetMore', {
            x: `⁦${formatMoney(cmp.savings)}`, cur: `${cmp.resultCurrency}⁩`, p: `⁦${formatPercent(cmp.savingsPercent)}⁩`,
        });
        ctx.font = `600 30px ${BODY}`;
        const w = ctx.measureText(sav).width + 48;
        const chipX = rtl ? inX - w : inX;
        roundRect(ctx, chipX, hy, w, 58, 29, c.gold);
        text(sav, rtl ? inX - 24 : inX + 24, hy + 40, `600 30px ${BODY}`, '#0F1F1C');
    }

    // both paths
    y += heroH + 36 + gap;
    const colW = (W - 2 * PAD - 24) / 2;
    const order = best === 'B' ? ['B', 'A'] : ['A', 'B'];
    order.forEach((p, i) => {
        const x = rtl ? W - PAD - colW - i * (colW + 24) : PAD + i * (colW + 24);
        const isBest = p === best;
        roundRect(ctx, x, y, colW, 170, 28, isBest ? c.tint : c.card, isBest ? c.brand : c.line);
        const tx = rtl ? x + colW - 32 : x + 32;
        text(pathName(p), tx, y + 60, `600 30px ${BODY}`, c.ink2);
        const v = p === 'A' ? cmp.pathA.result : cmp.pathB.result;
        const vTxt = `${formatMoney(v)} ${cmp.resultCurrency}`;
        ltr(vTxt, tx, y + 124, fitFont(vTxt, 700, 44, HEAD, colW - 64), c.ink, rtl ? 'right' : 'left');
    });

    // rates used + update date
    y += 170 + 60 + gap;
    text(`${t(lang, 'sharedRates')}:`, startX, y, `600 30px ${BODY}`, c.ink);
    const rateLines = [
        `1 ${fromCur} = ${formatRate(rates.direct)} ${toCur}`,
        `1 USD = ${formatRate(rates.usdFrom)} ${fromCur}`,
        `1 USD = ${formatRate(rates.usdTo)} ${toCur}`,
    ];
    rateLines.forEach((line) => {
        y += 48;
        ltr(line, startX, y, `400 30px ${BODY}`, c.ink2, rtl ? 'right' : 'left');
    });
    y += 56;
    const dateTxt = isDefault
        ? t(lang, 'defaultRates')
        : t(lang, 'lastUpdated', { datetime: updatedAt ? formatDateTime(updatedAt, lang) : t(lang, 'unknownDate') });
    text(dateTxt, startX, y, `400 28px ${BODY}`, c.ink2);

    // footer: divider + small icon + app name (N2: the slogan is only in the header), baseline 84px from the bottom
    const footY = H - PAD;
    ctx.fillStyle = c.line;
    ctx.fillRect(PAD, footY - 74, W - 2 * PAD, 2);
    const smallIcon = 44;
    const fIconX = rtl ? W - PAD - smallIcon : PAD;
    drawIcon(ctx, fIconX, footY - 34, smallIcon);
    text(t(lang, 'appName'), rtl ? fIconX - 18 : fIconX + smallIcon + 18, footY, `700 30px ${HEAD}`, c.ink2);

    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
    });
}

// AC3: native share sheet when files can be shared; otherwise download the PNG.
export async function shareResultImage(data) {
    const blob = await buildResultImage(data);
    const name = shareFileName(new Date());
    const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: 'Awfar أوفر' });
        return 'shared';
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
}
