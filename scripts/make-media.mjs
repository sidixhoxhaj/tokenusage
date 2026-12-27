#!/usr/bin/env node
// Records the videos, screenshots and social image in docs/media from sample data. Never use real logs.
//
//   python3 scripts/make-demo-logs.py /tmp/demo-home
//   HOME=/tmp/demo-home cargo run -p tokenusage-core --bin tokenusage-cli -- --json --offline --cases > /tmp/demo.json
//   python3 scripts/make-demo-logs.py --add-history /tmp/demo.json
//   python3 scripts/make-demo-logs.py --add-sync /tmp/demo.json
//   npm run dev                                 # in another terminal
//   npm install --no-save playwright-core       # not a dependency of the app
//   node scripts/make-media.mjs /tmp/demo.json  # add names to make only some: tour sessions insights shots
//
// Needs Google Chrome and ffmpeg. APP_URL overrides http://localhost:1420.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "docs", "media");
const app = process.env.APP_URL ?? "http://localhost:1420";
const [input, ...only] = process.argv.slice(2);
if (!input) throw new Error("Usage: node scripts/make-media.mjs <demo.json> [tour] [sessions] [insights] [shots]");
const wanted = (name) => !only.length || only.includes(name);
mkdirSync(out, { recursive: true });

const logo = `data:image/png;base64,${readFileSync(join(root, "src-tauri/icons/icon.png")).toString("base64")}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- sample data ----

/** Neutral project names, some usage today, and sample insights (the demo logs trigger none). */
function sampleData() {
  let text = readFileSync(input, "utf8");
  for (const [a, b] of [["itv-iptv", "mobile-app"], ["homeservers", "home-lab"], ["boosq", "storefront"], ["/Users/sidi/", "/Users/me/"]]) {
    text = text.replaceAll(a, b);
  }
  const d = JSON.parse(text);
  // Only the generator's accounts: stops a dataset made from real logs.
  const known = new Set(["me@personal.dev", "me@company.com", "codex", ""]);
  const odd = d.records.find((r) => !known.has(r.account));
  if (odd) throw new Error("This doesn't look like data from make-demo-logs.py. Never record real usage.");

  const now = Math.floor(Date.now() / 1000);
  const hour = Math.floor(now / 3600) * 3600;
  const midnight = new Date().setHours(0, 0, 0, 0) / 1000;
  const mine = d.records.filter((r) => r.machine === d.machine);
  if (!mine.some((r) => r.hour >= midnight)) {
    // Copy the last day with a normal amount of usage onto this morning.
    const day = (r) => Math.floor(r.hour / 86400);
    const totals = new Map();
    for (const r of mine) totals.set(day(r), (totals.get(day(r)) ?? 0) + r.tokens.cache_read);
    const pick = [...totals].filter(([, t]) => t > 8e6).sort((a, b) => b[0] - a[0])[0]?.[0];
    const from = mine.filter((r) => day(r) === pick);
    const ids = new Map([...new Set(from.map((r) => r.session_id))].map((id) => [id, id.split("").reverse().join("").replace(/^(.{12})-(.{4})-(.{4})-(.{4})-(.{8})$/, "$5-$4-$3-$2-$1")]));
    for (const r of from) d.records.push({ ...r, session_id: ids.get(r.session_id), hour: Math.max(midnight, hour - 3600) });
    for (const s of d.sessions.filter((s) => s.machine === d.machine && ids.has(s.session_id))) {
      d.sessions.push({ ...s, session_id: ids.get(s.session_id), start: Math.max(midnight, now - 5400), end: now - 600 });
    }
  }

  const at = (days) => now - days * 86400;
  const c = (label, count, tokens, when = 0) => ({ label, count, tokens, at: when });
  const insight = (kind, project, share, count, amount, model, cases) =>
    ({ machine: d.machine, tool: "claude-code", kind, project, share, count, amount, model, cases });
  d.insights = [
    insight("long-session", "payroll-web", 6.8, 14, 0, "", [c("Export to CSV", 1, 412000, at(2)), c("Speed up the build", 1, 356000, at(5)), c("Look into slow queries", 1, 298000, at(9))]),
    insight("huge-output", "storefront", 4.1, 23, 18400, "", [c("npm test", 11, 31000), c("cargo build", 7, 22000), c("git diff", 5, 16500)]),
    insight("agents-on-big-model", "design-system", 3.2, 19, 0, "Opus", [c("Explore", 12, 0), c("general-purpose", 7, 0)]),
    insight("break-return", "payroll-web", 2.4, 9, 0, "", [c("Plan the next release", 1, 184000, at(3)), c("Fix flaky tests", 1, 152000, at(6))]),
    insight("instructions-long", "storefront", 1.3, 1, 418, "", [c("Deployment", 96, 0), c("Code style", 74, 0)]),
    insight("repeated-reads", "fitness-app", 0.7, 17, 6, "", [c("src/App.tsx", 7, 0), c("src/api.ts", 5, 0)]),
  ];
  return JSON.stringify(d);
}

// ---- the stage: a caption above the app window, on 1920 × 1080 ----

const APP = { w: 1280, h: 800 };
const SCALE = 1.1;
const WIN = { x: (1920 - APP.w * SCALE) / 2, y: 158 };

const stage = `<!doctype html><meta charset="utf-8"><title>stage</title><style>
  * { box-sizing: border-box; margin: 0 }
  body { width: 1920px; height: 1080px; overflow: hidden; background: linear-gradient(160deg, #0b1f3d, #0058c9); font-family: -apple-system, "SF Pro Display", "Segoe UI", sans-serif; color: #fff }
  #cap { position: absolute; inset: 0 0 auto; height: 158px; display: grid; place-content: center; text-align: center; gap: 6px; transition: opacity .3s }
  #cap b { font-size: 46px; font-weight: 650; letter-spacing: -.6px }
  #cap span { font-size: 26px; color: #cde2ff }
  #win { position: absolute; left: ${WIN.x}px; top: ${WIN.y}px; width: ${APP.w}px; height: ${APP.h}px; transform: scale(${SCALE}); transform-origin: 0 0; border-radius: 12px; overflow: hidden; box-shadow: 0 24px 70px rgb(0 0 0 / .45) }
  iframe { width: 100%; height: 100%; border: 0; background: #f5f5f7 }
  .light { position: absolute; top: 19px; width: 12px; height: 12px; border-radius: 50% }
  #cur { pointer-events: none; position: absolute; left: 0; top: 0; width: 34px; z-index: 5; filter: drop-shadow(0 2px 3px rgb(0 0 0 / .4)) }
  #cur svg { display: block; transition: transform .12s; transform-origin: 4px 3px }
  #cur.down svg { transform: scale(.82) }
  #sample { position: absolute; right: 28px; bottom: 14px; font-size: 18px; color: #cde2ff; z-index: 4 }
  #card { position: absolute; inset: 0; z-index: 9; display: grid; place-content: center; justify-items: center; text-align: center; gap: 22px; background: linear-gradient(160deg, #0b1f3d, #0058c9); transition: opacity .5s }
  #card img { width: 180px } #card b { font-size: 84px; letter-spacing: -2px } #card span { font-size: 36px; color: #cde2ff; max-width: 1300px; line-height: 1.4; white-space: pre-line }
  .off { opacity: 0; pointer-events: none }
</style>
<div id="cap" class="off"><b></b><span></span></div>
<div id="win"><iframe src="/?platform=macos"></iframe>
  <i class="light" style="left:20px;background:#ff5f57"></i><i class="light" style="left:40px;background:#febc2e"></i><i class="light" style="left:60px;background:#28c840"></i></div>
<div id="cur"><svg viewBox="0 0 24 24"><path d="M4 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.4z" fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
<div id="sample">Sample data</div>
<div id="card"><img src="${logo}" alt=""><b></b><span></span></div>`;

const data = sampleData();
const browser = await chromium.launch({ channel: "chrome" });

async function newPage(viewport, deviceScaleFactor = 1) {
  const context = await browser.newContext({ viewport, deviceScaleFactor, locale: "en-US", colorScheme: "light" });
  const page = await context.newPage();
  page.on("pageerror", (e) => { console.error("Page error:", e.message); process.exitCode = 1; });
  await page.route("**/demo.json", (r) => r.fulfill({ contentType: "application/json", body: data }));
  await page.route("**/__stage", (r) => r.fulfill({ contentType: "text/html", body: stage }));
  return page;
}

/** Records one video. `play` gets the helpers that drive the app like a person would. */
async function film(name, intro, play) {
  const page = await newPage({ width: 1920, height: 1080 });
  await page.goto(`${app}/__stage`);
  const ui = page.frameLocator("iframe");
  await ui.locator(".stats").waitFor();
  const card = (title, sub) => page.evaluate(([t, s]) => {
    const el = document.getElementById("card");
    el.querySelector("b").textContent = t;
    el.querySelector("span").textContent = s;
    el.classList.remove("off");
  }, [title, sub]);
  await card(...intro);
  await sleep(800);

  const frames = mkdtempSync(join(tmpdir(), "tokenusage-film-"));
  const times = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Page.screencastFrame", ({ data: jpg, metadata, sessionId }) => {
    writeFileSync(join(frames, `${times.length}.jpg`), Buffer.from(jpg, "base64"));
    times.push(metadata.timestamp);
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95, maxWidth: 1920, maxHeight: 1080 });

  let at = { x: 1000, y: 640 };
  const put = (p) => Promise.all([
    page.mouse.move(p.x, p.y),
    page.evaluate(({ x, y }) => { document.getElementById("cur").style.transform = `translate(${x - 6}px, ${y - 4}px)`; }, p),
  ]);
  await put(at);
  const go = async (to, ms = 750) => {
    const from = at, start = Date.now();
    for (let k = 0; k < 1;) {
      k = Math.min(1, (Date.now() - start) / ms);
      const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      await put({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
      await sleep(8);
    }
    at = to;
  };
  // Positions come from inside the frame: Playwright's own boxes ignore its scale.
  const boxOf = async (target) => {
    const r = await target.evaluate((el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    return { x: WIN.x + r.x * SCALE, y: WIN.y + r.y * SCALE, w: r.w * SCALE, h: r.h * SCALE };
  };
  const point = async (target, dx = 0.5, dy = 0.5) => {
    const box = await boxOf(target);
    await go({ x: box.x + box.w * dx, y: box.y + box.h * dy });
  };
  const h = {
    ui, page, sleep, point,
    /** Points beside something: an offset in stage pixels from its middle. */
    async beside(target, dx, dy) {
      const box = await boxOf(target);
      await go({ x: box.x + box.w / 2 + dx, y: box.y + box.h / 2 + dy });
    },
    async click(target, dx, dy) {
      await point(target, dx, dy);
      await sleep(150);
      await page.evaluate(() => document.getElementById("cur").classList.add("down"));
      await page.mouse.down();
      await sleep(90);
      await page.mouse.up();
      await page.evaluate(() => document.getElementById("cur").classList.remove("down"));
      await sleep(500);
    },
    async say(title, sub = "") {
      await page.evaluate(() => document.getElementById("cap").classList.add("off"));
      await sleep(280);
      await page.evaluate(([t, s]) => {
        const el = document.getElementById("cap");
        el.querySelector("b").textContent = t;
        el.querySelector("span").textContent = s;
        el.classList.remove("off");
      }, [title, sub]);
    },
    async scroll(dy, ms = 900) {
      const steps = Math.round(ms / 16);
      for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await sleep(14); }
      await sleep(250);
    },
    /** Scrolls until something sits 300 px below the top of the app window. */
    async reveal(target) {
      const y = await target.evaluate((el) => el.getBoundingClientRect().y);
      await h.scroll(y - 300, 1300);
    },
    nav: (label) => h.click(ui.locator(".sb-item", { hasText: label })),
  };

  await sleep(2600);
  await page.evaluate(() => document.getElementById("card").classList.add("off"));
  await sleep(500);
  await play(h);
  await card("Token Usage", "Free for macOS, Windows and Linux\ngithub.com/sidixhoxhaj/tokenusage");
  await sleep(3200);
  // One more frame, so the last card keeps its time.
  await page.evaluate(() => { document.getElementById("card").style.paddingBottom = "1px"; });
  await sleep(200);
  await cdp.send("Page.stopScreencast");
  await page.context().close();

  const list = times.map((t, i) => `file '${i}.jpg'\nduration ${Math.max(0.001, (times[i + 1] ?? t + 0.1) - t).toFixed(4)}`);
  writeFileSync(join(frames, "list.txt"), list.join("\n"));
  const mp4 = join(out, `${name}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-i", join(frames, "list.txt"),
    "-vf", "fps=30,scale=1920:1080:out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "24",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", mp4]);
  rmSync(frames, { recursive: true });
  console.log(`${name}.mp4: ${(times.at(-1) - times[0]).toFixed(1)} s, ${times.length} frames`);
}

// ---- the videos ----

if (wanted("tour")) await film("tour", ["Token Usage", "See where your Claude Code and Codex tokens go"], async (h) => {
  const { ui, say, sleep, point, click, nav } = h;
  await say("All your usage in one place", "Claude Code and Codex, read from the logs already on your computer");
  await point(ui.locator(".stats .ui-stat").first());
  await sleep(1300);
  await point(ui.locator(".stats .ui-stat").nth(1));
  await sleep(1300);
  await say("Know how close you are to your limits", "5-hour and weekly, for every account");
  await point(ui.getByText("This week").nth(1), 0.9, 2.2);
  await sleep(3000);

  await nav("Activity");
  await say("See when you work", "By hour, by day, over the whole year");
  await h.beside(ui.locator(".sb-item", { hasText: "Activity" }), 560, 40);
  await sleep(2400);
  await h.reveal(ui.locator(".sessions-list"));
  await say("Find what uses the most", "Models, sessions, tools, MCP servers and skills");
  await sleep(2600);
  await click(ui.locator(".sessions-list li").first());
  await say("Open a session for the details", "Tokens by kind, what it would cost on the API, and a command to resume it");
  await sleep(4200);
  await h.page.keyboard.press("Escape");
  await sleep(500);

  await nav("Insights");
  await say("Learn how to use fewer tokens", "Fixed rules, no AI, and nothing leaves your computer");
  await sleep(2000);
  await click(ui.locator(".ins-row").nth(1));
  await sleep(3400);
  await h.page.keyboard.press("Escape");
  await sleep(400);

  await nav("Projects");
  await say("Every project has its own page", "Models, accounts, sessions and tokens per day");
  await sleep(1500);
  await click(ui.locator(".tile").first());
  await sleep(3400);
});

if (wanted("sessions")) await film("sessions", ["Find your biggest sessions", "Claude Code and Codex, in one list"], async (h) => {
  const { ui, say, sleep, click, nav } = h;
  await nav("Activity");
  await say("Open Activity and go to Top sessions");
  await h.beside(ui.locator(".sb-item", { hasText: "Activity" }), 560, 40);
  await h.reveal(ui.locator(".sessions-list"));
  await sleep(700);
  await click(ui.getByRole("button", { name: /next.*top sessions/i }));
  await sleep(500);
  await click(ui.locator(".view-all button"));
  await say("Every session, newest first", "Filter by tool, project, account, model or device");
  await sleep(2600);
  await click(ui.getByRole("button", { name: "Tokens", exact: true }));
  await say("Sort by tokens", "The biggest sessions come first");
  await sleep(2400);
  await click(ui.getByPlaceholder("Search"));
  await say("Search by name, project or branch");
  await h.page.keyboard.type("payroll", { delay: 110 });
  await sleep(2200);
  await click(ui.locator(".sessions-table tbody tr button").first());
  await say("See what it used and pick it up again", "Copy the resume command and paste it in a terminal");
  await sleep(4600);
});

if (wanted("insights")) await film("insights", ["Use fewer tokens", "Insights from your own logs"], async (h) => {
  const { ui, say, sleep, point, click, scroll, nav } = h;
  await nav("Insights");
  await say("Habits that cost tokens, from your last 30 days", "Each one shows about how much of your usage it took");
  await point(ui.locator(".ins-tile").first());
  await sleep(3000);
  await click(ui.locator(".ins-tile").nth(1));
  await say("Pick a group to focus on");
  await sleep(2200);
  await click(ui.locator(".ins-row").first());
  await say("Why it happens, where, and what to do", "Copy the fix and use it right away");
  await sleep(4600);
  await h.page.keyboard.press("Escape");
  await sleep(400);
  await click(ui.locator(".ins-tile").nth(1));
  await h.beside(ui.locator(".ins-tile").nth(1), 100, 300);
  await scroll(700, 1000);
  await say("See if you'll reach your weekly limit", "And which days were unusual");
  await sleep(4000);
});

// ---- screenshots and the social image ----

if (wanted("shots")) {
  const page = await newPage({ width: 1280, height: 800 }, 1.5);
  const shot = async (name) => { await sleep(900); await page.screenshot({ path: join(out, `${name}.png`) }); };
  const nav = (label) => page.locator(".sb-item", { hasText: label }).click();
  await page.goto(`${app}/?platform=macos`);
  await page.locator(".stats").waitFor();
  await shot("overview");
  await nav("Activity");
  await shot("activity");
  await page.getByRole("button", { name: /next.*top sessions/i }).click();
  await page.locator(".view-all button").click();
  await shot("sessions-list");
  await page.locator(".sessions-table tbody tr button").first().click();
  await shot("session-details");
  await page.keyboard.press("Escape");
  await nav("Insights");
  await shot("insights-page");
  await nav("Projects");
  await shot("projects");
  await page.locator(".tile").first().click();
  await shot("project-details");
  await page.context().close();

  const social = await newPage({ width: 1280, height: 640 });
  const pic = `data:image/png;base64,${readFileSync(join(out, "overview.png")).toString("base64")}`;
  await social.setContent(`<style>*{box-sizing:border-box;margin:0}body{width:1280px;height:640px;overflow:hidden;background:linear-gradient(160deg,#0b1f3d,#0058c9);font-family:-apple-system,"Segoe UI",sans-serif;color:#fff}
    div{position:absolute;left:64px;top:0;bottom:0;width:470px;display:grid;align-content:center;gap:20px}div img{width:92px}b{font-size:58px;letter-spacing:-1.5px}span{font-size:29px;line-height:1.35;color:#cde2ff}
    body>img{position:absolute;left:580px;top:80px;width:960px;border-radius:12px;box-shadow:0 20px 60px rgb(0 0 0/.45)}</style>
    <div><img src="${logo}"><b>Token Usage</b><span>See where your Claude Code and Codex tokens go. macOS, Windows and Linux.</span></div><img src="${pic}">`);
  await sleep(400);
  await social.screenshot({ path: join(out, "social-preview.png") });
  await social.context().close();
  console.log("screenshots and social-preview.png written");
}

await browser.close();

// The README's moving picture: the tour at twice the speed, without its title cards.
if (wanted("tour")) {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "3.6", "-t", "41.5", "-i", join(out, "tour.mp4"), "-filter_complex",
    "setpts=PTS/2,fps=8,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle", join(out, "tour.gif")]);
  console.log("tour.gif written");
}
