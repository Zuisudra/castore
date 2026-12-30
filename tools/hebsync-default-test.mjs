#!/usr/bin/env node
// Reproducible end-to-end verification for CastOre v1.1 HebSync default + version-matched ranking
// Covers: Desktop, Android TV/Mobile (dxbi-tv.js pickSubtitles), and LG webOS (Chromium 68 bridge).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const devPluginPath = "/workspace/castore-dev/release/dxbicastore.plugin.js";
const pluginPath = fs.existsSync(devPluginPath) ? devPluginPath : path.join(repoRoot, "dxbi.plugin.js");
const tvJsPath = path.join(repoRoot, "tv/app/src/main/assets/dxbi-tv.js");

const pluginSrc = fs.readFileSync(pluginPath, "utf8");
const tvSrc = fs.readFileSync(tvJsPath, "utf8");

// Extract castoreHebSyncEngine IIFE from built plugin
const engineStart = pluginSrc.indexOf("(function castoreHebSyncEngine()");
assert.ok(engineStart !== -1, "castoreHebSyncEngine must exist in built plugin");
const engineEnd = pluginSrc.indexOf("  // --- Bundled Module: CastOre Suggestions", engineStart);
assert.ok(engineEnd !== -1, "castoreHebSyncEngine end marker must exist");
const engineCode = pluginSrc.slice(engineStart, engineEnd);

// Verify DEFAULTS.subtitlesStart is "stremio" (not "off")
assert.ok(pluginSrc.includes('subtitlesStart: "stremio"'), 'DEFAULTS.subtitlesStart must be "stremio"');
assert.ok(!pluginSrc.includes('subtitlesStart: "off",'), 'DEFAULTS.subtitlesStart must not be "off"');

function makeSandbox(fetchImpl) {
  const storageMap = new Map();
  const localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k),
    _map: storageMap,
  };
  const win = {
    fetch: fetchImpl,
    localStorage,
    setTimeout: () => 0, // prevent auto-timer during unit test; we invoke ensureDefault directly
    Headers,
    Response,
  };
  const ctx = vm.createContext({
    window: win,
    localStorage,
    fetch: (...args) => win.fetch(...args),
    setTimeout: (fn, ms) => (ms > 1000 ? 0 : setTimeout(fn, ms)),
    Headers,
    Response,
    Promise,
    Date,
    Object,
    Array,
    String,
    RegExp,
    JSON,
    console,
  });
  vm.runInContext(engineCode, ctx);
  return { win, localStorage, heb: win.__castoreHebSync };
}

function makeMockCore(initialAddons, initialSettings) {
  const state = {
    addons: initialAddons.map((a) => ({ ...a })),
    settings: { ...initialSettings },
  };
  return {
    state,
    async getState(key) {
      if (key === "ctx") return { profile: { addons: state.addons, settings: state.settings } };
      return null;
    },
    async dispatch({ action, args }) {
      if (action !== "Ctx") return;
      if (args.action === "InstallAddon") {
        state.addons.push(args.args);
      } else if (args.action === "UninstallAddon") {
        const idx = state.addons.findIndex((a) => a.transportUrl === args.args.transportUrl);
        if (idx !== -1) state.addons.splice(idx, 1);
      } else if (args.action === "UpdateSettings") {
        state.settings = { ...args.args };
      }
    },
  };
}

const HEBSYNC_MANIFEST = { id: "org.hebsync", name: "HebSync", resources: ["subtitles"], types: ["movie", "series"] };
const OPENSUBS_ADDON = { transportUrl: "https://opensubtitles-v3.strem.io/manifest.json", manifest: { id: "org.stremio.opensubtitlesv3", name: "OpenSubtitles v3", resources: ["subtitles"] }, flags: { official: true, protected: false } };
const KTUVIT_ADDON = { transportUrl: "https://4b139a4b7f94-ktuvit-stremio.baby-beamup.club/manifest.json", manifest: { id: "ktuvit", name: "Ktuvit", resources: ["subtitles"] }, flags: { official: false, protected: false } };
const CINEMETA_ADDON = { transportUrl: "https://v3-cinemeta.strem.io/manifest.json", manifest: { id: "com.linvo.cinemeta", name: "Cinemeta", resources: ["catalog", "meta"] }, flags: { official: true, protected: true } };

// ---- Test 1: Fresh install (Desktop / LG webOS / Android) ----
{
  const mockFetch = async (url) => {
    if (String(url).includes("hebsync.vago.co.il/manifest.json")) {
      return new Response(JSON.stringify(HEBSYNC_MANIFEST), { status: 200 });
    }
    throw new Error("Unexpected fetch: " + url);
  };
  const { localStorage, heb } = makeSandbox(mockFetch);
  const mockCore = makeMockCore([CINEMETA_ADDON, OPENSUBS_ADDON, KTUVIT_ADDON], { subtitlesLanguage: "eng", secondarySubtitlesLanguage: null });
  const cfg = { subtitlesStart: "stremio" };

  const res = await heb.ensureDefault({ core: mockCore, fetch: mockFetch, storage: localStorage, settings: cfg, maxWaitMs: 1000, pollMs: 10 });
  assert.equal(res.status, "ok");
  assert.equal(res.installedHebSync, true);
  assert.equal(res.reordered, 2);
  assert.equal(res.updatedLang, true);

  const urls = mockCore.state.addons.map((a) => a.transportUrl);
  const hebPos = urls.findIndex((u) => u.includes("hebsync"));
  const ktPos = urls.findIndex((u) => u.includes("ktuvit"));
  const osPos = urls.findIndex((u) => u.includes("opensubtitles"));
  assert.ok(hebPos !== -1 && hebPos < ktPos && ktPos < osPos, `Expected HebSync < Ktuvit < OpenSubtitles, got: ${urls.join(", ")}`);
  assert.equal(mockCore.state.settings.subtitlesLanguage, "heb");
  assert.equal(mockCore.state.settings.secondarySubtitlesLanguage, "eng");
  assert.equal(localStorage.getItem("castore.subPriority.v2"), "1");
  console.log("[PASS] Test 1: Fresh install auto-installs HebSync, orders HebSync > Ktuvit > OpenSubtitles, sets heb/eng");
}

// ---- Test 2: Existing v1.0.0 user upgrade migration (castore.subPriority.v1="1", subtitlesStart="off", subtitlesLanguage=null) ----
{
  const savedApi = {};
  const mockApi = { saveSetting: async (k, v) => { savedApi[k] = v; } };
  const mockFetch = async () => new Response(JSON.stringify(HEBSYNC_MANIFEST), { status: 200 });
  const { localStorage, heb } = makeSandbox(mockFetch);
  localStorage.setItem("castore.subPriority.v1", "1");
  localStorage.setItem("castore.defaultsApplied.v1", "1");

  const mockCore = makeMockCore(
    [CINEMETA_ADDON, OPENSUBS_ADDON, KTUVIT_ADDON, { transportUrl: "https://hebsync.vago.co.il/manifest.json", manifest: HEBSYNC_MANIFEST }],
    { subtitlesLanguage: null, secondarySubtitlesLanguage: null }
  );
  const cfg = { subtitlesStart: "off" };

  const res = await heb.ensureDefault({ core: mockCore, fetch: mockFetch, storage: localStorage, settings: cfg, api: mockApi, maxWaitMs: 1000, pollMs: 10 });
  assert.equal(res.status, "ok");
  assert.equal(res.migratedStart, true);
  assert.equal(cfg.subtitlesStart, "stremio");
  assert.equal(savedApi.subtitlesStart, "stremio");
  assert.equal(mockCore.state.settings.subtitlesLanguage, "heb");

  const urls = mockCore.state.addons.map((a) => a.transportUrl);
  assert.ok(urls.indexOf("https://hebsync.vago.co.il/manifest.json") < urls.indexOf(OPENSUBS_ADDON.transportUrl));
  assert.ok(urls.indexOf("https://hebsync.vago.co.il/manifest.json") < urls.indexOf(KTUVIT_ADDON.transportUrl));

  // Second run must be a no-op so user's manual overrides are respected
  mockCore.state.settings.subtitlesLanguage = "spa";
  const res2 = await heb.ensureDefault({ core: mockCore, fetch: mockFetch, storage: localStorage, settings: cfg, api: mockApi, maxWaitMs: 1000, pollMs: 10 });
  assert.equal(res2.status, "already-migrated");
  assert.equal(mockCore.state.settings.subtitlesLanguage, "spa");
  console.log("[PASS] Test 2: v1.0 upgrade migration runs once, fixes subtitlesStart=off & addon order, preserves later user overrides");
}

// ---- Test 3: Network failure during HebSync install does NOT set v2 flag ----
{
  const failingFetch = async () => new Response("err", { status: 503 });
  const { localStorage, heb } = makeSandbox(failingFetch);
  const mockCore = makeMockCore([CINEMETA_ADDON, OPENSUBS_ADDON], { subtitlesLanguage: "eng" });
  const res = await heb.ensureDefault({ core: mockCore, fetch: failingFetch, storage: localStorage, settings: { subtitlesStart: "stremio" }, maxWaitMs: 1000, pollMs: 10 });
  assert.equal(res.status, "hebsync-fetch-failed");
  assert.equal(localStorage.getItem("castore.subPriority.v2"), null);
  console.log("[PASS] Test 3: Failed HebSync install does not set migration flag (retries cleanly next launch)");
}

// ---- Test 4: HebSync fetch ranker (version-matched > neutral > auto-synced) ----
{
  const rawSubs = [
    { id: "hebsync-os-1", lang: "heb", label: "🔧 מסונכרן אוטומטית · Movie.1080p", url: "https://hebsync.vago.co.il/fix/0000000000000000/0/os/1.srt" },
    { id: "hebsync-w-2", lang: "heb", label: "Movie.1080p.BluRay", url: "https://hebsync.vago.co.il/sub/w/2.srt" },
    { id: "hebsync-k-3", lang: "heb", label: "✅ מותאם גרסה · Movie.1080p.BluRay-SPARKS", url: "https://hebsync.vago.co.il/sub/k/3.srt" },
    { id: "hebsync-os-4", lang: "heb", label: "סנכרון אוטומטי · Movie.720p", url: "https://hebsync.vago.co.il/fix/0000000000000000/0/os/4.srt" },
    { id: "hebsync-k-5", lang: "heb", label: "🎯 מותאם גרסה · Movie.1080p.WEB-DL", url: "https://hebsync.vago.co.il/sub/k/5.srt" },
  ];
  const baseFetch = async () => new Response(JSON.stringify({ subtitles: rawSubs }), { status: 200, headers: { "content-type": "application/json" } });
  const { win } = makeSandbox(baseFetch);

  const response = await win.fetch("https://hebsync.vago.co.il/subtitles/movie/tt0111161.json");
  const json = await response.json();
  assert.deepEqual(
    json.subtitles.map((s) => s.id),
    ["hebsync-k-3", "hebsync-k-5", "hebsync-w-2", "hebsync-os-1", "hebsync-os-4"]
  );
  console.log("[PASS] Test 4: HebSync fetch ranker orders version-matched > neutral > auto-synced (stable within tier)");
}

// ---- Test 5: Android TV / Mobile dxbi-tv.js pickSubtitles prefers HebSync (version-matched) over OpenSubtitles & Ktuvit ----
{
  const fnStart = tvSrc.indexOf("function castoreSubtitlePriority(");
  const fnEnd = tvSrc.indexOf("async function streamingServerUp()", fnStart);
  assert.ok(fnStart !== -1 && fnEnd !== -1, "castoreSubtitlePriority and pickSubtitles must exist in dxbi-tv.js");
  const snippet = tvSrc.slice(fnStart, fnEnd);
  const helperCtx = vm.createContext({
    profileSettings: async () => ({ subtitlesLanguage: "heb" }),
    sameLanguage: (a, b) => String(a).toLowerCase() === String(b).toLowerCase(),
    subtitleLabel: (l) => (l === "heb" ? "Hebrew" : "English"),
  });
  vm.runInContext(snippet + "; this.pickSubtitles = pickSubtitles;", helperCtx);

  const picked = await helperCtx.pickSubtitles([
    { url: "https://opensubtitles-v3.strem.io/sub/1.srt", lang: "heb", label: "OpenSubtitles" },
    { url: "https://ktuvit.club/sub/2.srt", lang: "heb", label: "Ktuvit" },
    { url: "https://hebsync.vago.co.il/fix/0000000000000000/0/os/3.srt", lang: "heb", label: "🔧 מסונכרן אוטומטית" },
    { url: "https://hebsync.vago.co.il/sub/k/4.srt", lang: "heb", label: "✅ מותאם גרסה" },
    { url: "https://opensubtitles-v3.strem.io/sub/5.srt", lang: "eng", label: "English" },
  ], "heb");

  assert.equal(picked[0].url, "https://hebsync.vago.co.il/sub/k/4.srt", "First picked subtitle must be HebSync version-matched");
  assert.equal(picked[0].start, true, "First picked Hebrew subtitle must have start=true");
  assert.equal(picked[1].url, "https://hebsync.vago.co.il/fix/0000000000000000/0/os/3.srt", "Second must be HebSync auto-sync");
  assert.equal(picked[2].url, "https://ktuvit.club/sub/2.srt", "Third must be Ktuvit");
  console.log("[PASS] Test 5: Android TV/Mobile pickSubtitles auto-selects HebSync version-matched first (start=true)");
}

console.log("\nALL 5 HEBSYNC DEFAULT & RANKING TESTS PASSED!");
