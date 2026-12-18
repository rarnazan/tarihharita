import path from "node:path";
const R = process.env.HOME + "/.cache/doorlessai/explainer-video/core/render/";
const { startStaticServer, REPO_ROOT } = await import(R + "server.mjs");
const { launchHeadlessBrowser, resolveTargetUrl } = await import(R + "browser.mjs");
const [html, aspect, out, ...times] = process.argv.slice(2);
const resolved = resolveTargetUrl(html, "", REPO_ROOT);
const srv = await startStaticServer({ rootDir: REPO_ROOT, extraMount: resolved.extraMount });
const browser = await launchHeadlessBrowser();
const P = aspect === "9:16";
const ctx = await browser.newContext({ viewport: { width: P ? 1080 : 1920, height: P ? 1920 : 1080 }, deviceScaleFactor: Number(process.env.DSF||0.5) });
const page = await ctx.newPage();
const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
await page.goto(`${srv.baseUrl}${resolved.urlPath}?aspect=${encodeURIComponent(aspect)}&capture=1${process.env.Q || ""}`, { waitUntil: "networkidle", timeout: 25000 });
await page.waitForFunction(() => window.READY === true, null, { timeout: 12000 }).catch(() => {});
for (const t of times) { await page.evaluate(s => window.seekTo(s), Number(t)); await page.screenshot({ path: `${out}_${t}.png` }); }
console.log(errs.length ? "ERRORS:\n" + errs.join("\n") : "no errors");
await browser.close(); srv.close?.();
process.exit(0);
