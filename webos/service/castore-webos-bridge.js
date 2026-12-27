/* CastOre LG webOS Bridge — StremioEnhancedAPI localStorage shim + TV Remote & Back-button support */
(function () {
  'use strict';
  if (window.__castoreWebosBridge) return;
  window.__castoreWebosBridge = true;

  var STORAGE_KEY = 'castore.webos.settings.v1';
  var listeners = [];

  function loadAll() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveAll(obj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  // Provide StremioEnhancedAPI shim so dxbicastore.plugin.js persists settings cleanly on webOS
  if (typeof window.StremioEnhancedAPI === 'undefined') {
    window.StremioEnhancedAPI = {
      registerSettings: function () { return Promise.resolve(); },
      clearRegisteredSettings: function () { return Promise.resolve(); },
      getSetting: function (key) {
        var all = loadAll();
        return Promise.resolve(Object.prototype.hasOwnProperty.call(all, key) ? all[key] : null);
      },
      saveSetting: function (key, value) {
        var all = loadAll();
        all[key] = value;
        saveAll(all);
        for (var i = 0; i < listeners.length; i++) {
          try { listeners[i](all); } catch (_) {}
        }
        return Promise.resolve();
      },
      onSettingsSaved: function (cb) {
        if (typeof cb === 'function') listeners.push(cb);
      },
      deviceUtcOffset: function () {
        return -new Date().getTimezoneOffset();
      },
      showAlert: function (msg) {
        try { console.info('[CastOre]', msg); } catch (_) {}
        return Promise.resolve(0);
      },
      showPrompt: function (_msg, def) {
        return Promise.resolve(def || '');
      },
      launchExternalPlayer: function () {
        return Promise.resolve({ success: false, error: 'External players are not available on LG webOS' });
      }
    };
  }

  // Point Stremio Web to the local embedded streaming server
  window.__STREMIO_SERVER_URL__ = 'http://127.0.0.1:11470/';

  // Unregister any service workers that could interfere with local 127.0.0.1:8080 serving
  if ('serviceWorker' in navigator) {
    try {
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        for (var i = 0; i < regs.length; i++) regs[i].unregister();
      }).catch(function () {});
    } catch (_) {}
  }

  // LG webOS Magic Remote / Standard Remote key handling
  window.addEventListener('keydown', function (e) {
    var code = e.keyCode || e.which;

    // 461 = LG webOS Back button
    if (code === 461) {
      e.preventDefault();
      var hash = location.hash || '#/';
      // First dispatch Escape so any open modal / CastOre wizard / overlay can close gracefully
      var esc = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true });
      document.dispatchEvent(esc);
      if (hash && hash !== '#/' && hash !== '#') {
        window.history.back();
      } else if (window.webOS && typeof window.webOS.platformBack === 'function') {
        window.webOS.platformBack();
      }
      return;
    }

    // Hardware media playback keys on LG remote
    var video = document.querySelector('video');
    if (!video) return;
    if (code === 415) { // Play
      e.preventDefault();
      try { video.play(); } catch (_) {}
    } else if (code === 19) { // Pause
      e.preventDefault();
      try { video.pause(); } catch (_) {}
    } else if (code === 413) { // Stop
      e.preventDefault();
      try { video.pause(); } catch (_) {}
      window.history.back();
    } else if (code === 412) { // Rewind
      e.preventDefault();
      try { video.currentTime = Math.max(0, video.currentTime - 15); } catch (_) {}
    } else if (code === 417) { // FastForward
      e.preventDefault();
      try { video.currentTime = Math.min(video.duration || video.currentTime + 15, video.currentTime + 15); } catch (_) {}
    }
  }, true);
})();
