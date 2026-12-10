// Repeatable browser scenarios (headless Chrome + mocked SpeechRecognition / speechSynthesis / getUserMedia).
// Usage: BASE=http://localhost:8765/index.html node tests/e2e.mjs      (or BASE=https://dejeon56-source.github.io/reading-grader/)
import { chromium } from "playwright-core";
import { build } from "esbuild";
const BASE = process.env.BASE || "http://localhost:8765/index.html";
await build({ entryPoints: ["src/App.tsx"], bundle: true, platform: "node", format: "cjs", outfile: "/tmp/rg-logic.cjs", jsx: "automatic", logLevel: "error", define: { "process.env.NODE_ENV": '"production"' } });
const { createRequire } = await import("module");
const M = createRequire(import.meta.url)("/tmp/rg-logic.cjs");
const PASSAGES = M.PASSAGES;
const words = (i) => PASSAGES[i].text.split(/\s+/).filter(Boolean);

const MOCK = `
(() => {
  window.__recs = []; window.__spoken = []; window.__gum = 0; window.__active = null;
  class FakeSR { constructor(){ window.__recs.push(this); } start(){ if (window.__startThrows) throw new Error("InvalidStateError"); this.started = true; window.__active = this; }
    stop(){ this.started = false; setTimeout(() => this.onend && this.onend(), 10); } abort(){ this.started = false; setTimeout(() => this.onend && this.onend(), 10); } }
  if (!window.__noSR) { window.webkitSpeechRecognition = FakeSR; window.SpeechRecognition = FakeSR; } else { window.webkitSpeechRecognition = undefined; window.SpeechRecognition = undefined; }
  window.__say = (text) => { const r = window.__active; if (!r || !r.started) return false; r.onresult({ results: [Object.assign([{ transcript: text }], { isFinal: false })] }); return true; };
  window.__endRec = () => { const r = window.__active; if (r && r.started) { r.started = false; r.onend && r.onend(); } };
  window.__errRec = (code) => { const r = window.__active; if (!r) return; r.onerror && r.onerror({ error: code }); r.started = false; r.onend && r.onend(); };
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speaking: false, pending: false, cancel(){}, resume(){}, speak(u){ window.__spoken.push(u.text); } } });
  window.SpeechSynthesisUtterance = function(t){ this.text = t; };
  const md = navigator.mediaDevices || {};
  try { Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => { window.__gum++; if (window.__gumDeny) throw new Error("NotAllowedError"); return { getTracks: () => [{ stop(){} }] }; } } }); } catch (e) {}
})();`;

let pass = 0, fail = 0; const failures = [];
const check = (name, cond, info = "") => { if (cond) { pass++; console.log("  ok  ", name); } else { fail++; failures.push(name + " " + info); console.log("  FAIL", name, info); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.w || 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`[${opts.tag || ""}] console: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`[${opts.tag || ""}] pageerror: ${e.message}`));
  await page.addInitScript(opts.noSR ? "window.__noSR = true;" + MOCK : MOCK);
  return { ctx, page };
}
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const click = async (page, name) => { await btn(page, name).first().click({ timeout: 4000 }); await sleep(120); };
const has = async (page, name) => (await btn(page, name).count()) > 0;
const body = (page) => page.evaluate(() => document.body.innerText);
const noOverflow = async (page, label) => { const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })); check(`no horizontal overflow @390px: ${label}`, o.sw <= o.iw + 1, JSON.stringify(o)); };
const signIn = async (page, name) => { await page.getByLabel("Your name").fill(name); await click(page, "Sign in"); };
const answers = (idx, right = true) => PASSAGES[idx].questions.map((q) => (right ? q.a : (q.a + 1) % q.options.length));
async function answerQuestions(page, idx, right = true) {
  const a = answers(idx, right);
  for (let qi = 0; qi < 5; qi++) {
    const q = PASSAGES[idx].questions[qi];
    await page.getByRole("button", { name: q.options[a[qi]], exact: true }).first().click();
  }
  await click(page, "Submit answers");
}
async function habits(page) {
  await btn(page, "Sometimes").nth(0).click(); await btn(page, "A few times").first().click(); await btn(page, "Sometimes").nth(1).click(); await btn(page, "A few words at a time").first().click();
  await click(page, "Start the test");
}
const cursorD = (page) => page.evaluate(() => { const e = document.querySelector("[data-cur='1']"); return e ? parseInt(e.getAttribute("data-d"), 10) : -1; });
const say = (page, t) => page.evaluate((t) => window.__say(t), t);
async function readAloudAll(page, idx, mutate = (w) => w) {
  if (await has(page, "Read aloud")) await click(page, "Read aloud");
  await click(page, "Start reading aloud");
  const w = mutate(words(idx));
  await say(page, w.join(" "));
  await sleep(2800); // auto-finish near the end (~2.2s)
}

// =============== S1: sign-in, profiles, persistence, backup ===============
console.log("S1 sign-in / profiles / backup");
{
  const { page, ctx } = await newPage({ tag: "S1" });
  await page.goto(BASE); await sleep(300);
  check("loads sign-in", (await body(page)).includes("Sign in"));
  await noOverflow(page, "sign-in");
  await signIn(page, "Dejeon"); check("dashboard after sign-in", (await body(page)).includes("Welcome, Dejeon"));
  await noOverflow(page, "dashboard");
  await click(page, "Sign out"); check("sign out -> sign-in", (await body(page)).includes("Continue as Dejeon"));
  await signIn(page, "Jessica"); check("second profile", (await body(page)).includes("Welcome, Jessica"));
  await click(page, "Sign out"); await click(page, "Continue as Dejeon"); check("switch back via Continue as", (await body(page)).includes("Welcome, Dejeon"));
  await click(page, "Sign out");
  for (const nm of ["constructor", "__proto__", "toString"]) { await signIn(page, nm); check(`odd name '${nm}' does not crash`, (await body(page)).includes(`Welcome, ${nm}`)); await click(page, "Sign out"); }
  await page.reload(); await sleep(300);
  check("profiles persist across reload", (await body(page)).includes("Continue as Dejeon") && (await body(page)).includes("Continue as Jessica"));
  await click(page, "Continue as Dejeon"); await click(page, "Save or move your progress");
  const code = await page.locator(".code pre").innerText();
  check("backup code is JSON for this profile", JSON.parse(code).name === "Dejeon");
  await page.getByLabel("Restore from a backup code").fill("{not json"); await click(page, "Restore");
  check("bad backup code rejected", (await body(page)).includes("didn't work"));
  await page.getByLabel("Restore from a backup code").fill(JSON.stringify({ name: "X", tests: [{ id: "1", date: "d", attempts: [{ idx: 99 }], habits: {} }] })); await click(page, "Restore");
  check("malformed backup (bad passage index) rejected", (await body(page)).includes("didn't work"));
  await page.getByLabel("Restore from a backup code").fill(JSON.stringify({ name: "Restored Rita", tests: [], vocab: {}, practice: [] })); await click(page, "Restore");
  check("valid backup restores", (await body(page)).includes("Restored 0 tests for Restored Rita"));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1); check("no overflow with backup open", sw);
  await ctx.close();
}

// =============== S2: mic check paths ===============
console.log("S2 mic check");
{
  const { page, ctx } = await newPage({ tag: "S2" });
  await page.goto(BASE); await sleep(300);
  await click(page, "Test microphone"); await sleep(100);
  await say(page, "testing one two three"); await sleep(3200);
  check("mic test success message", (await body(page)).includes("Microphone and speech recognition are working"));
  await click(page, "Test microphone"); await sleep(100);
  await page.evaluate(() => window.__errRec("not-allowed")); await sleep(200);
  check("mic test not-allowed shows iPhone steps", (await body(page)).includes("Settings → Apps → Safari → Microphone"));
  await click(page, "Test microphone"); await sleep(100);
  await page.evaluate(() => window.__errRec("service-not-allowed")); await sleep(200);
  check("mic test service-not-allowed mentions Siri/Dictation", /Siri|Dictation/.test(await body(page)));
  await click(page, "Test microphone"); await sleep(7600);
  check("mic test silence message", (await body(page)).includes("didn't hear any words"));
  await ctx.close();
  const b = await newPage({ tag: "S2b", noSR: true });
  await b.page.goto(BASE); await sleep(300);
  await click(b.page, "Test microphone"); await sleep(300);
  check("no SR: explains and checks mic only", /no speech recognition|doesn't support/.test(await body(b.page)));
  check("no SR: getUserMedia fallback called", (await b.page.evaluate(() => window.__gum)) === 1);
  await b.ctx.close();
}

// =============== S3: full aloud test with a mid-passage pause, review and resume ===============
console.log("S3 aloud test: mid-passage pause -> review -> resume at exact word -> finish -> questions");
let S3page;
{
  const { page, ctx } = await newPage({ tag: "S3" });
  S3page = page;
  await page.goto(BASE); await sleep(300);
  await signIn(page, "Dejeon"); await click(page, "Take the reading test");
  await habits(page); await noOverflow(page, "test intro");
  await click(page, "Read aloud"); await noOverflow(page, "read-aloud idle");
  await click(page, "Start reading aloud");
  const W = words(2);
  const mut = (arr) => arr.map((t, i) => (i === 5 ? "banana" : t)).filter((_, i) => i !== 12);
  const first = mut(W).slice(0, 90);
  const tFirst = Date.now();
  await say(page, first.join(" ")); await sleep(350);
  let txt = await body(page);
  const marks = await page.evaluate(() => [...document.querySelectorAll("[data-d] sup")].map((s) => s.textContent));
  check("live flags: a misread × and a skipped –", marks.includes("×") && marks.includes("–"), JSON.stringify(marks));
  const c1 = await cursorD(page);
  check("cursor advanced mid-passage", c1 > 70 && c1 < 100, String(c1));
  // iOS-style recognition ending early must NOT end the passage
  for (let k = 0; k < 3; k++) { await page.evaluate(() => window.__endRec()); await sleep(350); }
  txt = await body(page);
  check("recognition onend mid-passage restarts silently (still listening)", txt.includes("Listening") && !txt.includes("Answer from memory") && !txt.includes("Reading scored"));
  check("recognizer was restarted", (await page.evaluate(() => window.__recs.length)) >= 4);
  // new session after restart continues the reading
  await say(page, mut(W).slice(90, 96).join(" ")); const tLast1 = Date.now(); await sleep(300);
  const c1b = await cursorD(page);
  check("restart continues from the same spot", c1b > c1 && c1b < c1 + 12, `${c1}->${c1b}`);
  // mid-passage silence >6s: pauses, never finishes
  await sleep(6600);
  txt = await body(page);
  check("6s mid-passage silence -> Paused at saved word", txt.includes("Paused at word") && !txt.includes("Answer from memory") && !txt.includes("Reading scored"), txt.slice(0, 200));
  check("Continue reading from here button shown", await has(page, "Continue reading from here"));
  await page.screenshot({ path: "/tmp/rg-paused-390.png" });
  const cPaused = await cursorD(page);
  check("cursor preserved while paused", cPaused === c1b, `${c1b} vs ${cPaused}`);
  // tap a flagged word -> inline review (no navigation away)
  await page.locator("[data-d][role=button]").first().click(); await sleep(200);
  txt = await body(page);
  check("tapping a flagged word opens the inline review", txt.includes("Fix your mistakes so far"));
  await click(page, "Hear it");
  check("tap-to-rehear speaks the word", (await page.evaluate(() => window.__spoken.length)) > 0);
  const phrase = await page.evaluate(() => { const d = [...document.querySelectorAll("div")].find((x) => x.textContent.trim() === "Re-read this part out loud:"); return d ? d.nextElementSibling.textContent.trim() : ""; });
  await click(page, "Re-read"); await sleep(150);
  await say(page, "wrong wrong wrong"); await sleep(2200);
  check("wrong re-read is not accepted", /Heard/.test(await body(page)) && !(await body(page)).includes("Fixed. Nice work"));
  await click(page, "Re-read again").catch(async () => { await click(page, "Re-read"); }); await sleep(150);
  await say(page, phrase); await sleep(2200);
  check("correct re-read checked as Fixed", (await body(page)).includes("Fixed. Nice work"), phrase);
  await click(page, "Close review");
  check("still paused after review, same cursor", (await cursorD(page)) === cPaused && !(await body(page)).includes("Answer from memory"));
  await click(page, "Continue reading from here"); const tResume = Date.now(); await sleep(250);
  txt = await body(page);
  check("resume shows 'Continue reading from here' state", txt.includes("Continue reading from here"));
  const cResume = await cursorD(page);
  check("resumes at the exact saved word", cResume === cPaused, `${cPaused} vs ${cResume}`);
  // read the rest from the saved word to the end (new session, re-aligned from the saved index)
  const rest = mut(W).slice(96);
  await say(page, rest.join(" ")); const tRest = Date.now(); await sleep(1000);
  check("progress continues to the end", (await body(page)).includes("Finishing"));
  await sleep(2400);
  txt = await body(page);
  check("auto-finish near the end -> mistake review", txt.includes("Reading scored") && txt.includes("Now fix your mistakes"), txt.slice(0, 160));
  check("pre-pause fix carried into the final review", /Fixed [1-9] of/.test(txt), txt.match(/Fixed \d+ of \d+/)?.[0]);
  check("questions not shown until review continues", !txt.includes("Answer from memory"));
  await noOverflow(page, "end review");
  await click(page, "Continue");
  check("questions after review", (await body(page)).includes("Answer from memory"));
  await noOverflow(page, "questions");
  await answerQuestions(page, 2, true);
  check("next passage is harder (adaptive up)", (await body(page)).includes("Passage 2: The Hidden Cost of Sleep Debt"));
  // Passage 2: perfect read, then Done button near the end finishes at once; auto-finish for no flags -> straight to questions
  await readAloudAll(page, 3);
  check("clean read goes straight to questions", (await body(page)).includes("Answer from memory"));
  await answerQuestions(page, 3, true);
  check("pass again -> level 11 passage", (await body(page)).includes("The Road That Remade America"));
  // Passage 3: Done pressed mid-passage must ask for confirmation
  if (await has(page, "Read aloud")) await click(page, "Read aloud");
  await click(page, "Start reading aloud");
  await say(page, words(4).slice(0, 80).join(" ")); await sleep(300);
  await click(page, "Done");
  txt = await body(page);
  check("Done mid-passage asks for confirmation (no questions yet)", txt.includes("If you finish now, the rest counts as skipped") && !txt.includes("Answer from memory"));
  await click(page, "Continue reading from here"); await sleep(200);
  check("keep reading after Done prompt", (await body(page)).includes("Continue reading from here"));
  await say(page, words(4).slice(80, 120).join(" ")); await sleep(300);
  await click(page, "Done"); await click(page, "I'm finished with this passage"); await sleep(300);
  txt = await body(page);
  check("confirming finish scores the passage (rest skipped)", txt.includes("Reading scored") && /didn't reach|skipped/.test(txt), txt.slice(0, 200));
  await click(page, "Continue");
  await answerQuestions(page, 4, false);
  await sleep(300);
  txt = await body(page);
  check("results screen after pass-fail boundary", txt.includes("Your scores") && txt.includes("Your problems and fixes"), txt.slice(0, 200));
  const store = await page.evaluate(() => JSON.parse(localStorage.getItem("reading-grader-v1")));
  const att = store.profiles["dejeon"].tests[0].attempts[0];
  const expected = (tLast1 - tFirst) / 1000 + 5.8 + (tRest - tResume) / 1000; // reading + the 5.8s silence before auto-pause; review/pause time excluded
  const wall = (tRest - tFirst) / 1000;
  check("time paused / in review is not counted in reading time", att.oral && Math.abs(att.oral.seconds - expected) < 2.2 && att.oral.seconds < wall - 5, `oral.seconds=${att.oral && att.oral.seconds} expected~${expected.toFixed(1)} wall=${wall.toFixed(1)}`);
  check("first attempt kept its misread + skip flags with fixed status", att.oral.flags.some((f) => f.type === "misread") && att.oral.flags.some((f) => f.fixed));
  await ctx.close().catch(() => {});
}

// =============== S3b: results, fix plan, drills (separate fresh session with a seeded profile) ===============
console.log("S3b results / fix plan / drills");
{
  const { page, ctx } = await newPage({ tag: "S3b" });
  await page.goto(BASE); await sleep(300);
  await signIn(page, "Tester"); await click(page, "Take the reading test"); await habits(page);
  // silent path for speed: Read silently -> Done reading -> tap words -> questions
  await click(page, "Read silently"); await sleep(1200); await click(page, "Done reading");
  check("silent: timer stops and shows wpm", /words per minute/.test(await body(page)));
  await page.locator("span[role=button]").nth(3).click(); await page.locator("span[role=button]").nth(9).click();
  check("silent: tapping words marks them", (await body(page)).includes("2 words marked"));
  await click(page, "Go to questions"); await answerQuestions(page, 2, true);   // pass g7
  await click(page, "Read silently"); await sleep(400); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 3, true); // pass g9
  await click(page, "Read silently"); await sleep(400); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 4, false); // fail g11 -> done
  await sleep(300);
  let txt = await body(page);
  check("grade shown", /Grade 9/.test(txt), txt.slice(0, 160));
  check("fix plan lists problems with fixes", txt.includes("Your problems and fixes, by impact") && /Impact:/.test(txt));
  check("fast read (<1s) flagged as too fast", /faster than real reading/.test(txt));
  await noOverflow(page, "results");
  await page.screenshot({ path: "/tmp/rg-results-390.png", fullPage: false });
  // Dashboard + chart after a 2nd test
  await click(page, "Dashboard"); await noOverflow(page, "dashboard with test");
  await click(page, "Retest"); await habits(page);
  await click(page, "Read silently"); await sleep(1500); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 2, false);
  await click(page, "Read silently"); await sleep(500); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 1, true);
  await sleep(300);
  await click(page, "Dashboard");
  txt = await body(page);
  check("progress table has 2 tests, chart rendered", (await page.locator("figure.chart svg").count()) === 1 && (await page.locator("tbody tr").count()) === 2);
  await noOverflow(page, "dashboard progress");
  // persistence + reload
  await page.reload(); await sleep(300);
  check("reload restores signed-in profile and tests", (await body(page)).includes("Welcome, Tester") && (await page.locator("tbody tr").count()) === 2);
  // drills
  await click(page, "Practice drills"); await sleep(200);
  txt = await body(page); check("drills page", txt.includes("Practice read-aloud") && txt.includes("Pacing drill") && txt.includes("Word bank flashcards"));
  await noOverflow(page, "drills");
  // pacing drill
  await click(page, "Start"); await sleep(1500);
  check("pacing drill highlights chunk immediately", (await page.locator("[data-cur='1']").count()) >= 1);
  await click(page, "Pause"); await click(page, "Restart");
  // word bank
  await click(page, "Flip"); check("flashcard flips to meaning", /Meaning:|isn't in the built-in list/.test(await body(page)));
  await click(page, "Hear it"); check("flashcard Hear it speaks", (await page.evaluate(() => window.__spoken.length)) > 0);
  const before = await page.evaluate(() => (document.body.innerText.match(/(\d+) words in your bank · (\d+) still learning/) || [])[2]);
  await click(page, "I know it"); await sleep(150);
  const after = await page.evaluate(() => (document.body.innerText.match(/(\d+) words in your bank · (\d+) still learning/) || [])[2]);
  check("'I know it' reduces words still learning (incl. starter cards)", parseInt(after) === parseInt(before) - 1, `${before}->${after}`);
  // main idea drill
  await page.getByLabel("Your one sentence").fill("Trees cool cities"); await click(page, "Compare");
  check("main idea drill shows model answer", (await body(page)).includes("Model answer"));
  await click(page, "Next paragraph");
  // practice read-aloud (perfect read of first paragraph)
  const sel = page.getByLabel("Practice text"); await sel.first().selectOption({ index: 0 });
  await click(page, "Start reading aloud");
  const first = (await page.locator("select").first().inputValue());
  const pt = await page.evaluate(() => [...document.querySelectorAll("[data-d]")].map((e) => e.textContent.replace(/[×–↺‖▶]/g, "").trim()).join(" "));
  await say(page, pt); await sleep(2800);
  check("practice read-aloud scores a run", /This try: \d+% accuracy/.test(await body(page)));
  check("practice runs table recorded", /Try\s+Date\s+Accuracy/.test(await body(page)) || (await page.locator("table").count()) >= 1);
  await ctx.close();
}

// =============== S4: error paths while reading ===============
console.log("S4 error paths");
{
  const { page, ctx } = await newPage({ tag: "S4" });
  await page.goto(BASE); await sleep(300);
  await signIn(page, "Err"); await click(page, "Take the reading test"); await habits(page); await click(page, "Read aloud");
  await click(page, "Start reading aloud"); await sleep(100);
  await page.evaluate(() => window.__errRec("not-allowed")); await sleep(250);
  let txt = await body(page);
  check("mic denied before any speech -> clear instructions + Try again", txt.includes("Settings → Apps → Safari → Microphone") && await has(page, "Try again"));
  await click(page, "Try again"); await sleep(100);
  await say(page, words(2).slice(0, 60).join(" ")); await sleep(300);
  const c = await cursorD(page);
  await page.evaluate(() => window.__errRec("network")); await sleep(300);
  txt = await body(page);
  check("network loss mid-passage pauses and keeps place", txt.includes("Paused at word") && !txt.includes("Answer from memory") && (await cursorD(page)) === c);
  await page.evaluate(() => { window.__startThrows = true; });
  await click(page, "Continue reading from here"); await sleep(300);
  check("resume failure mid-passage pauses again instead of ending", (await body(page)).includes("Paused at word"));
  await page.evaluate(() => { window.__startThrows = false; });
  await click(page, "Continue reading from here"); await sleep(200);
  check("resume works after retry", (await body(page)).includes("Continue reading from here") && (await cursorD(page)) === c);
  await click(page, "Skip read-aloud"); await sleep(200);
  check("skip read-aloud falls back to silent reading", (await body(page)).includes("Timer running"));
  await ctx.close();
}

// =============== S5: no SpeechRecognition => silent fallback ===============
console.log("S5 no speech recognition");
{
  const { page, ctx } = await newPage({ tag: "S5", noSR: true });
  await page.goto(BASE); await sleep(300);
  await signIn(page, "Quiet"); await click(page, "Take the reading test");
  await btn(page, "Sometimes").nth(0).click(); await btn(page, "A few times").first().click(); await btn(page, "Sometimes").nth(1).click(); await btn(page, "A few words at a time").first().click();
  check("habits screen warns about missing speech recognition", (await body(page)).includes("doesn't support"));
  await click(page, "Start the test");
  check("only silent reading offered", !(await has(page, "Read aloud")) && (await has(page, "Read silently")));
  await click(page, "Read silently"); await sleep(300); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 2, true);
  check("adaptive moves on without speech", (await body(page)).includes("Passage 2: The Hidden Cost of Sleep Debt"));
  await click(page, "Read silently"); await sleep(300); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 3, false);
  check("pass then fail next level -> test ends with results (stops at the boundary)", (await body(page)).includes("Your scores") && /Grade 7/.test(await body(page)));
  await ctx.close();
}

// =============== S7: 95% read-aloud gate and adaptive step down ===============
console.log("S7 oral accuracy gate + adaptive down");
{
  const { page, ctx } = await newPage({ tag: "S7" });
  await page.goto(BASE); await sleep(300);
  await signIn(page, "Gate"); await click(page, "Take the reading test"); await habits(page);
  await click(page, "Read aloud"); await click(page, "Start reading aloud");
  const bad = words(2).map((w, i) => (i % 10 === 4 ? "zzqx" : w));
  await say(page, bad.join(" ")); await sleep(3300);
  let txt = await body(page);
  const m = txt.match(/Reading scored: (\d+)% accuracy/);
  check("about 90% accuracy read", m && +m[1] >= 85 && +m[1] < 95, m && m[0]);
  await click(page, "Continue");
  await answerQuestions(page, 2, true);   // 5/5 right but accuracy < 95%
  txt = await body(page);
  check("100% on questions but <95% read-aloud accuracy still fails the level -> easier passage", txt.includes("95% is needed to pass a level") && txt.includes("Passage 2: How Bees Make Honey"), txt.slice(0, 220));
  await ctx.close();
}

// =============== S6: reload mid-test ===============
console.log("S6 reload mid-test");
{
  const { page, ctx } = await newPage({ tag: "S6" });
  await page.goto(BASE); await sleep(300);
  await signIn(page, "Reload"); await click(page, "Take the reading test"); await habits(page);
  await click(page, "Read silently"); await sleep(300); await click(page, "Done reading"); await click(page, "Go to questions"); await answerQuestions(page, 2, true);
  check("on passage 2", (await body(page)).includes("Passage 2"));
  await page.reload(); await sleep(400);
  let txt = await body(page);
  check("reload mid-test: lands on dashboard, no crash", txt.includes("Welcome, Reload"));
  check("reload mid-test: offers to resume at passage 2", await has(page, "Resume your test (passage 2)"));
  await click(page, "Resume your test (passage 2)");
  check("resume returns to passage 2 intro", (await body(page)).includes("Passage 2: The Hidden Cost of Sleep Debt"));
  await ctx.close();
}

await browser.close();
console.log("\nconsole/page errors:", errors.length ? "\n" + errors.join("\n") : "none");
check("no console or page errors", errors.length === 0);
console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("FAILURES:\n" + failures.join("\n"));
process.exit(fail ? 1 : 0);
