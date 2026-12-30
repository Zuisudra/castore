#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.resolve(__dirname, "../webos/service/castore-webos-codecs.js"), "utf8");

function runEnv(decodingFn, canPlayFn) {
  const store = new Map();
  const ls = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const doc = {
    head: { appendChild: () => {} },
    documentElement: { appendChild: () => {} },
    getElementById: () => null,
    createElement: (tag) => {
      if (tag === "video") return { canPlayType: canPlayFn };
      return { id: "", textContent: "", className: "", innerHTML: "", querySelector: () => null, appendChild: () => {}, addEventListener: () => {} };
    },
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  const win = {
    __castoreWebosBridge: true,
    localStorage: ls,
    addEventListener: () => {},
  };
  const ctx = vm.createContext({
    window: win,
    document: doc,
    navigator: {
      userAgent: "Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/68.0",
      mediaCapabilities: decodingFn ? { decodingInfo: decodingFn } : undefined,
    },
    localStorage: ls,
    location: { hash: "#/" },
    setTimeout: () => 0,
    Promise, Date, Object, Array, String, RegExp, JSON, Boolean, console,
  });
  vm.runInContext(src, ctx);
  return { codecs: win.__castoreWebosCodecs, store };
}

// Test 1: MediaCapabilities.decodingInfo probes all 10 codecs and caches them
{
  const { codecs, store } = runEnv(async (cfg) => {
    const ct = (cfg.video && cfg.video.contentType) || (cfg.audio && cfg.audio.contentType) || "";
    const ok = /avc1|mp4a|ac-3|ec-3|vp09|opus/.test(ct); // simulate LG TV without AV1, HEVC Main10, or DTS
    return { supported: ok };
  }, () => "");
  const caps = await codecs.probeAllCodecs(true);
  assert.equal(caps.h264, true);
  assert.equal(caps.hevcMain, false);
  assert.equal(caps.hevcMain10, false);
  assert.equal(caps.av1, false);
  assert.equal(caps.dts, false);
  assert.equal(caps.aac, true);
  assert.equal(caps.ac3, true);
  assert.equal(caps.eac3, true);
  assert.equal(caps.vp9, true);
  assert.equal(caps.opus, true);
  assert.ok(store.has("castore.webos.codecs.v1"), "capabilities must be cached in localStorage");

  assert.equal(codecs.detectUnsupportedReasons("Movie 1080p x264 AAC", caps).length, 0);
  assert.ok(codecs.detectUnsupportedReasons("Movie 4K x265 10bit DTS-HD MA", caps).includes("10-bit HEVC"));
  assert.ok(codecs.detectUnsupportedReasons("Movie 4K x265 10bit DTS-HD MA", caps).includes("DTS"));
  assert.ok(codecs.detectUnsupportedReasons("Movie 1080p AV1", caps).includes("AV1"));

  codecs.setFilterEnabled(false);
  assert.equal(codecs.isFilterEnabled(), false);
  codecs.setFilterEnabled(true);
  assert.equal(codecs.isFilterEnabled(), true);
  console.log("[PASS] webos-codecs Test 1: MediaCapabilities probing, caching, detection, and toggle");
}

// Test 2: Fallback to video.canPlayType when MediaCapabilities is absent (older Chromium 68)
{
  const { codecs } = runEnv(null, (mime) => (/avc1|mp4a/.test(mime) ? "probably" : ""));
  const caps = await codecs.probeAllCodecs(true);
  assert.equal(caps.h264, true);
  assert.equal(caps.aac, true);
  assert.equal(caps.av1, false);
  assert.equal(caps.dts, false);
  console.log("[PASS] webos-codecs Test 2: video.canPlayType fallback works without MediaCapabilities");
}

console.log("ALL WEBOS CODECS TESTS PASSED!");
