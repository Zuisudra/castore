/* CastOre LG webOS Codec Detection & Stream Compatibility Filter (webOS-only, Chromium 68 compatible) */
(function () {
  'use strict';
  if (window.__castoreWebosCodecs) return;

  // Guard: run only on LG webOS (or when explicitly loaded by the webOS bundle)
  var isWebOS = Boolean(
    window.__castoreWebosBridge ||
    window.webOS ||
    window.PalmSystem ||
    /Web0S|webOS|LG Browser|NetCast/i.test(navigator.userAgent || '')
  );
  if (!isWebOS) return;

  var CACHE_KEY = 'castore.webos.codecs.v1';
  var TOGGLE_KEY = 'castore.webos.codecFilter.enabled';
  var CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

  var CODEC_PROBES = [
    { id: 'h264', kind: 'video', mime: 'video/mp4; codecs="avc1.640028"', width: 1920, height: 1080, bitrate: 10000000, framerate: 30 },
    { id: 'hevcMain', kind: 'video', mime: 'video/mp4; codecs="hvc1.1.6.L120.90"', altMime: 'video/mp4; codecs="hev1.1.6.L120.90"', width: 3840, height: 2160, bitrate: 15000000, framerate: 30 },
    { id: 'hevcMain10', kind: 'video', mime: 'video/mp4; codecs="hvc1.2.4.L150.90"', altMime: 'video/mp4; codecs="hev1.2.4.L150.90"', width: 3840, height: 2160, bitrate: 20000000, framerate: 30 },
    { id: 'vp9', kind: 'video', mime: 'video/webm; codecs="vp09.00.41.08"', altMime: 'video/webm; codecs="vp9"', width: 1920, height: 1080, bitrate: 8000000, framerate: 30 },
    { id: 'av1', kind: 'video', mime: 'video/mp4; codecs="av01.0.08M.08"', width: 1920, height: 1080, bitrate: 8000000, framerate: 30 },
    { id: 'aac', kind: 'audio', mime: 'audio/mp4; codecs="mp4a.40.2"', channels: '2', bitrate: 192000, samplerate: 48000 },
    { id: 'ac3', kind: 'audio', mime: 'audio/mp4; codecs="ac-3"', channels: '6', bitrate: 448000, samplerate: 48000 },
    { id: 'eac3', kind: 'audio', mime: 'audio/mp4; codecs="ec-3"', channels: '6', bitrate: 640000, samplerate: 48000 },
    { id: 'dts', kind: 'audio', mime: 'audio/mp4; codecs="dtsc"', altMime: 'audio/mp4; codecs="dts+"', channels: '6', bitrate: 1509000, samplerate: 48000 },
    { id: 'opus', kind: 'audio', mime: 'audio/webm; codecs="opus"', channels: '2', bitrate: 128000, samplerate: 48000 }
  ];

  var cachedCaps = null;

  function isFilterEnabled() {
    try {
      var val = localStorage.getItem(TOGGLE_KEY);
      if (val === '0' || val === 'false') return false;
      return true;
    } catch (_) {
      return true;
    }
  }

  function setFilterEnabled(enabled) {
    try {
      localStorage.setItem(TOGGLE_KEY, enabled ? '1' : '0');
    } catch (_) {}
    applyStreamFilter();
  }

  function probeSingleCodec(spec, videoEl) {
    function canPlayFallback(mime) {
      if (!videoEl || typeof videoEl.canPlayType !== 'function') return false;
      try {
        var r = videoEl.canPlayType(mime);
        return r === 'probably' || r === 'maybe';
      } catch (_) {
        return false;
      }
    }

    function tryMediaCapabilities(mime) {
      if (!navigator.mediaCapabilities || typeof navigator.mediaCapabilities.decodingInfo !== 'function') {
        return Promise.resolve(null);
      }
      var cfg = { type: 'file' };
      if (spec.kind === 'video') {
        cfg.video = {
          contentType: mime,
          width: spec.width,
          height: spec.height,
          bitrate: spec.bitrate,
          framerate: spec.framerate
        };
      } else {
        cfg.audio = {
          contentType: mime,
          channels: spec.channels,
          bitrate: spec.bitrate,
          samplerate: spec.samplerate
        };
      }
      return navigator.mediaCapabilities.decodingInfo(cfg).then(function (info) {
        return Boolean(info && info.supported);
      }).catch(function () {
        return null;
      });
    }

    return tryMediaCapabilities(spec.mime).then(function (primary) {
      if (primary === true) return true;
      if (primary === false && !spec.altMime) return false;
      if (spec.altMime) {
        return tryMediaCapabilities(spec.altMime).then(function (alt) {
          if (alt === true) return true;
          if (alt === false && primary === false) return false;
          return canPlayFallback(spec.mime) || canPlayFallback(spec.altMime);
        });
      }
      return canPlayFallback(spec.mime);
    });
  }

  function probeAllCodecs(forceRefresh) {
    if (!forceRefresh && cachedCaps) return Promise.resolve(cachedCaps);
    if (!forceRefresh) {
      try {
        var raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.ua === (navigator.userAgent || '') && parsed.ts && (Date.now() - parsed.ts < CACHE_TTL_MS) && parsed.caps) {
            cachedCaps = parsed.caps;
            return Promise.resolve(cachedCaps);
          }
        }
      } catch (_) {}
    }

    var videoEl = null;
    try { videoEl = document.createElement('video'); } catch (_) {}

    var tasks = [];
    for (var i = 0; i < CODEC_PROBES.length; i++) {
      (function (spec) {
        tasks.push(probeSingleCodec(spec, videoEl).then(function (ok) {
          return { id: spec.id, ok: Boolean(ok) };
        }));
      })(CODEC_PROBES[i]);
    }

    return Promise.all(tasks).then(function (results) {
      var caps = {};
      for (var j = 0; j < results.length; j++) {
        caps[results[j].id] = results[j].ok;
      }
      cachedCaps = caps;
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          ua: navigator.userAgent || '',
          ts: Date.now(),
          caps: caps
        }));
      } catch (_) {}
      return caps;
    });
  }

  function detectUnsupportedReasons(text, caps) {
    if (!text || !caps) return [];
    var t = String(text);
    var reasons = [];
    if (/\bav1\b/i.test(t) && caps.av1 === false) {
      reasons.push('AV1');
    }
    if (/\b(?:10[\s-]?bit|main10|hi10p)\b/i.test(t) && caps.hevcMain10 === false) {
      reasons.push('10-bit HEVC');
    } else if (/\b(?:x\.?265|h\.?265|hevc)\b/i.test(t) && caps.hevcMain === false) {
      reasons.push('HEVC/x265');
    }
    if (/\b(?:dts(?:[\s.-]?hd|[\s.-]?ma|[\s.-]?x)?)\b/i.test(t) && caps.dts === false) {
      reasons.push('DTS');
    }
    if (/\btruehd\b/i.test(t) && caps.eac3 === false) {
      reasons.push('TrueHD');
    }
    if (/\batmos\b/i.test(t) && caps.eac3 === false && caps.ac3 === false) {
      reasons.push('Atmos');
    }
    return reasons;
  }

  function injectStyles() {
    if (document.getElementById('castore-webos-codecs-css')) return;
    var style = document.createElement('style');
    style.id = 'castore-webos-codecs-css';
    style.textContent = [
      '.co-webos-stream-list { display: flex; flex-direction: column; }',
      '.co-webos-unsupported { opacity: 0.48 !important; order: 99 !important; filter: saturate(0.55); transition: opacity 0.18s ease; }',
      '.co-webos-unsupported:hover, .co-webos-unsupported:focus, .co-webos-unsupported:focus-visible { opacity: 0.88 !important; }',
      '.co-webos-codec-badge { display: inline-block; margin-inline-start: 8px; padding: 2px 7px; border-radius: 6px; font-size: 11px; font-weight: 700; background: rgba(220, 38, 38, 0.22); border: 1px solid rgba(248, 113, 113, 0.45); color: #FCA5A5; vertical-align: middle; }',
      '.co-webos-codec-card { margin-top: 16px; padding: 14px 16px; border-radius: 14px; background: rgba(12, 20, 38, 0.65); border: 1px solid rgba(255, 255, 255, 0.14); color: #D4DAE6; direction: rtl; text-align: right; }',
      '.co-webos-codec-row { display: flex; align-items: center; justify-content: space-between; }',
      '.co-webos-codec-btn { padding: 8px 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.08); color: #FFFFFF; font-weight: 700; cursor: pointer; }',
      '.co-webos-codec-btn.is-on { background: var(--co-grad, linear-gradient(135deg, #B91C1C 0%, #DC2626 42%, #EA580C 78%, #F59E0B 100%)); border-color: rgba(245, 158, 11, 0.5); }',
      '.co-webos-codec-btn:focus { outline: 2px solid #F59E0B; outline-offset: 2px; }',
      '.co-webos-codec-summary { margin-top: 8px; font-size: 12px; color: rgba(196, 206, 222, 0.72); direction: ltr; text-align: left; }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function applyStreamFilter() {
    if (!cachedCaps) return;
    var enabled = isFilterEnabled();
    var containers = document.querySelectorAll('[class*="streams-list-container"], section[class*="streams-"] [class*="list-"]');
    for (var c = 0; c < containers.length; c++) {
      var list = containers[c];
      var items = list.querySelectorAll('[class*="stream-container"], a[class*="stream-"]');
      if (!items.length) continue;

      if (!enabled) {
        for (var r = 0; r < items.length; r++) {
          items[r].classList.remove('co-webos-unsupported');
          items[r].removeAttribute('data-co-unsupported');
          var oldB = items[r].querySelector('.co-webos-codec-badge');
          if (oldB) oldB.remove();
        }
        continue;
      }

      var evaluated = [];
      var supportedCount = 0;
      for (var i = 0; i < items.length; i++) {
        var el = items[i];
        var hint = el.getAttribute('data-co-stream-hint') || el.getAttribute('title') || '';
        var text = (el.textContent || '') + ' ' + hint;
        var reasons = detectUnsupportedReasons(text, cachedCaps);
        if (reasons.length === 0) supportedCount++;
        evaluated.push({ el: el, reasons: reasons });
      }

      // Safety invariant: NEVER hide or dim every stream if 0 streams are supported
      var allowDim = supportedCount > 0;
      if (allowDim) list.classList.add('co-webos-stream-list');

      for (var k = 0; k < evaluated.length; k++) {
        var entry = evaluated[k];
        var badge = entry.el.querySelector('.co-webos-codec-badge');
        if (allowDim && entry.reasons.length > 0) {
          entry.el.classList.add('co-webos-unsupported');
          entry.el.setAttribute('data-co-unsupported', entry.reasons.join(','));
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'co-webos-codec-badge';
            entry.el.appendChild(badge);
          }
          badge.textContent = 'לא נתמך ב-LG: ' + entry.reasons.join(' / ');
        } else {
          entry.el.classList.remove('co-webos-unsupported');
          entry.el.removeAttribute('data-co-unsupported');
          if (badge) badge.remove();
        }
      }
    }
  }

  function mountSettingsToggle() {
    if (!/^#\/settings\/dxbi(?:[/?]|$)/.test(location.hash || '')) return;
    var page = document.querySelector('.dxs-page');
    if (!page || page.querySelector('.co-webos-codec-card')) return;
    var card = document.createElement('div');
    card.className = 'co-webos-codec-card';
    var enabled = isFilterEnabled();
    var capsSummary = cachedCaps
      ? Object.keys(cachedCaps).map(function (k) { return k + ':' + (cachedCaps[k] ? 'OK' : 'NO'); }).join(' · ')
      : 'probing…';
    card.innerHTML =
      '<div class="co-webos-codec-row">' +
        '<div><strong>סינון קודקים ל-LG webOS</strong><div style="font-size:12px;color:rgba(196,206,222,0.75);margin-top:3px;">עמעום והורדה לסוף של סטרימים עם קודקים שהטלוויזיה לא תומכת בהם (לעולם לא מסתיר את כל הסטרימים).</div></div>' +
        '<button type="button" class="co-webos-codec-btn ' + (enabled ? 'is-on' : '') + '">' + (enabled ? 'פעיל' : 'כבוי') + '</button>' +
      '</div>' +
      '<div class="co-webos-codec-summary">' + capsSummary + '</div>';
    var btn = card.querySelector('.co-webos-codec-btn');
    btn.addEventListener('click', function () {
      var next = !isFilterEnabled();
      setFilterEnabled(next);
      btn.className = 'co-webos-codec-btn ' + (next ? 'is-on' : '');
      btn.textContent = next ? 'פעיל' : 'כבוי';
    });
    page.appendChild(card);
  }

  injectStyles();
  probeAllCodecs(false).then(function () {
    applyStreamFilter();
  });

  if (typeof MutationObserver !== 'undefined') {
    var filterTimer = null;
    var mo = new MutationObserver(function () {
      if (filterTimer) return;
      filterTimer = setTimeout(function () {
        filterTimer = null;
        applyStreamFilter();
        mountSettingsToggle();
      }, 220);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  window.addEventListener('hashchange', function () {
    setTimeout(function () {
      applyStreamFilter();
      mountSettingsToggle();
    }, 250);
  });

  window.__castoreWebosCodecs = {
    CODEC_PROBES: CODEC_PROBES,
    probeAllCodecs: probeAllCodecs,
    detectUnsupportedReasons: detectUnsupportedReasons,
    isFilterEnabled: isFilterEnabled,
    setFilterEnabled: setFilterEnabled,
    applyStreamFilter: applyStreamFilter,
    getCapabilities: function () { return cachedCaps; }
  };
})();
