#!/usr/bin/env node
// Bakes the rendered page into dist/index.html so content is in the HTML itself:
// readable without JavaScript, visible to every crawler and link-preview bot, and
// painted before the JS bundle runs. The client then hydrates it (src/main.jsx).
//
// Runs after `vite build` (client) and `vite build --ssr` (server bundle in dist-ssr/).

import { readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const indexPath = `${root}dist/index.html`;
const ssrDir = `${root}dist-ssr`;

const { render } = await import(pathToFileURL(`${ssrDir}/entry-server.js`).href);
const html = render();
if (!html.includes("<h1")) throw new Error("prerender: rendered HTML has no <h1>; refusing to ship it");

const template = await readFile(indexPath, "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error(`prerender: ${marker} not found in dist/index.html`);

await writeFile(indexPath, template.replace(marker, `<div id="root">${html}</div>`));
await rm(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${(html.length / 1024).toFixed(1)} KiB of HTML into dist/index.html`);
