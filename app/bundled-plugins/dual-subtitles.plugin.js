/**
 * @name Dual Subtitles
 * @description Display two subtitle tracks simultaneously for language learning. Select Primary and Secondary subtitles right inside Stremio's subtitle menu with independent position, opacity, font size, color, and sync delay.
 * @version 1.0.2
 * @author REVENGE977
 */

(function () {
    'use strict';

    const IS_BROWSER = typeof window !== 'undefined' && typeof document !== 'undefined';

    // =========================================================================
    // 1. Language Normalization & Display Names
    // =========================================================================

    const LANGUAGE_ALIASES = {
        en: 'eng', eng: 'eng', english: 'eng',
        tr: 'tur', tur: 'tur', turkish: 'tur', 'türkçe': 'tur', turkce: 'tur',
        es: 'spa', spa: 'spa', spanish: 'spa', 'español': 'spa', espanol: 'spa', 'es-es': 'spa', 'es-419': 'spa', 'es-mx': 'spa',
        fr: 'fra', fra: 'fra', fre: 'fra', french: 'fra', 'français': 'fra', francais: 'fra',
        de: 'deu', deu: 'deu', ger: 'deu', german: 'deu', deutsch: 'deu',
        it: 'ita', ita: 'ita', italian: 'ita', italiano: 'ita',
        pt: 'por', por: 'por', portuguese: 'por', 'português': 'por', portugues: 'por',
        pb: 'pob', pob: 'pob', 'pt-br': 'pob', 'pt_br': 'pob', 'portuguese (br)': 'pob', 'brazilian portuguese': 'pob', 'portuguese-br': 'pob',
        ja: 'jpn', jpn: 'jpn', japanese: 'jpn', '日本語': 'jpn',
        ko: 'kor', kor: 'kor', korean: 'kor', '한국어': 'kor',
        zh: 'zho', zho: 'zho', chi: 'zho', chinese: 'zho', 'zh-cn': 'zho', 'zh-hans': 'zho', 'zh-tw': 'zho', 'zh-hant': 'zho', '中文': 'zho',
        ru: 'rus', rus: 'rus', russian: 'rus', 'русский': 'rus',
        ar: 'ara', ara: 'ara', arabic: 'ara', 'العربية': 'ara',
        nl: 'nld', nld: 'nld', dut: 'nld', dutch: 'nld', nederlands: 'nld',
        pl: 'pol', pol: 'pol', polish: 'pol', polski: 'pol',
        sv: 'swe', swe: 'swe', swedish: 'swe', svenska: 'swe',
        no: 'nor', nor: 'nor', nob: 'nor', nno: 'nor', norwegian: 'nor', norsk: 'nor',
        da: 'dan', dan: 'dan', danish: 'dan', dansk: 'dan',
        fi: 'fin', fin: 'fin', finnish: 'fin', suomi: 'fin',
        cs: 'ces', ces: 'ces', cze: 'ces', czech: 'ces', 'čeština': 'ces',
        el: 'ell', ell: 'ell', gre: 'ell', greek: 'ell', 'ελληνικά': 'ell',
        ro: 'ron', ron: 'ron', rum: 'ron', romanian: 'ron', 'română': 'ron',
        hu: 'hun', hun: 'hun', hungarian: 'hun', magyar: 'hun',
        uk: 'ukr', ukr: 'ukr', ukrainian: 'ukr', 'українська': 'ukr',
        he: 'heb', heb: 'heb', iw: 'heb', hebrew: 'heb', 'עברית': 'heb',
        hi: 'hin', hin: 'hin', hindi: 'hin', 'हिन्दी': 'hin',
        vi: 'vie', vie: 'vie', vietnamese: 'vie', 'tiếng việt': 'vie',
        th: 'tha', tha: 'tha', thai: 'tha', 'ไทย': 'tha',
        id: 'ind', ind: 'ind', in: 'ind', indonesian: 'ind',
        ms: 'msa', msa: 'msa', may: 'msa', malay: 'msa',
        bg: 'bul', bul: 'bul', bulgarian: 'bul',
        hr: 'hrv', hrv: 'hrv', croatian: 'hrv',
        sr: 'srp', srp: 'srp', serbian: 'srp',
        sk: 'slk', slk: 'slk', slo: 'slk', slovak: 'slk',
        sl: 'slv', slv: 'slv', slovenian: 'slv',
        ca: 'cat', cat: 'cat', catalan: 'cat',
        fa: 'fas', fas: 'fas', per: 'fas', persian: 'fas', farsi: 'fas',
        bn: 'ben', ben: 'ben', bengali: 'ben',
        ta: 'tam', tam: 'tam', tamil: 'tam',
        ur: 'urd', urd: 'urd', urdu: 'urd',
        fil: 'tgl', tgl: 'tgl', tl: 'tgl', tagalog: 'tgl', filipino: 'tgl',
        et: 'est', est: 'est', estonian: 'est',
        lv: 'lav', lav: 'lav', latvian: 'lav',
        lt: 'lit', lit: 'lit', lithuanian: 'lit',
        sq: 'sqi', sqi: 'sqi', alb: 'sqi', albanian: 'sqi',
        bs: 'bos', bos: 'bos', bosnian: 'bos',
        mk: 'mkd', mkd: 'mkd', mac: 'mkd', macedonian: 'mkd',
        is: 'isl', isl: 'isl', ice: 'isl', icelandic: 'isl',
    };

    const LANGUAGE_NAMES = {
        eng: 'English',
        tur: 'Turkish',
        spa: 'Spanish',
        fra: 'French',
        deu: 'German',
        ita: 'Italian',
        por: 'Portuguese',
        pob: 'Portuguese (BR)',
        jpn: 'Japanese',
        kor: 'Korean',
        zho: 'Chinese',
        rus: 'Russian',
        ara: 'Arabic',
        nld: 'Dutch',
        pol: 'Polish',
        swe: 'Swedish',
        nor: 'Norwegian',
        dan: 'Danish',
        fin: 'Finnish',
        ces: 'Czech',
        ell: 'Greek',
        ron: 'Romanian',
        hun: 'Hungarian',
        ukr: 'Ukrainian',
        heb: 'Hebrew',
        hin: 'Hindi',
        vie: 'Vietnamese',
        tha: 'Thai',
        ind: 'Indonesian',
        msa: 'Malay',
        bul: 'Bulgarian',
        hrv: 'Croatian',
        srp: 'Serbian',
        slk: 'Slovak',
        slv: 'Slovenian',
        cat: 'Catalan',
        fas: 'Persian',
        ben: 'Bengali',
        tam: 'Tamil',
        urd: 'Urdu',
        tgl: 'Tagalog',
        est: 'Estonian',
        lav: 'Latvian',
        lit: 'Lithuanian',
        sqi: 'Albanian',
        bos: 'Bosnian',
        mkd: 'Macedonian',
        isl: 'Icelandic',
        und: 'Unknown',
    };

    const LEGACY_ENCODINGS_BY_LANG = {
        tur: ['windows-1254', 'iso-8859-9'],
        rus: ['windows-1251', 'koi8-r'],
        ukr: ['windows-1251'],
        bul: ['windows-1251'],
        srp: ['windows-1251', 'windows-1250'],
        mkd: ['windows-1251'],
        ara: ['windows-1256'],
        fas: ['windows-1256'],
        urd: ['windows-1256'],
        heb: ['windows-1255'],
        ell: ['windows-1253'],
        pol: ['windows-1250'],
        ces: ['windows-1250'],
        hun: ['windows-1250'],
        ron: ['windows-1250'],
        hrv: ['windows-1250'],
        slk: ['windows-1250'],
        slv: ['windows-1250'],
        bos: ['windows-1250'],
        vie: ['windows-1258'],
        tha: ['windows-874'],
        jpn: ['shift_jis', 'euc-jp'],
        kor: ['euc-kr'],
        zho: ['gb18030', 'big5'],
    };

    const BITMAP_SUB_CODECS = new Set([
        'hdmv_pgs_subtitle',
        'pgssub',
        'dvd_subtitle',
        'vobsub',
        'dvb_subtitle',
        'xsub',
        'dvb_teletext',
    ]);

    const POSITION_PRESET_OFFSETS = {
        above: 22,
        top: 10,
        bottom: 4,
    };

    let intlDisplayNames = null;
    try {
        if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
            intlDisplayNames = new Intl.DisplayNames(['en'], { type: 'language' });
        }
    } catch (_) {}

    function normalizeLangCode(raw) {
        if (!raw) return 'und';
        const cleaned = String(raw).trim().toLowerCase().replace(/_/g, '-');
        if (!cleaned) return 'und';
        if (LANGUAGE_ALIASES[cleaned]) return LANGUAGE_ALIASES[cleaned];
        const base = cleaned.split('-')[0];
        if (LANGUAGE_ALIASES[base]) return LANGUAGE_ALIASES[base];
        return cleaned;
    }

    function getLanguageName(raw) {
        const code = normalizeLangCode(raw);
        if (LANGUAGE_NAMES[code]) return LANGUAGE_NAMES[code];
        if (intlDisplayNames && code !== 'und') {
            try {
                const resolved = intlDisplayNames.of(code);
                if (resolved && resolved.toLowerCase() !== code.toLowerCase()) {
                    return resolved.charAt(0).toUpperCase() + resolved.slice(1);
                }
            } catch (_) {}
        }
        const trimmed = String(raw || '').trim();
        if (!trimmed) return 'Unknown';
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    }

    // =========================================================================
    // 2. Subtitle Decoding & Parsing (SRT, WebVTT, ASS/SSA)
    // =========================================================================

    function decodeSubtitleBuffer(arrayBuffer, langCode) {
        const bytes = new Uint8Array(arrayBuffer);
        if (bytes.length === 0) return '';

        if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
            return new TextDecoder('utf-8').decode(bytes.subarray(3));
        }
        if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) {
            return new TextDecoder('utf-16le').decode(bytes.subarray(2));
        }
        if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
            return new TextDecoder('utf-16be').decode(bytes.subarray(2));
        }

        try {
            return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } catch (_) {}

        const normLang = normalizeLangCode(langCode);
        const candidates = [
            ...(LEGACY_ENCODINGS_BY_LANG[normLang] || []),
            'windows-1252',
            'iso-8859-1',
        ];
        for (const enc of candidates) {
            try {
                return new TextDecoder(enc).decode(bytes);
            } catch (_) {}
        }
        return new TextDecoder('utf-8').decode(bytes);
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function parseTimestamp(raw) {
        if (!raw) return NaN;
        const s = String(raw).trim().replace(',', '.');
        const parts = s.split(':');
        if (parts.length === 3) {
            const h = Number(parts[0]);
            const m = Number(parts[1]);
            const sec = Number(parts[2]);
            if (Number.isFinite(h) && Number.isFinite(m) && Number.isFinite(sec)) {
                return h * 3600 + m * 60 + sec;
            }
        } else if (parts.length === 2) {
            const m = Number(parts[0]);
            const sec = Number(parts[1]);
            if (Number.isFinite(m) && Number.isFinite(sec)) {
                return m * 60 + sec;
            }
        }
        return NaN;
    }

    function sanitizeCueTextToHtml(rawText) {
        if (!rawText) return '';
        let text = String(rawText)
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/\{\\[^}]*\}/g, '')
            .replace(/<\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3}>/g, '');

        const tokens = [];
        const addToken = (html) => {
            const idx = tokens.length;
            tokens.push(html);
            return `\u0000T${idx}\u0000`;
        };

        text = text
            .replace(/<\s*br\s*\/?\s*>/gi, '\n')
            .replace(/<\s*i\s*>/gi, () => addToken('<i>'))
            .replace(/<\s*\/\s*i\s*>/gi, () => addToken('</i>'))
            .replace(/<\s*b\s*>/gi, () => addToken('<b>'))
            .replace(/<\s*\/\s*b\s*>/gi, () => addToken('</b>'))
            .replace(/<\s*u\s*>/gi, () => addToken('<u>'))
            .replace(/<\s*\/\s*u\s*>/gi, () => addToken('</u>'))
            .replace(/<\/?[a-zA-Z][^>]*>/g, '');

        let safe = escapeHtml(text.trim());
        safe = safe.replace(/\u0000T(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] || '');
        safe = safe.replace(/\n/g, '<br>');
        return safe;
    }

    function stripHtmlToPlain(html) {
        return String(html || '')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .trim();
    }

    function parseSrtOrVtt(rawText) {
        const text = String(rawText || '')
            .replace(/^\uFEFF/, '')
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n');

        const blocks = text.split(/\n{2,}/);
        const cues = [];

        for (let i = 0; i < blocks.length; i++) {
            const rawBlock = blocks[i].trim();
            if (!rawBlock) continue;

            const lines = rawBlock.split('\n');
            const firstUpper = lines[0].trim().toUpperCase();
            if (
                firstUpper.startsWith('WEBVTT') ||
                firstUpper.startsWith('NOTE') ||
                firstUpper.startsWith('STYLE') ||
                firstUpper.startsWith('REGION')
            ) {
                continue;
            }

            let timeLineIdx = -1;
            for (let j = 0; j < Math.min(lines.length, 3); j++) {
                if (lines[j].includes('-->')) {
                    timeLineIdx = j;
                    break;
                }
            }
            if (timeLineIdx === -1) continue;

            const timeLine = lines[timeLineIdx];
            const match = timeLine.match(
                /(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3})/
            );
            if (!match) continue;

            const start = parseTimestamp(match[1]);
            const end = parseTimestamp(match[2]);
            if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;

            const payload = lines.slice(timeLineIdx + 1).join('\n').trim();
            if (!payload) continue;

            const html = sanitizeCueTextToHtml(payload);
            const plain = stripHtmlToPlain(html);
            if (!plain) continue;

            cues.push({ start, end, html, plain });
        }

        return finalizeCues(cues);
    }

    function parseAss(rawText) {
        const text = String(rawText || '')
            .replace(/^\uFEFF/, '')
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n');

        const lines = text.split('\n');
        let inEvents = false;
        let formatFields = ['layer', 'start', 'end', 'style', 'name', 'marginl', 'marginr', 'marginv', 'effect', 'text'];
        const cues = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line || line.startsWith(';')) continue;

            if (line.startsWith('[') && line.endsWith(']')) {
                inEvents = line.toLowerCase() === '[events]';
                continue;
            }

            if (!inEvents) continue;

            if (line.toLowerCase().startsWith('format:')) {
                formatFields = line
                    .slice(7)
                    .split(',')
                    .map(f => f.trim().toLowerCase());
                continue;
            }

            if (!line.toLowerCase().startsWith('dialogue:')) continue;

            const body = line.slice(9).trim();
            const fieldCount = formatFields.length;
            const values = [];
            let cursor = 0;
            for (let f = 0; f < fieldCount - 1; f++) {
                const commaIdx = body.indexOf(',', cursor);
                if (commaIdx === -1) break;
                values.push(body.slice(cursor, commaIdx).trim());
                cursor = commaIdx + 1;
            }
            values.push(body.slice(cursor));

            const startIdx = formatFields.indexOf('start');
            const endIdx = formatFields.indexOf('end');
            const textIdx = formatFields.indexOf('text');
            if (startIdx === -1 || endIdx === -1 || textIdx === -1) continue;

            const start = parseTimestamp(values[startIdx]);
            const end = parseTimestamp(values[endIdx]);
            if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;

            const rawDialogue = values[textIdx] || '';
            if (/\{\\[^}]*p[1-9][^}]*\}/.test(rawDialogue)) continue;

            const converted = rawDialogue
                .replace(/\\N/g, '\n')
                .replace(/\\n/g, '\n')
                .replace(/\\h/g, '\u00A0')
                .replace(/\{\\i1\}/g, '<i>')
                .replace(/\{\\i0\}/g, '</i>')
                .replace(/\{\\b1\}/g, '<b>')
                .replace(/\{\\b0\}/g, '</b>')
                .replace(/\{\\u1\}/g, '<u>')
                .replace(/\{\\u0\}/g, '</u>');

            const html = sanitizeCueTextToHtml(converted);
            const plain = stripHtmlToPlain(html);
            if (!plain) continue;

            cues.push({ start, end, html, plain });
        }

        return finalizeCues(cues);
    }

    function finalizeCues(cues) {
        cues.sort((a, b) => (a.start - b.start) || (a.end - b.end));
        let maxEnd = 0;
        for (let i = 0; i < cues.length; i++) {
            if (cues[i].end > maxEnd) maxEnd = cues[i].end;
            cues[i].maxEnd = maxEnd;
        }
        return cues;
    }

    function parseSubtitles(rawText) {
        if (!rawText || typeof rawText !== 'string') return [];
        const sample = rawText.slice(0, 4096);
        if (/\[Events\]/i.test(sample) || /^Dialogue\s*:/mi.test(sample)) {
            const assCues = parseAss(rawText);
            if (assCues.length > 0) return assCues;
        }
        return parseSrtOrVtt(rawText);
    }

    function getActiveCues(cues, timeSec) {
        if (!Array.isArray(cues) || cues.length === 0 || !Number.isFinite(timeSec)) {
            return [];
        }

        let lo = 0;
        let hi = cues.length - 1;
        let upper = -1;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (cues[mid].start <= timeSec) {
                upper = mid;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        if (upper === -1) return [];

        const active = [];
        const seen = new Set();
        for (let i = upper; i >= 0; i--) {
            const cue = cues[i];
            if (cue.maxEnd < timeSec) break;
            if (cue.end >= timeSec && !seen.has(cue.plain)) {
                seen.add(cue.plain);
                active.push(cue);
            }
        }
        active.reverse();
        return active;
    }

    function parseEmbeddedMpvId(rawId) {
        if (rawId === null || rawId === undefined) return null;
        if (typeof rawId === 'number' && Number.isInteger(rawId) && rawId > 0) return rawId;
        const str = String(rawId).trim();
        if (/^\d+$/.test(str)) {
            const n = Number(str);
            return n > 0 ? n : null;
        }
        const match = str.match(/(?:embedded|mpv|sub|track)[-_:]?(\d+)$/i);
        if (match) {
            const n = Number(match[1]);
            return n > 0 ? n : null;
        }
        return null;
    }

    function normalizeHexColor(value) {
        if (typeof value !== 'string') return null;
        let clean = value.trim().replace(/^#/, '');
        if (/^[0-9a-fA-F]{3}$/.test(clean)) {
            clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
        }
        if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
        return `#${clean.toUpperCase()}`;
    }

    function hexToHsv(hex) {
        const norm = normalizeHexColor(hex) || '#FFE566';
        const r = parseInt(norm.slice(1, 3), 16) / 255;
        const g = parseInt(norm.slice(3, 5), 16) / 255;
        const b = parseInt(norm.slice(5, 7), 16) / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;

        let h = 0;
        if (d > 0) {
            if (max === r) h = ((g - b) / d) % 6;
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h *= 60;
            if (h < 0) h += 360;
        }
        const s = max === 0 ? 0 : d / max;
        const v = max;
        return { h, s, v };
    }

    function hsvToHex(h, s, v) {
        const hh = ((Number(h) % 360) + 360) % 360;
        const ss = Math.max(0, Math.min(1, Number(s) || 0));
        const vv = Math.max(0, Math.min(1, Number(v) || 0));

        const c = vv * ss;
        const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
        const m = vv - c;

        let r1 = 0, g1 = 0, b1 = 0;
        if (hh < 60) { r1 = c; g1 = x; b1 = 0; }
        else if (hh < 120) { r1 = x; g1 = c; b1 = 0; }
        else if (hh < 180) { r1 = 0; g1 = c; b1 = x; }
        else if (hh < 240) { r1 = 0; g1 = x; b1 = c; }
        else if (hh < 300) { r1 = x; g1 = 0; b1 = c; }
        else { r1 = c; g1 = 0; b1 = x; }

        const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0').toUpperCase();
        return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`;
    }

    const CoreHelpers = {
        normalizeLangCode,
        getLanguageName,
        decodeSubtitleBuffer,
        parseTimestamp,
        sanitizeCueTextToHtml,
        parseSrtOrVtt,
        parseAss,
        parseSubtitles,
        getActiveCues,
        parseEmbeddedMpvId,
        normalizeHexColor,
        hexToHsv,
        hsvToHex,
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CoreHelpers;
    }
    if (!IS_BROWSER) return;

    if (window.__DUAL_SUBTITLES_PLUGIN_LOADED__) return;
    window.__DUAL_SUBTITLES_PLUGIN_LOADED__ = true;
    window.__DualSubtitlesCore = CoreHelpers;

    // =========================================================================
    // 3. Settings & Persistence
    // =========================================================================

    const STORAGE_PREFIX = 'dual_subs_v1:';
    const API = typeof StremioEnhancedAPI !== 'undefined' ? StremioEnhancedAPI : window.StremioEnhancedAPI;

    const DEFAULT_SETTINGS = {
        defaultSecondaryLang: '',
        autoEnable: false,
        position: 'above',
        verticalOffset: 22,
        fontSize: 26,
        opacity: 0.88,
        textColor: '#FFE566',
        bgOpacity: 0.55,
        fontWeight: '600',
        enableTextSelection: false,
        nativeMpvEmbedded: false,
    };

    const SETTINGS_SCHEMA = [
        {
            key: 'defaultSecondaryLang',
            type: 'select',
            title: 'Preferred Secondary Language',
            label: 'Preferred Secondary Language',
            description: 'Pinned at the top of the Secondary subtitle list and used when auto-select is enabled.',
            defaultValue: '',
            options: [
                { label: 'None (Manual)', value: '' },
                { label: 'English', value: 'eng' },
                { label: 'Turkish', value: 'tur' },
                { label: 'Spanish', value: 'spa' },
                { label: 'French', value: 'fra' },
                { label: 'German', value: 'deu' },
                { label: 'Italian', value: 'ita' },
                { label: 'Portuguese', value: 'por' },
                { label: 'Portuguese (BR)', value: 'pob' },
                { label: 'Japanese', value: 'jpn' },
                { label: 'Korean', value: 'kor' },
                { label: 'Chinese', value: 'zho' },
                { label: 'Russian', value: 'rus' },
                { label: 'Arabic', value: 'ara' },
                { label: 'Dutch', value: 'nld' },
                { label: 'Polish', value: 'pol' },
                { label: 'Swedish', value: 'swe' },
                { label: 'Hindi', value: 'hin' },
                { label: 'Vietnamese', value: 'vie' },
                { label: 'Indonesian', value: 'ind' },
                { label: 'Ukrainian', value: 'ukr' },
                { label: 'Greek', value: 'ell' },
                { label: 'Czech', value: 'ces' },
                { label: 'Romanian', value: 'ron' },
                { label: 'Hungarian', value: 'hun' },
                { label: 'Persian', value: 'fas' },
                { label: 'Hebrew', value: 'heb' },
            ],
        },
        {
            key: 'autoEnable',
            type: 'toggle',
            title: 'Auto-Enable Secondary Subtitle',
            label: 'Auto-Enable Secondary Subtitle',
            description: 'Automatically load your preferred secondary language when a video starts playing.',
            defaultValue: false,
        },
        {
            key: 'position',
            type: 'select',
            title: 'Secondary Subtitle Position',
            label: 'Secondary Subtitle Position',
            description: 'Choose where the secondary subtitle appears relative to the primary subtitle.',
            defaultValue: 'above',
            options: [
                { label: 'Above Primary (Bottom)', value: 'above' },
                { label: 'Top of Screen', value: 'top' },
                { label: 'Near Bottom', value: 'bottom' },
                { label: 'Custom Vertical Offset', value: 'custom' },
            ],
        },
        {
            key: 'verticalOffset',
            type: 'input',
            title: 'Vertical Offset (%)',
            label: 'Vertical Offset (%)',
            description: 'Vertical distance in % (2 to 92). Applies from bottom for Above/Bottom/Custom, or from top for Top.',
            defaultValue: '22',
        },
        {
            key: 'fontSize',
            type: 'select',
            title: 'Secondary Font Size',
            label: 'Secondary Font Size',
            description: 'Size of the secondary subtitle text.',
            defaultValue: '26',
            options: [
                { label: 'Small (20px)', value: '20' },
                { label: 'Medium-Small (24px)', value: '24' },
                { label: 'Default (26px)', value: '26' },
                { label: 'Medium (30px)', value: '30' },
                { label: 'Large (34px)', value: '34' },
                { label: 'Extra Large (40px)', value: '40' },
                { label: 'Huge (46px)', value: '46' },
            ],
        },
        {
            key: 'opacity',
            type: 'select',
            title: 'Secondary Opacity',
            label: 'Secondary Opacity',
            description: 'Opacity of the secondary subtitle to visually distinguish it from the primary subtitle.',
            defaultValue: '0.88',
            options: [
                { label: '100%', value: '1' },
                { label: '90%', value: '0.9' },
                { label: '88% (Default)', value: '0.88' },
                { label: '80%', value: '0.8' },
                { label: '70%', value: '0.7' },
                { label: '60%', value: '0.6' },
                { label: '45%', value: '0.45' },
            ],
        },
        {
            key: 'textColor',
            type: 'select',
            title: 'Secondary Text Color',
            label: 'Secondary Text Color',
            description: 'Color of the secondary subtitle text.',
            defaultValue: '#FFE566',
            options: [
                { label: 'Warm Yellow (#FFE566)', value: '#FFE566' },
                { label: 'White (#FFFFFF)', value: '#FFFFFF' },
                { label: 'Ice Cyan (#7DD3FC)', value: '#7DD3FC' },
                { label: 'Mint Green (#86EFAC)', value: '#86EFAC' },
                { label: 'Soft Peach (#FDBA74)', value: '#FDBA74' },
                { label: 'Lavender (#D8B4FE)', value: '#D8B4FE' },
            ],
        },
        {
            key: 'bgOpacity',
            type: 'select',
            title: 'Background Box Opacity',
            label: 'Background Box Opacity',
            description: 'Dark translucent backdrop behind secondary subtitle lines.',
            defaultValue: '0.55',
            options: [
                { label: 'None (0%)', value: '0' },
                { label: 'Light (35%)', value: '0.35' },
                { label: 'Medium (55%)', value: '0.55' },
                { label: 'Dark (75%)', value: '0.75' },
                { label: 'Solid (90%)', value: '0.9' },
            ],
        },
        {
            key: 'fontWeight',
            type: 'select',
            title: 'Secondary Font Weight',
            label: 'Secondary Font Weight',
            description: 'Weight of the secondary subtitle font.',
            defaultValue: '600',
            options: [
                { label: 'Normal (400)', value: '400' },
                { label: 'Semi-Bold (600)', value: '600' },
                { label: 'Bold (700)', value: '700' },
            ],
        },
        {
            key: 'enableTextSelection',
            type: 'toggle',
            title: 'Click-to-Copy Secondary Text',
            label: 'Click-to-Copy Secondary Text',
            description: 'Allow clicking or highlighting secondary subtitle lines to copy vocabulary to clipboard.',
            defaultValue: false,
        },
    ];

    const settings = { ...DEFAULT_SETTINGS };

    function logInfo(msg, extra) {
        if (API?.logger?.info) {
            API.logger.info(extra !== undefined ? `${msg} ${JSON.stringify(extra)}` : msg);
        } else {
            console.log(`[DualSubtitles] ${msg}`, extra !== undefined ? extra : '');
        }
    }

    function logWarn(msg, err) {
        if (API?.logger?.warn) {
            API.logger.warn(err ? `${msg} ${err?.message || err}` : msg);
        } else {
            console.warn(`[DualSubtitles] ${msg}`, err || '');
        }
    }

    function showToast(id, title, message, status = 'info') {
        try {
            if (API?.showToast) API.showToast(id, title, message, status);
            else if (window.StremioEnhancedAPI?.showToast) {
                window.StremioEnhancedAPI.showToast(id, title, message, status);
            }
        } catch (_) {}
    }

    function coerceSettings(raw) {
        if (!raw || typeof raw !== 'object') return;
        if (raw.defaultSecondaryLang !== undefined && raw.defaultSecondaryLang !== null) {
            settings.defaultSecondaryLang = String(raw.defaultSecondaryLang);
        }
        if (raw.autoEnable !== undefined && raw.autoEnable !== null) {
            settings.autoEnable = raw.autoEnable === true || raw.autoEnable === 'true';
        }
        if (raw.position && ['above', 'top', 'bottom', 'custom'].includes(String(raw.position))) {
            settings.position = String(raw.position);
        }
        if (raw.verticalOffset !== undefined && raw.verticalOffset !== null && raw.verticalOffset !== '') {
            const v = Number(raw.verticalOffset);
            if (Number.isFinite(v)) settings.verticalOffset = Math.max(2, Math.min(92, Math.round(v)));
        }
        if (raw.fontSize !== undefined && raw.fontSize !== null && raw.fontSize !== '') {
            const v = Number(raw.fontSize);
            if (Number.isFinite(v)) settings.fontSize = Math.max(12, Math.min(64, Math.round(v)));
        }
        if (raw.opacity !== undefined && raw.opacity !== null && raw.opacity !== '') {
            const v = Number(raw.opacity);
            if (Number.isFinite(v)) settings.opacity = Math.max(0.15, Math.min(1, v));
        }
        if (raw.textColor && typeof raw.textColor === 'string') {
            settings.textColor = normalizeHexColor(raw.textColor) || raw.textColor;
        }
        if (raw.bgOpacity !== undefined && raw.bgOpacity !== null && raw.bgOpacity !== '') {
            const v = Number(raw.bgOpacity);
            if (Number.isFinite(v)) settings.bgOpacity = Math.max(0, Math.min(0.95, v));
        }
        if (raw.fontWeight !== undefined && raw.fontWeight !== null) {
            settings.fontWeight = String(raw.fontWeight);
        }
        if (raw.enableTextSelection !== undefined && raw.enableTextSelection !== null) {
            settings.enableTextSelection = raw.enableTextSelection === true || raw.enableTextSelection === 'true';
        }
        if (raw.nativeMpvEmbedded !== undefined && raw.nativeMpvEmbedded !== null) {
            settings.nativeMpvEmbedded = raw.nativeMpvEmbedded === true || raw.nativeMpvEmbedded === 'true';
        }
    }

    function persistSetting(key, value) {
        coerceSettings({ [key]: value });
        try {
            localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
        } catch (_) {}
        try {
            if (API?.saveSetting) {
                API.saveSetting(key, typeof value === 'boolean' ? value : String(value));
            }
        } catch (_) {}
        applyOverlayStyles();
        if (state.activeTrack?.kind === 'embedded') {
            applyMpvSecondaryState();
        }
    }

    function loadLocalSettingsSync() {
        try {
            for (const key of Object.keys(DEFAULT_SETTINGS)) {
                const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
                if (raw !== null) {
                    coerceSettings({ [key]: JSON.parse(raw) });
                }
            }
        } catch (_) {}
    }

    async function initSettingsAsync() {
        if (!API?.registerSettings) return;
        try {
            await API.registerSettings(SETTINGS_SCHEMA);
            if (typeof API.getSettings === 'function') {
                const saved = await API.getSettings();
                coerceSettings(saved);
                applyOverlayStyles();
                refreshAllOpenPanels();
            }
            if (typeof API.onSettingsSaved === 'function') {
                API.onSettingsSaved((changed) => {
                    coerceSettings(changed);
                    applyOverlayStyles();
                    if (state.activeTrack?.kind === 'embedded') {
                        applyMpvSecondaryState();
                    }
                    const activeEl = document.activeElement;
                    const editingSlider =
                        activeEl instanceof HTMLInputElement &&
                        activeEl.type === 'range' &&
                        Boolean(activeEl.closest('#dual-subs-dock-panel, #dual-subs-popover'));
                    if (!editingSlider) {
                        refreshAllOpenPanels();
                    }
                });
            }
        } catch (err) {
            logWarn('Failed to register settings schema:', err);
        }
    }

    // =========================================================================
    // 4. Runtime State & MPV / Video Bridge
    // =========================================================================

    const state = {
        inPlayer: false,
        routeHash: '',
        streamPath: '',
        mediaKey: '',
        currentTime: 0,
        lastTimeStamp: 0,
        paused: true,
        playbackRate: 1,

        mpvTracks: [],
        sniffedExternalTracks: [],
        fiberEmbeddedTracks: [],
        fiberExternalTracks: [],
        localTracks: [],

        primarySid: null,
        primaryExtraId: null,
        primaryLabel: 'Default',

        activeTrack: null,
        cues: [],
        mpvSecondaryText: '',
        mpvSecondaryObserved: false,
        mpvSecondarySupported: false,
        mpvCheckTimer: null,
        mpvBaselineSubScale: null,
        mpvSubScaleOwned: false,
        mpvAppliedSid: null,
        mpvAppliedDelay: null,
        mpvAppliedPos: null,
        mpvAppliedScale: null,
        mpvAppliedAssOverride: null,
        mpvAppliedVisibility: null,
        delay: 0,
        visible: true,
        loadingUid: null,
        loadError: null,
        autoSelectedForMedia: '',

        menuMode: 'primary',
        selectedLangCode: '',
        colorPickerOpen: false,
        colorPickerHue: null,
        popoverOpen: false,
        lastRenderedHtml: '',
        rafId: null,
    };

    const parsedCueCache = new Map();

    function isPlayerRoute() {
        const hash = window.location.hash || '';
        const href = window.location.href || '';
        if (hash.startsWith('#/player') || hash.includes('/player/') || href.includes('#/player')) {
            return true;
        }
        return Boolean(
            document.documentElement?.classList.contains('stremio-player-active') ||
            document.querySelector('[class*="player-container"]')
        );
    }

    function isEditableTarget(target) {
        if (!(target instanceof HTMLElement)) return false;
        const tag = target.tagName.toLowerCase();
        return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
    }

    function postMpvMessage(args) {
        try {
            const payload = JSON.stringify({ type: 6, args });
            if (window.ipc && typeof window.ipc.postMessage === 'function') {
                window.ipc.postMessage(payload);
                return true;
            }
            if (window.chrome?.webview?.postMessage) {
                window.chrome.webview.postMessage(payload);
                return true;
            }
        } catch (err) {
            logWarn('Failed to send MPV IPC:', err);
        }
        return false;
    }

    function hasMpvBridge() {
        return Boolean(
            window.__STREMIO_SHELL__ ||
            (window.ipc && typeof window.ipc.postMessage === 'function')
        );
    }

    function ensureObserveMpvSecondaryText() {
        if (state.mpvSecondaryObserved || !hasMpvBridge()) return;
        state.mpvSecondaryObserved = true;
        postMpvMessage(['mpv-observe-prop', 'secondary-sub-text']);
        postMpvMessage(['mpv-observe-prop', 'secondary-sid']);
        postMpvMessage(['mpv-observe-prop', 'sub-scale']);
    }

    function resetMpvAppliedCache() {
        state.mpvAppliedSid = null;
        state.mpvAppliedDelay = null;
        state.mpvAppliedPos = null;
        state.mpvAppliedScale = null;
        state.mpvAppliedAssOverride = null;
        state.mpvAppliedVisibility = null;
    }

    function restoreMpvSubScaleIfOwned() {
        if (!state.mpvSubScaleOwned) return;
        state.mpvSubScaleOwned = false;
        state.mpvAppliedScale = null;
        if (!hasMpvBridge()) return;
        const restoreScale =
            typeof state.mpvBaselineSubScale === 'number' &&
            Number.isFinite(state.mpvBaselineSubScale) &&
            state.mpvBaselineSubScale > 0
                ? state.mpvBaselineSubScale
                : 1;
        postMpvMessage(['mpv-set-prop', ['sub-scale', restoreScale]]);
    }

    function clearMpvSecondaryTrack() {
        if (state.mpvCheckTimer) {
            clearTimeout(state.mpvCheckTimer);
            state.mpvCheckTimer = null;
        }
        resetMpvAppliedCache();
        if (!hasMpvBridge()) return;
        state.mpvSecondaryText = '';
        restoreMpvSubScaleIfOwned();
        postMpvMessage(['mpv-set-prop', ['secondary-sid', 'no']]);
        postMpvMessage(['mpv-set-prop', ['secondary-sub-visibility', false]]);
        postMpvMessage(['mpv-set-prop', ['secondary-sub-delay', 0]]);
    }

    function computeMpvSecondaryPos() {
        const offset = Math.max(2, Math.min(92, Number(settings.verticalOffset) || 22));
        if (settings.position === 'top') return offset;
        return Math.max(4, Math.min(98, 100 - offset));
    }

    function computeMpvSubScale() {
        const size = Math.max(12, Math.min(64, Number(settings.fontSize) || DEFAULT_SETTINGS.fontSize));
        return Math.round((size / DEFAULT_SETTINGS.fontSize) * 100) / 100;
    }

    function applyMpvSecondaryState() {
        if (!hasMpvBridge()) return;
        const track = state.activeTrack;
        if (!track || track.kind !== 'embedded' || !track.mpvId) {
            clearMpvSecondaryTrack();
            return;
        }

        ensureObserveMpvSecondaryText();

        const nextSid = String(track.mpvId);
        if (state.mpvAppliedSid !== nextSid) {
            state.mpvAppliedSid = nextSid;
            postMpvMessage(['mpv-set-prop', ['secondary-sid', nextSid]]);
        }

        const nextDelay = Number(state.delay) || 0;
        if (state.mpvAppliedDelay !== nextDelay) {
            state.mpvAppliedDelay = nextDelay;
            postMpvMessage(['mpv-set-prop', ['secondary-sub-delay', nextDelay]]);
        }

        const useNativeMpv = Boolean(track.isBitmap || settings.nativeMpvEmbedded);
        if (useNativeMpv) {
            const nextPos = computeMpvSecondaryPos();
            if (state.mpvAppliedPos !== nextPos) {
                state.mpvAppliedPos = nextPos;
                postMpvMessage(['mpv-set-prop', ['secondary-sub-pos', nextPos]]);
            }

            if (state.visible) {
                if (!track.isBitmap && state.mpvAppliedAssOverride !== 'scale') {
                    state.mpvAppliedAssOverride = 'scale';
                    postMpvMessage(['mpv-set-prop', ['secondary-sub-ass-override', 'scale']]);
                }
                const nextScale = computeMpvSubScale();
                state.mpvSubScaleOwned = true;
                if (state.mpvAppliedScale !== nextScale) {
                    state.mpvAppliedScale = nextScale;
                    postMpvMessage(['mpv-set-prop', ['sub-scale', nextScale]]);
                }
            } else {
                restoreMpvSubScaleIfOwned();
            }

            const nextVisible = Boolean(state.visible);
            if (state.mpvAppliedVisibility !== nextVisible) {
                state.mpvAppliedVisibility = nextVisible;
                postMpvMessage(['mpv-set-prop', ['secondary-sub-visibility', nextVisible]]);
            }
        } else {
            restoreMpvSubScaleIfOwned();
            state.mpvAppliedAssOverride = null;
            if (state.mpvAppliedVisibility !== false) {
                state.mpvAppliedVisibility = false;
                postMpvMessage(['mpv-set-prop', ['secondary-sub-visibility', false]]);
            }
        }

        if (!state.mpvSecondarySupported) {
            if (state.mpvCheckTimer) clearTimeout(state.mpvCheckTimer);
            state.mpvCheckTimer = setTimeout(() => {
                state.mpvCheckTimer = null;
                if (!state.mpvSecondarySupported && state.activeTrack?.kind === 'embedded') {
                    state.loadError =
                        'Embedded MKV secondary tracks require the updated Stremio Enhanced player build. Select an external/addon subtitle or load a local file instead.';
                    showToast('dual-subs-mpv', 'Dual Subtitles', state.loadError, 'info');
                    refreshAllOpenPanels();
                }
            }, 1500);
        }
    }

    function getVideoElement() {
        return (
            document.getElementById('stremio-shell-bridge-video') ||
            document.querySelector('video')
        );
    }

    function getInterpolatedTime() {
        const video = getVideoElement();
        if (video && Number.isFinite(video.currentTime) && video.currentTime > 0 && state.lastTimeStamp === 0) {
            return video.currentTime;
        }
        if (state.paused || state.lastTimeStamp === 0) {
            return state.currentTime;
        }
        const elapsed = (performance.now() - state.lastTimeStamp) / 1000;
        const clampedElapsed = Math.max(0, Math.min(elapsed, 0.6));
        return state.currentTime + clampedElapsed * (state.playbackRate || 1);
    }

    // =========================================================================
    // 5. Passive Network Sniffer & Multi-Source Track Discovery
    // =========================================================================

    function setupSubtitleFetchSniffer() {
        if (window.__DUAL_SUBS_FETCH_SNIFFER__) return;
        window.__DUAL_SUBS_FETCH_SNIFFER__ = true;

        const origFetch = window.fetch;
        if (typeof origFetch === 'function') {
            window.fetch = function (resource) {
                const reqUrl = typeof resource === 'string' ? resource : resource?.url || '';
                const promise = origFetch.apply(this, arguments);

                if (reqUrl && /\/subtitles\//i.test(reqUrl)) {
                    promise
                        .then((res) => {
                            if (!res || !res.ok || typeof res.clone !== 'function') return;
                            return res.clone().json().then((json) => {
                                if (json && Array.isArray(json.subtitles) && json.subtitles.length > 0) {
                                    ingestSniffedSubtitles(reqUrl, json.subtitles);
                                }
                            });
                        })
                        .catch(() => {});
                }

                return promise;
            };
        }

        try {
            const origOpen = XMLHttpRequest.prototype.open;
            const origSend = XMLHttpRequest.prototype.send;
            XMLHttpRequest.prototype.open = function (method, url) {
                this.__dsUrl = typeof url === 'string' ? url : String(url || '');
                return origOpen.apply(this, arguments);
            };
            XMLHttpRequest.prototype.send = function () {
                if (this.__dsUrl && /\/subtitles\//i.test(this.__dsUrl)) {
                    this.addEventListener('load', () => {
                        try {
                            if (this.status >= 200 && this.status < 300 && typeof this.responseText === 'string') {
                                const json = JSON.parse(this.responseText);
                                if (json && Array.isArray(json.subtitles) && json.subtitles.length > 0) {
                                    ingestSniffedSubtitles(this.__dsUrl, json.subtitles);
                                }
                            }
                        } catch (_) {}
                    });
                }
                return origSend.apply(this, arguments);
            };
        } catch (_) {}
    }

    function extractAddonOriginFromUrl(reqUrl) {
        try {
            const u = new URL(reqUrl);
            const host = u.hostname.replace(/^www\./i, '');
            if (host.includes('opensubtitles')) return 'OpenSubtitles';
            if (host.includes('subdl')) return 'SubDL';
            if (host.includes('subsource')) return 'Subsource';
            return host;
        } catch (_) {
            return 'Addon';
        }
    }

    function ingestSniffedSubtitles(reqUrl, list) {
        const origin = extractAddonOriginFromUrl(reqUrl);
        let added = 0;
        for (const item of list) {
            if (!item || !item.url) continue;
            if (state.sniffedExternalTracks.some(t => t.url === item.url)) continue;
            const langCode = normalizeLangCode(item.lang);
            state.sniffedExternalTracks.push({
                uid: `ext:${item.url}`,
                kind: 'external',
                id: item.id || item.url,
                url: item.url,
                langCode,
                langName: getLanguageName(item.lang || langCode),
                origin,
                label: item.label || item.title || origin,
            });
            added++;
        }
        if (added > 0) {
            maybeAutoSelectSecondary();
            refreshAllOpenPanels();
        }
    }

    function readCorePlayerState() {
        try {
            if (window.PermanentCore?.getState) {
                const st = window.PermanentCore.getState('player');
                if (st) return st;
            }
        } catch (_) {}
        try {
            const st = window.services?.core?.transport?.getState?.('player');
            if (st) return st;
        } catch (_) {}
        try {
            const st = window.core?.transport?.getState?.('player');
            if (st) return st;
        } catch (_) {}
        return null;
    }

    function getReactFiber(el) {
        if (!el || typeof el !== 'object') return null;
        const key = Object.keys(el).find(
            k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
        );
        return key ? el[key] : null;
    }

    function hasSubtitleMenuCallbacks(props) {
        if (!props || typeof props !== 'object') return false;
        return Boolean(
            typeof props.onSubtitlesTrackSelected === 'function' ||
            typeof props.onExtraSubtitlesTrackSelected === 'function' ||
            typeof props.onSubtitlesOffsetChanged === 'function' ||
            typeof props.onSubtitlesSizeChanged === 'function' ||
            typeof props.onExtraSubtitlesDelayChanged === 'function'
        );
    }

    function hasSubtitleMenuProps(props) {
        if (!props || typeof props !== 'object') return false;
        return Boolean(
            Array.isArray(props.subtitlesTracks) ||
            Array.isArray(props.extraSubtitlesTracks) ||
            hasSubtitleMenuCallbacks(props)
        );
    }

    function findSubtitlePropsInFiber(startFiber, { strictMenuOnly = false } = {}) {
        if (!startFiber) return null;

        const matchProps = strictMenuOnly ? hasSubtitleMenuCallbacks : hasSubtitleMenuProps;

        let up = startFiber;
        const maxUp = strictMenuOnly ? 6 : 14;
        for (let d = 0; d < maxUp && up; d++) {
            // In strict mode, stop before crossing into an ancestor DOM element
            // so sibling menus (e.g. More/Options, Speed, Audio) cannot match
            // subtitle props owned by Player or another ancestor.
            if (strictMenuOnly && d > 0 && up.stateNode instanceof Element) {
                break;
            }
            const props = up.memoizedProps || up.pendingProps;
            if (matchProps(props)) return { fiber: up, props };
            up = up.return;
        }

        const queue = [startFiber.child];
        let visited = 0;
        while (queue.length > 0 && visited < 220) {
            const node = queue.shift();
            if (!node) continue;
            visited++;
            const props = node.memoizedProps || node.pendingProps;
            if (matchProps(props)) return { fiber: node, props };
            if (node.child) queue.push(node.child);
            if (node.sibling) queue.push(node.sibling);
        }

        return null;
    }

    function ingestFiberSubtitleProps(props) {
        if (!props) return;

        if (Array.isArray(props.subtitlesTracks)) {
            state.fiberEmbeddedTracks = props.subtitlesTracks.map((t, idx) => {
                const langCode = normalizeLangCode(t.lang);
                const parsedMpvId = parseEmbeddedMpvId(t.id);
                return {
                    uid: parsedMpvId !== null
                        ? `mpv:${parsedMpvId}`
                        : `emb:${t.id || idx}`,
                    kind: 'embedded',
                    id: String(t.id ?? idx),
                    mpvId: parsedMpvId,
                    langCode,
                    langName: getLanguageName(t.lang || langCode),
                    origin: t.origin || 'Embedded',
                    label: t.label || t.title || `${getLanguageName(t.lang || langCode)} #${idx + 1}`,
                    codec: t.codec || '',
                    isBitmap: BITMAP_SUB_CODECS.has(String(t.codec || '').toLowerCase()),
                };
            });
        }

        if (Array.isArray(props.extraSubtitlesTracks)) {
            state.fiberExternalTracks = props.extraSubtitlesTracks
                .filter(t => t && (t.url || t.id))
                .map((t, idx) => {
                    const langCode = normalizeLangCode(t.lang);
                    return {
                        uid: t.url ? `ext:${t.url}` : `ext-id:${t.id || idx}`,
                        kind: 'external',
                        id: String(t.id ?? idx),
                        url: t.url || '',
                        langCode,
                        langName: getLanguageName(t.lang || langCode),
                        origin: t.origin || 'Addon',
                        label: t.label || t.origin || `External #${idx + 1}`,
                    };
                });
        }

        if (props.selectedSubtitlesTrackId) {
            state.primarySid = String(props.selectedSubtitlesTrackId);
            const found = (props.subtitlesTracks || []).find(
                t => String(t.id) === String(props.selectedSubtitlesTrackId)
            );
            if (found) state.primaryLabel = getLanguageName(found.lang);
        } else if (props.selectedExtraSubtitlesTrackId) {
            state.primaryExtraId = String(props.selectedExtraSubtitlesTrackId);
            const found = (props.extraSubtitlesTracks || []).find(
                t => String(t.id) === String(props.selectedExtraSubtitlesTrackId)
            );
            if (found) state.primaryLabel = getLanguageName(found.lang);
        } else if (props.selectedSubtitlesTrackId === null && props.selectedExtraSubtitlesTrackId === null) {
            state.primaryLabel = 'Off';
        }
    }

    function collectAllTracks() {
        const byUid = new Map();
        const urlSeen = new Set();

        const addTrack = (track) => {
            if (!track || !track.uid) return;
            if (track.url) {
                if (urlSeen.has(track.url)) return;
                urlSeen.add(track.url);
            }
            if (!byUid.has(track.uid)) {
                byUid.set(track.uid, track);
            }
        };

        for (const t of state.localTracks) {
            addTrack(t);
        }

        let mpvEmbeddedCount = 0;
        for (const t of state.mpvTracks) {
            if (t.type !== 'sub' || t.external) continue;
            mpvEmbeddedCount++;
            const langCode = normalizeLangCode(t.lang);
            const codec = String(t.codec || '').toLowerCase();
            const isBitmap = BITMAP_SUB_CODECS.has(codec);
            const displayLabel = t.title
                ? `${t.title}${codec ? ` (${codec})` : ''}`
                : `${getLanguageName(t.lang || langCode)} Track #${t.id}${codec ? ` (${codec})` : ''}`;

            addTrack({
                uid: `mpv:${t.id}`,
                kind: 'embedded',
                id: String(t.id),
                mpvId: Number(t.id),
                langCode,
                langName: getLanguageName(t.lang || langCode),
                origin: 'Embedded',
                label: displayLabel,
                codec,
                isBitmap,
            });
        }

        if (mpvEmbeddedCount === 0) {
            for (const t of state.fiberEmbeddedTracks) {
                if (t.mpvId !== null || !hasMpvBridge()) {
                    addTrack(t);
                }
            }
        }

        for (const t of state.fiberExternalTracks) {
            if (t.url) addTrack(t);
        }

        const playerState = readCorePlayerState();
        if (playerState) {
            const subResources = Array.isArray(playerState.subtitles) ? playerState.subtitles : [];
            for (const res of subResources) {
                const origin = res?.addon?.manifest?.name || 'Addon';
                const list = Array.isArray(res?.content?.content)
                    ? res.content.content
                    : Array.isArray(res?.content)
                        ? res.content
                        : [];
                for (let i = 0; i < list.length; i++) {
                    const item = list[i];
                    if (!item || !item.url) continue;
                    const langCode = normalizeLangCode(item.lang);
                    addTrack({
                        uid: `ext:${item.url}`,
                        kind: 'external',
                        id: String(item.id || `${origin}-${i}`),
                        url: item.url,
                        langCode,
                        langName: getLanguageName(item.lang || langCode),
                        origin,
                        label: item.label || item.title || `${origin} #${i + 1}`,
                    });
                }
            }

            const streamSubs = playerState.selected?.stream?.subtitles;
            if (Array.isArray(streamSubs)) {
                for (let i = 0; i < streamSubs.length; i++) {
                    const item = streamSubs[i];
                    if (!item || !item.url) continue;
                    const langCode = normalizeLangCode(item.lang);
                    addTrack({
                        uid: `ext:${item.url}`,
                        kind: 'external',
                        id: String(item.id || `stream-${i}`),
                        url: item.url,
                        langCode,
                        langName: getLanguageName(item.lang || langCode),
                        origin: 'Stream',
                        label: item.label || item.title || `Stream Sub #${i + 1}`,
                    });
                }
            }
        }

        for (const t of state.sniffedExternalTracks) {
            if (t.url) addTrack(t);
        }

        if (!hasMpvBridge()) {
            const video = getVideoElement();
            if (video && video.textTracks && video.textTracks.length > 0) {
                for (let i = 0; i < video.textTracks.length; i++) {
                    const tt = video.textTracks[i];
                    const langCode = normalizeLangCode(tt.language);
                    addTrack({
                        uid: `html5:${i}`,
                        kind: 'html5',
                        id: String(i),
                        textTrackIndex: i,
                        langCode,
                        langName: getLanguageName(tt.language || langCode),
                        origin: 'Video Track',
                        label: tt.label || `${getLanguageName(tt.language || langCode)} #${i + 1}`,
                    });
                }
            }
        }

        const list = Array.from(byUid.values());
        const labelCounts = new Map();
        const primaryMpvId = parseEmbeddedMpvId(state.primarySid);
        for (const t of list) {
            const key = `${t.langCode}|${t.label}`;
            const count = (labelCounts.get(key) || 0) + 1;
            labelCounts.set(key, count);
            t.displayLabel = count > 1 ? `${t.label} #${count}` : t.label;
            t.isPrimary =
                (t.kind === 'embedded' && primaryMpvId !== null && t.mpvId === primaryMpvId) ||
                (t.kind === 'external' && state.primaryExtraId && String(t.id) === String(state.primaryExtraId));
        }

        return list;
    }

    function groupTracksByLanguage(tracks) {
        const groups = new Map();
        for (const t of tracks) {
            const code = t.langCode || 'und';
            if (!groups.has(code)) {
                groups.set(code, {
                    langCode: code,
                    langName: t.langName || getLanguageName(code),
                    tracks: [],
                });
            }
            groups.get(code).tracks.push(t);
        }

        const pref = normalizeLangCode(settings.defaultSecondaryLang);
        const activeLang = state.activeTrack?.langCode || '';

        return Array.from(groups.values()).sort((a, b) => {
            if (a.langCode === activeLang && b.langCode !== activeLang) return -1;
            if (b.langCode === activeLang && a.langCode !== activeLang) return 1;
            if (settings.defaultSecondaryLang) {
                if (a.langCode === pref && b.langCode !== pref) return -1;
                if (b.langCode === pref && a.langCode !== pref) return 1;
            }
            if (a.langCode === 'und') return 1;
            if (b.langCode === 'und') return -1;
            return a.langName.localeCompare(b.langName);
        });
    }

    function pickBestTrackForLanguage(tracksInLang) {
        if (!Array.isArray(tracksInLang) || tracksInLang.length === 0) return null;
        const nonPrimary = tracksInLang.filter(t => !t.isPrimary);
        const pool = nonPrimary.length > 0 ? nonPrimary : tracksInLang;
        const canUseEmbedded = hasMpvBridge();
        return (
            pool.find(t => t.kind === 'local') ||
            (canUseEmbedded ? pool.find(t => t.kind === 'embedded' && !t.isBitmap) : null) ||
            (canUseEmbedded ? pool.find(t => t.kind === 'embedded') : null) ||
            pool.find(t => t.kind === 'external') ||
            pool[0]
        );
    }

    // =========================================================================
    // 6. Selecting, Loading & Syncing Secondary Subtitles
    // =========================================================================

    async function selectSecondaryTrack(track) {
        state.loadError = null;

        if (!track) {
            state.activeTrack = null;
            state.selectedLangCode = '';
            if (state.mediaKey) state.autoSelectedForMedia = state.mediaKey;
            state.cues = [];
            state.loadingUid = null;
            state.mpvSecondaryText = '';
            clearMpvSecondaryTrack();
            stopRenderLoop();
            renderOverlayHtml('');
            refreshAllOpenPanels();
            return;
        }

        state.selectedLangCode = track.langCode || '';
        state.loadingUid = track.uid;
        refreshAllOpenPanels();

        if (track.kind === 'embedded') {
            if (!hasMpvBridge() || !track.mpvId) {
                state.loadingUid = null;
                state.loadError = 'Embedded secondary tracks require the desktop MPV player.';
                showToast('dual-subs-err', 'Dual Subtitles', state.loadError, 'fail');
                refreshAllOpenPanels();
                return;
            }

            state.cues = [];
            state.mpvSecondaryText = '';
            state.activeTrack = track;
            state.visible = true;
            state.loadingUid = null;
            applyMpvSecondaryState();
            stopRenderLoop();
            renderOverlayHtml('');
            showPlayerOsd(`Secondary: ${track.langName} (Embedded)`);
            refreshAllOpenPanels();
            return;
        }

        if (track.kind === 'local') {
            clearMpvSecondaryTrack();
            state.activeTrack = track;
            state.cues = track.cues || [];
            state.visible = true;
            state.loadingUid = null;
            startRenderLoop();
            renderCurrentCue(true);
            showPlayerOsd(`Secondary: ${track.label} (${state.cues.length} lines)`);
            refreshAllOpenPanels();
            return;
        }

        if (track.kind === 'html5') {
            clearMpvSecondaryTrack();
            const video = getVideoElement();
            const tt = video?.textTracks?.[track.textTrackIndex];
            if (!tt) {
                state.loadingUid = null;
                state.loadError = 'HTML5 text track unavailable.';
                refreshAllOpenPanels();
                return;
            }
            tt.mode = 'hidden';
            state.activeTrack = track;
            state.cues = [];
            state.visible = true;
            state.loadingUid = null;
            startRenderLoop();
            renderCurrentCue(true);
            showPlayerOsd(`Secondary: ${track.langName}`);
            refreshAllOpenPanels();
            return;
        }

        try {
            clearMpvSecondaryTrack();

            let cues = parsedCueCache.get(track.url);
            if (!cues) {
                const res = await fetch(track.url);
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }
                const buffer = await res.arrayBuffer();
                const decoded = decodeSubtitleBuffer(buffer, track.langCode);
                cues = parseSubtitles(decoded);
                if (cues.length === 0) {
                    throw new Error('No subtitle cues found in file');
                }
                if (parsedCueCache.size > 24) {
                    const firstKey = parsedCueCache.keys().next().value;
                    parsedCueCache.delete(firstKey);
                }
                parsedCueCache.set(track.url, cues);
            }

            if (state.loadingUid !== track.uid) return;

            state.activeTrack = track;
            state.cues = cues;
            state.visible = true;
            state.loadingUid = null;
            startRenderLoop();
            renderCurrentCue(true);
            showPlayerOsd(`Secondary: ${track.langName} (${track.origin})`);
            refreshAllOpenPanels();
        } catch (err) {
            if (state.loadingUid !== track.uid) return;
            state.loadingUid = null;
            state.loadError = `Failed to load subtitle (${err?.message || err})`;
            logWarn('Failed to load external secondary subtitle:', err);
            showToast('dual-subs-err', 'Dual Subtitles', state.loadError, 'fail');
            refreshAllOpenPanels();
        }
    }

    function maybeAutoSelectSecondary() {
        if (!state.inPlayer || !settings.autoEnable || !settings.defaultSecondaryLang) return;
        if (state.activeTrack || state.loadingUid) return;
        if (state.autoSelectedForMedia === state.mediaKey && state.mediaKey) return;

        const pref = normalizeLangCode(settings.defaultSecondaryLang);
        const tracks = collectAllTracks();
        const matching = tracks.filter(t => t.langCode === pref && !t.isPrimary);
        const chosen = pickBestTrackForLanguage(matching);

        if (chosen) {
            state.autoSelectedForMedia = state.mediaKey;
            selectSecondaryTrack(chosen);
        }
    }

    function adjustSecondaryDelay(deltaSec) {
        state.delay = Math.round((state.delay + deltaSec) * 100) / 100;
        if (state.activeTrack?.kind === 'embedded') {
            applyMpvSecondaryState();
        } else {
            renderCurrentCue(true);
        }
        const sign = state.delay > 0 ? '+' : '';
        showPlayerOsd(`Secondary Delay: ${sign}${state.delay.toFixed(2)}s`);
        refreshAllOpenPanels();
    }

    function toggleSecondaryVisibility() {
        if (!state.activeTrack) {
            toggleStandalonePopover();
            return;
        }
        state.visible = !state.visible;
        if (state.activeTrack.kind === 'embedded') {
            applyMpvSecondaryState();
        }
        renderCurrentCue(true);
        showPlayerOsd(state.visible ? 'Secondary Subtitles: Shown' : 'Secondary Subtitles: Hidden');
        refreshAllOpenPanels();
    }

    // =========================================================================
    // 7. Subtitle Overlay Rendering & Collision Avoidance
    // =========================================================================

    let overlayRootEl = null;
    let overlayBoxEl = null;
    let osdEl = null;
    let osdTimer = null;

    function ensureOverlayElement() {
        const playerContainer = document.querySelector('[class*="player-container"]');
        const mountParent = playerContainer || document.body;
        if (!mountParent) return null;

        if (!overlayRootEl) {
            overlayRootEl = document.createElement('div');
            overlayRootEl.id = 'dual-subs-overlay';
            overlayRootEl.setAttribute('aria-live', 'off');

            overlayBoxEl = document.createElement('div');
            overlayBoxEl.id = 'dual-subs-cue-box';
            overlayBoxEl.addEventListener('click', (e) => {
                if (!settings.enableTextSelection) return;
                e.stopPropagation();
                const plain = overlayBoxEl.textContent?.trim();
                if (plain && navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(plain)
                        .then(() => showToast('dual-subs-copy', 'Copied Subtitle', plain, 'success'))
                        .catch(() => {});
                }
            });
            overlayRootEl.appendChild(overlayBoxEl);
        }

        if (overlayRootEl.parentElement !== mountParent) {
            const controlBar = mountParent.querySelector('[class*="control-bar"]');
            if (controlBar && controlBar.parentElement === mountParent) {
                mountParent.insertBefore(overlayRootEl, controlBar);
            } else {
                mountParent.appendChild(overlayRootEl);
            }
        }

        applyOverlayStyles();
        return overlayBoxEl;
    }

    function computeDynamicBottomPercent() {
        let basePct = Math.max(2, Math.min(92, Number(settings.verticalOffset) || 22));
        if (settings.position === 'above') {
            basePct = Math.max(18, basePct);
            const primarySub = document.querySelector(
                '[class*="subtitles-container"] [class*="cue"], [class*="subtitles-cue"], .stremio-subtitles-cue'
            );
            if (primarySub) {
                const rect = primarySub.getBoundingClientRect();
                if (rect.height > 0 && window.innerHeight > 0) {
                    const primaryTopFromBottomPct = ((window.innerHeight - rect.top) / window.innerHeight) * 100;
                    if (primaryTopFromBottomPct > basePct - 2 && primaryTopFromBottomPct < 65) {
                        basePct = Math.min(72, primaryTopFromBottomPct + 3.0);
                    }
                }
            }
        }
        return basePct;
    }

    function applyOverlayStyles() {
        if (!overlayRootEl || !overlayBoxEl) return;

        Object.assign(overlayRootEl.style, {
            position: 'fixed',
            left: '0',
            right: '0',
            display: 'flex',
            justifyContent: 'center',
            padding: '0 6vw',
            pointerEvents: 'none',
            zIndex: '50',
            boxSizing: 'border-box',
            transition: 'top 0.12s ease, bottom 0.12s ease',
        });

        if (settings.position === 'top') {
            overlayRootEl.style.top = `${Math.max(2, Math.min(85, Number(settings.verticalOffset) || 4))}%`;
            overlayRootEl.style.bottom = 'auto';
        } else {
            overlayRootEl.style.top = 'auto';
            overlayRootEl.style.bottom = `${computeDynamicBottomPercent()}%`;
        }

        const bgAlpha = Number(settings.bgOpacity) || 0;
        const bgColor = bgAlpha > 0 ? `rgba(10, 10, 16, ${bgAlpha})` : 'transparent';
        const selectable = Boolean(settings.enableTextSelection);

        Object.assign(overlayBoxEl.style, {
            maxWidth: '84vw',
            textAlign: 'center',
            fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            fontSize: `${settings.fontSize}px`,
            fontWeight: String(settings.fontWeight || '600'),
            lineHeight: '1.35',
            color: settings.textColor || '#FFE566',
            opacity: String(settings.opacity),
            backgroundColor: bgColor,
            padding: bgAlpha > 0 ? '5px 14px' : '2px 6px',
            borderRadius: '7px',
            textShadow:
                '0 2px 4px rgba(0, 0, 0, 0.95), 0 0 2px rgba(0, 0, 0, 0.98), 1px 1px 0 rgba(0, 0, 0, 0.9), -1px -1px 0 rgba(0, 0, 0, 0.9)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            pointerEvents: selectable ? 'auto' : 'none',
            userSelect: selectable ? 'text' : 'none',
            cursor: selectable ? 'pointer' : 'default',
            display: state.lastRenderedHtml ? 'inline-block' : 'none',
        });
    }

    function renderOverlayHtml(html) {
        if (!state.inPlayer) html = '';
        if (html === state.lastRenderedHtml && overlayBoxEl) {
            if (html && settings.position === 'above') {
                overlayRootEl.style.bottom = `${computeDynamicBottomPercent()}%`;
            }
            return;
        }
        state.lastRenderedHtml = html;

        if (!html) {
            if (overlayBoxEl) {
                overlayBoxEl.innerHTML = '';
                overlayBoxEl.style.display = 'none';
            }
            return;
        }

        const box = ensureOverlayElement();
        if (!box) return;
        box.innerHTML = html;
        box.style.display = 'inline-block';
        if (settings.position === 'above') {
            overlayRootEl.style.bottom = `${computeDynamicBottomPercent()}%`;
        }
    }

    function renderCurrentCue(force = false) {
        if (!state.inPlayer || !state.activeTrack || !state.visible) {
            renderOverlayHtml('');
            return;
        }

        const track = state.activeTrack;
        if (track.kind === 'embedded') {
            if (track.isBitmap || settings.nativeMpvEmbedded) {
                renderOverlayHtml('');
                return;
            }
            const html = state.mpvSecondaryText ? sanitizeCueTextToHtml(state.mpvSecondaryText) : '';
            renderOverlayHtml(html);
            return;
        }

        if (track.kind === 'html5') {
            const video = getVideoElement();
            const tt = video?.textTracks?.[track.textTrackIndex];
            const active = tt?.activeCues ? Array.from(tt.activeCues) : [];
            const html = active
                .map(c => sanitizeCueTextToHtml(c.text || ''))
                .filter(Boolean)
                .join('<br>');
            renderOverlayHtml(html);
            return;
        }

        if (force) state.lastRenderedHtml = '__force__';
        const effectiveTime = getInterpolatedTime() - (Number(state.delay) || 0);
        const activeCues = getActiveCues(state.cues, effectiveTime);
        const html = activeCues.map(c => c.html).join('<br>');
        renderOverlayHtml(html);
    }

    function startRenderLoop() {
        if (state.rafId !== null) return;
        const tick = () => {
            if (!state.inPlayer || !state.activeTrack || state.activeTrack.kind === 'embedded') {
                state.rafId = null;
                return;
            }
            renderCurrentCue(false);
            state.rafId = requestAnimationFrame(tick);
        };
        state.rafId = requestAnimationFrame(tick);
    }

    function stopRenderLoop() {
        if (state.rafId !== null) {
            cancelAnimationFrame(state.rafId);
            state.rafId = null;
        }
    }

    function showPlayerOsd(text) {
        const container = document.querySelector('[class*="player-container"]') || document.body;
        if (!container) return;

        if (!osdEl) {
            osdEl = document.createElement('div');
            osdEl.id = 'dual-subs-osd';
            Object.assign(osdEl.style, {
                position: 'fixed',
                top: '22px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: '2147483220',
                padding: '8px 16px',
                borderRadius: 'var(--border-radius, 0.75rem)',
                backgroundColor: 'var(--primary-background-color, rgba(12, 11, 20, 0.92))',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: 'var(--foreground-color-primary, var(--primary-foreground-color, #fff))',
                fontFamily: 'inherit',
                fontSize: '0.88rem',
                fontWeight: '600',
                boxShadow: '0 8px 28px rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(14px)',
                pointerEvents: 'none',
                opacity: '0',
                transition: 'opacity 0.18s ease',
            });
        }

        if (osdEl.parentElement !== container) {
            container.appendChild(osdEl);
        }

        osdEl.textContent = text;
        osdEl.style.opacity = '1';

        if (osdTimer) clearTimeout(osdTimer);
        osdTimer = setTimeout(() => {
            if (osdEl) osdEl.style.opacity = '0';
        }, 2200);
    }

    // =========================================================================
    // 8. Styles & Shared Secondary Subtitles Picker UI
    // =========================================================================

    function injectPluginStyles() {
        if (document.getElementById('dual-subs-styles')) return;
        const style = document.createElement('style');
        style.id = 'dual-subs-styles';
        style.textContent = `
            .dual-subs-dock-bar {
                position: fixed;
                z-index: 2147483195;
                pointer-events: auto !important;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                padding: 8px 14px;
                border-radius: var(--ds-menu-radius, var(--border-radius, 0.75rem)) var(--ds-menu-radius, var(--border-radius, 0.75rem)) 0 0;
                background: var(--ds-menu-bg, var(--primary-background-color, #0c0b14));
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.45);
                backdrop-filter: var(--ds-menu-blur, blur(16px));
                box-sizing: border-box;
                user-select: none;
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.92)));
                font-family: var(--ds-menu-font, inherit);
            }
            .dual-subs-dock-panel {
                position: fixed;
                z-index: 2147483190;
                pointer-events: auto !important;
                background: var(--ds-menu-bg, var(--primary-background-color, #0c0b14));
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-top: none;
                border-radius: 0 0 var(--ds-menu-radius, var(--border-radius, 0.75rem)) var(--ds-menu-radius, var(--border-radius, 0.75rem));
                box-shadow: var(--ds-menu-shadow, 0 18px 48px rgba(0, 0, 0, 0.72));
                backdrop-filter: var(--ds-menu-blur, blur(16px));
                padding: 14px 16px;
                box-sizing: border-box;
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.92)));
                overflow: hidden;
                display: none;
                font-family: var(--ds-menu-font, inherit);
            }
            .dual-subs-tabs {
                display: flex;
                align-items: center;
                gap: 6px;
                min-width: 0;
                flex: 1;
            }
            .dual-subs-tab {
                display: inline-flex;
                align-items: center;
                gap: 7px;
                padding: 6px 14px;
                border-radius: 2rem;
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.06)));
                color: var(--foreground-color-secondary, rgba(255, 255, 255, 0.7));
                font-family: inherit;
                font-size: 0.84rem;
                font-weight: 600;
                cursor: pointer;
                transition: background 0.16s ease, color 0.16s ease;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 280px;
            }
            .dual-subs-tab:hover {
                background: rgba(255, 255, 255, 0.12);
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
            }
            .dual-subs-tab.active {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
            }
            .dual-subs-badge {
                font-size: 0.7rem;
                padding: 2px 8px;
                border-radius: 2rem;
                background: rgba(0, 0, 0, 0.24);
                color: rgba(255, 255, 255, 0.9);
                font-weight: 600;
                max-width: 120px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .dual-subs-badge.on {
                background: var(--secondary-accent-color, #22b365);
                color: #fff;
            }
            .dual-subs-bar-actions {
                display: flex;
                align-items: center;
                gap: 6px;
                flex-shrink: 0;
            }
            .dual-subs-mini-btn {
                padding: 5px 12px;
                border-radius: 2rem;
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.08)));
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.9)));
                font-family: inherit;
                font-size: 0.76rem;
                font-weight: 600;
                cursor: pointer;
                transition: background 0.16s ease, color 0.16s ease;
            }
            .dual-subs-mini-btn:hover {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
            }
            .dual-subs-panel {
                display: grid;
                grid-template-columns: minmax(165px, 0.9fr) minmax(220px, 1.2fr) minmax(265px, 1.25fr);
                gap: 0;
                width: 100%;
                height: 100%;
                min-height: 340px;
                max-height: 68vh;
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
                box-sizing: border-box;
                user-select: none;
            }
            @media (max-width: 760px) {
                .dual-subs-panel {
                    grid-template-columns: 1fr;
                    max-height: 74vh;
                    overflow-y: auto;
                }
            }
            .dual-subs-col {
                display: flex;
                flex-direction: column;
                min-height: 0;
                min-width: 0;
                background: transparent;
                border: none;
                border-right: 1px solid rgba(255, 255, 255, 0.07);
                border-radius: 0;
                padding: 2px 14px;
                box-sizing: border-box;
                overflow: hidden;
            }
            .dual-subs-col:first-child {
                padding-left: 2px;
            }
            .dual-subs-col:last-child {
                border-right: none;
                padding-right: 2px;
            }
            .dual-subs-col-title {
                font-size: 0.78rem;
                font-weight: 700;
                letter-spacing: 0.04em;
                text-transform: uppercase;
                color: var(--foreground-color-secondary, rgba(255, 255, 255, 0.56));
                margin-bottom: 10px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-shrink: 0;
            }
            .dual-subs-scroll {
                flex: 1;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                display: flex;
                flex-direction: column;
                gap: 4px;
                padding-right: 4px;
            }
            .dual-subs-settings-scroll {
                flex: 1;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                display: block;
                padding-right: 6px;
            }
            .dual-subs-scroll::-webkit-scrollbar,
            .dual-subs-settings-scroll::-webkit-scrollbar {
                width: 4px;
            }
            .dual-subs-scroll::-webkit-scrollbar-track,
            .dual-subs-settings-scroll::-webkit-scrollbar-track {
                background: transparent;
            }
            .dual-subs-scroll::-webkit-scrollbar-thumb,
            .dual-subs-settings-scroll::-webkit-scrollbar-thumb {
                background: rgba(255, 255, 255, 0.16);
                border-radius: 999px;
            }
            .dual-subs-scroll::-webkit-scrollbar-thumb:hover,
            .dual-subs-settings-scroll::-webkit-scrollbar-thumb:hover {
                background: rgba(255, 255, 255, 0.28);
            }
            .dual-subs-item {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 9px 12px;
                border-radius: var(--border-radius, 0.5rem);
                border: none;
                background: transparent;
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.85)));
                font-family: inherit;
                font-size: 0.88rem;
                font-weight: 500;
                text-align: left;
                cursor: pointer;
                box-sizing: border-box;
                flex-shrink: 0;
                transition: background 0.14s ease, color 0.14s ease;
            }
            .dual-subs-item:hover {
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.08)));
                color: #fff;
            }
            .dual-subs-item.selected {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
                font-weight: 600;
            }
            .dual-subs-item.selected .dual-subs-item-meta {
                color: rgba(255, 255, 255, 0.88);
            }
            .dual-subs-item-meta {
                font-size: 0.72rem;
                color: var(--foreground-color-secondary, rgba(255, 255, 255, 0.5));
                white-space: nowrap;
                flex-shrink: 0;
            }
            .dual-subs-item-main {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                min-width: 0;
            }
            .dual-subs-tag {
                font-size: 0.66rem;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 2rem;
                background: rgba(255, 255, 255, 0.1);
                color: rgba(255, 255, 255, 0.86);
                flex-shrink: 0;
            }
            .dual-subs-item.selected .dual-subs-tag {
                background: rgba(0, 0, 0, 0.24);
                color: #fff;
            }
            .dual-subs-tag.embedded {
                background: rgba(255, 255, 255, 0.12);
                color: rgba(255, 255, 255, 0.92);
            }
            .dual-subs-tag.local {
                background: rgba(245, 158, 11, 0.22);
                color: #fcd34d;
            }
            .dual-subs-tag.primary {
                background: rgba(255, 255, 255, 0.16);
                color: #fff;
            }
            .dual-subs-control-group {
                margin-bottom: 13px;
                flex-shrink: 0;
            }
            .dual-subs-control-label {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 0.8rem;
                font-weight: 600;
                color: var(--foreground-color-secondary, rgba(255, 255, 255, 0.72));
                margin-bottom: 7px;
                font-variant-numeric: tabular-nums;
            }
            .dual-subs-control-label span:last-child {
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
            }
            .dual-subs-seg {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 6px;
            }
            .dual-subs-seg-btn {
                padding: 7px 10px;
                border-radius: var(--border-radius, 0.5rem);
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.06)));
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.86)));
                font-family: inherit;
                font-size: 0.78rem;
                font-weight: 600;
                cursor: pointer;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: background 0.15s ease, color 0.15s ease;
            }
            .dual-subs-seg-btn:hover {
                background: rgba(255, 255, 255, 0.13);
                color: #fff;
            }
            .dual-subs-seg-btn.active {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
            }
            .dual-subs-slider {
                -webkit-appearance: none;
                appearance: none;
                display: block;
                width: 100%;
                height: 4px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.18);
                outline: none;
                cursor: pointer;
                margin: 9px 0 4px;
            }
            .dual-subs-slider::-webkit-slider-thumb {
                -webkit-appearance: none;
                appearance: none;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                background: #fff;
                border: none;
                box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
                cursor: pointer;
                transition: transform 0.12s ease, box-shadow 0.12s ease;
            }
            .dual-subs-slider:hover::-webkit-slider-thumb {
                transform: scale(1.15);
                box-shadow: 0 0 0 4px rgba(123, 91, 245, 0.35);
            }
            .dual-subs-swatches {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-wrap: wrap;
                padding: 2px 0;
            }
            .dual-subs-swatch {
                width: 24px;
                height: 24px;
                border-radius: 999px;
                border: 2px solid rgba(255, 255, 255, 0.2);
                cursor: pointer;
                padding: 0;
                box-sizing: border-box;
                flex-shrink: 0;
                transition: transform 0.12s ease, border-color 0.12s ease;
            }
            .dual-subs-swatch:hover {
                transform: scale(1.1);
            }
            .dual-subs-swatch.active {
                border-color: #fff;
                transform: scale(1.12);
                box-shadow: 0 0 0 2px var(--accent-color, var(--primary-accent-color, #7b5bf5));
            }
            .dual-subs-swatch-custom {
                position: relative;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                border: none;
                background: conic-gradient(#ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff3b30);
                padding: 2px;
            }
            .dual-subs-swatch-custom-inner {
                width: 100%;
                height: 100%;
                border-radius: 999px;
                border: 2px solid var(--ds-menu-bg, var(--primary-background-color, #0c0b14));
                box-sizing: border-box;
                display: block;
            }
            .dual-subs-cp {
                margin-top: 9px;
                padding: 10px;
                border-radius: var(--border-radius, 0.5rem);
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.05)));
                display: flex;
                flex-direction: column;
                gap: 9px;
                box-sizing: border-box;
            }
            .dual-subs-cp-sv {
                position: relative;
                width: 100%;
                height: 110px;
                border-radius: calc(var(--border-radius, 0.5rem) - 2px);
                background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent);
                cursor: crosshair;
                touch-action: none;
                overflow: hidden;
                box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
            }
            .dual-subs-cp-sv-cursor {
                position: absolute;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                border: 2px solid #fff;
                box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.65), 0 2px 5px rgba(0, 0, 0, 0.5);
                transform: translate(-50%, -50%);
                pointer-events: none;
                box-sizing: border-box;
            }
            .dual-subs-cp-hue {
                position: relative;
                width: 100%;
                height: 12px;
                border-radius: 999px;
                background: linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%);
                cursor: ew-resize;
                touch-action: none;
                box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
            }
            .dual-subs-cp-hue-thumb {
                position: absolute;
                top: 50%;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                background: #fff;
                box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45), 0 1px 4px rgba(0, 0, 0, 0.55);
                transform: translate(-50%, -50%);
                pointer-events: none;
                box-sizing: border-box;
            }
            .dual-subs-cp-footer {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .dual-subs-cp-preview {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                border: 2px solid rgba(255, 255, 255, 0.25);
                flex-shrink: 0;
                box-sizing: border-box;
            }
            .dual-subs-cp-hex {
                flex: 1;
                min-width: 0;
                padding: 5px 9px;
                border-radius: var(--border-radius, 0.5rem);
                border: 1px solid rgba(255, 255, 255, 0.12);
                background: rgba(0, 0, 0, 0.28);
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 0.78rem;
                font-weight: 600;
                letter-spacing: 0.04em;
                text-transform: uppercase;
                outline: none;
                box-sizing: border-box;
                user-select: text;
            }
            .dual-subs-cp-hex:focus {
                border-color: var(--accent-color, var(--primary-accent-color, #7b5bf5));
            }
            .dual-subs-cp-done {
                padding: 5px 11px;
                border-radius: 2rem;
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.09)));
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
                font-family: inherit;
                font-size: 0.74rem;
                font-weight: 600;
                cursor: pointer;
                flex-shrink: 0;
                transition: background 0.15s ease;
            }
            .dual-subs-cp-done:hover {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
            }
            .dual-subs-delay-row {
                display: grid;
                grid-template-columns: repeat(5, minmax(0, 1fr));
                gap: 5px;
            }
            .dual-subs-delay-btn {
                padding: 7px 2px;
                border-radius: var(--border-radius, 0.5rem);
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.06)));
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
                font-family: inherit;
                font-size: 0.75rem;
                font-weight: 600;
                cursor: pointer;
                white-space: nowrap;
                text-align: center;
                min-width: 0;
                transition: background 0.15s ease, color 0.15s ease;
            }
            .dual-subs-delay-btn:hover {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
            }
            .dual-subs-toggle-btn {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                width: 100%;
                padding: 9px 11px;
                border-radius: var(--border-radius, 0.5rem);
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.06)));
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.88)));
                font-family: inherit;
                font-size: 0.78rem;
                font-weight: 500;
                line-height: 1.3;
                cursor: pointer;
                text-align: left;
                box-sizing: border-box;
                flex-shrink: 0;
                transition: background 0.15s ease;
            }
            .dual-subs-toggle-btn:hover {
                background: rgba(255, 255, 255, 0.11);
            }
            .dual-subs-toggle-label {
                flex: 1;
                min-width: 0;
            }
            .dual-subs-toggle-switch {
                position: relative;
                width: 36px;
                height: 20px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.2);
                flex-shrink: 0;
                transition: background 0.16s ease;
            }
            .dual-subs-toggle-btn.on .dual-subs-toggle-switch {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
            }
            .dual-subs-toggle-knob {
                position: absolute;
                top: 2px;
                left: 2px;
                width: 16px;
                height: 16px;
                border-radius: 50%;
                background: #fff;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
                transition: transform 0.16s ease;
            }
            .dual-subs-toggle-btn.on .dual-subs-toggle-knob {
                transform: translateX(16px);
            }
            .dual-subs-upload-btn {
                margin-top: 10px;
                padding: 8px 14px;
                border-radius: 2rem;
                border: none;
                background: var(--surface-background-color, var(--overlay-color, rgba(255, 255, 255, 0.08)));
                color: var(--foreground-color-primary, var(--primary-foreground-color, rgba(255, 255, 255, 0.9)));
                font-family: inherit;
                font-size: 0.8rem;
                font-weight: 600;
                cursor: pointer;
                text-align: center;
                flex-shrink: 0;
                transition: background 0.16s ease, color 0.16s ease;
            }
            .dual-subs-upload-btn:hover {
                background: var(--accent-color, var(--primary-accent-color, #7b5bf5));
                color: #fff;
            }
            .dual-subs-popover {
                position: fixed;
                bottom: 84px;
                right: 24px;
                width: min(820px, calc(100vw - 32px));
                height: min(490px, calc(100vh - 120px));
                display: flex;
                flex-direction: column;
                z-index: 2147483200;
                pointer-events: auto !important;
                background: var(--ds-menu-bg, var(--primary-background-color, #0c0b14));
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: var(--ds-menu-radius, var(--border-radius, 0.75rem));
                box-shadow: var(--ds-menu-shadow, 0 18px 48px rgba(0, 0, 0, 0.72));
                backdrop-filter: var(--ds-menu-blur, blur(16px));
                padding: 16px;
                box-sizing: border-box;
                color: var(--foreground-color-primary, var(--primary-foreground-color, #fff));
                font-family: var(--ds-menu-font, inherit);
            }
            .dual-subs-popover-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 12px;
                padding-bottom: 10px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                flex-shrink: 0;
            }
            .dual-subs-empty {
                padding: 18px 10px;
                font-size: 0.82rem;
                color: var(--foreground-color-secondary, rgba(255, 255, 255, 0.54));
                text-align: center;
                line-height: 1.45;
            }
            .dual-subs-error {
                margin-top: 8px;
                padding: 7px 10px;
                border-radius: var(--border-radius, 0.5rem);
                background: rgba(239, 68, 68, 0.18);
                border: 1px solid rgba(239, 68, 68, 0.42);
                color: #fca5a5;
                font-size: 0.75rem;
                line-height: 1.35;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function openLocalSubtitlePicker() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.srt,.vtt,.ass,.ssa,.txt';
        input.style.display = 'none';
        input.addEventListener('change', async () => {
            const file = input.files && input.files[0];
            input.remove();
            if (!file) return;
            try {
                const buf = await file.arrayBuffer();
                const text = decodeSubtitleBuffer(buf, settings.defaultSecondaryLang || 'eng');
                const cues = parseSubtitles(text);
                if (cues.length === 0) {
                    showToast('dual-subs-local-err', 'Dual Subtitles', 'Could not parse any subtitle lines from that file.', 'fail');
                    return;
                }
                const track = {
                    uid: `local:${Date.now()}:${file.name}`,
                    kind: 'local',
                    id: file.name,
                    langCode: 'local',
                    langName: 'Local Files',
                    origin: 'Local',
                    label: file.name,
                    cues,
                };
                state.localTracks.unshift(track);
                state.selectedLangCode = 'local';
                selectSecondaryTrack(track);
            } catch (err) {
                showToast('dual-subs-local-err', 'Dual Subtitles', `Failed to read file: ${err?.message || err}`, 'fail');
            }
        });
        document.body.appendChild(input);
        input.click();
    }

    const COLOR_SWATCHES = ['#FFE566', '#FFFFFF', '#7DD3FC', '#86EFAC', '#FDBA74', '#D8B4FE'];

    function renderSecondaryPanelContent(panelEl) {
        if (!panelEl) return;

        const prevScrolls = Array.from(panelEl.querySelectorAll('.dual-subs-scroll')).map(el => el.scrollTop);
        const prevSettingsScroll = panelEl.querySelector('.dual-subs-settings-scroll')?.scrollTop || 0;

        const tracks = collectAllTracks();
        const groups = groupTracksByLanguage(tracks);

        // Keep selectedLangCode synced with activeTrack; if Off, leave selectedLangCode empty so only "Off" is highlighted
        if (state.selectedLangCode && !groups.some(g => g.langCode === state.selectedLangCode)) {
            state.selectedLangCode = state.activeTrack?.langCode || '';
        }
        if (!state.selectedLangCode && state.activeTrack && groups.some(g => g.langCode === state.activeTrack.langCode)) {
            state.selectedLangCode = state.activeTrack.langCode;
        }

        const activeGroup = state.selectedLangCode
            ? groups.find(g => g.langCode === state.selectedLangCode) || null
            : null;
        const activeUid = state.activeTrack?.uid || '';
        const isOffSelected = !activeUid && !state.selectedLangCode;

        let langsHtml = `
            <button type="button" class="dual-subs-item${isOffSelected ? ' selected' : ''}" data-ds-action="off">
                <span class="dual-subs-item-main">Off (Disabled)</span>
                <span class="dual-subs-item-meta">${isOffSelected ? 'Active' : ''}</span>
            </button>
        `;
        for (const g of groups) {
            const isSelectedLang = Boolean(state.selectedLangCode) && g.langCode === state.selectedLangCode;
            const hasActiveInLang = Boolean(activeUid) && state.activeTrack?.langCode === g.langCode;
            langsHtml += `
                <button type="button" class="dual-subs-item${isSelectedLang ? ' selected' : ''}" data-ds-lang="${escapeHtml(g.langCode)}">
                    <span class="dual-subs-item-main">${escapeHtml(g.langName)}${hasActiveInLang ? ' \u2713' : ''}</span>
                    <span class="dual-subs-item-meta">${g.tracks.length}</span>
                </button>
            `;
        }
        if (groups.length === 0) {
            langsHtml += `<div class="dual-subs-empty">Waiting for subtitle tracks...<br>Or load a local .srt/.vtt/.ass file.</div>`;
        }

        let variantsHtml = '';
        if (activeGroup && activeGroup.tracks.length > 0) {
            for (const t of activeGroup.tracks) {
                const isSelected = t.uid === activeUid;
                const isLoading = t.uid === state.loadingUid;
                const tagClass = t.kind === 'embedded' ? 'embedded' : t.kind === 'local' ? 'local' : '';
                const tagText = t.kind === 'embedded' ? (t.isBitmap ? 'MKV PGS' : 'Embedded') : t.origin;
                variantsHtml += `
                    <button type="button" class="dual-subs-item${isSelected ? ' selected' : ''}" data-ds-track="${escapeHtml(t.uid)}">
                        <span class="dual-subs-item-main" title="${escapeHtml(t.displayLabel)}">${isLoading ? 'Loading... ' : ''}${escapeHtml(t.displayLabel)}</span>
                        <span style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
                            ${t.isPrimary ? '<span class="dual-subs-tag primary">Primary</span>' : ''}
                            <span class="dual-subs-tag ${tagClass}">${escapeHtml(tagText)}</span>
                        </span>
                    </button>
                `;
            }
        } else {
            variantsHtml = `<div class="dual-subs-empty">Secondary subtitles are off.<br>Select a language on the left to enable them.</div>`;
        }

        const delaySign = state.delay > 0 ? '+' : '';
        const offsetLabel = settings.position === 'top' ? 'Top Offset' : 'Bottom Offset';
        const showEmbeddedNativeToggle = state.activeTrack?.kind === 'embedded' && !state.activeTrack?.isBitmap;

        const currentHex = normalizeHexColor(settings.textColor) || '#FFE566';
        const isPresetColor = COLOR_SWATCHES.includes(currentHex);
        const hsv = hexToHsv(currentHex);
        const pickerHue = (hsv.s > 0.001 && hsv.v > 0.001)
            ? hsv.h
            : (typeof state.colorPickerHue === 'number' ? state.colorPickerHue : hsv.h);

        const swatchesHtml = COLOR_SWATCHES.map(color => `
            <button type="button" class="dual-subs-swatch${currentHex === color ? ' active' : ''}"
                data-ds-color="${color}" style="background:${color};" title="${color}"></button>
        `).join('') + `
            <button type="button" class="dual-subs-swatch dual-subs-swatch-custom${state.colorPickerOpen || !isPresetColor ? ' active' : ''}"
                data-ds-cp-toggle="1" title="Custom color picker (${currentHex})" aria-expanded="${state.colorPickerOpen ? 'true' : 'false'}">
                <span class="dual-subs-swatch-custom-inner" data-ds-cp-custom-inner="1" style="background:${currentHex};"></span>
            </button>
        `;

        const customPickerHtml = state.colorPickerOpen ? `
            <div class="dual-subs-cp" data-ds-cp="1">
                <div class="dual-subs-cp-sv" data-ds-cp-sv="1" style="background-color:hsl(${Math.round(pickerHue)}, 100%, 50%);">
                    <div class="dual-subs-cp-sv-cursor" data-ds-cp-sv-cursor="1" style="left:${(hsv.s * 100).toFixed(2)}%;top:${((1 - hsv.v) * 100).toFixed(2)}%;"></div>
                </div>
                <div class="dual-subs-cp-hue" data-ds-cp-hue="1">
                    <div class="dual-subs-cp-hue-thumb" data-ds-cp-hue-thumb="1" style="left:${((pickerHue / 360) * 100).toFixed(2)}%;"></div>
                </div>
                <div class="dual-subs-cp-footer">
                    <span class="dual-subs-cp-preview" data-ds-cp-preview="1" style="background:${currentHex};"></span>
                    <input type="text" class="dual-subs-cp-hex" data-ds-cp-hex="1" value="${currentHex}" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex color code">
                    <button type="button" class="dual-subs-cp-done" data-ds-cp-done="1">Done</button>
                </div>
            </div>
        ` : '';

        panelEl.innerHTML = `
            <div class="dual-subs-col">
                <div class="dual-subs-col-title">
                    <span>Secondary Language</span>
                    <span>${groups.length}</span>
                </div>
                <div class="dual-subs-scroll">${langsHtml}</div>
            </div>

            <div class="dual-subs-col">
                <div class="dual-subs-col-title">
                    <span>Track Variants</span>
                    <span>${activeGroup ? activeGroup.tracks.length : 0}</span>
                </div>
                <div class="dual-subs-scroll">${variantsHtml}</div>
                ${state.loadError ? `<div class="dual-subs-error">${escapeHtml(state.loadError)}</div>` : ''}
                <button type="button" class="dual-subs-upload-btn" data-ds-action="upload">+ Load Local Subtitle (.srt / .vtt / .ass)</button>
            </div>

            <div class="dual-subs-col">
                <div class="dual-subs-col-title">
                    <span>Style &amp; Sync</span>
                    <span>Alt+V: ${state.visible ? 'Shown' : 'Hidden'}</span>
                </div>
                <div class="dual-subs-settings-scroll">
                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>Position</span></div>
                        <div class="dual-subs-seg">
                            <button type="button" class="dual-subs-seg-btn${settings.position === 'above' ? ' active' : ''}" data-ds-pos="above">Above Primary</button>
                            <button type="button" class="dual-subs-seg-btn${settings.position === 'top' ? ' active' : ''}" data-ds-pos="top">Top of Screen</button>
                            <button type="button" class="dual-subs-seg-btn${settings.position === 'bottom' ? ' active' : ''}" data-ds-pos="bottom">Near Bottom</button>
                            <button type="button" class="dual-subs-seg-btn${settings.position === 'custom' ? ' active' : ''}" data-ds-pos="custom">Custom %</button>
                        </div>
                    </div>

                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>${offsetLabel}</span><span data-ds-val="verticalOffset">${settings.verticalOffset}%</span></div>
                        <input type="range" class="dual-subs-slider" min="2" max="90" step="1" value="${settings.verticalOffset}" data-ds-range="verticalOffset">
                    </div>

                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>Font Size</span><span data-ds-val="fontSize">${settings.fontSize}px</span></div>
                        <input type="range" class="dual-subs-slider" min="14" max="54" step="1" value="${settings.fontSize}" data-ds-range="fontSize">
                    </div>

                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>Opacity</span><span data-ds-val="opacity">${Math.round(settings.opacity * 100)}%</span></div>
                        <input type="range" class="dual-subs-slider" min="15" max="100" step="5" value="${Math.round(settings.opacity * 100)}" data-ds-range="opacity">
                    </div>

                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>Background</span><span data-ds-val="bgOpacity">${Math.round(settings.bgOpacity * 100)}%</span></div>
                        <input type="range" class="dual-subs-slider" min="0" max="90" step="5" value="${Math.round(settings.bgOpacity * 100)}" data-ds-range="bgOpacity">
                    </div>

                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>Text Color</span><span data-ds-val="textColor">${currentHex}</span></div>
                        <div class="dual-subs-swatches">${swatchesHtml}</div>
                        ${customPickerHtml}
                    </div>

                    <div class="dual-subs-control-group">
                        <div class="dual-subs-control-label"><span>Sync Delay (Alt+[ / ])</span><span>${delaySign}${state.delay.toFixed(2)}s</span></div>
                        <div class="dual-subs-delay-row">
                            <button type="button" class="dual-subs-delay-btn" data-ds-delay="-0.5">-0.5s</button>
                            <button type="button" class="dual-subs-delay-btn" data-ds-delay="-0.1">-0.1s</button>
                            <button type="button" class="dual-subs-delay-btn" data-ds-delay="reset">0s</button>
                            <button type="button" class="dual-subs-delay-btn" data-ds-delay="0.1">+0.1s</button>
                            <button type="button" class="dual-subs-delay-btn" data-ds-delay="0.5">+0.5s</button>
                        </div>
                    </div>

                    ${showEmbeddedNativeToggle ? `
                        <div class="dual-subs-control-group">
                            <button type="button" role="switch" aria-checked="${settings.nativeMpvEmbedded ? 'true' : 'false'}" class="dual-subs-toggle-btn${settings.nativeMpvEmbedded ? ' on' : ''}" data-ds-toggle="nativeMpvEmbedded">
                                <span class="dual-subs-toggle-label">Use MPV native renderer (preserves ASS)</span>
                                <span class="dual-subs-toggle-switch" aria-hidden="true"><span class="dual-subs-toggle-knob"></span></span>
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        const nextScrolls = panelEl.querySelectorAll('.dual-subs-scroll');
        nextScrolls.forEach((el, idx) => {
            if (prevScrolls[idx]) el.scrollTop = prevScrolls[idx];
        });
        const nextSettingsScroll = panelEl.querySelector('.dual-subs-settings-scroll');
        if (nextSettingsScroll && prevSettingsScroll) {
            nextSettingsScroll.scrollTop = prevSettingsScroll;
        }

        bindPanelEvents(panelEl, tracks, groups);
    }

    function bindPanelEvents(panelEl, tracks, groups) {
        const stop = (e) => e.stopPropagation();

        panelEl.querySelectorAll('[data-ds-action="off"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                selectSecondaryTrack(null);
            });
        });

        panelEl.querySelectorAll('[data-ds-action="upload"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                openLocalSubtitlePicker();
            });
        });

        panelEl.querySelectorAll('[data-ds-lang]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const langCode = btn.getAttribute('data-ds-lang') || '';
                state.selectedLangCode = langCode;

                // Match Stremio's native subtitle menu: clicking a language activates its best track immediately
                const group = groups.find(g => g.langCode === langCode);
                if (group && group.tracks.length > 0) {
                    const alreadyActiveInLang = state.activeTrack && state.activeTrack.langCode === langCode;
                    if (!alreadyActiveInLang) {
                        const best = pickBestTrackForLanguage(group.tracks);
                        if (best) {
                            selectSecondaryTrack(best);
                            return;
                        }
                    }
                }
                renderSecondaryPanelContent(panelEl);
            });
        });

        panelEl.querySelectorAll('[data-ds-track]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const uid = btn.getAttribute('data-ds-track');
                const track = tracks.find(t => t.uid === uid);
                if (track) selectSecondaryTrack(track);
            });
        });

        panelEl.querySelectorAll('[data-ds-pos]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const pos = btn.getAttribute('data-ds-pos');
                if (pos) {
                    persistSetting('position', pos);
                    if (Object.prototype.hasOwnProperty.call(POSITION_PRESET_OFFSETS, pos)) {
                        persistSetting('verticalOffset', POSITION_PRESET_OFFSETS[pos]);
                    }
                    refreshAllOpenPanels();
                }
            });
        });

        panelEl.querySelectorAll('[data-ds-color]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const color = normalizeHexColor(btn.getAttribute('data-ds-color'));
                if (color) {
                    const parsed = hexToHsv(color);
                    if (parsed.s > 0.001 && parsed.v > 0.001) {
                        state.colorPickerHue = parsed.h;
                    }
                    persistSetting('textColor', color);
                    refreshAllOpenPanels();
                }
            });
        });

        panelEl.querySelectorAll('[data-ds-cp-toggle], [data-ds-cp-done]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const wasOpen = state.colorPickerOpen;
                state.colorPickerOpen = btn.hasAttribute('data-ds-cp-done') ? false : !wasOpen;
                renderSecondaryPanelContent(panelEl);
                if (state.colorPickerOpen) {
                    const cpEl = panelEl.querySelector('[data-ds-cp]');
                    if (cpEl && typeof cpEl.scrollIntoView === 'function') {
                        cpEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    }
                }
            });
        });

        const cpEl = panelEl.querySelector('[data-ds-cp]');
        if (cpEl) {
            const svEl = cpEl.querySelector('[data-ds-cp-sv]');
            const svCursor = cpEl.querySelector('[data-ds-cp-sv-cursor]');
            const hueEl = cpEl.querySelector('[data-ds-cp-hue]');
            const hueThumb = cpEl.querySelector('[data-ds-cp-hue-thumb]');
            const previewEl = cpEl.querySelector('[data-ds-cp-preview]');
            const hexInput = cpEl.querySelector('[data-ds-cp-hex]');
            const customBtn = panelEl.querySelector('[data-ds-cp-toggle]');
            const customInner = panelEl.querySelector('[data-ds-cp-custom-inner]');
            const valLabel = panelEl.querySelector('[data-ds-val="textColor"]');

            const initHex = normalizeHexColor(settings.textColor) || '#FFE566';
            const initHsv = hexToHsv(initHex);
            let curH = (initHsv.s > 0.001 && initHsv.v > 0.001)
                ? initHsv.h
                : (typeof state.colorPickerHue === 'number' ? state.colorPickerHue : initHsv.h);
            let curS = initHsv.s;
            let curV = initHsv.v;

            const applyPickerColor = (persist, skipHexInput = false) => {
                const hex = hsvToHex(curH, curS, curV);
                settings.textColor = hex;
                state.colorPickerHue = curH;

                if (svEl) svEl.style.backgroundColor = `hsl(${curH.toFixed(1)}, 100%, 50%)`;
                if (svCursor) {
                    svCursor.style.left = `${(curS * 100).toFixed(2)}%`;
                    svCursor.style.top = `${((1 - curV) * 100).toFixed(2)}%`;
                }
                if (hueThumb) {
                    hueThumb.style.left = `${((curH / 360) * 100).toFixed(2)}%`;
                }
                if (previewEl) previewEl.style.backgroundColor = hex;
                if (customInner) customInner.style.backgroundColor = hex;
                if (valLabel) valLabel.textContent = hex;
                if (hexInput && !skipHexInput) hexInput.value = hex;

                panelEl.querySelectorAll('[data-ds-color]').forEach(sw => {
                    sw.classList.toggle('active', sw.getAttribute('data-ds-color') === hex);
                });
                if (customBtn) {
                    customBtn.classList.add('active');
                    customBtn.title = `Custom color picker (${hex})`;
                }

                if (persist) {
                    persistSetting('textColor', hex);
                } else {
                    applyOverlayStyles();
                }
            };

            if (svEl) {
                let draggingSv = false;
                const updateSvFromEvent = (e, persist) => {
                    const rect = svEl.getBoundingClientRect();
                    if (rect.width <= 0 || rect.height <= 0) return;
                    curS = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    curV = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
                    applyPickerColor(persist);
                };
                svEl.addEventListener('pointerdown', (e) => {
                    stop(e);
                    e.preventDefault();
                    draggingSv = true;
                    try { svEl.setPointerCapture(e.pointerId); } catch (_) {}
                    updateSvFromEvent(e, false);
                });
                svEl.addEventListener('pointermove', (e) => {
                    if (!draggingSv) return;
                    stop(e);
                    updateSvFromEvent(e, false);
                });
                const finishSv = (e) => {
                    if (!draggingSv) return;
                    stop(e);
                    draggingSv = false;
                    try { svEl.releasePointerCapture(e.pointerId); } catch (_) {}
                    updateSvFromEvent(e, true);
                };
                svEl.addEventListener('pointerup', finishSv);
                svEl.addEventListener('pointercancel', finishSv);
            }

            if (hueEl) {
                let draggingHue = false;
                const updateHueFromEvent = (e, persist) => {
                    const rect = hueEl.getBoundingClientRect();
                    if (rect.width <= 0) return;
                    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    curH = ratio >= 1 ? 359.9 : ratio * 360;
                    applyPickerColor(persist);
                };
                hueEl.addEventListener('pointerdown', (e) => {
                    stop(e);
                    e.preventDefault();
                    draggingHue = true;
                    try { hueEl.setPointerCapture(e.pointerId); } catch (_) {}
                    updateHueFromEvent(e, false);
                });
                hueEl.addEventListener('pointermove', (e) => {
                    if (!draggingHue) return;
                    stop(e);
                    updateHueFromEvent(e, false);
                });
                const finishHue = (e) => {
                    if (!draggingHue) return;
                    stop(e);
                    draggingHue = false;
                    try { hueEl.releasePointerCapture(e.pointerId); } catch (_) {}
                    updateHueFromEvent(e, true);
                };
                hueEl.addEventListener('pointerup', finishHue);
                hueEl.addEventListener('pointercancel', finishHue);
            }

            if (hexInput) {
                for (const evt of ['click', 'pointerdown', 'keydown', 'keyup', 'keypress']) {
                    hexInput.addEventListener(evt, stop);
                }
                hexInput.addEventListener('input', (e) => {
                    stop(e);
                    const norm = normalizeHexColor(hexInput.value);
                    if (norm) {
                        const parsed = hexToHsv(norm);
                        if (parsed.s > 0.001 && parsed.v > 0.001) curH = parsed.h;
                        curS = parsed.s;
                        curV = parsed.v;
                        applyPickerColor(false, true);
                    }
                });
                const commitHex = (e) => {
                    stop(e);
                    const norm = normalizeHexColor(hexInput.value);
                    if (norm) {
                        const parsed = hexToHsv(norm);
                        if (parsed.s > 0.001 && parsed.v > 0.001) curH = parsed.h;
                        curS = parsed.s;
                        curV = parsed.v;
                        applyPickerColor(true, false);
                    } else {
                        hexInput.value = normalizeHexColor(settings.textColor) || '#FFE566';
                    }
                };
                hexInput.addEventListener('change', commitHex);
                hexInput.addEventListener('blur', commitHex);
            }
        }

        panelEl.querySelectorAll('[data-ds-delay]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const val = btn.getAttribute('data-ds-delay');
                if (val === 'reset') {
                    state.delay = 0;
                    adjustSecondaryDelay(0);
                } else {
                    adjustSecondaryDelay(Number(val) || 0);
                }
            });
        });

        panelEl.querySelectorAll('[data-ds-range]').forEach(input => {
            input.addEventListener('pointerdown', stop);
            input.addEventListener('click', stop);
            const applySliderValue = (persist) => {
                const key = input.getAttribute('data-ds-range');
                const num = Number(input.value);
                const labelEl = panelEl.querySelector(`[data-ds-val="${key}"]`);
                let valueToSave = num;
                if (key === 'verticalOffset') {
                    settings.verticalOffset = num;
                    if (labelEl) labelEl.textContent = `${num}%`;
                } else if (key === 'fontSize') {
                    settings.fontSize = num;
                    if (labelEl) labelEl.textContent = `${num}px`;
                } else if (key === 'opacity') {
                    valueToSave = num / 100;
                    settings.opacity = valueToSave;
                    if (labelEl) labelEl.textContent = `${num}%`;
                } else if (key === 'bgOpacity') {
                    valueToSave = num / 100;
                    settings.bgOpacity = valueToSave;
                    if (labelEl) labelEl.textContent = `${num}%`;
                }
                if (persist) {
                    persistSetting(key, valueToSave);
                } else {
                    applyOverlayStyles();
                    if (state.activeTrack?.kind === 'embedded') {
                        applyMpvSecondaryState();
                    }
                }
            };
            input.addEventListener('input', (e) => {
                stop(e);
                applySliderValue(false);
            });
            input.addEventListener('change', (e) => {
                stop(e);
                applySliderValue(true);
            });
        });

        panelEl.querySelectorAll('[data-ds-toggle="nativeMpvEmbedded"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                stop(e);
                const next = !settings.nativeMpvEmbedded;
                persistSetting('nativeMpvEmbedded', next);
                renderCurrentCue(true);
                refreshAllOpenPanels();
            });
        });
    }

    // =========================================================================
    // 9. Native Stremio Subtitles Menu Detection & Non-Invasive Docked UI
    // =========================================================================

    let dockBarEl = null;
    let dockPanelWrapEl = null;
    let dockPanelBodyEl = null;
    let lastDockedMenuEl = null;
    let lastDockBarSig = '';
    let lastDockRectSig = '';
    let dockCaptureInstalled = false;

    function isElementVisible(el) {
        if (!el || !el.isConnected) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 80) return false;
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0;
    }

    const EXCLUDED_NON_SUBTITLE_MENU_SELECTOR = [
        '[class*="options-menu"]',
        '[class*="audio-menu"]',
        '[class*="speed-menu"]',
        '[class*="videos-menu"]',
        '[class*="info-menu"]',
        '[class*="statistics-menu"]',
        '[class*="cast-menu"]',
        '[class*="playback-devices"]',
        '[class*="next-video-popup"]',
        '[class*="buffering-loader"]',
        '[class*="modal-dialog"]',
    ].join(', ');

    const EXCLUDED_OVERLAY_SELF_SELECTOR = [
        EXCLUDED_NON_SUBTITLE_MENU_SELECTOR,
        '[class*="control-bar"]',
        '[class*="nav-bar"]',
        '[class*="video-"]',
    ].join(', ');

    function isExcludedNonSubtitleMenu(el) {
        if (!(el instanceof Element)) return true;
        if (el.id && el.id.startsWith('dual-subs')) return true;
        if (el.closest('#dual-subs-dock-panel, #dual-subs-popover, #dual-subs-dock-bar')) return true;
        if (el.matches(EXCLUDED_OVERLAY_SELF_SELECTOR)) return true;
        if (el.closest(EXCLUDED_NON_SUBTITLE_MENU_SELECTOR)) return true;
        return false;
    }

    function findNativeSubtitlesMenu() {
        const directSelectors = [
            '[class*="subtitles-menu-container"]',
            '[class*="subtitles-menu-"]',
            '[class*="subtitles-menu"]',
        ];
        for (const sel of directSelectors) {
            const candidates = document.querySelectorAll(sel);
            for (const el of candidates) {
                if (el.id && el.id.startsWith('dual-subs')) continue;
                if (el.closest('#dual-subs-dock-panel, #dual-subs-popover, #dual-subs-dock-bar')) continue;
                if (isElementVisible(el)) {
                    const hit = findSubtitlePropsInFiber(getReactFiber(el));
                    if (hit) ingestFiberSubtitleProps(hit.props);
                    return el;
                }
            }
        }

        const innerMarkers = document.querySelectorAll(
            '[class*="subtitles-settings-container"], [class*="subtitles-settings-"], [class*="variants-container-"]'
        );
        for (const innerMarker of innerMarkers) {
            if (innerMarker.closest('#dual-subs-dock-panel, #dual-subs-popover, #dual-subs-dock-bar')) continue;
            const container = innerMarker.closest('[class*="menu-container"], [class*="menu-"], [class*="layer-"]') || innerMarker.parentElement;
            if (!container || !isElementVisible(container) || isExcludedNonSubtitleMenu(container)) continue;

            const isGenericMarker = !innerMarker.matches('[class*="subtitles-settings-container"], [class*="subtitles-settings-"]');
            const hit = findSubtitlePropsInFiber(getReactFiber(container), { strictMenuOnly: isGenericMarker });
            if (isGenericMarker && !hit) continue;
            if (hit) ingestFiberSubtitleProps(hit.props);
            return container;
        }

        const overlayCandidates = document.querySelectorAll(
            '[class*="menu-container"], [class*="menu-layer"], [class*="popup-menu"], [class*="player-container"] > div'
        );
        for (const el of overlayCandidates) {
            if (isExcludedNonSubtitleMenu(el)) continue;
            if (!isElementVisible(el)) continue;
            const rect = el.getBoundingClientRect();
            const isFullScreen = rect.width >= window.innerWidth - 20 && rect.height >= window.innerHeight - 20;
            const target = isFullScreen ? el.firstElementChild : el;
            if (!target || !isElementVisible(target) || isExcludedNonSubtitleMenu(target)) continue;

            const hit = findSubtitlePropsInFiber(getReactFiber(target), { strictMenuOnly: true });
            if (hit) {
                ingestFiberSubtitleProps(hit.props);
                return target;
            }
        }

        return null;
    }

    function hideDockedMenuUi() {
        lastDockedMenuEl = null;
        lastDockRectSig = '';
        state.colorPickerOpen = false;
        if (dockBarEl) dockBarEl.style.display = 'none';
        if (dockPanelWrapEl) dockPanelWrapEl.style.display = 'none';
    }

    function handleDockBarAction(target) {
        const modeBtn = target instanceof Element ? target.closest('[data-ds-mode]') : null;
        if (modeBtn) {
            state.menuMode = modeBtn.getAttribute('data-ds-mode') === 'secondary' ? 'secondary' : 'primary';
            renderDockBar(true);
            if (lastDockedMenuEl) {
                positionDockedMenuElements(lastDockedMenuEl, true);
            }
            if (state.menuMode === 'secondary' && dockPanelBodyEl) {
                renderSecondaryPanelContent(dockPanelBodyEl);
            }
            return true;
        }

        const barBtn = target instanceof Element ? target.closest('[data-ds-bar]') : null;
        if (barBtn) {
            const act = barBtn.getAttribute('data-ds-bar');
            if (act === 'toggle') {
                toggleSecondaryVisibility();
            } else if (act === 'off') {
                selectSecondaryTrack(null);
            }
            return true;
        }

        return false;
    }

    function installDockCaptureShield() {
        if (dockCaptureInstalled) return;
        dockCaptureInstalled = true;

        for (const evtName of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
            window.addEventListener(
                evtName,
                (e) => {
                    const target = e.target;
                    if (!(target instanceof Element)) return;

                    if (target.closest('#dual-subs-dock-bar')) {
                        e.stopImmediatePropagation();
                        e.stopPropagation();
                        e.preventDefault();
                        if (evtName === 'pointerdown') {
                            handleDockBarAction(target);
                        }
                        return;
                    }
                },
                true
            );
        }
    }

    function ensureDockedMenuElements() {
        installDockCaptureShield();

        if (!dockBarEl) {
            dockBarEl = document.createElement('div');
            dockBarEl.id = 'dual-subs-dock-bar';
            dockBarEl.className = 'dual-subs-dock-bar';
            dockBarEl.style.display = 'none';
        }

        if (!dockPanelWrapEl) {
            dockPanelWrapEl = document.createElement('div');
            dockPanelWrapEl.id = 'dual-subs-dock-panel';
            dockPanelWrapEl.className = 'dual-subs-dock-panel';
            const stop = (e) => e.stopPropagation();
            dockPanelWrapEl.addEventListener('click', stop);
            dockPanelWrapEl.addEventListener('mousedown', stop);
            dockPanelWrapEl.addEventListener('mouseup', stop);
            dockPanelWrapEl.addEventListener('pointerdown', stop);
            dockPanelWrapEl.addEventListener('pointerup', stop);

            dockPanelBodyEl = document.createElement('div');
            dockPanelBodyEl.className = 'dual-subs-panel';
            dockPanelWrapEl.appendChild(dockPanelBodyEl);
        }

        const mount = document.body || document.documentElement;
        if (mount) {
            if (dockBarEl.parentElement !== mount) mount.appendChild(dockBarEl);
            if (dockPanelWrapEl.parentElement !== mount) mount.appendChild(dockPanelWrapEl);
        }
    }

    function syncNativeMenuTheme(menuEl) {
        if (!menuEl || !IS_BROWSER) return;
        try {
            const cs = window.getComputedStyle(menuEl);
            const bg = cs.backgroundColor;
            const hasOpaqueBg = bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)';
            const radius = cs.borderBottomLeftRadius && cs.borderBottomLeftRadius !== '0px'
                ? cs.borderBottomLeftRadius
                : '';
            const font = cs.fontFamily || '';
            const shadow = cs.boxShadow && cs.boxShadow !== 'none' ? cs.boxShadow : '';
            const blur = cs.backdropFilter && cs.backdropFilter !== 'none' ? cs.backdropFilter : '';

            for (const target of [dockBarEl, dockPanelWrapEl, popoverEl]) {
                if (!target) continue;
                if (hasOpaqueBg) target.style.setProperty('--ds-menu-bg', bg);
                if (radius) target.style.setProperty('--ds-menu-radius', radius);
                if (font) target.style.setProperty('--ds-menu-font', font);
                if (shadow) target.style.setProperty('--ds-menu-shadow', shadow);
                if (blur) target.style.setProperty('--ds-menu-blur', blur);
            }
        } catch (_) {}
    }

    function positionDockedMenuElements(menuEl, force = false) {
        if (!menuEl || !dockBarEl || !dockPanelWrapEl) return;
        const rect = menuEl.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 80) {
            hideDockedMenuUi();
            return;
        }
        syncNativeMenuTheme(menuEl);

        const barHeight = 46;
        const showPanel = state.menuMode === 'secondary';
        const targetWidth = showPanel
            ? Math.min(window.innerWidth - 24, Math.max(rect.width, 780))
            : Math.min(window.innerWidth - 24, Math.max(rect.width, 460));
        const anchorCenter = rect.left + rect.width / 2;
        const left = showPanel
            ? Math.max(12, Math.min(anchorCenter - targetWidth / 2, window.innerWidth - targetWidth - 12))
            : Math.max(12, Math.min(rect.left, window.innerWidth - targetWidth - 12));

        const desiredPanelHeight = Math.min(
            window.innerHeight - barHeight - 28,
            Math.max(Math.round(rect.height), 440)
        );
        const preferredTop = Math.max(8, rect.top - barHeight + 2);
        const top = showPanel
            ? Math.max(8, Math.min(preferredTop, window.innerHeight - barHeight - desiredPanelHeight - 16))
            : preferredTop;
        const panelTop = Math.round(top + barHeight);
        const clampedHeight = Math.min(
            desiredPanelHeight,
            Math.max(300, window.innerHeight - panelTop - 12)
        );

        const rectSig = `${Math.round(left)}|${Math.round(top)}|${Math.round(targetWidth)}|${panelTop}|${clampedHeight}|${showPanel}`;
        if (!force && rectSig === lastDockRectSig && dockBarEl.style.display === 'flex') {
            return;
        }
        lastDockRectSig = rectSig;

        Object.assign(dockBarEl.style, {
            display: 'flex',
            left: `${Math.round(left)}px`,
            top: `${Math.round(top)}px`,
            width: `${Math.round(targetWidth)}px`,
            minHeight: `${barHeight}px`,
        });

        Object.assign(dockPanelWrapEl.style, {
            left: `${Math.round(left)}px`,
            top: `${panelTop}px`,
            width: `${Math.round(targetWidth)}px`,
            height: `${clampedHeight}px`,
            display: showPanel ? 'block' : 'none',
        });
    }

    function renderDockBar(force = false) {
        if (!dockBarEl) return;
        const secondaryBadge = state.activeTrack
            ? `${state.activeTrack.langName}${state.visible ? '' : ' (Hidden)'}`
            : 'Off';

        const sig = `${state.menuMode}|${state.primaryLabel || 'Native'}|${secondaryBadge}|${Boolean(state.activeTrack)}|${state.visible}`;
        if (!force && sig === lastDockBarSig) return;
        lastDockBarSig = sig;

        dockBarEl.innerHTML = `
            <div class="dual-subs-tabs">
                <button type="button" class="dual-subs-tab${state.menuMode === 'primary' ? ' active' : ''}" data-ds-mode="primary">
                    <span>Primary Subtitle</span>
                    <span class="dual-subs-badge">${escapeHtml(state.primaryLabel || 'Native')}</span>
                </button>
                <button type="button" class="dual-subs-tab${state.menuMode === 'secondary' ? ' active' : ''}" data-ds-mode="secondary">
                    <span>Secondary Subtitle</span>
                    <span class="dual-subs-badge${state.activeTrack && state.visible ? ' on' : ''}">${escapeHtml(secondaryBadge)}</span>
                </button>
            </div>
            <div class="dual-subs-bar-actions">
                ${state.activeTrack ? `
                    <button type="button" class="dual-subs-mini-btn" data-ds-bar="toggle">${state.visible ? 'Hide' : 'Show'}</button>
                    <button type="button" class="dual-subs-mini-btn" data-ds-bar="off">Off</button>
                ` : ''}
            </div>
        `;
    }

    function enhanceNativeSubtitlesMenu() {
        if (!state.inPlayer) {
            hideDockedMenuUi();
            return;
        }

        const menuEl = findNativeSubtitlesMenu();
        if (!menuEl) {
            if (lastDockedMenuEl) {
                state.menuMode = 'primary';
                hideDockedMenuUi();
            }
            return;
        }

        const newlyOpened = lastDockedMenuEl !== menuEl;
        lastDockedMenuEl = menuEl;

        ensureDockedMenuElements();
        renderDockBar(newlyOpened);
        positionDockedMenuElements(menuEl, newlyOpened);

        if (state.menuMode === 'secondary' && dockPanelBodyEl && newlyOpened) {
            renderSecondaryPanelContent(dockPanelBodyEl);
        }
    }

    // =========================================================================
    // 10. Keyboard-Shortcut Popover (Alt+S)
    // =========================================================================

    let popoverEl = null;

    function closeStandalonePopover() {
        state.popoverOpen = false;
        if (popoverEl) popoverEl.style.display = 'none';
    }

    function toggleStandalonePopover(force) {
        const next = force !== undefined ? force : !state.popoverOpen;
        if (!next || !state.inPlayer) {
            closeStandalonePopover();
            return;
        }
        state.popoverOpen = true;

        if (!popoverEl) {
            popoverEl = document.createElement('div');
            popoverEl.id = 'dual-subs-popover';
            popoverEl.className = 'dual-subs-popover';
            const stop = (e) => e.stopPropagation();
            popoverEl.addEventListener('click', stop);
            popoverEl.addEventListener('mousedown', stop);
            popoverEl.addEventListener('pointerdown', stop);
            popoverEl.innerHTML = `
                <div class="dual-subs-popover-header">
                    <div>
                        <div style="font-weight:700;font-size:0.95rem;">Dual Subtitles &mdash; Secondary Track</div>
                        <div style="font-size:0.74rem;color:rgba(255,255,255,0.55);margin-top:2px;">Shortcuts: Alt+S (Menu) &bull; Alt+V (Show/Hide) &bull; Alt+[ / ] (Delay)</div>
                    </div>
                    <button type="button" id="dual-subs-popover-close"
                        style="background:rgba(255,255,255,0.1);border:none;color:#fff;width:26px;height:26px;border-radius:999px;cursor:pointer;font-size:1rem;line-height:1;">&times;</button>
                </div>
                <div id="dual-subs-popover-body" class="dual-subs-panel"></div>
            `;
            popoverEl.querySelector('#dual-subs-popover-close')?.addEventListener('click', (e) => {
                e.stopPropagation();
                closeStandalonePopover();
            });
        }

        const parent = document.body || document.querySelector('[class*="player-container"]');
        if (parent && popoverEl.parentElement !== parent) {
            parent.appendChild(popoverEl);
        }

        popoverEl.style.display = 'flex';
        const body = popoverEl.querySelector('#dual-subs-popover-body');
        if (body) {
            body.style.flex = '1';
            body.style.minHeight = '0';
            renderSecondaryPanelContent(body);
        }
    }

    function refreshAllOpenPanels() {
        if (lastDockedMenuEl && isElementVisible(lastDockedMenuEl)) {
            renderDockBar(true);
            positionDockedMenuElements(lastDockedMenuEl, false);
            if (state.menuMode === 'secondary' && dockPanelBodyEl) {
                renderSecondaryPanelContent(dockPanelBodyEl);
            }
        }
        if (state.popoverOpen && popoverEl && popoverEl.style.display !== 'none') {
            const body = popoverEl.querySelector('#dual-subs-popover-body');
            if (body) renderSecondaryPanelContent(body);
        }
    }

    // =========================================================================
    // 11. IPC, Video Events, Route Lifecycle & Scoped DOM Observer
    // =========================================================================

    function resetMediaState(newRouteHash, newStreamPath) {
        state.routeHash = newRouteHash || '';
        state.streamPath = newStreamPath || '';
        state.mediaKey = state.streamPath || state.routeHash;
        state.mpvTracks = [];
        state.sniffedExternalTracks = [];
        state.fiberEmbeddedTracks = [];
        state.fiberExternalTracks = [];
        state.primarySid = null;
        state.primaryExtraId = null;
        state.primaryLabel = 'Default';
        state.activeTrack = null;
        state.cues = [];
        state.mpvSecondaryText = '';
        state.delay = 0;
        state.loadingUid = null;
        state.loadError = null;
        state.menuMode = 'primary';
        state.selectedLangCode = '';
        state.autoSelectedForMedia = '';
        clearMpvSecondaryTrack();
        stopRenderLoop();
        renderOverlayHtml('');
        hideDockedMenuUi();
        closeStandalonePopover();
    }

    function setupMpvIpcListener() {
        if (!window.ipc || typeof window.ipc.addEventListener !== 'function') return;

        window.ipc.addEventListener('message', (event) => {
            try {
                let msg = event.data;
                if (typeof msg === 'string') msg = JSON.parse(msg);
                if (!msg || !Array.isArray(msg.args)) return;

                const [action, payload] = msg.args;
                if (action === 'mpv-prop-change' && payload) {
                    const { name, data } = payload;

                    if (name === 'time-pos') {
                        const t = Number(data);
                        if (Number.isFinite(t) && t >= 0) {
                            state.currentTime = t;
                            state.lastTimeStamp = performance.now();
                        }
                    } else if (name === 'pause') {
                        state.paused = Boolean(data);
                        state.lastTimeStamp = performance.now();
                        renderCurrentCue(false);
                    } else if (name === 'speed') {
                        state.playbackRate = Number(data) || 1;
                    } else if (name === 'seeking') {
                        if (!data) renderCurrentCue(true);
                    } else if (name === 'path') {
                        const nextPath = data ? String(data) : '';
                        if (nextPath) {
                            if (state.streamPath && state.streamPath !== nextPath) {
                                resetMediaState(state.routeHash, nextPath);
                            } else {
                                state.streamPath = nextPath;
                                state.mediaKey = nextPath;
                            }
                        }
                    } else if (name === 'track-list') {
                        let list = data;
                        if (typeof list === 'string') {
                            try { list = JSON.parse(list); } catch (_) { list = []; }
                        }
                        if (Array.isArray(list)) {
                            state.mpvTracks = list;
                            const selectedPrimary = list.find(
                                t => t.type === 'sub' && t.selected && t['main-selection'] === 0
                            ) || list.find(t => t.type === 'sub' && t.selected);
                            if (selectedPrimary) {
                                state.primarySid = String(selectedPrimary.id);
                                state.primaryLabel = getLanguageName(selectedPrimary.lang);
                            }
                            maybeAutoSelectSecondary();
                            refreshAllOpenPanels();
                        }
                    } else if (name === 'sid') {
                        state.primarySid = data && data !== 'no' ? String(data) : null;
                        const found = state.mpvTracks.find(
                            t => t.type === 'sub' && String(t.id) === state.primarySid
                        );
                        state.primaryLabel = found
                            ? getLanguageName(found.lang)
                            : (state.primarySid ? `Track #${state.primarySid}` : 'Off');
                        refreshAllOpenPanels();
                    } else if (name === 'sub-scale') {
                        const scale = Number(data);
                        if (!state.mpvSubScaleOwned && Number.isFinite(scale) && scale > 0) {
                            state.mpvBaselineSubScale = scale;
                        }
                    } else if (name === 'secondary-sid') {
                        state.mpvSecondarySupported = true;
                        if (state.mpvCheckTimer) {
                            clearTimeout(state.mpvCheckTimer);
                            state.mpvCheckTimer = null;
                        }
                    } else if (name === 'secondary-sub-text') {
                        state.mpvSecondarySupported = true;
                        if (state.mpvCheckTimer) {
                            clearTimeout(state.mpvCheckTimer);
                            state.mpvCheckTimer = null;
                        }
                        state.mpvSecondaryText = typeof data === 'string' ? data : '';
                        if (state.activeTrack?.kind === 'embedded') {
                            renderCurrentCue(false);
                        }
                    }
                } else if (action === 'mpv-event-ended') {
                    resetMediaState(state.routeHash, '');
                }
            } catch (_) {}
        });
    }

    function bindVideoElementFallback() {
        const video = getVideoElement();
        if (!video || video.__dualSubsBound) return;
        video.__dualSubsBound = true;

        video.addEventListener('timeupdate', () => {
            if (Number.isFinite(video.currentTime)) {
                state.currentTime = video.currentTime;
                state.lastTimeStamp = performance.now();
            }
            if (state.activeTrack && state.activeTrack.kind !== 'embedded') {
                renderCurrentCue(false);
            }
        });
        video.addEventListener('seeked', () => {
            if (Number.isFinite(video.currentTime)) {
                state.currentTime = video.currentTime;
                state.lastTimeStamp = performance.now();
            }
            renderCurrentCue(true);
        });
        video.addEventListener('pause', () => {
            state.paused = true;
            state.lastTimeStamp = performance.now();
            renderCurrentCue(false);
        });
        video.addEventListener('play', () => {
            state.paused = false;
            state.lastTimeStamp = performance.now();
        });
        video.addEventListener('ratechange', () => {
            state.playbackRate = Number(video.playbackRate) || 1;
        });
        video.addEventListener('ended', () => {
            resetMediaState(state.routeHash, '');
        });
    }

    let domObserver = null;
    let observerRaf = null;
    let autoSelectTimer = null;

    function stopPlayerObserver() {
        if (observerRaf !== null) {
            cancelAnimationFrame(observerRaf);
            observerRaf = null;
        }
        if (domObserver) {
            domObserver.disconnect();
            domObserver = null;
        }
        if (autoSelectTimer) {
            clearInterval(autoSelectTimer);
            autoSelectTimer = null;
        }
    }

    function schedulePlayerUiSync() {
        if (observerRaf !== null) return;
        observerRaf = requestAnimationFrame(() => {
            observerRaf = null;
            if (!isPlayerRoute()) {
                handleRouteChange();
                return;
            }
            bindVideoElementFallback();
            enhanceNativeSubtitlesMenu();
        });
    }

    function startPlayerObserver() {
        if (domObserver) return;
        const target = document.body || document.documentElement;
        if (!target) return;

        domObserver = new MutationObserver((mutations) => {
            let externalMutation = false;
            for (const m of mutations) {
                const el = m.target instanceof Element ? m.target : m.target?.parentElement;
                if (!el || !el.closest('#dual-subs-overlay, #dual-subs-dock-bar, #dual-subs-dock-panel, #dual-subs-popover, #dual-subs-osd')) {
                    externalMutation = true;
                    break;
                }
            }
            if (externalMutation) {
                schedulePlayerUiSync();
            }
        });

        domObserver.observe(target, { childList: true, subtree: true });

        if (!autoSelectTimer) {
            let checks = 0;
            autoSelectTimer = setInterval(() => {
                checks++;
                if (!state.inPlayer || checks > 20) {
                    clearInterval(autoSelectTimer);
                    autoSelectTimer = null;
                    return;
                }
                maybeAutoSelectSecondary();
                if (state.activeTrack) {
                    clearInterval(autoSelectTimer);
                    autoSelectTimer = null;
                }
            }, 1000);
        }
    }

    function handleRouteChange() {
        const nowInPlayer = isPlayerRoute();
        const hash = window.location.hash || '';
        if (nowInPlayer && !state.inPlayer) {
            state.inPlayer = true;
            state.menuMode = 'primary';
            state.routeHash = hash;
            if (!state.mediaKey) {
                state.mediaKey = hash || 'player';
            }
            injectPluginStyles();
            bindVideoElementFallback();
            if (hasMpvBridge()) {
                postMpvMessage(['mpv-observe-prop', 'track-list']);
                postMpvMessage(['mpv-observe-prop', 'sub-scale']);
            }
            startPlayerObserver();
            enhanceNativeSubtitlesMenu();
            setTimeout(schedulePlayerUiSync, 150);
            setTimeout(schedulePlayerUiSync, 600);
        } else if (!nowInPlayer && state.inPlayer) {
            state.inPlayer = false;
            stopPlayerObserver();
            resetMediaState('', '');
            overlayRootEl?.remove();
            overlayRootEl = null;
            overlayBoxEl = null;
            dockBarEl?.remove();
            dockBarEl = null;
            lastDockBarSig = '';
            lastDockRectSig = '';
            dockPanelWrapEl?.remove();
            dockPanelWrapEl = null;
            dockPanelBodyEl = null;
            popoverEl?.remove();
            popoverEl = null;
        } else if (nowInPlayer) {
            if (hash && state.routeHash && hash !== state.routeHash) {
                resetMediaState(hash, '');
            } else if (hash) {
                state.routeHash = hash;
            }
            schedulePlayerUiSync();
        }
    }

    function setupHistoryAndNavigationHooks() {
        window.addEventListener('hashchange', handleRouteChange);
        window.addEventListener('popstate', handleRouteChange);
        window.addEventListener('resize', () => {
            if (lastDockedMenuEl && isElementVisible(lastDockedMenuEl)) {
                positionDockedMenuElements(lastDockedMenuEl, true);
            }
        });

        try {
            if (!history.__dualSubsPatched) {
                history.__dualSubsPatched = true;
                for (const method of ['pushState', 'replaceState']) {
                    const orig = history[method];
                    if (typeof orig === 'function') {
                        history[method] = function () {
                            const res = orig.apply(this, arguments);
                            setTimeout(handleRouteChange, 0);
                            return res;
                        };
                    }
                }
            }
        } catch (_) {}

        document.addEventListener('click', (e) => {
            if (e.target instanceof Element && e.target.closest('#dual-subs-dock-bar, #dual-subs-dock-panel, #dual-subs-popover')) {
                return;
            }
            if (!state.inPlayer) {
                setTimeout(handleRouteChange, 50);
                setTimeout(handleRouteChange, 300);
            } else {
                setTimeout(schedulePlayerUiSync, 40);
                setTimeout(schedulePlayerUiSync, 180);
            }
        }, true);
    }

    function setupKeyboardAndPointerListeners() {
        window.addEventListener(
            'keydown',
            (e) => {
                if (!state.inPlayer || isEditableTarget(e.target)) return;

                if (e.key === 'Escape') {
                    if (state.popoverOpen) {
                        e.preventDefault();
                        e.stopPropagation();
                        closeStandalonePopover();
                        return;
                    }
                    if (state.menuMode === 'secondary' && lastDockedMenuEl) {
                        state.menuMode = 'primary';
                        setTimeout(schedulePlayerUiSync, 40);
                    }
                }

                if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    const key = e.key.toLowerCase();
                    if (key === 's') {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleStandalonePopover();
                    } else if (key === 'v') {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleSecondaryVisibility();
                    } else if (key === '[') {
                        e.preventDefault();
                        e.stopPropagation();
                        adjustSecondaryDelay(-0.25);
                    } else if (key === ']') {
                        e.preventDefault();
                        e.stopPropagation();
                        adjustSecondaryDelay(0.25);
                    }
                }
            },
            true
        );

        document.addEventListener('pointerdown', (e) => {
            if (!state.popoverOpen || !popoverEl) return;
            const target = e.target;
            if (target instanceof Node && !popoverEl.contains(target)) {
                closeStandalonePopover();
            }
        });
    }

    // =========================================================================
    // 12. Bootstrap
    // =========================================================================

    function bootstrap() {
        loadLocalSettingsSync();
        injectPluginStyles();
        installDockCaptureShield();
        setupSubtitleFetchSniffer();
        setupMpvIpcListener();
        setupKeyboardAndPointerListeners();
        setupHistoryAndNavigationHooks();

        handleRouteChange();
        setTimeout(handleRouteChange, 400);
        setTimeout(handleRouteChange, 1500);

        initSettingsAsync();

        logInfo('Dual Subtitles v1.1.11 initialized (Alt+S menu, Alt+V toggle, Alt+[/] delay).');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
    } else {
        bootstrap();
    }
})();
