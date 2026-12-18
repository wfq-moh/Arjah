import React from 'react';
import { COUNTRY_CONFIG } from '../lib/countries';
import eg from '../assets/flags/eg.svg';
import sa from '../assets/flags/sa.svg';
import ae from '../assets/flags/ae.svg';
import kw from '../assets/flags/kw.svg';
import jo from '../assets/flags/jo.svg';

// REQ-07 AC2a: local SVG files bundled with the app, shown as <img> — no package, no CDN.
export const FLAG_SRC = { eg, sa, ae, kw, jo };

// alt: country name when the flag stands alone; "" when its button already has an aria-label (no double reading).
const Flag = ({ country, alt }) => {
    const cfg = COUNTRY_CONFIG[country];
    if (!cfg) return null;
    return <img className="flag" src={FLAG_SRC[cfg.code]} alt={alt} width="28" height="20" draggable="false" />;
};

export default Flag;
