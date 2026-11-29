#!/usr/bin/env node
// Synthetic check for nareshagrawal.com, run by .github/workflows/uptime.yml (hourly, and
// after every CI / Deploy run on main).
// Usage: node scripts/uptime-probe.mjs <uptime.json>
//
// A check passes when the page returns 200 within the timeout AND the HTML contains the
// pre-rendered content marker (so a blank or wrong page counts as down). Each check gets
// up to 3 attempts to ride out a single transient network error on the runner itself.

import { readFile, writeFile, appendFile } from "node:fs/promises";
import { recordCheck } from "../src/lib/uptime.js";

const file = process.argv[2] ?? "uptime.json";
const TARGET = process.env.UPTIME_TARGET ?? "https://nareshagrawal.com/";
const MARKER = process.env.UPTIME_MARKER ?? "Naresh Agrawal";
const TIMEOUT_MS = 10_000;

async function attempt() {
  const started = performance.now();
  try {
    const res = await fetch(`${TARGET}?probe=${Date.now()}`, {
      headers: { "User-Agent": "nareshagrawal.com-uptime-probe" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = await res.text();
    const ms = performance.now() - started;
    const ok = res.status === 200 && body.includes(MARKER);
    return { ok, ms, status: res.status, reason: ok ? "" : res.status === 200 ? "content marker missing" : `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, ms: performance.now() - started, status: 0, reason: err.name === "TimeoutError" ? "timeout" : err.message };
  }
}

let result;
for (let i = 1; i <= 3; i += 1) {
  result = await attempt();
  if (result.ok) break;
  console.warn(`attempt ${i} failed: ${result.reason}`);
  if (i < 3) await new Promise((r) => setTimeout(r, 5000));
}

let data = {};
try {
  data = JSON.parse(await readFile(file, "utf8"));
} catch {
  console.log("no previous uptime data; starting fresh");
}

const at = new Date().toISOString();
data = recordCheck(data, { at, target: TARGET, ok: result.ok, ms: result.ms, status: result.status });
await writeFile(file, JSON.stringify(data) + "\n");

console.log(`${at} ${TARGET} ${result.ok ? "UP" : "DOWN"} status=${result.status} ${Math.round(result.ms)}ms ${result.reason}`);
if (process.env.GITHUB_OUTPUT) {
  // One line, bounded: a newline in an error message would otherwise start a new output.
  const reason = String(result.reason).replace(/\s+/g, " ").trim().slice(0, 200);
  await appendFile(process.env.GITHUB_OUTPUT, `ok=${result.ok}\nreason=${reason}\n`);
}
