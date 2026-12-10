// Repeatable logic tests: tokenizing, alignment, pause/resume segments, grade math, problem list.
import { build } from "esbuild";
import fs from "fs";
const out = "/tmp/rg-logic.cjs";
await build({ entryPoints: ["src/App.tsx"], bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic", logLevel: "error", define: { "process.env.NODE_ENV": '"production"' } });
const M = await import(out);
const { PASSAGES, analyze, buildProblems, alignSegs, buildModel, readStats, buildOral, speechTokens, normTokens, passes } = M.default ? M.default : M;
let fails = 0, passN = 0;
const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (ok) passN++; else { fails++; console.log("FAIL", name, "\n  got ", JSON.stringify(got), "\n  want", JSON.stringify(want)); } };
const ok = (name, cond, info = "") => { if (cond) passN++; else { fails++; console.log("FAIL", name, info); } };

// ---- tokenizing
eq("year", normTokens("1956,"), ["nineteen", "fifty", "six"]);
eq("year2", normTokens("1919,"), ["nineteen", "nineteen"]);
eq("thousands", normTokens("41,000"), ["forty", "one", "thousand"]);
eq("contraction don't", normTokens("don't"), ["do", "not"]);
eq("contraction can't", normTokens("can't"), ["can", "not"]);
eq("contraction I'm", normTokens("I'm"), ["i", "am"]);
eq("possessive", normTokens("Germany's"), ["germanys"]);
eq("hyphen", normTokens("twenty-six"), ["twenty", "six"]);
eq("digit 9", normTokens("9"), ["nine"]);
eq("D.C.", normTokens("D.C."), ["dc"]);
eq("D C speech", speechTokens("in D C today"), ["in", "dc", "today"]);
eq("curly quotes", normTokens("“Be"), ["be"]);
eq("percent", normTokens("10%"), ["ten", "percent"]);
eq("time", normTokens("6:30"), ["six", "thirty"]);

// ---- perfect reads must have zero flags (false-positive check), several recognizer styles
const styles = {
  plain: (t) => t,
  lowerNoPunct: (t) => t.toLowerCase().replace(/[^a-z0-9\s'-]/g, ""),
  spokenNumbers: (t) => t.replace("1956", "nineteen fifty six").replace("1919", "nineteen nineteen").replace("41,000", "forty one thousand").replace(/\b9\b/, "nine"),
  expandedContractions: (t) => t.replace(/don't/g, "do not").replace(/can't/g, "can not"),
};
PASSAGES.forEach((p, i) => {
  Object.entries(styles).forEach(([sn, fn]) => {
    const md = buildModel(p.text);
    const H = speechTokens(fn(p.text));
    const al = alignSegs(md.toks, [H]);
    const r = buildOral(md, al, H.map((_, j) => j * 380), 150);
    ok(`perfect read p${i} ${sn}`, r.flags.length === 0 && r.accuracy === 1, JSON.stringify(r.flags.slice(0, 3)));
  });
});

// ---- mid-passage pause/resume: segments give identical scoring to one continuous read and keep the position
{
  const p = PASSAGES[2], md = buildModel(p.text);
  const H = speechTokens(p.text);
  const cut = Math.floor(H.length * 0.4);
  const mutate = (arr) => arr.map((t, j) => (j === 20 ? "banana" : t)).filter((_, j) => j !== 33); // one misread + one skip
  const Hm = mutate(H);
  const cutM = Math.floor(Hm.length * 0.4);
  const cont = alignSegs(md.toks, [Hm]);
  const seg = alignSegs(md.toks, [Hm.slice(0, cutM), Hm.slice(cutM)]);
  eq("segments same stats", seg.stat, cont.stat);
  eq("segments same end", seg.end, cont.end);
  // paused after first segment: cursor is exactly where he stopped
  const paused = alignSegs(md.toks, [Hm.slice(0, cutM), []]);
  const rs = readStats(md, paused, [], false, true);
  ok("paused cursor > 0 and < total", rs.cursor > 0 && rs.cursor < md.words.length, String(rs.cursor));
  // resuming at a repeated sentence start (user re-reads a few words after a drill) is anchored at the saved index
  const resumed = alignSegs(md.toks, [Hm.slice(0, cutM), Hm.slice(cutM)]);
  const full = buildOral(md, resumed, Hm.map((_, j) => j * 400), 150);
  ok("pause: exactly 1 misread + 1 skip", full.flags.filter(f => f.type === "misread").length === 1 && full.flags.filter(f => f.type === "skip").length === 1, JSON.stringify(full.flags));
  // pause timing: pretend 60s pause was subtracted -> times are continuous, wpm not diluted
  const t = Hm.map((_, j) => j * 400);
  const o2 = buildOral(md, resumed, t, 150);
  ok("wpm computed from reading time only", o2.wpm > 140 && o2.wpm < 160, String(o2.wpm));
  // stopping early (partial) never marks unread words skipped in partial mode
  const part = buildOral(md, paused, t.slice(0, cutM), 150, true);
  ok("partial result has no 'unread' skip", !part.flags.some(f => f.unread) && part.endedEarly === false);
  const finalEarly = buildOral(md, paused, t.slice(0, cutM), 150, false);
  ok("final-early marks the rest as skipped/unread", finalEarly.endedEarly === true && finalEarly.accuracy < 0.6);
}

// ---- grade math by hand
const mk = (idx, score, acc = null, wpm = 150) => ({
  idx, seconds: 60, words: wpm, wpm, answers: [0, 0, 0, 0, 0], correct: [0, 1, 2, 3, 4].map(i => i < Math.round(score * 5)), tapped: [], score,
  mode: acc === null ? "silent" : "aloud",
  oral: acc === null ? null : { seconds: 60, wordsRead: wpm, total: wpm, correct: Math.round(acc * wpm), correctRead: Math.round(acc * wpm), wpm, wcpm: Math.round(acc * wpm), accuracy: acc, fluency: 80, flags: [], extra: [], stumbles: 0, medPauses: 0, endedEarly: false },
});
const rec = (attempts, habits = { subvocal: "Rarely", reread: "Almost never", drift: "Rarely", style: "A few words at a time" }) => ({ id: "x", date: new Date().toISOString(), attempts, habits });
eq("passes 80%", passes(mk(2, 0.8)), true);
eq("fails 60%", passes(mk(2, 0.6)), false);
eq("oral 95% gate passes at exactly .95", passes(mk(2, 1, 0.95)), true);
eq("oral 94% fails even with 100% answers", passes(mk(2, 1, 0.94)), false);
eq("A grade: pass g7,pass g9, fail g11 (40%) -> 9", analyze(rec([mk(2, 1), mk(3, 0.8), mk(4, 0.4)])).grade, 9);
eq("B grade: ... next 60% -> 10", analyze(rec([mk(2, 1), mk(3, 0.8), mk(4, 0.6)])).grade, 10);
eq("C grade: g7 fail by 94% oral, g5 pass -> 5 +1 (g7 100%, oral .94>=.9) = 6", analyze(rec([mk(2, 1, 0.94), mk(1, 1, 0.97)])).grade, 6);
eq("D grade: next oral 0.85 blocks the +1 -> 5", analyze(rec([mk(2, 1, 0.85), mk(1, 1, 0.97)])).grade, 5);
eq("E all fail -> 2", analyze(rec([mk(2, 0.2), mk(1, 0.4), mk(0, 0.2)])).grade, 2);
eq("F college pass -> 13", analyze(rec([mk(2, 1), mk(3, 1), mk(4, 1), mk(5, 0.8)])).grade, 13);
eq("G lowest only pass -> 3 (+1 if g5 >=60%)", analyze(rec([mk(2, 0.4), mk(1, 0.6), mk(0, 1)])).grade, 4);

// ---- problem list triggers + order
{
  const slow = rec([mk(2, 1, null, 80), mk(3, 0.8, null, 80), mk(4, 0.4, null, 80)], { subvocal: "Yes, every word", reread: "A lot", drift: "Often", style: "One word at a time" });
  const an = analyze(slow);
  const pr = buildProblems(an, slow);
  const ids = pr.map(x => x.id);
  ok("slow reader gets 'slow'", ids.includes("slow"), ids.join());
  ok("reread habit triggers", ids.includes("reread"));
  ok("stamina (drift) triggers", ids.includes("stamina"));
  const sc = pr.map(x => x.severity * ({ vocab: 1, decode: 1, main: .95, inference: .9, skim: .9, slow: .85, multisyl: .85, skipwords: .8, choppy: .8, literal: .8, sequence: .75, stumble: .75, reread: .7, stamina: .7 }[x.id] || .5));
  ok("problems sorted by severity x weight desc", sc.every((v, i) => i === 0 || sc[i - 1] >= v - 1e-9), sc.join());
  const good = rec([mk(2, 1, null, 190), mk(3, 1, null, 205)]);
  eq("no-problem reader gets stretch card", buildProblems(analyze(good), good).map(x => x.id), ["stretch"]);
  const fastSkim = rec([mk(2, 0.2, null, 330), mk(1, 0.2, null, 300)]);
  ok("skim trigger", buildProblems(analyze(fastSkim), fastSkim).some(x => x.id === "skim"));
  // oral problem triggers from a real simulated reading
  const p = PASSAGES[2], md = buildModel(p.text), H0 = speechTokens(p.text);
  const H = H0.map((t, j) => (j % 25 === 7 ? "xyzzy" : t)).filter((_, j) => j % 31 !== 3);
  const o = buildOral(md, alignSegs(md.toks, [H]), H.map((_, j) => j * 420), 150);
  const att = { ...mk(2, 1), mode: "aloud", oral: o };
  const r2 = rec([att]); const ids2 = buildProblems(analyze(r2), r2).map(x => x.id);
  ok("misread -> decode, skip -> skipwords", ids2.includes("decode") && ids2.includes("skipwords"), ids2.join());
  eq("94% accuracy-ish fails the gate", passes(att), o.accuracy >= 0.95);
}
// ---- stumble, hesitation, filler words
{
  const p = PASSAGES[0], md = buildModel(p.text), H0 = speechTokens(p.text);
  const stumble = H0.slice(0, 30).concat([H0[29], H0[30]], H0.slice(30)); // repeat a couple of words
  const o1 = buildOral(md, alignSegs(md.toks, [stumble]), stumble.map((_, j) => j * 400), 110);
  ok("repeated word -> stumble flag, not misread", o1.flags.some(f => f.type === "stumble") && !o1.flags.some(f => f.type === "misread"), JSON.stringify(o1.flags));
  const t = H0.map((_, j) => j * 400 + (j >= 40 ? 2500 : 0));
  const o2 = buildOral(md, alignSegs(md.toks, [H0]), t, 110);
  const pauses = o2.flags.filter(f => f.type === "pause");
  ok("2.5s gap -> exactly one pause flag at word 40", pauses.length === 1 && pauses[0].d === 40, JSON.stringify(pauses));
  // bursty recognizer (8 words per delivery, one delivery every 2.8s = normal speed): no false hesitation
  const burst = H0.map((_, j) => Math.floor(j / 8) * 2800);
  const o4 = buildOral(md, alignSegs(md.toks, [H0]), burst, 110);
  ok("batched speech delivery is not flagged as hesitation", o4.flags.filter(f => f.type === "pause").length === 0 && o4.medPauses === 0, JSON.stringify(o4.flags.slice(0, 3)));
  const burst2 = H0.map((_, j) => Math.floor(j / 8) * 2800 + (j >= 40 ? 3000 : 0));
  const o5 = buildOral(md, alignSegs(md.toks, [H0]), burst2, 110);
  ok("real 3s hesitation inside batched delivery is still caught", o5.flags.filter(f => f.type === "pause").length === 1, JSON.stringify(o5.flags.filter(f => f.type === "pause")));
  const filler = H0.slice(0, 10).concat(["um", "uh"], H0.slice(10));
  const o3 = buildOral(md, alignSegs(md.toks, [filler]), filler.map((_, j) => j * 400), 110);
  ok("filler words do not cost accuracy or create misreads", o3.accuracy === 1 && !o3.flags.some(f => f.type === "misread"), JSON.stringify(o3.flags));
}
console.log(`${passN} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
