import {
  Page, Section, Text, Button, Input, Select, Segmented, Table, Bars, Metrics, Steps, BulletList, NumberedList,
  Callout, CodeBlock, LineChart, Rows, useState, useEffect, useRef, useMemo, useGrokTheme,
} from "./canvas";
import type { ReactNode } from "./canvas";

type Skill = "literal" | "main" | "inference" | "vocab" | "sequence";
const SKILLS: Skill[] = ["literal", "main", "inference", "vocab", "sequence"];
const SKILL_NAMES: Record<Skill, string> = {
  literal: "Remembering details",
  main: "Main idea",
  inference: "Reading between the lines",
  vocab: "Word meaning in context",
  sequence: "Order and cause-effect",
};

interface Question { skill: Skill; q: string; options: string[]; a: number; why: string; target?: string }
interface Passage { level: number; label: string; title: string; text: string; glossary: Record<string, string>; questions: Question[] }

const PASSAGES: Passage[] = [
  {
    level: 3, label: "Grade 3", title: "The Night Bus",
    text: `Maya worked late at the grocery store. When her shift ended, the sky was dark and the streets were quiet. She walked to the bus stop on the corner and sat on the cold bench.

The bus was late. Maya looked at her phone. The battery was almost dead. She felt worried, because she did not know when the next bus would come.

An old man sat down next to her. He told her that the number 9 bus was always ten minutes late at night. “Be patient,” he said. “It always comes.”

Soon, two bright lights came around the corner. It was the number 9. Maya smiled at the old man and climbed on. She found a seat by the window. As the bus rolled past the dark shops, she felt calm and glad to be going home.`,
    glossary: { shift: "a set block of time at work", patient: "able to wait calmly without getting upset", worried: "afraid something bad might happen", battery: "the part that stores power in a phone", calm: "peaceful, not upset", bench: "a long seat for several people", climbed: "stepped up onto or into something" },
    questions: [
      { skill: "literal", q: "Where did Maya work?", options: ["At a bus station", "At a grocery store", "At a restaurant", "At a phone store"], a: 1, why: "The first sentence says she worked late at the grocery store." },
      { skill: "sequence", q: "Why did Maya feel worried?", options: ["The old man scared her", "She missed her stop", "It started to rain", "The bus was late and her phone was almost dead"], a: 3, why: "Cause and effect: late bus plus a dying phone, so she did not know when the bus would come." },
      { skill: "vocab", q: "The man said, “Be patient.” What does patient mean here?", options: ["Able to wait calmly", "Sick and needing a doctor", "In a hurry", "Very quiet"], a: 0, why: "He is telling her to wait calmly because the bus always comes.", target: "patient" },
      { skill: "inference", q: "Why did the old man know the bus would be ten minutes late?", options: ["He drove the bus", "He read it on a sign", "He probably rides that bus often at night", "Maya told him"], a: 2, why: "The story does not say it, but knowing it is “always” late means he rides it a lot." },
      { skill: "main", q: "What is this story mostly about?", options: ["How buses work at night", "Why phones need charging", "A tired worker who gets help and calm from a stranger while waiting to get home", "An old man's life story"], a: 2, why: "The whole story follows Maya from worried to calm, with the stranger's help." },
    ],
  },
  {
    level: 5, label: "Grade 5", title: "How Bees Make Honey",
    text: `A single spoonful of honey takes the work of many bees. Honeybees live together in large groups called colonies, and each bee has a job to do.

Forager bees fly from flower to flower, collecting a sweet liquid called nectar. They store the nectar in a special stomach, separate from the one they use for food. A forager may visit hundreds of flowers on one trip before returning to the hive.

Back at the hive, the forager passes the nectar to a younger worker bee. This bee chews the nectar and mixes it with enzymes, which begin to change it into honey. Then the bees spread the liquid into the wax cells of the honeycomb.

At this point, the nectar is still too watery. To thicken it, the bees fan their wings over the cells, which helps the extra water evaporate. When the honey is thick enough, the bees seal each cell with a cap of wax. The honey will keep for months, feeding the colony through the long winter when no flowers bloom.`,
    glossary: { colonies: "large groups of the same animal living together", colony: "a large group of the same animal living together", forager: "a bee whose job is to go out and gather food", nectar: "the sweet liquid inside flowers", enzymes: "natural substances that cause a change in something", evaporate: "turn from liquid into vapor and go into the air", separate: "apart; not the same one", thicken: "make thicker, less watery", seal: "close tightly", bloom: "open into flowers", hive: "the home of a bee colony", honeycomb: "the wax structure of six-sided cells where bees store honey" },
    questions: [
      { skill: "literal", q: "Where does a forager bee carry nectar?", options: ["In its legs", "In a wax cell", "In a special stomach, separate from its food stomach", "In its wings"], a: 2, why: "Paragraph 2: a special stomach, separate from the one used for food." },
      { skill: "vocab", q: "The bees fan their wings so the extra water can evaporate. Evaporate means:", options: ["Freeze solid", "Turn sweet", "Pour out", "Dry up into the air"], a: 3, why: "Fanning moves air so water leaves the honey, which thickens it.", target: "evaporate" },
      { skill: "sequence", q: "What do the bees do right before sealing the cells with wax?", options: ["Fan their wings to dry out the honey", "Visit hundreds of flowers", "Pass nectar to a younger bee", "Chew the wax"], a: 0, why: "Order in paragraph 4: fan to thicken, then seal when thick enough." },
      { skill: "inference", q: "Why does the honey need to “keep for months”?", options: ["Bees only like old honey", "Wax takes months to dry", "There are no flowers in winter, so the colony needs stored food", "Beekeepers take it in spring"], a: 2, why: "Connect the last sentence: no flowers in winter means no new nectar." },
      { skill: "main", q: "What is the main idea of the passage?", options: ["Honey is made through teamwork in several steps", "Bees are dangerous", "Flowers make honey", "Winter is hard for bees"], a: 0, why: "Each paragraph is one step of the team process." },
    ],
  },
  {
    level: 7, label: "Grade 7", title: "Why Cities Plant Trees",
    text: `On a summer afternoon, a parking lot can be twenty degrees hotter than a park just a few blocks away. Scientists call this the urban heat island effect. Dark surfaces like asphalt and rooftops absorb sunlight all day and release that heat slowly, keeping neighborhoods warm long after sunset.

For years, many cities treated trees as decoration, something nice to have but not essential. That view is changing. Researchers have found that a mature tree can cool the air around it through shade and through a process called transpiration, in which water drawn up from the roots escapes through the leaves. The effect is a little like the cooling you feel when sweat dries on your skin.

The benefits go beyond temperature. Neighborhoods with more trees tend to have lower energy bills, because air conditioners do not have to work as hard. Tree roots soak up rainwater, reducing flooding. Some studies have even linked shady streets to fewer heat-related hospital visits.

Yet trees are not spread evenly. In many cities, wealthier neighborhoods have far more tree cover than poorer ones, often because of decisions made decades ago about where to invest. As a result, the residents who can least afford high cooling costs often live on the hottest blocks. Several cities, including Phoenix and Los Angeles, have now set goals to plant trees where shade is scarcest, treating tree cover as basic infrastructure rather than a luxury.`,
    glossary: { urban: "having to do with a city", absorb: "take in or soak up", asphalt: "the black material roads and parking lots are made of", mature: "fully grown", transpiration: "water moving up through a plant and escaping from its leaves as vapor", essential: "absolutely needed", decoration: "something added only to look nice", infrastructure: "the basic systems a city needs, like roads, pipes, and power lines", luxury: "something nice but not necessary", scarcest: "in the shortest supply; hardest to find", residents: "people who live in a place", invest: "put money or effort into something to get a benefit later", decades: "periods of ten years", wealthier: "having more money", release: "let go; give off" },
    questions: [
      { skill: "literal", q: "What is transpiration?", options: ["A way to move trees", "Sunlight bouncing off asphalt", "Rain soaking into soil", "Water from the roots escaping through the leaves"], a: 3, why: "Paragraph 2 defines it directly." },
      { skill: "sequence", q: "Why do neighborhoods with more trees tend to have lower energy bills?", options: ["Trees produce electricity", "Air conditioners don't have to work as hard", "The city pays their bills", "People there use fewer lights"], a: 1, why: "Cause → effect in paragraph 3: cooler air, less air conditioning, lower bills." },
      { skill: "vocab", q: "Cities want to plant trees “where shade is scarcest.” Scarcest means:", options: ["Most dangerous", "Most beautiful", "In the shortest supply", "Coolest"], a: 2, why: "The point is planting where there is the least shade now.", target: "scarcest" },
      { skill: "inference", q: "Why does the author compare transpiration to sweat drying on your skin?", options: ["To make a science idea easy to picture using something familiar", "To show trees are alive like people", "To warn about heat stroke", "To prove trees sweat"], a: 0, why: "Authors use comparisons to make new ideas easier to understand." },
      { skill: "main", q: "Which sentence best states the main idea?", options: ["Parking lots are too hot", "Phoenix has the most trees", "Trees cause flooding", "Trees are an important way to cool cities and should be planted where they're needed most"], a: 3, why: "It covers the cooling, the benefits, and the fairness point." },
    ],
  },
  {
    level: 9, label: "Grade 9", title: "The Hidden Cost of Sleep Debt",
    text: `Most people think of sleep as something they can borrow against. Stay up late on a weeknight, the reasoning goes, and you can simply pay it back on Saturday morning. Sleep researchers have a name for the hours you fall short: sleep debt. Their findings suggest that the debt is easier to build than to repay.

In one well-known experiment, volunteers were limited to six hours of sleep a night for two weeks. By the end, their performance on attention tests had declined as much as that of people who had stayed awake for two full nights. Strikingly, the six-hour group rated themselves as only slightly sleepy. Their judgment of their own impairment had faded along with their alertness.

This mismatch may be the most dangerous part of chronic sleep loss. A person who feels fine is unlikely to change their habits, even as their reaction time slows and their mistakes multiply. Drowsy driving, for example, is estimated to contribute to thousands of crashes each year, many involving drivers who did not believe they were tired.

Recovery sleep does help, but not completely. Studies show that a weekend of sleeping in can restore some measures of alertness while leaving others, such as focus over long tasks, still below normal. The body appears to prioritize certain repairs first.

The practical lesson is not that every short night is a disaster. Rather, it is that consistency matters. Going to bed and waking at roughly the same times, even on weekends, allows the brain to complete its nightly maintenance and keeps the debt from quietly accumulating.`,
    glossary: { debt: "something owed", impairment: "a weakening of how well something works", chronic: "lasting a long time or happening again and again", strikingly: "in a way that grabs attention", declined: "went down", consistency: "doing something the same way every time", accumulating: "piling up little by little", prioritize: "put first in importance", alertness: "being awake and paying attention", mismatch: "two things that don't line up", multiply: "increase a lot", restore: "bring back", maintenance: "regular work to keep something in good shape", reasoning: "the way someone thinks something through", drowsy: "sleepy", volunteers: "people who sign up to take part" },
    questions: [
      { skill: "literal", q: "How much sleep did the volunteers get each night in the experiment?", options: ["Four hours", "Six hours", "Eight hours", "None for two nights"], a: 1, why: "Paragraph 2: six hours a night for two weeks." },
      { skill: "vocab", q: "“Their judgment of their own impairment had faded.” Impairment means:", options: ["Improvement", "A type of dream", "A weakening of how well something works", "A test score"], a: 2, why: "Their attention had dropped, which is the impairment they didn't notice.", target: "impairment" },
      { skill: "inference", q: "Why does the author call the mismatch “the most dangerous part”?", options: ["Because people who feel fine won't change habits even while their performance drops", "Because tests are unfair", "Because sleep debt can't be repaid at all", "Because drivers sleep too much"], a: 0, why: "The author implies the danger is not noticing the problem, so you keep taking risks." },
      { skill: "sequence", q: "According to the passage, what happens after a weekend of sleeping in?", options: ["Everything returns to normal", "Nothing improves", "People become more tired", "Some alertness comes back, but focus on long tasks stays below normal"], a: 3, why: "Paragraph 4 describes the partial result." },
      { skill: "main", q: "What is the passage mostly arguing?", options: ["Every short night is a disaster", "Drowsy driving is the main cause of crashes", "Sleep debt builds quietly, hurts more than you notice, and is best prevented with a steady schedule", "Weekend sleep is the best fix"], a: 2, why: "The last paragraph states the lesson; the rest builds to it." },
    ],
  },
  {
    level: 11, label: "Grade 11", title: "The Road That Remade America",
    text: `When President Dwight Eisenhower signed the Federal-Aid Highway Act in 1956, he was drawing on a memory. As a young army officer in 1919, he had joined a military convoy that crossed the country from Washington, D.C., to San Francisco. The trip took sixty-two days. Trucks sank into mud, bridges collapsed under their weight, and long stretches of the route were little more than dirt paths. Decades later, after seeing Germany's efficient autobahns during World War II, Eisenhower became convinced that a modern road network was essential to both the economy and national defense.

The law authorized about 41,000 miles of limited-access highways, financed largely by a federal tax on gasoline. The design standards were ambitious: wide lanes, gentle curves, and no traffic lights or crossroads to interrupt the flow. Construction would take decades, but the system's effects appeared almost immediately.

Trucking expanded rapidly, gradually displacing railroads as the dominant way to move freight. Suburbs spread outward as commuters discovered they could live farther from their jobs. Motels, fast-food chains, and shopping centers clustered near exits, reorganizing commerce around the automobile.

Not every consequence was welcome. Planners frequently routed highways through urban neighborhoods where land was cheap, and those neighborhoods were disproportionately home to Black and immigrant families. Thousands of homes and businesses were demolished, and communities that had existed for generations were split in two. Meanwhile, downtown districts lost residents and tax revenue to the growing suburbs.

Today, much of the original system is aging, and debates about its future echo the trade-offs of the past. Some cities have begun removing urban freeways altogether, replacing them with boulevards and parks, while others argue that expanding highway capacity remains the surest path to economic growth.`,
    glossary: { convoy: "a group of vehicles traveling together", authorized: "officially allowed or approved", financed: "paid for", "limited-access": "only enterable at certain points, like on-ramps", ambitious: "aiming high; hard to achieve", displacing: "taking the place of; pushing out", dominant: "the strongest or most common", freight: "goods carried by truck, train, ship, or plane", commerce: "buying and selling; business", disproportionately: "more than a fair or even share", demolished: "torn down", consequence: "a result of an action", revenue: "money that comes in", echo: "repeat or remind of", "trade-offs": "giving up one thing to get another", boulevards: "wide city streets, often lined with trees", capacity: "how much something can hold or handle", efficient: "working well without wasting time or effort", essential: "absolutely needed", commuters: "people who travel to and from work", clustered: "gathered close together", autobahns: "Germany's high-speed highways", collapsed: "fell down" },
    questions: [
      { skill: "literal", q: "How long did the 1919 army convoy take to cross the country?", options: ["Six days", "Twenty-six days", "Sixty-two days", "One year"], a: 2, why: "Paragraph 1: sixty-two days." },
      { skill: "sequence", q: "Which two experiences led Eisenhower to support a national highway system?", options: ["The 1919 convoy and seeing Germany's autobahns", "Building railroads and visiting suburbs", "Running a trucking company and a gas tax", "Visiting San Francisco and Washington"], a: 0, why: "Cause → effect in paragraph 1: the bad trip, then the good German roads." },
      { skill: "vocab", q: "Trucking was “gradually displacing railroads.” Displacing means:", options: ["Repairing", "Connecting to", "Taking the place of", "Paying for"], a: 2, why: "Trucks became the dominant way to move freight, replacing trains.", target: "displacing" },
      { skill: "inference", q: "What does the passage suggest about how highway routes were chosen through cities?", options: ["Engineers picked the straightest line only", "Residents voted for highways in their neighborhoods", "Routes were chosen at random", "Cost, and the communities' lack of power, shaped decisions, not just engineering"], a: 3, why: "Cheap land and who lived there point to a choice about whose neighborhoods to sacrifice." },
      { skill: "main", q: "Which best states the main idea?", options: ["Eisenhower liked road trips", "The interstate system transformed American life, bringing big benefits and serious costs", "Railroads are better than trucks", "All urban freeways should be removed"], a: 1, why: "The passage covers origins, benefits, harms, and today's debate." },
    ],
  },
  {
    level: 13, label: "College", title: "The Myth of Multitasking",
    text: `The human capacity to attend to multiple streams of information is considerably more limited than intuition suggests. Cognitive psychologists distinguish between automatic processes, which proceed with little conscious effort, and controlled processes, which draw on a finite pool of working memory. Walking while talking is feasible because walking, for most adults, has become automatic. Composing an email while following a complex conversation is not, because both tasks compete for the same controlled resources.

What people describe as multitasking is, in most cases, rapid task-switching. Each switch incurs a cost: the mind must disengage from the rules and goals of one task and reconstruct those of the next. Laboratory measurements of these switch costs are often fractions of a second, which may seem trivial. Accumulated across a day of interruptions, however, they can amount to a substantial loss of productive time, and they tend to increase error rates on tasks requiring precision.

Paradoxically, those who multitask most heavily do not appear to become better at it. Several studies have found that habitual media multitaskers perform worse on measures of filtering irrelevant information than people who multitask rarely. One interpretation is that frequent switching trains attention toward breadth rather than depth, making it harder to suppress distractions when focus is required. The causal direction remains contested, however; people who are already more distractible may simply be drawn to multitasking.

These findings have implications for the design of workplaces and classrooms. Environments built around constant notifications and open channels of communication may feel efficient, yet they can fragment the sustained concentration that complex work demands. Some organizations have responded by protecting blocks of uninterrupted time, treating attention not as an unlimited resource but as one to be budgeted deliberately.

None of this implies that all simultaneous activity is harmful. Pairing an automatic task with a demanding one, such as listening to a lecture while walking, may impose little cost. The critical variable is not the number of activities but whether they compete for the same limited capacity.`,
    glossary: { cognitive: "having to do with thinking", capacity: "how much something can hold or handle", intuition: "what you feel is true without reasoning it out", finite: "limited; has an end", feasible: "possible to do", incurs: "brings on (a cost)", disengage: "let go of; pull away from", reconstruct: "build again", trivial: "very small; not important", substantial: "large; important", precision: "being exact and careful", paradoxically: "in a way that seems to contradict itself", habitual: "done as a habit", interpretation: "a way of explaining something", suppress: "hold back; stop", contested: "argued about; not agreed on", causal: "having to do with what causes what", implications: "likely results or meanings", fragment: "break into pieces", sustained: "kept going for a long time", deliberately: "on purpose", simultaneous: "happening at the same time", impose: "force (a cost or burden) on", variable: "a factor that can change", irrelevant: "not related to what matters", accumulated: "added up over time", proceed: "go on; continue", distinguish: "tell the difference between", considerably: "by a lot", breadth: "wideness; covering many things" },
    questions: [
      { skill: "literal", q: "Why can most adults walk while talking without trouble?", options: ["Talking is easy", "They have more working memory", "Walking has become automatic", "They practice multitasking"], a: 2, why: "Paragraph 1: walking has become automatic for most adults." },
      { skill: "sequence", q: "According to the passage, what happens each time you switch tasks?", options: ["Your memory resets completely", "Your accuracy improves", "Nothing measurable", "The mind drops one task's rules and goals and rebuilds the next one's, which costs time"], a: 3, why: "Paragraph 2 explains the switch cost step by step." },
      { skill: "vocab", q: "Controlled processes draw on a “finite pool” of working memory. Finite means:", options: ["Limited", "Very large", "Fast", "Shared"], a: 0, why: "The whole argument is that attention is limited.", target: "finite" },
      { skill: "inference", q: "Why does the author say the “causal direction remains contested”?", options: ["Scientists agree multitasking causes distraction", "The studies were fake", "It's unclear whether multitasking makes people distractible or distractible people choose to multitask", "Multitasking improves focus"], a: 2, why: "The next clause gives the other possible explanation." },
      { skill: "main", q: "What is the author's main point?", options: ["Never do two things at once", "True multitasking is limited; switching costs add up, so attention should be protected when tasks compete", "Notifications are always harmful", "Walking improves lectures"], a: 1, why: "The last paragraph rules out “never” and names the real variable." },
    ],
  },
];

const NORMS: Record<number, number> = { 2: 90, 3: 110, 4: 130, 5: 150, 6: 165, 7: 180, 8: 195, 9: 205, 10: 215, 11: 225, 12: 240, 13: 250 };
const ORAL_NORMS: Record<number, number> = { 2: 85, 3: 105, 4: 120, 5: 135, 6: 145, 7: 150, 8: 152, 9: 155, 10: 158, 11: 160, 12: 163, 13: 165 };
function normFor(g: number): number { return NORMS[Math.max(2, Math.min(13, g))]; }
function oralNormFor(g: number): number { return ORAL_NORMS[Math.max(2, Math.min(13, g))]; }
function wordCount(t: string): number { return t.split(/\s+/).filter((w: string) => w.length > 0).length; }
function cleanWord(w: string): string { return w.toLowerCase().replace(/[’]/g, "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ""); }
function lookupDef(p: Passage, w: string): string {
  const g = p.glossary;
  if (g[w]) return g[w];
  if (w.endsWith("es") && g[w.slice(0, -2)]) return g[w.slice(0, -2)];
  if (w.endsWith("s") && g[w.slice(0, -1)]) return g[w.slice(0, -1)];
  if (w.endsWith("ed") && g[w.slice(0, -1)]) return g[w.slice(0, -1)];
  if (w.endsWith("ed") && g[w.slice(0, -2)]) return g[w.slice(0, -2)];
  return "";
}
function sentenceWith(text: string, w: string): string {
  const flat = text.replace(/\n+/g, " ");
  const sentences = flat.match(/[^.!?]+[.!?]+[”"]?/g) || [flat];
  const hit = sentences.find((s: string) => s.toLowerCase().includes(w));
  return (hit || sentences[0]).trim();
}
function gradeText(g: number): string { return g >= 13 ? "college level" : g <= 2 ? "below grade 3" : `grade ${g}`; }
function gradeLabel(g: number): string { return g >= 13 ? "College level" : g <= 2 ? "Below grade 3" : `Grade ${g}`; }
function pad(n: number): string { return n < 10 ? `0${n}` : `${n}`; }
function todayKey(): string { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function shortDate(iso: string): string { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
function clamp(v: number): number { return Math.max(0, Math.min(1, v)); }
function signed(n: number): string { return n > 0 ? `+${n}` : `${n}`; }

interface OralFlag { d: number; type: "misread" | "skip" | "stumble" | "pause"; word: string; said?: string; gap?: number; len?: number; unread?: boolean; fixed?: boolean; tries?: number }
interface OralResult { seconds: number; wordsRead: number; total: number; correct: number; correctRead: number; wpm: number; wcpm: number; accuracy: number; fluency: number; flags: OralFlag[]; extra: string[]; stumbles: number; medPauses: number; endedEarly: boolean }
interface Attempt { idx: number; seconds: number; words: number; wpm: number; answers: number[]; correct: boolean[]; tapped: string[]; score: number; mode?: "silent" | "aloud"; oral?: OralResult | null }
interface TestRecord { id: string; date: string; attempts: Attempt[]; habits: Record<string, string> }
interface VocabCard { word: string; context: string; def: string; known: boolean; source?: string }
interface PracticeRun { key: string; date: string; accuracy: number; wcpm: number; fluency: number }
interface Profile { name: string; created: string; tests: TestRecord[]; vocab: Record<string, VocabCard>; practice: string[]; oralPractice?: PracticeRun[] }
interface Store { profiles: Record<string, Profile>; last: string | null }

function passes(a: Attempt): boolean { return a.score >= 0.8 && (!a.oral || a.oral.accuracy >= 0.95); }

function hasProfile(ps: Record<string, Profile>, key: string): boolean { return Object.prototype.hasOwnProperty.call(ps, key); }
function validTest(t: any): boolean {
  return !!t && typeof t.id === "string" && typeof t.date === "string" && Array.isArray(t.attempts) && t.attempts.length > 0 && !!t.habits && typeof t.habits === "object" &&
    t.attempts.every((a: any) => !!a && Number.isInteger(a.idx) && a.idx >= 0 && a.idx < PASSAGES.length && Array.isArray(a.correct) && Array.isArray(a.tapped) && typeof a.score === "number" && typeof a.wpm === "number" && typeof a.seconds === "number" && (!a.oral || (Array.isArray(a.oral.flags) && Array.isArray(a.oral.extra))));
}
function validProfile(p: any): p is Profile {
  return !!p && typeof p.name === "string" && p.name.trim().length > 0 && Array.isArray(p.tests) && p.tests.every(validTest);
}
const KEY = "reading-grader-v1";
const RESUME_KEY = "reading-grader-resume-v1";
interface ResumeRec { test: any; habits: Record<string, string> }
function loadResume(user: string | null): ResumeRec | null {
  if (!user) return null;
  try { const all = JSON.parse(window.localStorage.getItem(RESUME_KEY) || "{}"); const r = Object.prototype.hasOwnProperty.call(all, user) ? all[user] : null; return r && r.test && Array.isArray(r.test.attempts) && r.test.attempts.length > 0 && Number.isInteger(r.test.current) && r.test.current >= 0 && r.test.current < PASSAGES.length ? r : null; } catch (e) { return null; }
}
function saveResume(user: string, rec: ResumeRec | null) {
  try { const all = JSON.parse(window.localStorage.getItem(RESUME_KEY) || "{}"); if (rec) all[user] = rec; else delete all[user]; window.localStorage.setItem(RESUME_KEY, JSON.stringify(all)); } catch (e) { /* storage unavailable */ }
}
function loadStore(): { store: Store; ok: boolean } {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Store;
      if (s && s.profiles && typeof s.profiles === "object") {
        const profiles: Record<string, Profile> = {};
        Object.keys(s.profiles).forEach((k: string) => {
          const p = s.profiles[k];
          if (p && typeof p.name === "string" && Array.isArray(p.tests)) profiles[k] = { ...p, tests: p.tests.filter(validTest), vocab: p.vocab && typeof p.vocab === "object" ? p.vocab : {}, practice: Array.isArray(p.practice) ? p.practice : [], oralPractice: Array.isArray(p.oralPractice) ? p.oralPractice : [] };
        });
        return { store: { profiles, last: s.last && Object.prototype.hasOwnProperty.call(profiles, s.last) ? s.last : null }, ok: true };
      }
    }
    return { store: { profiles: {}, last: null }, ok: true };
  } catch (e) {
    return { store: { profiles: {}, last: null }, ok: false };
  }
}
function saveStore(s: Store): boolean {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
}

const HABITS: { key: string; q: string; options: string[] }[] = [
  { key: "subvocal", q: "When you read silently, do you hear every word in your head, like reading out loud?", options: ["Yes, every word", "Sometimes", "Rarely"] },
  { key: "reread", q: "How often do you go back and re-read a line?", options: ["A lot", "A few times", "Almost never"] },
  { key: "drift", q: "Does your mind drift when you read something long?", options: ["Often", "Sometimes", "Rarely"] },
  { key: "style", q: "How do your eyes usually move across a line?", options: ["One word at a time", "A few words at a time", "Not sure"] },
];

// ---------- Read-aloud: tokens, alignment, scoring ----------
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function numWords(n: number): string { if (n < 20) return ONES[n]; return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""); }
function cardinal(n: number): string {
  if (n < 100) return numWords(n);
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
  if (n < 1000000) return cardinal(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + cardinal(n % 1000) : "");
  if (n < 1000000000) return cardinal(Math.floor(n / 1000000)) + " million" + (n % 1000000 ? " " + cardinal(n % 1000000) : "");
  return String(n);
}
// Numbers are turned into the words people say, on both the passage side and the speech side, so "1956",
// "nineteen fifty-six" and "41,000" all line up with what a reader actually says.
function numberWordsFor(t: string): string[] {
  const v = parseInt(t, 10);
  if (t.length > 9 || isNaN(v)) return [t];
  if (t.length === 4 && v >= 1100 && v <= 2099 && !(v >= 2000 && v <= 2009)) {
    const hi = Math.floor(v / 100), lo = v % 100;
    return (cardinal(hi) + (lo === 0 ? " hundred" : lo < 10 ? " oh " + ONES[lo] : " " + numWords(lo))).split(" ");
  }
  return cardinal(v).split(" ");
}
const HOMO: Record<string, string> = { too: "to", two: "to", their: "there", theyre: "there", four: "for", fore: "for", write: "right", know: "no", buy: "by", bye: "by", won: "one", our: "hour", hear: "here", wait: "weight", piece: "peace", knew: "new", whole: "hole", ok: "okay", seen: "scene", weak: "week", road: "rode", sea: "see", sun: "son", tail: "tale" };
// Contractions are expanded on both sides ("don't" and "do not" match), so a reader or the recognizer using either form is not flagged.
function normTokens(w: string): string[] {
  let s = w.toLowerCase().replace(/[’`]/g, "'");
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1").replace(/(\d)\.(\d)/g, "$1 point $2").replace(/(\d):(\d)/g, "$1 $2").replace(/\$(\d+)/g, "$1 dollars").replace(/%/g, " percent");
  const pre: string[] = [];
  const parts = s.split(/[-–—/\s]+/).filter((x: string) => x);
  parts.forEach((q: string) => {
    if (/^(can|ca)n't$/.test(q) || q === "cannot") { pre.push("can", "not"); return; }
    if (q === "won't") { pre.push("will", "not"); return; }
    if (q === "let's") { pre.push("let", "us"); return; }
    const m = q.match(/^([a-z]+)(n't|'m|'re|'ve|'ll|'d)$/);
    if (m) { pre.push(m[1]); pre.push(m[2] === "n't" ? "not" : m[2] === "'m" ? "am" : m[2] === "'re" ? "are" : m[2] === "'ve" ? "have" : m[2] === "'ll" ? "will" : "would"); return; }
    pre.push(q);
  });
  const out: string[] = [];
  pre.forEach((q: string) => {
    q.replace(/'/g, "").replace(/[^a-z0-9 ]/g, "").split(/\s+/).filter((x: string) => x).forEach((t: string) => {
      if (/^\d+$/.test(t)) numberWordsFor(t).forEach((x: string) => out.push(x));
      else out.push(t);
    });
  });
  return out;
}
function speechTokens(text: string): string[] {
  const toks = text.split(/\s+/).reduce((acc: string[], w: string) => acc.concat(normTokens(w)), []);
  const out: string[] = [];
  for (let i = 0; i < toks.length; i++) {
    if (toks[i] === "d" && toks[i + 1] === "c") { out.push("dc"); i++; } else out.push(toks[i]);
  }
  return out;
}
function canon(t: string): string { return HOMO[t] || t; }
function lev(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev: number[] = [];
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    const cur: number[] = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const COST_CACHE = new Map<string, number>();
function tokCost(a: string, b: string): number {
  if (a === b) return 0;
  const key = a < b ? a + "|" + b : b + "|" + a;
  const hit = COST_CACHE.get(key);
  if (hit !== undefined) return hit;
  let c = 1;
  if (canon(a) === canon(b)) c = 0;
  else {
    const L = Math.max(a.length, b.length), S = Math.min(a.length, b.length);
    if (L - S <= 3) { const d = lev(a, b); if ((L >= 4 && d <= 1) || (L >= 7 && d <= 2)) c = 0.3; }
    if (c === 1 && S >= 4 && (a.startsWith(b) || b.startsWith(a)) && S / L >= 0.6) c = 0.3;
  }
  COST_CACHE.set(key, c);
  return c;
}

interface Model { words: string[]; paras: number[][]; toks: string[]; tokDisp: number[]; dispTok: number[][]; sentStart: number[] }
function buildModel(text: string): Model {
  const words: string[] = [];
  const paras: number[][] = [];
  text.split(/\n\n+/).forEach((p: string) => {
    const idxs: number[] = [];
    p.split(/\s+/).filter((w: string) => w).forEach((w: string) => { idxs.push(words.length); words.push(w); });
    paras.push(idxs);
  });
  const toks: string[] = [], tokDisp: number[] = [], dispTok: number[][] = [];
  words.forEach((w: string, d: number) => {
    dispTok.push([]);
    normTokens(w).forEach((t: string) => { dispTok[d].push(toks.length); toks.push(t); tokDisp.push(d); });
  });
  const sentStart: number[] = [0];
  words.forEach((w: string, d: number) => { if (/[.!?][”"’)]*$/.test(w) && d + 1 < words.length) sentStart.push(d + 1); });
  return { words, paras, toks, tokDisp, dispTok, sentStart };
}

type TokStat = "ok" | "near" | "sub" | "del" | "none";
interface Align { stat: TokStat[]; said: string[]; hypTok: number[]; ins: { at: number; word: string; j: number }[]; end: number }
function align(P: string[], H: string[], prefix: boolean): Align {
  const n = P.length, m = H.length, W = m + 1;
  const D = new Float64Array((n + 1) * W);
  for (let j = 0; j <= m; j++) D[j] = j;
  for (let i = 1; i <= n; i++) {
    const row = i * W, prev = (i - 1) * W;
    D[row] = i;
    for (let j = 1; j <= m; j++) {
      const a = D[prev + j - 1] + tokCost(P[i - 1], H[j - 1]);
      const b = D[prev + j] + 1;
      const c = D[row + j - 1] + 1;
      D[row + j] = a < b ? (a < c ? a : c) : (b < c ? b : c);
    }
  }
  let bi = n;
  if (prefix) {
    let best = Infinity;
    for (let i = 0; i <= n; i++) { const v = D[i * W + m]; if (v <= best + 1e-9) { best = Math.min(best, v); bi = i; } }
  }
  const stat: TokStat[] = new Array(n).fill("none");
  const said: string[] = new Array(n).fill("");
  const hypTok: number[] = new Array(m).fill(-1);
  const ins: { at: number; word: string; j: number }[] = [];
  let i = bi, j = m;
  while (i > 0 || j > 0) {
    const cur = D[i * W + j];
    if (i > 0 && j > 0) {
      const c = tokCost(P[i - 1], H[j - 1]);
      if (Math.abs(cur - (D[(i - 1) * W + j - 1] + c)) < 1e-6) {
        stat[i - 1] = c === 0 ? "ok" : c < 1 ? "near" : "sub"; said[i - 1] = H[j - 1]; hypTok[j - 1] = i - 1; i--; j--; continue;
      }
    }
    if (i > 0 && Math.abs(cur - (D[(i - 1) * W + j] + 1)) < 1e-6) { stat[i - 1] = "del"; i--; continue; }
    if (j > 0) { ins.push({ at: i, word: H[j - 1], j: j - 1 }); j--; continue; }
    stat[i - 1] = "del"; i--;
  }
  return { stat, said, hypTok, ins, end: bi };
}

// Re-aligns each listening session starting at the word where the previous one stopped, so a pause, a review or a
// drill in the middle of a passage never loses the reader's place.
function alignSegs(P: string[], segs: string[][]): Align {
  const n = P.length;
  const stat: TokStat[] = new Array(n).fill("none");
  const said: string[] = new Array(n).fill("");
  const hypTok: number[] = [];
  const ins: { at: number; word: string; j: number }[] = [];
  let lastIdx = -1;
  segs.forEach((H: string[], i: number) => { if (H.length) lastIdx = i; });
  let base = 0, jbase = 0;
  segs.forEach((H: string[], si: number) => {
    if (!H.length) return;
    const a = align(P.slice(base), H, true);
    const lim = si === lastIdx ? n - base : a.end;
    for (let i = 0; i < lim; i++) { stat[base + i] = a.stat[i]; said[base + i] = a.said[i]; }
    a.hypTok.forEach((t: number, j: number) => { hypTok[jbase + j] = t >= 0 ? base + t : -1; });
    a.ins.forEach((x: { at: number; word: string; j: number }) => ins.push({ at: base + x.at, word: x.word, j: jbase + x.j }));
    jbase += H.length; base += a.end;
  });
  return { stat, said, hypTok, ins, end: base };
}

type DStat = "pending" | "ok" | "mis" | "skip" | "stumble";
interface Reading { dstat: DStat[]; said: string[]; pauseGap: number[]; cursor: number; counts: { mis: number; skip: number; stumble: number; pause: number }; stumbleEvents: number; extra: string[]; medPauses: number }
function readStats(md: Model, al: Align, times: number[], final: boolean, settle: boolean = false): Reading {
  const nW = md.words.length, n = md.toks.length;
  const dstat: DStat[] = new Array(nW).fill("pending");
  const said: string[] = new Array(nW).fill("");
  const pauseGap: number[] = new Array(nW).fill(0);
  const cursor = al.end < n ? md.tokDisp[al.end] : nW;
  for (let d = 0; d < nW; d++) {
    const ts = md.dispTok[d];
    if (ts.length === 0) { dstat[d] = d < cursor || final ? "ok" : "pending"; continue; }
    if (!ts.every((t: number) => t < al.end)) { dstat[d] = final ? "skip" : "pending"; continue; }
    const st = ts.map((t: number) => al.stat[t]);
    const sd = ts.map((t: number) => al.said[t]).filter((x: string) => x).join(" ");
    if (st.every((s: TokStat) => s === "del")) dstat[d] = "skip";
    else if (st.some((s: TokStat) => s === "sub" || s === "del")) { dstat[d] = "mis"; said[d] = sd; }
    else dstat[d] = "ok";
  }
  if (!final && !settle && al.end > 0) { const ld = md.tokDisp[al.end - 1]; if (dstat[ld] === "mis") dstat[ld] = "pending"; }
  let stumbleEvents = 0, lastJ = -9;
  const extra: string[] = [];
  [...al.ins].sort((a: { j: number }, b: { j: number }) => a.j - b.j).forEach((x: { at: number; word: string; j: number }) => {
    const a = x.at;
    let rep = false;
    for (let k = Math.max(0, a - 5); k <= Math.min(n - 1, a + 1); k++) if (tokCost(md.toks[k], x.word) < 1) { rep = true; break; }
    const frag = a < n && x.word.length < md.toks[a].length && md.toks[a].startsWith(x.word);
    if ((rep || frag) && n > 0) {
      if (x.j !== lastJ + 1) stumbleEvents++;
      lastJ = x.j;
      const d = md.tokDisp[Math.min(a, n - 1)];
      if (dstat[d] === "ok") dstat[d] = "stumble";
    } else extra.push(x.word);
  });
  let medPauses = 0;
  // Some browsers hand over several words at once. Words that arrive together share a timestamp, so the wait before a
  // batch is reduced by the time the previous batch takes to say (about 0.35s a word); otherwise normal reading would look like hesitation.
  let bs = 0;
  for (let j = 1; j < times.length && j < al.hypTok.length; j++) {
    if (times[j] === times[j - 1]) continue;
    const b = j - bs;
    const gap = times[j] - times[j - 1] - Math.max(0, b - 1) * 350;
    bs = j;
    if (gap >= 1000 && gap < 1800) medPauses++;
    if (gap >= 1800) { const t = al.hypTok[j]; if (t >= 0) { const d = md.tokDisp[t]; pauseGap[d] = Math.max(pauseGap[d], gap); } }
  }
  const counts = { mis: 0, skip: 0, stumble: 0, pause: 0 };
  for (let d = 0; d < nW; d++) {
    const s = dstat[d];
    if (s === "mis") counts.mis++; else if (s === "skip") counts.skip++; else if (s === "stumble") counts.stumble++;
    if (pauseGap[d] > 0) counts.pause++;
  }
  return { dstat, said, pauseGap, cursor, counts, stumbleEvents, extra, medPauses };
}

function buildOral(md: Model, al: Align, times: number[], norm: number, partial: boolean = false): OralResult {
  const r = readStats(md, al, times, !partial, partial);
  const nW = md.words.length;
  const wordsRead = r.cursor;
  const t0 = times.length ? times[0] : 0, t1 = times.length ? times[times.length - 1] : 0;
  const seconds = Math.max(1, Math.round(((t1 - t0) / 1000 + 0.5) * 10) / 10);
  let correct = 0, correctRead = 0;
  r.dstat.forEach((s: DStat, d: number) => { if (s === "ok" || s === "stumble") { correct++; if (d < wordsRead) correctRead++; } });
  const flags: OralFlag[] = [];
  let d = 0;
  while (d < nW) {
    const s = r.dstat[d];
    if (s === "skip") {
      let e = d;
      while (e + 1 < nW && r.dstat[e + 1] === "skip") e++;
      const len = e - d + 1;
      flags.push({ d, len, type: "skip", word: md.words.slice(d, Math.min(e + 1, d + 6)).join(" ") + (len > 6 ? " …" : ""), unread: d >= wordsRead && e === nW - 1 && len > 3 });
      d = e + 1;
      continue;
    }
    if (s === "mis") flags.push({ d, type: "misread", word: md.words[d], said: r.said[d] });
    else if (s === "stumble") flags.push({ d, type: "stumble", word: md.words[d] });
    if (r.pauseGap[d] > 0 && s !== "mis") flags.push({ d, type: "pause", word: md.words[d], gap: r.pauseGap[d] });
    d++;
  }
  const accuracy = nW ? correct / nW : 0;
  const wpm = Math.round((wordsRead / seconds) * 60), wcpm = Math.round((correctRead / seconds) * 60);
  const pauses = flags.filter((f: OralFlag) => f.type === "pause").length;
  const a = clamp((accuracy - 0.85) / 0.15), rr = clamp(wcpm / norm);
  const sm = clamp(1 - (pauses + r.stumbleEvents + r.medPauses * 0.3 + r.extra.length * 0.3) / Math.max(5, wordsRead / 12));
  const fluency = Math.round(100 * (0.4 * a + 0.3 * rr + 0.3 * sm));
  return { seconds, wordsRead, total: nW, correct, correctRead, wpm, wcpm, accuracy, fluency, flags, extra: r.extra, stumbles: r.stumbleEvents, medPauses: r.medPauses, endedEarly: flags.some((f: OralFlag) => !!f.unread) };
}

function syllables(word: string): string[] {
  const s = word.toLowerCase().replace(/[^a-z]/g, "");
  if (s.length <= 3) return [s];
  const m = s.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]*$|[^aeiouy](?=[^aeiouy]))?/g);
  if (!m) return [s];
  const parts = [...m];
  const joined = parts.join("");
  if (joined.length < s.length && s.startsWith(joined)) parts[parts.length - 1] += s.slice(joined.length);
  if (parts.length > 1 && /^[^aeiouy]*e$/.test(parts[parts.length - 1]) && !/le$/.test(s)) { const last = parts.pop() as string; parts[parts.length - 1] += last; }
  return parts.join("") === s ? parts : [s];
}
function speak(parts: { text: string; rate: number }[]) {
  try {
    const w = window as any;
    const ss = w.speechSynthesis;
    if (!ss) return;
    if (ss.speaking || ss.pending) ss.cancel();
    try { ss.resume(); } catch (e) { /* not paused */ }
    parts.forEach((p: { text: string; rate: number }) => { const u = new w.SpeechSynthesisUtterance(p.text); u.lang = "en-US"; u.rate = p.rate; ss.speak(u); });
  } catch (e) { /* speech output not available */ }
}
function getSR(): any {
  try { const w = window as any; return w.SpeechRecognition || w.webkitSpeechRecognition || null; } catch (e) { return null; }
}
function flagLabel(x: OralFlag): string {
  const w = cleanWord(x.word) || x.word;
  if (x.type === "misread") return `said “${x.said || "?"}” for “${w}”`;
  if (x.type === "skip") return x.unread ? `didn't reach “${x.word}”` : `skipped “${x.word}”`;
  if (x.type === "stumble") return `stumbled on “${w}”`;
  return `paused ${((x.gap || 0) / 1000).toFixed(1)}s before “${w}”`;
}
function sentenceRange(md: Model, d: number): [number, number] {
  let ss = 0;
  md.sentStart.forEach((s: number) => { if (s <= d) ss = s; });
  const nx = md.sentStart.find((s: number) => s > d);
  return [ss, nx === undefined ? md.words.length : nx];
}
function phraseRange(md: Model, f: OralFlag): [number, number] {
  const [ss, se] = sentenceRange(md, f.d);
  const len = f.type === "skip" ? (f.len || 1) : 1;
  const s = Math.max(ss, f.d - 4);
  const e = Math.min(se, f.d + len + 4, s + 14);
  return [s, Math.max(e, Math.min(f.d + 1, md.words.length))];
}

const UNSUPPORTED_MSG = "Read-aloud needs speech recognition, which this browser doesn't support. On iPhone, open this page in Safari (not inside another app). On a computer, use Chrome or Safari. You can read silently instead; the rest of the test still works.";
const MIC_MSG = "The microphone or speech recognition is blocked. On iPhone: Settings → Apps → Safari → Microphone → Allow (or tap aA in the address bar → Website Settings → Microphone → Allow), and turn on Settings → Siri (Siri & Dictation) or Settings → General → Keyboard → Enable Dictation, because iPhone speech recognition needs it. Then reload the page and try again. Or skip read-aloud and read silently.";

interface SkillStat { right: number; total: number }
interface OralAgg { accuracy: number; wcpm: number; wpm: number; fluency: number; flags: { idx: number; f: OralFlag }[]; fixed: number; total: number; extra: number; medPauses: number; stumbles: number; endedEarly: string[]; words: number; norm: number }
interface Analysis { grade: number; wpm: number; norm: number; speedKind: "silent" | "aloud"; comp: number; skills: Record<Skill, SkillStat>; tapped: string[]; tappedAvg: number; fastFlag: number; staminaDrop: number; oral: OralAgg | null }

function attemptNorm(a: Attempt): number { return a.oral ? oralNormFor(PASSAGES[a.idx].level) : normFor(PASSAGES[a.idx].level); }

function analyze(rec: TestRecord): Analysis {
  const atts = rec.attempts;
  const passed = atts.filter((a: Attempt) => passes(a)).map((a: Attempt) => a.idx);
  let grade = 2;
  if (passed.length) {
    const hi = Math.max(...passed);
    grade = PASSAGES[hi].level;
    const next = atts.find((a: Attempt) => a.idx === hi + 1);
    if (next && next.score >= 0.6 && (!next.oral || next.oral.accuracy >= 0.9)) grade = PASSAGES[hi].level + 1;
  }
  const silent = atts.filter((a: Attempt) => !a.oral);
  const aloud = atts.filter((a: Attempt) => !!a.oral);
  const sw = silent.reduce((s: number, a: Attempt) => s + a.words, 0);
  const ssec = silent.reduce((s: number, a: Attempt) => s + a.seconds, 0);
  const silentWpm = silent.length ? Math.round((sw / Math.max(1, ssec)) * 60) : 0;
  let oral: OralAgg | null = null;
  if (aloud.length) {
    let total = 0, correct = 0, read = 0, correctRead = 0, secs = 0, flu = 0, extra = 0, med = 0, stum = 0;
    const flags: { idx: number; f: OralFlag }[] = [];
    const ended: string[] = [];
    aloud.forEach((a: Attempt) => {
      const o = a.oral as OralResult;
      total += o.total; correct += o.correct; read += o.wordsRead; correctRead += o.correctRead; secs += o.seconds;
      flu += o.fluency; extra += o.extra.length; med += o.medPauses; stum += o.stumbles;
      o.flags.forEach((f: OralFlag) => flags.push({ idx: a.idx, f }));
      if (o.endedEarly) ended.push(PASSAGES[a.idx].title);
    });
    const fixable = flags.filter((x: { f: OralFlag }) => !x.f.unread);
    oral = {
      accuracy: total ? correct / total : 0, wcpm: Math.round((correctRead / Math.max(1, secs)) * 60), wpm: Math.round((read / Math.max(1, secs)) * 60),
      fluency: Math.round(flu / aloud.length), flags, fixed: fixable.filter((x: { f: OralFlag }) => !!x.f.fixed).length, total: fixable.length,
      extra, medPauses: med, stumbles: stum, endedEarly: ended, words: read, norm: oralNormFor(grade),
    };
  }
  let right = 0, total = 0;
  const skills: Record<Skill, SkillStat> = { literal: { right: 0, total: 0 }, main: { right: 0, total: 0 }, inference: { right: 0, total: 0 }, vocab: { right: 0, total: 0 }, sequence: { right: 0, total: 0 } };
  atts.forEach((a: Attempt) => {
    PASSAGES[a.idx].questions.forEach((q: Question, i: number) => {
      skills[q.skill].total += 1; total += 1;
      if (a.correct[i]) { skills[q.skill].right += 1; right += 1; }
    });
  });
  const tapped: string[] = [];
  atts.forEach((a: Attempt) => a.tapped.forEach((w: string) => { if (!tapped.includes(w)) tapped.push(w); }));
  const tappedAvg = atts.length ? atts.reduce((s: number, a: Attempt) => s + a.tapped.length, 0) / atts.length : 0;
  const fastFlag = Math.max(0, ...silent.map((a: Attempt) => a.wpm));
  let staminaDrop = 0;
  if (atts.length >= 3) {
    const f = atts[0], l = atts[atts.length - 1];
    const fr = f.wpm / attemptNorm(f), lr = l.wpm / attemptNorm(l);
    staminaDrop = fr > 0 ? 1 - lr / fr : 0;
  }
  const speedKind: "silent" | "aloud" = silent.length ? "silent" : "aloud";
  return {
    grade, wpm: silent.length ? silentWpm : (oral ? oral.wpm : 0), norm: speedKind === "silent" ? normFor(grade) : oralNormFor(grade), speedKind,
    comp: total ? right / total : 0, skills, tapped, tappedAvg, fastFlag, staminaDrop, oral,
  };
}

interface Fix { title: string; detail: string }
interface Problem { id: string; title: string; severity: number; what: string; evidence: string; why: string; fixes: Fix[]; daily: string; goal: string }

const WEIGHTS: Record<string, number> = { vocab: 1, decode: 1, main: 0.95, inference: 0.9, skim: 0.9, slow: 0.85, multisyl: 0.85, skipwords: 0.8, choppy: 0.8, literal: 0.8, sequence: 0.75, stumble: 0.75, reread: 0.7, stamina: 0.7 };

function missText(s: SkillStat, name: string): string { return `You missed ${s.total - s.right} of ${s.total} ${name} questions.`; }
function skillSeverity(s: SkillStat): number {
  if (s.total === 0) return 0;
  const miss = 1 - s.right / s.total;
  if (s.total >= 2 && miss >= 0.5) return miss;
  if (s.total >= 3 && miss >= 0.33) return 0.35;
  if (s.total === 1 && miss === 1) return 0.4;
  return 0;
}

type FlagRef = { idx: number; f: OralFlag };

function buildProblems(an: Analysis, rec: TestRecord): Problem[] {
  const h = rec.habits;
  const W = an.wpm, N = an.norm, ratio = N ? W / N : 1;
  const gt = gradeText(an.grade);
  const out: Problem[] = [];
  const pct = Math.round(an.comp * 100);
  const aloudOnly = an.speedKind === "aloud";

  let slowSev = 0;
  if (ratio < 0.8) slowSev = Math.min(1, 0.4 + (0.8 - ratio) / 0.4);
  else if (ratio < 0.95 && (h.subvocal === "Yes, every word" || h.style === "One word at a time")) slowSev = 0.4;
  if (slowSev > 0) {
    const t1 = Math.round(W * 1.1), target = Math.max(t1 + 10, Math.min(N, Math.round(W * 1.3)));
    let ev = `You averaged ${W} words per minute${aloudOnly ? " reading out loud" : ""}. Readers at ${gt} usually read about ${N}${aloudOnly ? " out loud" : ""}.`;
    if (h.subvocal === "Yes, every word") ev += " You said you hear every word in your head.";
    if (h.style === "One word at a time") ev += " You said your eyes move one word at a time.";
    out.push({
      id: "slow", title: "Reading too slowly for your level", severity: slowSev,
      what: "You move through text slower than readers at your level. That usually comes from saying every word in your head, reading one word at a time, or jumping back over lines.",
      evidence: ev,
      why: "Slow reading burns your attention on the words, so less is left for meaning. Long documents like manuals, court papers and policy emails feel exhausting and take twice as long.",
      fixes: [
        { title: "Pacing drill (on this page)", detail: `Start at ${t1} wpm with 3-word chunks. Keep your eyes on the highlight and never go back. Add 10 wpm every 3 days, up to ${target}.` },
        { title: "Pointer pacing", detail: "Slide a finger or pen under each line a little faster than feels comfortable. Your eyes follow it and stop backtracking. 5 minutes on any article." },
        { title: "Phrase chunking", detail: "Read in groups of 3–4 words: “on a summer afternoon / a parking lot / can be twenty degrees hotter.” Mark slashes in a paragraph, then read chunk by chunk." },
        { title: "Timed rereads", detail: "Read the same passage 3 times, timing each. Aim to be 15% faster on the third read with the same understanding." },
        { title: "Quiet the inner voice", detail: "On easy text, softly hum or count 1-2-3 in your head for 2 minutes. It stops you from pronouncing each word so your eyes take in whole phrases." },
      ],
      daily: `Pacing drill at ${t1}+ wpm`, goal: `Reach ${target} wpm with 4 of 5 questions right`,
    });
  }

  if (!aloudOnly && ((ratio > 1.25 && an.comp < 0.7) || rec.attempts.some((a: Attempt) => !a.oral && a.wpm / normFor(PASSAGES[a.idx].level) > 1.3 && a.score <= 0.4))) {
    out.push({
      id: "skim", title: "Going fast but missing the meaning", severity: 0.5 + Math.max(0, 0.7 - an.comp),
      what: "You read quickly, but a lot of the meaning does not stick. Your eyes are covering the words faster than your brain is processing them.",
      evidence: `You averaged ${W} wpm (about ${N} is typical at your level) but got ${pct}% of questions right.`,
      why: "Speed only counts if you understand. Skimming makes you miss instructions and details, and you end up re-reading anyway.",
      fixes: [
        { title: "Preview, Question, Read, Review", detail: "30 seconds previewing the title and first lines; turn them into 2 questions; read to answer them; then say the answer in one sentence." },
        { title: "Paragraph check-ins", detail: "After every paragraph, stop and say what it said in 5–8 words before moving on." },
        { title: "Slow the pacing drill", detail: `Set the pacing drill to ${N} wpm, not faster, until you get 4 of 5 questions right.` },
        { title: "Accuracy first", detail: "Only push speed again once your retest shows 80% or better on every passage." },
      ],
      daily: "Preview-Question-Read-Review on one short article", goal: "4 of 5 right on every passage, then speed back up",
    });
  }

  let vocabSev = skillSeverity(an.skills.vocab);
  if (an.tappedAvg >= 3) vocabSev = Math.max(vocabSev, Math.min(1, 0.4 + an.tappedAvg / 20));
  if (vocabSev > 0) {
    const s = an.skills.vocab;
    let ev = `You missed ${s.total - s.right} of ${s.total} word-meaning questions`;
    ev += an.tapped.length ? ` and marked ${an.tapped.length} words as unknown or sticky (${an.tapped.slice(0, 8).join(", ")}${an.tapped.length > 8 ? "…" : ""}).` : ".";
    out.push({
      id: "vocab", title: "Unknown words are blocking you", severity: vocabSev,
      what: "Words you don't know make you stop, guess, or lose the thread of the sentence.",
      evidence: ev,
      why: "Vocabulary is the biggest thing separating reading levels. Each level up adds harder words, and once more than about 1 word in 20 is unknown, understanding drops fast.",
      fixes: [
        { title: "Word bank flashcards (on this page)", detail: "Your tapped, missed and misread words, with the sentence they came from. Guess from the sentence first, then flip. 5 minutes a day." },
        { title: "Context clue detective", detail: "When stuck, read the sentence before and after. Look for a definition, an example, a contrast word (but, unlike) or a cause (because). Guess, then check." },
        { title: "Learn word parts", detail: "dis- (not, away), pre- (before), re- (again), trans- (across), in-/im- (not), -tion (the act of), -able (can be), -ous (full of). One part a day." },
        { title: "Collect 3 words a day", detail: "From anything you read (news, work emails, court papers), write 3 new words and use each in a sentence about your own day." },
      ],
      daily: "Word bank flashcards + 3 new words", goal: "Know every word in your word bank",
    });
  }

  const mainSev = skillSeverity(an.skills.main);
  if (mainSev > 0) out.push({
    id: "main", title: "Losing the main idea", severity: mainSev,
    what: "You get pieces of the passage but have trouble saying what the whole thing is about.",
    evidence: missText(an.skills.main, "main-idea"),
    why: "Without the main idea, details have nothing to hang on. You remember less, and it's harder to use what you read, like explaining a new policy to your crew.",
    fixes: [
      { title: "One-sentence summary drill (on this page)", detail: "Read a paragraph, write its point in one sentence, then compare with the model answer." },
      { title: "Topic + point formula", detail: "Main idea = what it's about + what the author says about it. “Trees (topic) cool cities and should be planted fairly (point).”" },
      { title: "Paragraph titles", detail: "Give every paragraph a 3–5 word title in the margin or in your head." },
      { title: "Two-sentence explain", detail: "After reading anything, explain it out loud in 2 sentences as if to a new crew member." },
    ],
    daily: "One-sentence summary drill", goal: "One clear sentence for every paragraph",
  });

  const infSev = skillSeverity(an.skills.inference);
  if (infSev > 0) out.push({
    id: "inference", title: "Not reading between the lines", severity: infSev,
    what: "You understand what the text says directly but miss what it suggests: the reasons, attitudes and conclusions the writer expects you to work out.",
    evidence: missText(an.skills.inference, "inference"),
    why: "Harder texts state less and imply more. Inference is how you understand why something happened, what a writer really means, and what's coming next.",
    fixes: [
      { title: "It says / I know / So", detail: "For a key sentence, note what it says, what you already know, and what that means together." },
      { title: "Ask “why is this here?”", detail: "After each paragraph, ask why the writer included that detail or comparison." },
      { title: "Prediction stops", detail: "Halfway through, stop and predict what comes next and why. Check when you finish." },
      { title: "Inference prompts (on this page)", detail: "Use the 5 question prompts in the drills section on anything you read." },
    ],
    daily: "It says / I know / So on 2 paragraphs", goal: "Explain the “why” behind each paragraph",
  });

  const seqSev = skillSeverity(an.skills.sequence);
  if (seqSev > 0) out.push({
    id: "sequence", title: "Mixing up order and cause-effect", severity: seqSev,
    what: "You have trouble tracking what happened first, what caused what, and what resulted.",
    evidence: missText(an.skills.sequence, "order and cause-effect"),
    why: "Instructions, procedures, history and science all depend on order and cause. Mixing them up leads to wrong conclusions and missed steps.",
    fixes: [
      { title: "Signal word hunt", detail: "Circle or notice: first, then, after, before, because, so, as a result, led to, therefore." },
      { title: "Arrow notes", detail: "Write 3 boxes with arrows: cause → effect → next effect. Do one chain per article." },
      { title: "First-Then-Finally retell", detail: "Retell the passage out loud using “First… Then… Finally…”." },
    ],
    daily: "Arrow notes on one article", goal: "Retell any passage in the right order",
  });

  const litSev = skillSeverity(an.skills.literal);
  if (litSev > 0) out.push({
    id: "literal", title: "Details aren't sticking", severity: litSev,
    what: "Facts, names and numbers fade right after you read them.",
    evidence: missText(an.skills.literal, "detail"),
    why: "If details don't stick, you keep going back, which slows you down and makes questions feel like guessing.",
    fixes: [
      { title: "Preview the questions", detail: "Before reading, look at headings or questions so you know what to catch." },
      { title: "Mental movie", detail: "Picture each fact as a scene: the convoy stuck in mud, the bee fanning its wings." },
      { title: "Number-name check", detail: "After reading, write every number, name and place you remember. Then check." },
      { title: "Stop and recall", detail: "After each paragraph, look away and say two facts from it." },
    ],
    daily: "Stop-and-recall after every paragraph", goal: "Recall key facts without looking",
  });

  let rrSev = 0;
  if (h.reread === "A lot") rrSev = 0.6; else if (h.reread === "A few times" && slowSev > 0) rrSev = 0.35;
  if (rrSev > 0) out.push({
    id: "reread", title: "Going back over lines (re-reading)", severity: rrSev,
    what: "Your eyes jump back to words and lines you already passed, often from habit rather than need.",
    evidence: `You said you re-read lines ${h.reread.toLowerCase()}.${slowSev > 0 ? ` Your speed of ${W} wpm shows the cost.` : ""}`,
    why: "Each jump back breaks up the sentence, so you understand less, not more, and it can cut your speed by a third.",
    fixes: [
      { title: "Card cover", detail: "Slide an index card or a folded paper down the page, covering lines you've already read." },
      { title: "No-pause pacing", detail: "Run the pacing drill without pausing; the highlight won't wait, which breaks the habit." },
      { title: "Mark and move on", detail: "If something is unclear, put a mental “?” and keep going. Most of the time the next sentence clears it up." },
    ],
    daily: "Card-cover reading for 5 minutes", goal: "Read a full page without going back",
  });

  let stSev = 0;
  if (an.staminaDrop >= 0.2) stSev = Math.min(1, an.staminaDrop + 0.3);
  if (h.drift === "Often") stSev = Math.max(stSev, 0.5);
  if (stSev > 0) {
    let ev = "";
    if (an.staminaDrop >= 0.2) ev += `Your pace, compared to what's typical for each level, dropped ${Math.round(an.staminaDrop * 100)}% from your first passage to your last. `;
    if (h.drift === "Often") ev += "You said your mind often drifts on long reading.";
    out.push({
      id: "stamina", title: "Focus fades on longer reading", severity: stSev,
      what: "You start strong, then slow down or drift as passages get longer.",
      evidence: ev.trim(),
      why: "Real reading (contracts, court papers, training guides, books) is long. If focus fades after a few minutes, you miss the important parts near the end.",
      fixes: [
        { title: "Build reading time", detail: "Start with 10 uninterrupted minutes. Add 2 minutes every few days." },
        { title: "Phone away", detail: "Notifications off or phone in another room while you read." },
        { title: "Section breaks", detail: "Split long text into sections and give yourself a one-line summary at each break." },
        { title: "Read when fresh", detail: "After an 11-hour shift, do a short session; save longer reading for days off or before work." },
      ],
      daily: "One uninterrupted reading block (+2 min every few days)", goal: "20 minutes straight with focus",
    });
  }

  if (an.oral) {
    const o = an.oral;
    const accP = Math.round(o.accuracy * 100);
    const wordOf = (f: OralFlag): string => cleanWord(f.word) || f.word;
    const fixedOf = (arr: FlagRef[]): string => `${arr.filter((x: FlagRef) => !!x.f.fixed).length} of ${arr.length}`;
    const uniqWords = (arr: FlagRef[]): string[] => { const s: string[] = []; arr.forEach((x: FlagRef) => { const w = wordOf(x.f); if (w && !s.includes(w)) s.push(w); }); return s; };
    const quoteList = (ws: string[], max: number): string => ws.slice(0, max).map((w: string) => `“${w}”`).join(", ") + (ws.length > max ? " and more" : "");
    const tgt = Math.round(Math.max(o.wcpm, 40) * 1.15);

    const mis = o.flags.filter((x: FlagRef) => x.f.type === "misread");
    if (mis.length >= 2 || (mis.length >= 1 && o.accuracy < 0.95)) {
      const ws = uniqWords(mis);
      out.push({
        id: "decode", title: "Misreading words (decoding)", severity: Math.min(1, 0.35 + mis.length * 0.07 + (o.accuracy < 0.95 ? 0.2 : 0)),
        what: "Out loud, you said a different word than the one on the page. That usually means guessing from the first letters or the shape of the word instead of reading every part of it.",
        evidence: `You said ${mis.slice(0, 6).map((x: FlagRef) => `“${x.f.said || "?"}” for “${wordOf(x.f)}”`).join(", ")}${mis.length > 6 ? " and more" : ""}. Read-aloud accuracy: ${accP}%. On the re-read you fixed ${fixedOf(mis)}.`,
        why: "Each misread word changes the meaning a little. Below about 95% accuracy, a passage stops making sense and you have to reread or guess.",
        fixes: [
          { title: "Syllable-breaking drill", detail: `Split each word into parts, say each part, then the whole word, 3 times: ${ws.slice(0, 6).map((w: string) => syllables(w).join("·")).join(", ")}.` },
          { title: "Hear it, then say it", detail: "In the word bank flashcards, tap Hear it on each misread word, then say it 3 times while looking at every letter." },
          { title: "Finger under the word", detail: "On a long word, slide a finger under it left to right and say each part as your finger passes. Don't guess from the first letters." },
          { title: "Repeated reading", detail: "Read “Your mistake sentences” in the Practice read-aloud drill until you get 100% twice in a row." },
        ],
        daily: "Syllable-breaking drill on your misread words", goal: "98% accuracy reading aloud",
      });
    }

    const skips = o.flags.filter((x: FlagRef) => x.f.type === "skip" && !x.f.unread);
    const skipWords = skips.reduce((s: number, x: FlagRef) => s + (x.f.len || 1), 0);
    const runs = skips.filter((x: FlagRef) => (x.f.len || 1) >= 5).length;
    if (skipWords >= 3 || runs >= 1 || o.endedEarly.length) {
      let ev = skipWords ? `You skipped ${skipWords} word${skipWords === 1 ? "" : "s"}${runs ? `, including ${runs} stretch${runs === 1 ? "" : "es"} of 5 or more words (about a line)` : ""}: ${skips.slice(0, 5).map((x: FlagRef) => `“${x.f.word}”`).join(", ")}.` : "";
      if (o.endedEarly.length) ev += ` You stopped before the end of ${o.endedEarly.join(", ")}, so the rest counted as skipped.`;
      if (skips.length) ev += ` On the re-read you fixed ${fixedOf(skips)}.`;
      out.push({
        id: "skipwords", title: "Skipping words or lines", severity: Math.min(1, 0.3 + skipWords * 0.04 + runs * 0.2 + (o.endedEarly.length ? 0.15 : 0)),
        what: "Your eyes jumped over words or whole lines while reading out loud, so parts of the text never got read.",
        evidence: ev.trim(),
        why: "Skipped words are often the small ones that flip the meaning (not, only, never), and a skipped line leaves a gap you don't notice until the questions.",
        fixes: [
          { title: "Finger-tracking drill", detail: "Read out loud with a finger moving under every word, 5 minutes a day. Your voice should never get ahead of your finger." },
          { title: "Card under the line", detail: "Hold a card or folded paper under the line you're reading and slide it down only when you finish the line." },
          { title: "Line-end check", detail: "At the end of each line, glance at the first word of the next line before moving on." },
          { title: "Practice read-aloud drill", detail: "Run it with one goal: zero gray (skipped) words." },
        ],
        daily: "Finger-tracking read-aloud for 5 minutes", goal: "Zero skipped words on a full passage",
      });
    }

    const hard = o.flags.filter((x: FlagRef) => x.f.type === "pause" && syllables(wordOf(x.f)).length >= 3);
    const hardMis = mis.filter((x: FlagRef) => syllables(wordOf(x.f)).length >= 3);
    if (hard.length >= 2 || (hard.length >= 1 && hardMis.length >= 1)) {
      const ws = uniqWords([...hard, ...hardMis]);
      out.push({
        id: "multisyl", title: "Hesitating on long words", severity: Math.min(1, 0.35 + hard.length * 0.1 + hardMis.length * 0.05),
        what: "You stop for a couple of seconds before long words with several syllables, then push through them.",
        evidence: `You paused before ${hard.slice(0, 6).map((x: FlagRef) => `“${wordOf(x.f)}” (${((x.f.gap || 0) / 1000).toFixed(1)}s)`).join(", ")}${hardMis.length ? ` and misread ${quoteList(uniqWords(hardMis), 4)}` : ""}.`,
        why: "Every stop breaks the sentence apart, so by the time the word comes out, the meaning of the sentence has slipped.",
        fixes: [
          { title: "Syllable-breaking drill", detail: `Say each part, then the whole word: ${ws.slice(0, 6).map((w: string) => syllables(w).join("·")).join(", ")}.` },
          { title: "Preview the long words", detail: "Before reading, scan the passage for words with 3 or more syllables and say each one out loud first." },
          { title: "Peel the parts", detail: "Take off the beginning and the ending first: re + con + struct, dis + place + ing, im + pair + ment." },
          { title: "Hear it in the word bank", detail: "Tap Hear it on each word that stopped you, then say it at normal speed 3 times." },
        ],
        daily: "Preview and say the long words first", goal: "No pauses of a second or more on long words",
      });
    }

    const st = o.flags.filter((x: FlagRef) => x.f.type === "stumble");
    if (st.length >= 3 || o.stumbles >= 3) {
      const ws = uniqWords(st);
      out.push({
        id: "stumble", title: "Stumbling and restarting", severity: Math.min(1, 0.3 + o.stumbles * 0.06),
        what: "You repeat words or start phrases over when reading out loud.",
        evidence: `You repeated or restarted ${o.stumbles} time${o.stumbles === 1 ? "" : "s"}${ws.length ? `, around ${quoteList(ws, 6)}` : ""}. On the re-read you fixed ${fixedOf(st)}.`,
        why: "Restarts double the work and break up phrases, which slows you down and makes it harder to hold the meaning.",
        fixes: [
          { title: "Repeated reading", detail: `Read the same short passage out loud 3 times in a row. Target ${tgt} words correct per minute by the third read.` },
          { title: "Silent preview first", detail: "Read the sentence silently once, then out loud. Knowing what's coming stops most restarts." },
          { title: "Echo reading", detail: "In the mistake review, tap Hear the phrase, listen, then read it right after in the same rhythm." },
          { title: "Keep going", detail: "If you trip on a word, fix that word and keep going. Don't start the sentence over." },
        ],
        daily: "Repeated reading: 3 reads of one short passage", goal: `${tgt} words correct per minute`,
      });
    }

    const choppy = o.medPauses >= Math.max(5, o.words / 10) || (o.wcpm < 0.7 * o.norm && o.accuracy >= 0.9);
    if (choppy) {
      out.push({
        id: "choppy", title: "Choppy, word-by-word reading aloud", severity: Math.min(1, 0.45 + clamp((o.norm - o.wcpm) / o.norm)),
        what: "Out loud, you read one word at a time with small pauses between them instead of in smooth phrases.",
        evidence: `You read at ${o.wcpm} words correct per minute (about ${o.norm} is typical out loud at your level), with ${o.medPauses} short pauses between words. Fluency score: ${o.fluency}/100.`,
        why: "Meaning lives in phrases, not single words. Word-by-word reading makes sentences hard to follow and tiring to get through.",
        fixes: [
          { title: "Phrase-chunk read-aloud", detail: "Run the pacing drill with 3-word chunks and read each highlighted chunk out loud as one unit." },
          { title: "Echo reading", detail: "Listen to a sentence (Hear the phrase), then read it back with the same rhythm." },
          { title: "Pause only at punctuation", detail: "Stop at commas and periods. Everywhere else, keep the words flowing." },
          { title: "Repeated reading", detail: `Three reads of the same paragraph in the Practice read-aloud drill, aiming for ${tgt} words correct per minute.` },
        ],
        daily: "Phrase-chunk read-aloud with the pacing drill", goal: `Fluency score above ${Math.min(95, o.fluency + 15)}`,
      });
    }
  }

  out.sort((a: Problem, b: Problem) => b.severity * (WEIGHTS[b.id] || 0.5) - a.severity * (WEIGHTS[a.id] || 0.5));
  if (out.length === 0) {
    out.push({
      id: "stretch", title: "Ready to move up a level", severity: 0.3,
      what: "No major problem showed up at your level. The next step is getting comfortable with harder text.",
      evidence: `You scored ${pct}% overall and read at ${W} wpm (about ${N} is typical at ${gt}).`,
      why: "Reading level grows by reading slightly-too-hard text regularly. Staying in easy material keeps you where you are.",
      fixes: [
        { title: "Read one level up", detail: "One article a day that feels a little hard: long news features, business articles, or non-fiction books." },
        { title: "Word bank", detail: "Save 3 new words a day in the flashcards and review them." },
        { title: "Speed nudge", detail: `Pacing drill at ${Math.round(W * 1.1)} wpm, 5 minutes a day.` },
        { title: "Retest", detail: "Retest in 3 weeks to confirm the next level." },
      ],
      daily: "One harder article + word bank", goal: "Pass the next level on retest",
    });
  }
  return out;
}

function impactWord(s: number): string { return s >= 0.6 ? "High" : s >= 0.4 ? "Medium" : "Low"; }

const MAIN_DRILLS: { from: string; text: string; model: string }[] = [
  { from: "How Bees Make Honey", text: PASSAGES[1].text.split(/\n\n/)[3], model: "Bees fan the nectar to dry it into thick honey, then seal it in wax so the colony can eat through winter." },
  { from: "Why Cities Plant Trees", text: PASSAGES[2].text.split(/\n\n/)[3], model: "Poorer neighborhoods have fewer trees and pay the price in heat, so cities are now planting where shade is missing." },
  { from: "The Hidden Cost of Sleep Debt", text: PASSAGES[3].text.split(/\n\n/)[2], model: "Not noticing how impaired you are is the real danger of sleep loss, because you keep taking risks." },
  { from: "The Road That Remade America", text: PASSAGES[4].text.split(/\n\n/)[2], model: "Highways quickly reshaped how goods moved, where people lived, and where businesses set up." },
  { from: "The Myth of Multitasking", text: PASSAGES[5].text.split(/\n\n/)[1], model: "Multitasking is really fast switching, and the small cost of each switch adds up to lost time and more mistakes." },
];

const INFERENCE_PROMPTS: string[] = [
  "Why did the writer include this detail or comparison?",
  "What does this person want or feel, and what in the text tells me?",
  "What would happen next if this kept going?",
  "What is the writer's opinion, even if they never say it outright?",
  "What is not being said that I would expect to see?",
];

function ButtonRow({ children }: { children?: ReactNode }) {
  return <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>{children}</div>;
}

function PassageView({ text }: { text: string }) {
  const theme = useGrokTheme();
  return (
    <div style={{ fontFamily: theme.font.family, fontSize: 18, lineHeight: "30px", color: theme.text.primary }}>
      {text.split(/\n\n+/).map((p: string, i: number) => <p key={i} style={{ margin: "0 0 16px 0" }}>{p}</p>)}
    </div>
  );
}

function TapPassage({ text, tapped, onToggle }: { text: string; tapped: string[]; onToggle: (w: string) => void }) {
  const theme = useGrokTheme();
  return (
    <div style={{ fontFamily: theme.font.family, fontSize: 18, lineHeight: "34px", color: theme.text.primary }}>
      {text.split(/\n\n+/).map((p: string, pi: number) => (
        <p key={pi} style={{ margin: "0 0 16px 0" }}>
          {p.split(/\s+/).filter((w: string) => w).map((w: string, wi: number) => {
            const c = cleanWord(w);
            const on = c.length > 0 && tapped.includes(c);
            return (
              <span key={wi}>
                <span
                  role="button"
                  onClick={() => { if (c) onToggle(c); }}
                  style={{ cursor: "pointer", padding: "3px 2px", borderRadius: 4, background: on ? theme.fill.accentSubtle : "transparent", textDecoration: on ? "underline" : "none", color: on ? theme.text.accentDeep : theme.text.primary }}
                >{w}</span>{" "}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

function ChoiceList({ question, options, value, onChange }: { question: string; options: string[]; value: number; onChange: (i: number) => void }) {
  const theme = useGrokTheme();
  return (
    <div style={{ fontFamily: theme.font.family, marginBottom: 8 }}>
      <div style={{ fontSize: 16, lineHeight: "24px", fontWeight: theme.weight.semibold, color: theme.text.primary, marginBottom: 8 }}>{question}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {options.map((o: string, i: number) => {
          const sel = value === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onChange(i)}
              style={{
                textAlign: "left", width: "100%", padding: "12px 14px", borderRadius: theme.radius.lg, cursor: "pointer",
                fontFamily: theme.font.family, fontSize: 16, lineHeight: "22px", color: theme.text.primary,
                background: sel ? theme.fill.secondary : theme.bg.base,
                border: `${sel ? 2 : 1}px solid ${sel ? theme.border.strong : theme.border.default}`,
              }}
            >{o}</button>
          );
        })}
      </div>
    </div>
  );
}

function PacingDrill({ text, wpm, chunk }: { text: string; wpm: number; chunk: number }) {
  const theme = useGrokTheme();
  const paras: string[][] = text.split(/\n\n+/).map((p: string) => p.split(/\s+/).filter((w: string) => w));
  const total = paras.reduce((s: number, p: string[]) => s + p.length, 0);
  const totalChunks = Math.ceil(total / chunk);
  const [pos, setPos] = useState<number>(-1);
  const [running, setRunning] = useState<boolean>(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setPos(-1); setRunning(false); }, [text, wpm, chunk]);
  useEffect(() => {
    if (!running) return;
    const ms = Math.max(80, (chunk * 60000) / Math.max(40, wpm));
    const id = window.setInterval(() => setPos((p: number) => p + 1), ms);
    return () => window.clearInterval(id);
  }, [running, wpm, chunk]);
  useEffect(() => {
    if (pos >= totalChunks) setRunning(false);
    const c = box.current;
    if (c) {
      const el = c.querySelector("[data-cur='1']") as HTMLElement | null;
      if (el) {
        const top = el.offsetTop - c.offsetTop;
        if (top < c.scrollTop + 20 || top > c.scrollTop + c.clientHeight - 60) c.scrollTop = Math.max(0, top - 80);
      }
    }
  }, [pos, totalChunks]);
  let gi = 0;
  const done = pos >= totalChunks;
  const secs = Math.round((total / Math.max(40, wpm)) * 60);
  return (
    <div style={{ fontFamily: theme.font.family }}>
      <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginBottom: 8 }}>
        {total} words at {wpm} wpm takes about {secs} seconds. Keep your eyes on the highlighted chunk. Don't go back. For phrase-chunk read-aloud, say each chunk out loud as one unit.
      </div>
      <div ref={box} style={{ position: "relative", maxHeight: 300, overflowY: "auto", border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.xl, padding: 16, fontSize: 18, lineHeight: "32px", marginBottom: 12 }}>
        {paras.map((p: string[], pi: number) => (
          <p key={pi} style={{ margin: "0 0 14px 0" }}>
            {p.map((w: string, wi: number) => {
              const ci = Math.floor(gi / chunk);
              const first = gi % chunk === 0;
              gi += 1;
              const cur = ci === pos;
              const past = pos >= 0 && ci < pos;
              return (
                <span key={wi} data-cur={cur && first ? "1" : "0"} style={{ background: cur ? theme.fill.accentSubtle : "transparent", color: cur ? theme.text.primary : past ? theme.text.tertiary : pos < 0 ? theme.text.primary : theme.text.secondary, borderRadius: 4, padding: "2px 0" }}>{w} </span>
              );
            })}
          </p>
        ))}
      </div>
      <ButtonRow>
        {!running && !done && <Button label={pos < 0 ? "Start" : "Resume"} icon="play" variant="primary" onClick={() => { if (pos < 0) setPos(0); setRunning(true); }} />}
        {running && <Button label="Pause" onClick={() => setRunning(false)} />}
        <Button label="Restart" icon="refresh" onClick={() => { setPos(-1); setRunning(false); }} />
        <span style={{ fontSize: 14, color: theme.text.secondary }}>
          {done ? `Done: ${total} words at ${wpm} wpm. Say the main point in one sentence.` : pos >= 0 ? `Chunk ${pos + 1} of ${totalChunks}` : ""}
        </span>
      </ButtonRow>
    </div>
  );
}

function ReadAloud({ text, norm, onDone, onSkip }: { text: string; norm: number; onDone: (r: OralResult) => void; onSkip?: () => void }) {
  const theme = useGrokTheme();
  const model = useMemo(() => buildModel(text), [text]);
  const hasSR = getSR() !== null;
  type RStatus = "idle" | "listening" | "paused" | "done" | "error";
  const [status, setStatusState] = useState<RStatus>(hasSR ? "idle" : "error");
  const [err, setErr] = useState<string>(hasSR ? "" : UNSUPPORTED_MSG);
  const [segs, setSegs] = useState<string[][]>([]);
  const [heard, setHeard] = useState<string>("");
  const [count, setCount] = useState<number | null>(null);
  const [quiet, setQuiet] = useState<boolean>(false);
  const [finalR, setFinalR] = useState<OralResult | null>(null);
  const [pauseMsg, setPauseMsg] = useState<string>("");
  const [askFinish, setAskFinish] = useState<boolean>(false);
  const [review, setReview] = useState<{ r: OralResult; sel: number; k: number } | null>(null);
  const recRef = useRef<any>(null);
  const activeRef = useRef<boolean>(false);
  const doneRef = useRef<boolean>(false);
  const genRef = useRef<number>(0);
  const statusRef = useRef<RStatus>(hasSR ? "idle" : "error");
  const segsRef = useRef<{ H: string[]; T: number[] }[]>([{ H: [], T: [] }]);
  const committedRef = useRef<string[]>([]);
  const committedTextRef = useRef<string>("");
  const sessionRef = useRef<string[]>([]);
  const sessionTextRef = useRef<string>("");
  const heardPrevRef = useRef<string>("");
  const keyRef = useRef<string>("");
  const lastChangeRef = useRef<number>(0);
  const segStartRef = useRef<number>(0);
  const offRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const nearRef = useRef<boolean>(false);
  const restartsRef = useRef<number[]>([]);
  const fixMapRef = useRef<Record<string, { fixed: boolean; tries: number }>>({});
  const boxRef = useRef<HTMLDivElement>(null);
  const finishRef = useRef<() => void>(() => undefined);
  const pauseRef = useRef<(m: string) => void>(() => undefined);

  const go = (s: RStatus) => { statusRef.current = s; setStatusState(s); };
  const now = (): number => Date.now() - offRef.current;
  const flatT = (): number[] => segsRef.current.reduce((a: number[], s: { H: string[]; T: number[] }) => a.concat(s.T), []);
  const hasHyp = (): boolean => segsRef.current.some((s: { H: string[] }) => s.H.length > 0);
  const applyFixes = (r: OralResult): OralResult => ({ ...r, flags: r.flags.map((f: OralFlag) => { const m = fixMapRef.current[`${f.type}:${f.d}`]; return m ? { ...f, fixed: !!f.fixed || m.fixed, tries: Math.max(f.tries || 0, m.tries) } : f; }) });
  const recordFixes = (r: OralResult) => { r.flags.forEach((f: OralFlag) => { if (f.fixed || f.tries) fixMapRef.current[`${f.type}:${f.d}`] = { fixed: !!f.fixed, tries: f.tries || 0 }; }); };

  const al = useMemo(() => alignSegs(model.toks, segs), [model, segs]);
  const settled = status === "paused" || !!finalR;
  const live = useMemo(() => readStats(model, al, flatT(), !!finalR, settled), [model, al, finalR, settled]);
  const n = model.toks.length;
  nearRef.current = n > 0 && n - al.end <= 6;

  const stopRec = () => { try { if (recRef.current) recRef.current.abort(); } catch (e) { /* already stopped */ } };
  const fail = (msg: string) => { activeRef.current = false; genRef.current++; stopRec(); go("error"); setErr(msg); setCount(null); };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true; activeRef.current = false; genRef.current++;
    try { if (recRef.current) recRef.current.stop(); } catch (e) { /* already stopped */ }
    setCount(null); setAskFinish(false); setReview(null);
    if (!hasHyp()) { doneRef.current = false; go("idle"); setErr("We didn't hear any reading. Tap Start reading aloud and read out loud, or skip read-aloud."); return; }
    const r = applyFixes(buildOral(model, alignSegs(model.toks, segsRef.current.map((s: { H: string[] }) => s.H)), flatT(), norm));
    setFinalR(r); go("done");
    onDone(r);
  };
  finishRef.current = finish;

  // Mid-passage silence, a dropped connection or iOS ending recognition early never ends the passage:
  // it pauses listening and keeps the exact reading position (segments + cursor + timer offset).
  const pauseNow = (msg: string) => {
    if (statusRef.current !== "listening") return;
    activeRef.current = false; genRef.current++;
    stopRec();
    heardPrevRef.current = (heardPrevRef.current + " " + committedTextRef.current + " " + sessionTextRef.current).trim();
    committedRef.current = []; committedTextRef.current = ""; sessionRef.current = []; sessionTextRef.current = "";
    pausedAtRef.current = Date.now();
    setCount(null); setQuiet(false); setPauseMsg(msg); go("paused");
  };
  pauseRef.current = pauseNow;

  const trouble = (msg: string, fallback: string) => {
    if (hasHyp()) { if (nearRef.current) finishRef.current(); else pauseRef.current(msg); }
    else fail(fallback);
  };

  const launch = (SR: any) => {
    let rec: any;
    try { rec = new SR(); } catch (e) { fail(UNSUPPORTED_MSG); return; }
    const myGen = ++genRef.current;
    rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    rec.onresult = (e: any) => {
      if (myGen !== genRef.current) return;
      let fin = "", inter = "";
      for (let k = 0; k < e.results.length; k++) { const r = e.results[k]; if (r.isFinal) fin += r[0].transcript + " "; else inter += r[0].transcript + " "; }
      const sText = (fin + inter).trim();
      const sess = speechTokens(sText);
      sessionRef.current = sess; sessionTextRef.current = sText;
      const all = committedRef.current.concat(sess);
      const key = all.join(" ");
      if (key !== keyRef.current) {
        const t = now();
        const cur = segsRef.current[segsRef.current.length - 1];
        const T = cur.T.slice(0, all.length);
        for (let j = T.length; j < all.length; j++) T.push(t);
        cur.H = all; cur.T = T; keyRef.current = key;
        if (all.length > 0) lastChangeRef.current = t;
        setSegs(segsRef.current.map((s: { H: string[] }) => s.H));
        setHeard((heardPrevRef.current + " " + committedTextRef.current + " " + sText).trim());
      }
    };
    rec.onerror = (e: any) => {
      if (myGen !== genRef.current) return;
      const c = e && e.error;
      if (c === "not-allowed" || c === "service-not-allowed" || c === "audio-capture") trouble(MIC_MSG, MIC_MSG);
      else if (c === "network") trouble("Lost the connection that speech recognition needs. Your place is saved. Check your internet, then tap Continue reading from here.", "Speech recognition needs an internet connection. Check your connection and try again, or skip read-aloud.");
      else if (c === "language-not-supported") fail(UNSUPPORTED_MSG);
    };
    rec.onend = () => {
      if (myGen !== genRef.current) return;
      committedRef.current = committedRef.current.concat(sessionRef.current);
      committedTextRef.current = (committedTextRef.current + " " + sessionTextRef.current).trim();
      sessionRef.current = []; sessionTextRef.current = "";
      if (activeRef.current) {
        const t = Date.now();
        restartsRef.current = restartsRef.current.filter((x: number) => t - x < 4000).concat(t);
        if (restartsRef.current.length > 6) { trouble("Listening keeps stopping on this device. Your place is saved. Tap Continue reading from here to keep going.", "Speech recognition keeps stopping in this browser. Try Safari or Chrome, or skip read-aloud."); return; }
        window.setTimeout(() => { if (activeRef.current && myGen === genRef.current) launch(SR); }, 120);
      }
    };
    recRef.current = rec;
    try { rec.start(); } catch (e) { trouble(MIC_MSG, MIC_MSG); }
  };

  const start = () => {
    const SR = getSR();
    if (!SR) { fail(UNSUPPORTED_MSG); return; }
    segsRef.current = [{ H: [], T: [] }];
    committedRef.current = []; committedTextRef.current = ""; sessionRef.current = []; sessionTextRef.current = ""; heardPrevRef.current = "";
    keyRef.current = ""; lastChangeRef.current = 0; segStartRef.current = 0; offRef.current = 0; restartsRef.current = []; fixMapRef.current = {};
    doneRef.current = false;
    setSegs([]); setHeard(""); setCount(null); setQuiet(false); setErr(""); setFinalR(null); setPauseMsg(""); setAskFinish(false); setReview(null);
    activeRef.current = true; go("listening");
    segStartRef.current = now();
    launch(SR);
  };

  // Resume from the saved spot: new speech is re-aligned starting at the saved word, and the time spent paused is not counted.
  const resume = () => {
    const SR = getSR();
    if (!SR) { fail(UNSUPPORTED_MSG); return; }
    offRef.current += Date.now() - pausedAtRef.current;
    const last = segsRef.current[segsRef.current.length - 1];
    if (last.H.length > 0) segsRef.current.push({ H: [], T: [] });
    keyRef.current = ""; restartsRef.current = [];
    lastChangeRef.current = now(); segStartRef.current = now();
    setReview(null); setPauseMsg(""); setAskFinish(false); setErr(""); setQuiet(false); setCount(null);
    activeRef.current = true; go("listening");
    launch(SR);
  };

  const pressDone = () => {
    if (!hasHyp() || nearRef.current) { finish(); return; }
    pauseNow("");
    setAskFinish(true);
  };

  const openReview = (d?: number) => {
    if (statusRef.current !== "paused") return;
    const r = applyFixes(buildOral(model, alignSegs(model.toks, segsRef.current.map((s: { H: string[] }) => s.H)), flatT(), norm, true));
    if (!r.flags.length) return;
    let sel = 0;
    if (d !== undefined) { const i = r.flags.findIndex((f: OralFlag) => f.d === d || (f.type === "skip" && d >= f.d && d < f.d + (f.len || 1))); if (i >= 0) sel = i; }
    setReview({ r, sel, k: Date.now() });
  };

  useEffect(() => {
    if (status !== "listening") return;
    const id = window.setInterval(() => {
      if (statusRef.current !== "listening") return;
      const t = now();
      const cur = segsRef.current[segsRef.current.length - 1];
      if (!cur || cur.H.length === 0) {
        const idle = t - segStartRef.current;
        setCount(null);
        if (segsRef.current.length > 1) { setQuiet(idle > 6000); if (idle > 12000) pauseRef.current("Didn't hear anything. Your place is saved. Tap Continue reading from here when you're ready."); }
        else setQuiet(idle > 9000);
        return;
      }
      setQuiet(false);
      const sil = t - lastChangeRef.current;
      if (nearRef.current) {
        const end = 2200;
        if (sil >= end) finishRef.current();
        else if (sil >= 600) setCount(Math.ceil((end - sil) / 100) / 10);
        else setCount(null);
      } else {
        setCount(null);
        if (sil >= 5800) pauseRef.current("Silence in the middle of a passage only pauses it. Keep reading from the highlighted word.");
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => () => { activeRef.current = false; genRef.current++; try { if (recRef.current) recRef.current.abort(); } catch (e) { /* already stopped */ } }, []);

  useEffect(() => {
    const c = boxRef.current;
    if (!c || (status !== "listening" && status !== "paused")) return;
    const el = c.querySelector("[data-cur='1']") as HTMLElement | null;
    if (el) { const top = el.offsetTop; if (top < c.scrollTop + 20 || top > c.scrollTop + c.clientHeight - 80) c.scrollTop = Math.max(0, top - 100); }
  }, [live.cursor, status]);

  const cnt = live.counts;
  const nW = model.words.length;
  const colorFor = (s: DStat): string => s === "ok" ? theme.text.success : s === "mis" ? theme.text.danger : s === "skip" ? theme.text.tertiary : s === "stumble" ? theme.text.warning : theme.text.primary;
  const markFor = (s: DStat, pause: boolean): string => s === "mis" ? "×" : s === "skip" ? "–" : s === "stumble" ? "↺" : pause ? "‖" : "";
  const heardTail = heard.split(/\s+/).filter((x: string) => x).slice(-30).join(" ");
  const curSegEmpty = segsRef.current[segsRef.current.length - 1].H.length === 0;
  const resumeWord = live.cursor < nW ? cleanWord(model.words[live.cursor]) || model.words[live.cursor] : "";
  const statusLine = status === "listening"
    ? (count !== null ? `Finishing… ${count.toFixed(1)}s. Keep reading to cancel.`
      : segsRef.current.length > 1 && curSegEmpty ? (quiet ? "Not hearing anything yet. Read from the highlighted word." : `Continue reading from here${resumeWord ? `: “${resumeWord}”` : ""}.`)
      : quiet ? "Not hearing anything yet. Check that the microphone is allowed, then read out loud." : "Listening. Read out loud at your normal pace. A pause in the middle just pauses it.")
    : status === "paused" ? `Paused at word ${Math.min(live.cursor + 1, nW)} of ${nW}. Your place is saved. Tap Continue reading from here.`
    : status === "done" ? "Reading scored." : status === "idle" ? "Tap Start reading aloud, then read the passage out loud. It ends by itself when you stop at the end." : "";
  const flagged = (d: number): boolean => { const s = live.dstat[d]; return status === "paused" && (s === "mis" || s === "skip" || s === "stumble"); };
  return (
    <div style={{ fontFamily: theme.font.family }}>
      {statusLine && <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.primary, fontWeight: count !== null || status === "paused" ? theme.weight.semibold : theme.weight.regular, marginBottom: 8 }}>{statusLine}</div>}
      {status === "paused" && pauseMsg && <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginBottom: 8 }}>{pauseMsg}</div>}
      {status === "error" && <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.primary, border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.lg, padding: 12, marginBottom: 12 }}>{err}</div>}
      {status !== "error" && err && <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginBottom: 8 }}>{err}</div>}
      {status !== "error" && (
        <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginBottom: 8 }}>
          <span style={{ color: theme.text.danger }}>{`Misread ${cnt.mis}`}</span>{" · "}
          <span>{`Skipped ${cnt.skip}`}</span>{" · "}
          <span style={{ color: theme.text.warning }}>{`Stumbles ${cnt.stumble}`}</span>{" · "}
          <span>{`Long pauses ${cnt.pause}`}</span>
        </div>
      )}
      <div ref={boxRef} style={{ position: "relative", maxHeight: 380, overflowY: "auto", border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.xl, padding: 16, fontSize: 19, lineHeight: "34px" }}>
        {model.paras.map((p: number[], pi: number) => (
          <p key={pi} style={{ margin: "0 0 14px 0" }}>
            {p.map((d: number) => {
              const s = live.dstat[d];
              const cur = (status === "listening" || status === "paused") && d === live.cursor;
              const mk = markFor(s, live.pauseGap[d] > 0);
              const fl = flagged(d);
              return (
                <span key={d} data-cur={cur ? "1" : "0"} data-d={d} role={fl ? "button" : undefined} onClick={fl ? () => openReview(d) : undefined} style={{ color: colorFor(s), textDecoration: s === "skip" ? "line-through" : cur || fl ? "underline" : "none", background: cur ? theme.fill.accentSubtle : "transparent", borderRadius: 4, padding: "2px 1px", fontWeight: cur ? theme.weight.semibold : theme.weight.regular, cursor: fl ? "pointer" : "inherit" }}>
                  {cur && status === "paused" ? "▶ " : ""}{model.words[d]}{mk ? <sup style={{ fontSize: 11, marginLeft: 1 }}>{mk}</sup> : null}{" "}
                </span>
              );
            })}
          </p>
        ))}
      </div>
      <div style={{ fontSize: 13, lineHeight: "18px", color: theme.text.tertiary, margin: "8px 0" }}>Green = read right · red × = misread · gray – = skipped · orange ↺ = stumble · ‖ = long pause before the word{status === "paused" ? " · tap a flagged word to hear it and re-read it" : ""}</div>
      {heardTail && <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginBottom: 12 }}>{`Heard: …${heardTail}`}</div>}
      {status === "paused" && askFinish && (
        <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.primary, border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.lg, padding: 12, marginBottom: 12 }}>
          {`You've read ${Math.min(live.cursor, nW)} of ${nW} words. If you finish now, the rest counts as skipped and you'll go to the questions. Keep reading, or confirm you're finished.`}
        </div>
      )}
      {status === "paused" && review && (
        <div style={{ border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.xl, padding: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.primary, fontWeight: theme.weight.semibold, marginBottom: 8 }}>Fix your mistakes so far. Your place in the passage is saved.</div>
          <FixReview key={review.k} text={text} result={review.r} startAt={review.sel} onUpdate={(r: OralResult) => { recordFixes(r); setReview((prev: { r: OralResult; sel: number; k: number } | null) => (prev ? { ...prev, r } : prev)); }} />
        </div>
      )}
      <ButtonRow>
        {status === "idle" && <Button label="Start reading aloud" icon="play" variant="primary" onClick={start} />}
        {status === "listening" && <Button label="Done" variant="primary" onClick={pressDone} />}
        {status === "paused" && <Button label="Continue reading from here" icon="play" variant="primary" onClick={resume} />}
        {status === "paused" && !review && cnt.mis + cnt.skip + cnt.stumble > 0 && <Button label="Review mistakes so far" onClick={() => openReview()} />}
        {status === "paused" && review && <Button label="Close review" onClick={() => setReview(null)} />}
        {status === "paused" && <Button label="I'm finished with this passage" onClick={finish} />}
        {status === "error" && hasSR && <Button label="Try again" icon="refresh" onClick={start} />}
        {onSkip && status !== "done" && <Button label="Skip read-aloud" onClick={() => { activeRef.current = false; genRef.current++; stopRec(); onSkip(); }} />}
      </ButtonRow>
    </div>
  );
}

function FixReview({ text, result, onUpdate, startAt }: { text: string; result: OralResult; onUpdate: (r: OralResult) => void; startAt?: number }) {
  const theme = useGrokTheme();
  const model = useMemo(() => buildModel(text), [text]);
  const flags = result.flags;
  const [sel, setSel] = useState<number>(startAt || 0);
  const [listening, setListening] = useState<boolean>(false);
  const [heard, setHeard] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const recRef = useRef<any>(null);
  const resRef = useRef<OralResult>(result);
  resRef.current = result;
  const selRef = useRef<number>(0);
  selRef.current = sel;
  const updRef = useRef<(r: OralResult) => void>(onUpdate);
  updRef.current = onUpdate;
  useEffect(() => () => { try { if (recRef.current) recRef.current.abort(); } catch (e) { /* already stopped */ } }, []);
  if (!flags.length) return null;
  const si = Math.min(sel, flags.length - 1);
  const f = flags[si];
  const [ps, pe] = phraseRange(model, f);
  const phrase = model.words.slice(ps, pe).join(" ");
  const multi = f.type === "skip" && (f.len || 1) > 1;
  const word = multi ? model.words.slice(f.d, f.d + Math.min(f.len || 1, 12)).join(" ") : (cleanWord(model.words[f.d]) || model.words[f.d]);
  const fixedN = flags.filter((x: OralFlag) => !!x.fixed).length;
  const hasSR = getSR() !== null;

  const hear = () => {
    if (multi) speak([{ text: word, rate: 0.85 }]);
    else speak([{ text: word, rate: 0.8 }, { text: syllables(word).join(", "), rate: 0.6 }, { text: word, rate: 0.8 }]);
  };
  const evaluate = (txt: string) => {
    const idx = selRef.current;
    const cur = resRef.current;
    const fl = cur.flags[idx];
    if (!fl) return;
    if (!txt) { setMsg("Didn't hear anything. Tap Re-read and say the phrase out loud."); return; }
    const [s, e] = phraseRange(model, fl);
    const pm = buildModel(model.words.slice(s, e).join(" "));
    const a = align(pm.toks, speechTokens(txt), false);
    const lo = fl.d - s;
    const hi = fl.type === "skip" ? Math.min(lo + (fl.len || 1), e - s) : lo + 1;
    let good = 0, tot = 0;
    for (let d = lo; d < hi; d++) (pm.dispTok[d] || []).forEach((t: number) => { tot++; if (a.stat[t] === "ok" || a.stat[t] === "near") good++; });
    const ok = tot === 0 ? true : good / tot >= (hi - lo > 1 ? 0.8 : 1);
    const nf = cur.flags.map((x: OralFlag, i: number) => i === idx ? { ...x, fixed: !!x.fixed || ok, tries: (x.tries || 0) + 1 } : x);
    updRef.current({ ...cur, flags: nf });
    setMsg(ok ? "Fixed. Nice work." : `Heard “${txt}”. Tap Hear it, then try again.`);
    if (ok) {
      const nx = nf.findIndex((x: OralFlag, i: number) => i > idx && !x.fixed);
      if (nx >= 0) window.setTimeout(() => { setSel(nx); setMsg(""); setHeard(""); }, 1100);
    }
  };
  const reread = () => {
    const SR = getSR();
    if (!SR) { setMsg(UNSUPPORTED_MSG); return; }
    let rec: any;
    try { rec = new SR(); } catch (e) { setMsg(UNSUPPORTED_MSG); return; }
    let txt = "";
    let last = Date.now();
    let ended = false;
    const t0 = Date.now();
    rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true;
    const timer = window.setInterval(() => {
      const now = Date.now();
      if ((txt && now - last > 1600) || now - t0 > 12000) { try { rec.stop(); } catch (e) { /* already stopped */ } }
    }, 200);
    rec.onresult = (e: any) => {
      let t = "";
      for (let k = 0; k < e.results.length; k++) t += e.results[k][0].transcript + " ";
      const tt = t.trim();
      if (tt !== txt) { txt = tt; last = Date.now(); setHeard(tt); }
    };
    rec.onerror = (e: any) => { const c = e && e.error; if (c === "not-allowed" || c === "service-not-allowed" || c === "audio-capture") setMsg(MIC_MSG); };
    rec.onend = () => { window.clearInterval(timer); if (ended) return; ended = true; setListening(false); evaluate(txt); };
    recRef.current = rec;
    setHeard(""); setMsg(""); setListening(true);
    try { rec.start(); } catch (e) { window.clearInterval(timer); setListening(false); setMsg(MIC_MSG); }
  };

  const toneFor = (x: OralFlag): string => x.type === "misread" ? theme.text.danger : x.type === "stumble" ? theme.text.warning : x.type === "skip" ? theme.text.tertiary : theme.text.secondary;
  const tgtLo = f.d - ps, tgtHi = f.type === "skip" ? tgtLo + (f.len || 1) : tgtLo + 1;
  return (
    <div style={{ fontFamily: theme.font.family }}>
      <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.primary, marginBottom: 10 }}>{`Fixed ${fixedN} of ${flags.length} (${Math.round((fixedN / flags.length) * 100)}%). Tap a mistake to work on it.`}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {flags.map((x: OralFlag, i: number) => (
          <button key={i} type="button" onClick={() => { setSel(i); setMsg(""); setHeard(""); }} style={{ border: `${i === si ? 2 : 1}px solid ${i === si ? theme.border.strong : theme.border.default}`, borderRadius: theme.radius.md, padding: "6px 10px", background: theme.bg.base, color: x.fixed ? theme.text.success : toneFor(x), fontFamily: theme.font.family, fontSize: 14, lineHeight: "20px", cursor: "pointer", textAlign: "left" }}>
            {x.fixed ? "✓ " : ""}{flagLabel(x)}
          </button>
        ))}
      </div>
      <div style={{ border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.xl, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 24, lineHeight: "30px", fontWeight: theme.weight.semibold, color: theme.text.primary }}>{word}</div>
        {!multi && <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.secondary, marginTop: 4 }}>{syllables(word).join(" · ")}</div>}
        <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginTop: 10 }}>Re-read this part out loud:</div>
        <div style={{ fontSize: 18, lineHeight: "28px", color: theme.text.primary, marginTop: 4 }}>
          {model.words.slice(ps, pe).map((w: string, k: number) => <span key={k} style={{ fontWeight: k >= tgtLo && k < tgtHi ? theme.weight.semibold : theme.weight.regular, textDecoration: k >= tgtLo && k < tgtHi ? "underline" : "none" }}>{w} </span>)}
        </div>
        <div style={{ marginTop: 12 }}>
          <ButtonRow>
            <Button label="Hear it" icon="play" onClick={hear} />
            <Button label="Hear the phrase" onClick={() => speak([{ text: phrase, rate: 0.85 }])} />
            {hasSR && <Button label={listening ? "Listening…" : f.fixed ? "Re-read again" : "Re-read"} variant="primary" disabled={listening} onClick={reread} />}
          </ButtonRow>
        </div>
        {heard && <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginTop: 10 }}>{`Heard: ${heard}`}</div>}
        {msg && <div style={{ fontSize: 15, lineHeight: "22px", color: msg.startsWith("Fixed") ? theme.text.success : theme.text.primary, marginTop: 6 }}>{msg}</div>}
        {!hasSR && <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginTop: 10 }}>Speech recognition isn't available here, so re-reads can't be checked. Say the phrase out loud 3 times.</div>}
      </div>
    </div>
  );
}

function MicTest() {
  const theme = useGrokTheme();
  const [state, setState] = useState<"idle" | "listening" | "ok" | "error">("idle");
  const [heard, setHeard] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const recRef = useRef<any>(null);
  useEffect(() => () => { try { if (recRef.current) recRef.current.abort(); } catch (e) { /* already stopped */ } }, []);
  const gumCheck = () => {
    const md = (navigator as any).mediaDevices;
    if (!md || !md.getUserMedia) { setState("error"); setMsg(window.isSecureContext ? UNSUPPORTED_MSG : "This page must be opened over https:// for the microphone to work."); return; }
    md.getUserMedia({ audio: true }).then((st: MediaStream) => {
      st.getTracks().forEach((t: MediaStreamTrack) => t.stop());
      setState("error"); setMsg("Your microphone works, but this browser has no speech recognition, so read-aloud can't run here. " + UNSUPPORTED_MSG);
    }, () => { setState("error"); setMsg(MIC_MSG); });
  };
  const run = () => {
    const SR = getSR();
    if (!SR) { gumCheck(); return; }
    let rec: any;
    try { rec = new SR(); } catch (e) { gumCheck(); return; }
    let got = "", ended = false;
    rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true;
    const t0 = Date.now();
    const timer = window.setInterval(() => { if (Date.now() - t0 > 7000 || (got && Date.now() - t0 > 2500)) { try { rec.stop(); } catch (e) { /* stopped */ } } }, 250);
    rec.onresult = (e: any) => { let t = ""; for (let k = 0; k < e.results.length; k++) t += e.results[k][0].transcript + " "; got = t.trim(); setHeard(got); };
    rec.onerror = (e: any) => {
      const c = e && e.error;
      if (c === "not-allowed" || c === "service-not-allowed" || c === "audio-capture") { ended = true; window.clearInterval(timer); setState("error"); setMsg(MIC_MSG); }
      else if (c === "network") { ended = true; window.clearInterval(timer); setState("error"); setMsg("Speech recognition needs an internet connection. Check your connection and try again."); }
    };
    rec.onend = () => {
      window.clearInterval(timer);
      if (ended) return; ended = true;
      if (got) { setState("ok"); setMsg("Microphone and speech recognition are working. You're ready to read aloud."); }
      else { setState("error"); setMsg("The microphone started but didn't hear any words. Tap Test microphone and say “testing one two three” out loud. If it still hears nothing, check the microphone settings below."); }
    };
    recRef.current = rec;
    setHeard(""); setMsg(""); setState("listening");
    try { rec.start(); } catch (e) { window.clearInterval(timer); setState("error"); setMsg(MIC_MSG); }
  };
  const color = state === "ok" ? theme.text.success : theme.text.primary;
  return (
    <div style={{ fontFamily: theme.font.family }}>
      <ButtonRow>
        <Button label={state === "listening" ? "Listening… say “testing one two three”" : "Test microphone"} icon="play" variant={state === "ok" ? undefined : "primary"} disabled={state === "listening"} onClick={run} />
      </ButtonRow>
      {heard && <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.secondary, marginTop: 8 }}>{`Heard: ${heard}`}</div>}
      {msg && <div style={{ fontSize: 15, lineHeight: "22px", color, marginTop: 8, border: state === "error" ? `1px solid ${theme.border.default}` : "none", borderRadius: theme.radius.lg, padding: state === "error" ? 12 : 0 }}>{msg}</div>}
    </div>
  );
}

function Flashcards({ cards, onMark }: { cards: VocabCard[]; onMark: (card: VocabCard, known: boolean) => void }) {
  const theme = useGrokTheme();
  const [all, setAll] = useState<boolean>(false);
  const [i, setI] = useState<number>(0);
  const [flip, setFlip] = useState<boolean>(false);
  const list = all ? cards : cards.filter((c: VocabCard) => !c.known);
  const card = list.length ? list[i % list.length] : null;
  const learning = cards.filter((c: VocabCard) => !c.known).length;
  const next = () => { setFlip(false); setI((n: number) => n + 1); };
  const ctx = card ? card.context.split(new RegExp(`(${card.word.replace(/[^a-z0-9'-]/g, "")})`, "i")) : [];
  return (
    <div style={{ fontFamily: theme.font.family }}>
      <div style={{ fontSize: 14, color: theme.text.secondary, marginBottom: 8 }}>{cards.length} words in your bank · {learning} still learning</div>
      {card ? (
        <div style={{ border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.xl, padding: 20, marginBottom: 12 }}>
          <div style={{ fontSize: 26, lineHeight: "32px", fontWeight: theme.weight.semibold, color: theme.text.primary, marginBottom: 4 }}>{card.word}</div>
          <div style={{ fontSize: 14, lineHeight: "20px", color: theme.text.secondary, marginBottom: 10 }}>{syllables(card.word).join(" · ")}{card.source ? ` · ${card.source}` : ""}</div>
          <div style={{ fontSize: 16, lineHeight: "24px", color: theme.text.secondary, marginBottom: 12 }}>
            {ctx.map((part: string, k: number) => part.toLowerCase() === card.word.toLowerCase() ? <span key={k} style={{ color: theme.text.primary, fontWeight: theme.weight.semibold, textDecoration: "underline" }}>{part}</span> : <span key={k}>{part}</span>)}
          </div>
          {flip ? (
            <div style={{ fontSize: 17, lineHeight: "26px", color: theme.text.primary }}>
              {card.def ? `Meaning: ${card.def}.` : "This word isn't in the built-in list. On iPhone, press and hold the word in any app and choose Look Up, then say the meaning in your own words."}
            </div>
          ) : (
            <div style={{ fontSize: 15, lineHeight: "22px", color: theme.text.tertiary }}>Guess the meaning from the sentence first, then flip.</div>
          )}
        </div>
      ) : (
        <div style={{ fontSize: 16, color: theme.text.primary, marginBottom: 12 }}>Every word is marked known. Turn on “Include known words” to review them.</div>
      )}
      <ButtonRow>
        {card && !flip && <Button label="Flip" variant="primary" onClick={() => setFlip(true)} />}
        {card && flip && <Button label="I know it" variant="primary" onClick={() => { onMark(card, true); setFlip(false); }} />}
        {card && flip && <Button label="Still learning" onClick={() => { onMark(card, false); next(); }} />}
        {card && <Button label="Hear it" icon="play" onClick={() => speak([{ text: card.word, rate: 0.8 }, { text: syllables(card.word).join(", "), rate: 0.6 }])} />}
        {card && <Button label="Next" onClick={next} />}
      </ButtonRow>
      <div style={{ marginTop: 12 }}>
        <Toggle2 label="Include known words" value={all} onChange={(v: boolean) => { setAll(v); setI(0); setFlip(false); }} />
      </div>
    </div>
  );
}

function Toggle2({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const theme = useGrokTheme();
  return (
    <button type="button" onClick={() => onChange(!value)} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "transparent", border: "none", padding: 0, cursor: "pointer", fontFamily: theme.font.family, fontSize: 14, color: theme.text.secondary }}>
      <span style={{ width: 28, height: 16, borderRadius: 8, background: value ? theme.text.primary : theme.fill.secondary, position: "relative", display: "inline-block" }}>
        <span style={{ position: "absolute", top: 2, left: value ? 14 : 2, width: 12, height: 12, borderRadius: 6, background: theme.bg.base }} />
      </span>
      {label}
    </button>
  );
}

function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(todayKey())) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) {
    const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (!set.has(k)) break;
    n += 1; d.setDate(d.getDate() - 1);
  }
  return n;
}

type Screen = "signin" | "dashboard" | "test" | "habits" | "results" | "drills";
interface TestState { current: number; attempts: Attempt[]; phase: "intro" | "reading" | "aloud" | "review" | "tap" | "questions"; start: number; seconds: number; tapped: string[]; answers: number[]; note: string; mode: "silent" | "aloud"; oral: OralResult | null }

export default function App() {
  const [boot] = useState(() => loadStore());
  const [store, setStore] = useState<Store>(boot.store);
  const [saveOk, setSaveOk] = useState<boolean>(boot.ok);
  const [user, setUser] = useState<string | null>(boot.store.last && hasProfile(boot.store.profiles, boot.store.last) ? boot.store.last : null);
  const [screen, setScreen] = useState<Screen>(boot.store.last && hasProfile(boot.store.profiles, boot.store.last) ? "dashboard" : "signin");
  const [nameInput, setNameInput] = useState<string>("");
  const [test, setTest] = useState<TestState | null>(null);
  const [habits, setHabits] = useState<Record<string, string>>({});
  const [viewId, setViewId] = useState<string | null>(null);
  const [pIdx, setPIdx] = useState<string>("2");
  const [pWpm, setPWpm] = useState<string>("");
  const [pChunk, setPChunk] = useState<string>("3");
  const [miIdx, setMiIdx] = useState<number>(0);
  const [miText, setMiText] = useState<string>("");
  const [miShow, setMiShow] = useState<boolean>(false);
  const [restore, setRestore] = useState<string>("");
  const [restoreMsg, setRestoreMsg] = useState<string>("");
  const [prKey, setPrKey] = useState<string>("");
  const [prRun, setPrRun] = useState<number>(0);
  const [prResult, setPrResult] = useState<OralResult | null>(null);
  const srOk = getSR() !== null;

  useEffect(() => { setSaveOk(saveStore(store)); }, [store]);
  // Between passages the test is saved, so a reload (or iPhone reloading the tab after a permission change) doesn't lose finished passages.
  useEffect(() => {
    if (user && test && screen === "test" && test.phase === "intro" && test.attempts.length > 0) saveResume(user, { test: { ...test, phase: "intro" }, habits });
  }, [user, test, screen, habits]);

  const profile: Profile | null = user && hasProfile(store.profiles, user) ? store.profiles[user] : null;
  const update = (fn: (p: Profile) => Profile) => {
    if (!user) return;
    setStore((s: Store) => ({ ...s, profiles: { ...s.profiles, [user]: fn(s.profiles[user]) } }));
  };

  const signIn = (raw: string) => {
    const name = raw.trim().replace(/\s+/g, " ");
    if (!name) return;
    const key = name.toLowerCase();
    setStore((s: Store) => ({
      last: key,
      profiles: hasProfile(s.profiles, key) ? s.profiles : { ...s.profiles, [key]: { name, created: new Date().toISOString(), tests: [], vocab: {}, practice: [], oralPractice: [] } },
    }));
    setUser(key); setScreen("dashboard"); setNameInput("");
  };
  const signOut = () => { setStore((s: Store) => ({ ...s, last: null })); setUser(null); setScreen("signin"); setTest(null); };

  const newTest = (): TestState => ({ current: 2, attempts: [], phase: "intro", start: 0, seconds: 0, tapped: [], answers: [-1, -1, -1, -1, -1], note: "", mode: srOk ? "aloud" : "silent", oral: null });
  const startTest = () => {
    const prev = profile && profile.tests.length ? profile.tests[profile.tests.length - 1].habits : {};
    if (user) saveResume(user, null);
    setTest(newTest()); setHabits({ ...prev }); setScreen("habits");
  };

  const finishTest = (attempts: Attempt[]) => {
    const rec: TestRecord = { id: Date.now().toString(36), date: new Date().toISOString(), attempts, habits };
    update((p: Profile) => {
      const vocab = { ...p.vocab };
      const add = (w: string, ps: Passage, source: string) => {
        if (!w || /^[0-9]+$/.test(w)) return;
        if (!vocab[w]) vocab[w] = { word: w, context: sentenceWith(ps.text, w), def: lookupDef(ps, w), known: false, source };
        else vocab[w] = { ...vocab[w], known: false };
      };
      rec.attempts.forEach((a: Attempt) => {
        const ps = PASSAGES[a.idx];
        a.tapped.forEach((w: string) => add(w, ps, "you tapped it"));
        ps.questions.forEach((q: Question, qi: number) => { if (q.target && !a.correct[qi]) add(q.target, ps, "missed word question"); });
        if (a.oral) a.oral.flags.forEach((f: OralFlag) => {
          if (f.type === "misread") add(cleanWord(f.word), ps, `you said “${f.said || "?"}”`);
          else if (f.type === "stumble") add(cleanWord(f.word), ps, "you stumbled on it");
          else if (f.type === "pause") add(cleanWord(f.word), ps, "you paused before it");
        });
      });
      return { ...p, tests: [...p.tests, rec], vocab };
    });
    if (user) saveResume(user, null);
    setViewId(rec.id); setTest(null); setScreen("results");
  };

  const submitPassage = () => {
    if (!test) return;
    const p = PASSAGES[test.current];
    const oral = test.mode === "aloud" ? test.oral : null;
    const words = oral ? oral.wordsRead : wordCount(p.text);
    const seconds = oral ? oral.seconds : test.seconds;
    const correct = p.questions.map((q: Question, i: number) => test.answers[i] === q.a);
    const score = correct.filter((c: boolean) => c).length / p.questions.length;
    const att: Attempt = { idx: test.current, seconds, words, wpm: oral ? oral.wpm : Math.round((words / Math.max(1, seconds)) * 60), answers: test.answers, correct, tapped: test.tapped, score, mode: oral ? "aloud" : "silent", oral };
    const attempts = [...test.attempts, att];
    const pass = passes(att);
    const i = test.current;
    let next: number | null;
    if (pass) next = i === PASSAGES.length - 1 || attempts.some((a: Attempt) => a.idx === i + 1) ? null : i + 1;
    else next = i === 0 || attempts.some((a: Attempt) => a.idx === i - 1) ? null : i - 1;
    if (next === null) { finishTest(attempts); return; }
    let note = pass ? "Nice work. The next passage is harder." : "Next up is a slightly easier passage, so we can find your level.";
    if (!pass && score >= 0.8 && oral) note = `You got the questions right, but read-aloud accuracy was ${Math.round(oral.accuracy * 100)}%, and 95% is needed to pass a level. Next up is a slightly easier passage.`;
    setTest({ ...newTest(), current: next, attempts, note, mode: test.mode });
  };

  const logPractice = () => update((p: Profile) => (p.practice.includes(todayKey()) ? p : { ...p, practice: [...p.practice, todayKey()] }));
  const markWord = (card: VocabCard, known: boolean) => update((p: Profile) => ({ ...p, vocab: { ...p.vocab, [card.word]: { ...(p.vocab[card.word] || card), known } } }));
  const savePractice = (key: string, r: OralResult) => update((p: Profile) => ({ ...p, oralPractice: [...(p.oralPractice || []), { key, date: new Date().toISOString(), accuracy: r.accuracy, wcpm: r.wcpm, fluency: r.fluency }] }));

  const latest: TestRecord | null = profile && profile.tests.length ? profile.tests[profile.tests.length - 1] : null;
  const viewed: TestRecord | null = profile ? profile.tests.find((t: TestRecord) => t.id === viewId) || latest : null;

  const vocabCards = (): VocabCard[] => {
    if (!profile) return [];
    const cards = Object.values(profile.vocab);
    if (cards.length) return cards;
    const idx = latest ? Math.max(...latest.attempts.map((a: Attempt) => a.idx)) : 2;
    const ps = PASSAGES[idx];
    return Object.keys(ps.glossary).slice(0, 8).map((w: string) => ({ word: w, context: sentenceWith(ps.text, w), def: ps.glossary[w], known: false }));
  };

  const header = profile ? (
    <Section>
      <ButtonRow>
        <Text>{`Signed in as ${profile.name}`}</Text>
        <Button label="Dashboard" onClick={() => { setScreen("dashboard"); setTest(null); }} />
        <Button label="Drills" onClick={() => { setScreen("drills"); setTest(null); }} />
        <Button label="Sign out" onClick={signOut} />
      </ButtonRow>
    </Section>
  ) : null;

  const renderDrills = (an: Analysis | null) => {
    const baseW = an ? an.wpm : 200;
    const suggested = Math.max(80, Math.round(baseW * 1.1));
    const w = parseInt(pWpm, 10);
    const wpm = isNaN(w) || w < 40 ? suggested : Math.min(1000, w);
    const md = MAIN_DRILLS[miIdx % MAIN_DRILLS.length];
    const cards = vocabCards();
    const mine: string[] = [];
    if (latest) latest.attempts.forEach((a: Attempt) => {
      if (!a.oral) return;
      const m = buildModel(PASSAGES[a.idx].text);
      a.oral.flags.forEach((f: OralFlag) => {
        if (f.unread || mine.length >= 4) return;
        const [s, e] = sentenceRange(m, f.d);
        const sent = m.words.slice(s, e).join(" ");
        if (!mine.includes(sent)) mine.push(sent);
      });
    });
    const ptexts: { key: string; label: string; text: string }[] = [
      ...(mine.length ? [{ key: "mine", label: "Your mistake sentences", text: mine.join(" ") }] : []),
      ...PASSAGES.map((p: Passage, i: number) => ({ key: `p${i}`, label: `${p.label}: ${p.title} (first paragraph)`, text: p.text.split(/\n\n/)[0] })),
    ];
    const pk = ptexts.some((x: { key: string }) => x.key === prKey) ? prKey : ptexts[0].key;
    const pt = ptexts.find((x: { key: string }) => x.key === pk) || ptexts[0];
    const runs = (profile && profile.oralPractice ? profile.oralPractice : []).filter((r: PracticeRun) => r.key === pk);
    const shownRuns = runs.slice(-6);
    return (
      <Section heading="Practice drills" id="drills">
        <Section heading="Practice read-aloud">
          <Text>Read a short text out loud. The page listens, marks each word as you go and ends by itself when you finish. Read it again to watch your accuracy and speed improve.</Text>
          <Select label="Practice text" options={ptexts.map((x: { key: string; label: string }) => ({ value: x.key, label: x.label }))} value={pk} onChange={(v: string) => { setPrKey(v); setPrResult(null); setPrRun(prRun + 1); }} />
          <ReadAloud key={`pr-${pk}-${prRun}`} text={pt.text} norm={an ? oralNormFor(an.grade) : 150} onDone={(r: OralResult) => { setPrResult(r); savePractice(pk, r); }} />
          {prResult && <Text>{`This try: ${Math.round(prResult.accuracy * 100)}% accuracy, ${prResult.wcpm} words correct per minute, fluency ${prResult.fluency}/100.`}</Text>}
          {prResult && prResult.flags.length > 0 && <FixReview text={pt.text} result={prResult} onUpdate={(r: OralResult) => setPrResult(r)} />}
          {prResult && <ButtonRow><Button label="Read it again" icon="refresh" onClick={() => { setPrResult(null); setPrRun(prRun + 1); }} /></ButtonRow>}
          {runs.length > 0 && <Table columns={["Try", "Date", "Accuracy", "Correct/min", "Fluency"]} align={["start", "start", "end", "end", "end"]} rows={shownRuns.map((r: PracticeRun, i: number) => [`${runs.length - shownRuns.length + i + 1}`, shortDate(r.date), `${Math.round(r.accuracy * 100)}%`, `${r.wcpm}`, `${r.fluency}`])} />}
          {runs.length >= 2 && <Text>{`Since your first try on this text: ${signed(runs[runs.length - 1].wcpm - runs[0].wcpm)} words correct per minute, ${signed(Math.round((runs[runs.length - 1].accuracy - runs[0].accuracy) * 100))} points of accuracy, ${signed(runs[runs.length - 1].fluency - runs[0].fluency)} fluency.`}</Text>}
        </Section>
        <Section heading="Pacing drill">
          <Text>{`Trains your eyes to move forward in phrase chunks instead of word by word. Suggested speed: ${suggested} wpm (10% above your test speed). Raise it 10 wpm every few days.`}</Text>
          <Select label="Practice text" options={PASSAGES.map((p: Passage, i: number) => ({ value: String(i), label: `${p.label}: ${p.title}` }))} value={pIdx} onChange={(v: string) => setPIdx(v)} />
          <Input label="Speed (words per minute)" type="number" value={pWpm} onChange={setPWpm} placeholder={String(suggested)} />
          <Segmented options={[{ value: "2", label: "2-word chunks" }, { value: "3", label: "3-word chunks" }, { value: "4", label: "4-word chunks" }]} value={pChunk} onChange={(v: string) => setPChunk(v)} />
          <PacingDrill text={PASSAGES[parseInt(pIdx, 10)].text} wpm={wpm} chunk={parseInt(pChunk, 10)} />
        </Section>
        <Section heading="Word bank flashcards">
          <Text>{profile && Object.keys(profile.vocab).length ? "Built from the words you tapped, misread, stumbled or paused on, and the word questions you missed. Tap Hear it to hear the word said slowly and split into syllables." : "Starter words from your test passages. Words you tap, misread or pause on in a test get added here."}</Text>
          <Flashcards cards={cards} onMark={(card: VocabCard, known: boolean) => markWord(card, known)} />
        </Section>
        <Section heading="One-sentence main idea drill">
          <Text>{`From “${md.from}”. Read the paragraph, then write its main point in one sentence: topic + what the writer says about it.`}</Text>
          <PassageView text={md.text} />
          <Input label="Your one sentence" value={miText} onChange={setMiText} placeholder="This paragraph is about… and the point is…" action={{ label: "Compare", onClick: () => setMiShow(true) }} />
          {miShow && <Callout lead="Model answer">{md.model}</Callout>}
          {miShow && <Text>Does yours name the same topic and the same point? Wording doesn't matter; the idea does.</Text>}
          <ButtonRow><Button label="Next paragraph" onClick={() => { setMiIdx(miIdx + 1); setMiText(""); setMiShow(false); }} /></ButtonRow>
        </Section>
        <Section heading="Inference prompts">
          <Text>Ask these after each paragraph of anything you read: work emails, news, court papers.</Text>
          <NumberedList items={INFERENCE_PROMPTS} />
        </Section>
      </Section>
    );
  };

  const buildPlan = (
    <Section heading="Build plan for the full app" collapsible defaultOpen={false}>
      <Text>This page is a working prototype, now including read-aloud with live speech recognition. A production version would add real accounts, a server, server-side speech scoring and a much bigger passage bank.</Text>
      <Section heading="Stack">
        <Table columns={["Layer", "Suggestion"]} rows={[
          ["App", "Next.js (React + TypeScript), installable on iPhone as a web app; React Native later for reliable mic access"],
          ["Accounts", "Supabase Auth or Clerk: email magic link, Sign in with Apple, passkeys. No passwords stored by us"],
          ["Database", "Postgres (Supabase) with row-level security so each user only sees their own data"],
          ["Speech", "Prototype: the browser's Web Speech API. Production: server-side speech-to-text with word-level timestamps (Deepgram, Azure pronunciation assessment, or Whisper with forced alignment)"],
          ["Hosting", "Vercel for the app, Supabase for data and audio storage"],
        ]} />
      </Section>
      <Section heading="Data model">
        <Table columns={["Table", "Key fields"]} rows={[
          ["users", "id, name, email, created_at"],
          ["passages", "id, grade_band, form (A/B/C), title, text, word_count, readability score, genre"],
          ["questions", "id, passage_id, skill, stem, options, answer, difficulty"],
          ["test_sessions", "id, user_id, started_at, est_grade, wpm, comprehension, mode (silent/aloud)"],
          ["passage_attempts", "id, session_id, passage_id, seconds, wpm, accuracy, wcpm, fluency, tapped_words, audio_url"],
          ["oral_flags", "attempt_id, word_index, type (misread/skip/stumble/pause), said, gap_ms, fixed, tries"],
          ["answers", "attempt_id, question_id, choice, correct, response_ms"],
          ["diagnoses", "session_id, problem_code, severity, evidence (json)"],
          ["plan_items / drill_logs", "user_id, drill_type, date, minutes, result (wpm, accuracy)"],
          ["vocab_cards", "user_id, word, context, definition, source, box, next_due (spaced repetition)"],
        ]} />
      </Section>
      <Section heading="Scoring logic">
        <Steps steps={[
          { title: "Adaptive start", detail: "Begin at grade 7; a pass moves up a level, a miss moves down; stop when a pass sits next to a fail." },
          { title: "Passing a level", detail: "80%+ on the questions, and 95%+ read-aloud accuracy when the passage was read out loud." },
          { title: "Grade estimate", detail: "Highest level passed, plus one when the next level was 60%+ (and 90%+ read-aloud accuracy if it was read out loud). Production: item response theory with calibrated question difficulty and a confidence range." },
          { title: "Speed", detail: "Silent: words ÷ seconds × 60 against silent norms (about 110 wpm at grade 3 to 250 for college). Aloud: words correct per minute against oral norms (about 105 to 165)." },
          { title: "Fluency score", detail: "40% accuracy, 30% words correct per minute vs norm, 30% smoothness (long pauses, restarts, extra words)." },
          { title: "Skill breakdown", detail: "Every question is tagged with one skill; severity = share missed, weighted by how much that skill limits level." },
          { title: "Diagnosis", detail: "Rules combine speed vs norm, accuracy, read-aloud flags, tapped words, stamina and self-reported habits, then rank by impact. Re-read fixes are shown as progress; the first reading is what's scored." },
          { title: "Mid-passage pauses", detail: "Silence in the middle of a passage never ends it: listening pauses at your exact word, and a review or drill returns you there. Only reaching the end (or confirming you are finished) scores the passage." },
          { title: "Parallel forms", detail: "3+ different passages per level so a retest never reuses text." },
        ]} />
      </Section>
      <Section heading="Read-aloud mode">
        <Text>In this prototype now:</Text>
        <BulletList items={[
          "Browser speech recognition (en-US, continuous, live results) listens while he reads, and restarts itself if the browser stops it.",
          "The transcript is lined up with the passage word by word (edit-distance alignment with fuzzy matching, number words and sound-alikes), so small recognition noise isn't counted.",
          "Words turn green, red (misread), gray (skipped) or orange (stumble) as they happen, with a moving cursor and live counters.",
          "Pauses of 1.8 seconds or more before a word are flagged as hard words; repeats and word fragments count as stumbles.",
          "The reading ends by itself: about 2 seconds of silence near the last sentence, or about 6 seconds mid-passage (the rest counts as skipped), with a cancelable “Finishing…” countdown and a Done button.",
          "A Fix your mistakes review follows each reading: hear the word slowly and in syllables, re-read the phrase, and it's checked and marked fixed.",
        ]} />
        <Text>A production version would add:</Text>
        <BulletList items={[
          "Server-side speech-to-text with true word-level timestamps, so pauses and speed are exact instead of estimated from when words appear.",
          "Phoneme-level pronunciation scores to catch near-misses the browser auto-corrects.",
          "Voice activity detection for end-of-reading, noise handling and accent tuning.",
          "Consent screens, and audio deleted after scoring unless the user keeps it.",
          "Norms calibrated on real adult readers.",
        ]} />
      </Section>
      <Section heading="Next steps">
        <NumberedList items={[
          "Write 3 passage sets per level and check readability.",
          "Pilot with 20–50 adult readers to calibrate question difficulty, oral norms and error thresholds.",
          "Build the MVP: accounts, test, results, fix plan, drills.",
          "Move read-aloud scoring to server-side speech-to-text with word timestamps.",
          "Add spaced-repetition vocab and a practice streak with reminders.",
          "Weekly progress summary and a retest prompt every 3 weeks.",
        ]} />
      </Section>
    </Section>
  );

  const aboutNote = (
    <Section heading="About this prototype" collapsible defaultOpen={false}>
      <Text>Sign-in here is by name only and progress is saved in this browser on this device. Anyone on this device can open a profile by typing the name. A real app would use proper accounts with secure sign-in.</Text>
      <Text>Read-aloud uses your browser's built-in speech recognition and needs the microphone allowed. It works best in Chrome or Safari; support on iPhone and inside some app viewers varies. If it isn't available, read silently and everything else still works. The page doesn't save any audio.</Text>
      <Text>Speed norms are approximate averages. Pause timing is estimated from when words appear in the transcript. The grade is an estimate from one short test, not an official assessment.</Text>
    </Section>
  );

  // ---------- SIGN IN ----------
  if (!profile || screen === "signin") {
    const names = Object.values(store.profiles);
    return (
      <Page title="Reading Grader" summary="Find your reading level, see exactly what is slowing you down, and get a daily plan with drills to fix it.">
        <Section heading="Sign in">
          <Text>Type your name to start or continue. Your results and practice save under that name on this device.</Text>
          <Input label="Your name" value={nameInput} onChange={setNameInput} placeholder="First name" action={{ label: "Sign in", onClick: () => signIn(nameInput) }} />
          {names.length > 0 && (
            <ButtonRow>
              {names.map((p: Profile) => <Button key={p.name} label={`Continue as ${p.name}`} onClick={() => signIn(p.name)} />)}
            </ButtonRow>
          )}
          {!saveOk && <Callout tone="warning">This browser isn't allowing saving (Private Browsing can do this), so progress lasts only until the page closes. Use the backup code on your dashboard to keep it.</Callout>}
        </Section>
        <Section heading="Check your microphone">
          <Text>Read-aloud listens to your voice. Tap Test microphone and allow the microphone when your browser asks, then say “testing one two three”.</Text>
          <MicTest />
          <Text>On iPhone, use Safari. If it says the microphone is blocked: Settings → Apps → Safari → Microphone → Allow, and turn on Siri & Dictation (Settings → Siri, or Settings → General → Keyboard → Enable Dictation). Then reload this page.</Text>
        </Section>
        <Section heading="How it works">
          <Steps steps={[
            { title: "Read 2–4 short passages out loud", detail: "They get harder or easier based on how you do. The page listens and marks each word as you read: green right, red misread, gray skipped, orange stumbled. It ends by itself when you finish. You can read silently instead." },
            { title: "Fix your mistakes right away", detail: "Tap any flagged word to hear it said slowly, then re-read that part. Flagged words go into your word bank." },
            { title: "Answer 5 questions per passage", detail: "Details, main idea, reading between the lines, word meaning, and cause-effect." },
            { title: "Get your fix plan", detail: "What is holding you back, the proof from your reading, and drills to fix it, most important first." },
          ]} />
        </Section>
        {aboutNote}
        {buildPlan}
      </Page>
    );
  }

  // ---------- HABITS (before the test) ----------
  if (screen === "habits" && test) {
    const done = HABITS.every((h: { key: string }) => habits[h.key]);
    return (
      <Page title="Reading Grader" summary="Before you start: four quick questions about how you usually read. They help pinpoint the habits behind your results.">
        {header}
        <Section heading="How do you usually read?">
          {HABITS.map((h: { key: string; q: string; options: string[] }) => (
            <ChoiceList key={h.key} question={h.q} options={h.options} value={h.options.indexOf(habits[h.key] || "")} onChange={(i: number) => setHabits({ ...habits, [h.key]: h.options[i] })} />
          ))}
          {srOk ? <Text>You'll read the passages out loud, so allow the microphone when your browser asks.</Text> : <Callout tone="warning">{UNSUPPORTED_MSG}</Callout>}
          <ButtonRow>
            <Button label="Start the test" icon="play" variant="primary" disabled={!done} onClick={() => setScreen("test")} />
            <Button label="Cancel" onClick={() => { setTest(null); setScreen("dashboard"); }} />
          </ButtonRow>
        </Section>
      </Page>
    );
  }

  // ---------- TEST ----------
  if (screen === "test" && test) {
    const p = PASSAGES[test.current];
    const n = test.attempts.length + 1;
    const allAnswered = test.answers.every((a: number) => a >= 0);
    return (
      <Page title="Reading Grader" summary="Reading level test. Read at your normal pace; this is not a race.">
        {header}
        <Section heading={`Passage ${n}: ${p.title}`} caption={`${p.label} level · ${wordCount(p.text)} words`}>
          {test.phase === "intro" && (
            <>
              {test.note && <Text>{test.note}</Text>}
              <Text>Read the passage once at your normal pace. Reading out loud lets the page catch misread, skipped and stumbled words, and it ends by itself when you stop at the end. After that, the passage hides and you answer 5 questions from memory.</Text>
              {!srOk && <Callout tone="warning">{UNSUPPORTED_MSG}</Callout>}
              <ButtonRow>
                {srOk && <Button label="Read aloud" icon="play" variant="primary" onClick={() => setTest({ ...test, mode: "aloud", phase: "aloud", oral: null })} />}
                <Button label="Read silently" variant={srOk ? "quiet" : "primary"} onClick={() => setTest({ ...test, mode: "silent", phase: "reading", start: Date.now() })} />
                <Button label="Quit test" onClick={() => { if (user) saveResume(user, null); setTest(null); setScreen("dashboard"); }} />
              </ButtonRow>
            </>
          )}
          {test.phase === "aloud" && (
            <>
              <Text>Tap Start reading aloud and read the whole passage out loud. Words turn green as you read them right, and mistakes are marked the moment they happen. A short pause mid-passage won't end it; stopping at the end will.</Text>
              <ReadAloud
                key={`t-${test.current}-${test.attempts.length}`}
                text={p.text}
                norm={oralNormFor(p.level)}
                onDone={(r: OralResult) => setTest((t: TestState | null) => (t ? { ...t, oral: r, phase: r.flags.length ? "review" : "questions" } : t))}
                onSkip={() => setTest((t: TestState | null) => (t ? { ...t, mode: "silent", phase: "reading", start: Date.now() } : t))}
              />
            </>
          )}
          {test.phase === "review" && test.oral && (
            <>
              <Text>{`Reading scored: ${Math.round(test.oral.accuracy * 100)}% accuracy, ${test.oral.wcpm} words correct per minute, fluency ${test.oral.fluency}/100. Now fix your mistakes: tap a flagged word to hear it, then tap Re-read and say that part again. Your first reading still counts for the score.`}</Text>
              <FixReview text={p.text} result={test.oral} onUpdate={(r: OralResult) => setTest((t: TestState | null) => (t ? { ...t, oral: r } : t))} />
              <ButtonRow><Button label="Continue" variant="primary" onClick={() => setTest((t: TestState | null) => (t ? { ...t, phase: "questions" } : t))} /></ButtonRow>
            </>
          )}
          {test.phase === "reading" && (
            <>
              <Text>Timer running. Read silently and press Done when you reach the end.</Text>
              <PassageView text={p.text} />
              <ButtonRow>
                <Button label="Done reading" variant="primary" onClick={() => setTest({ ...test, phase: "tap", seconds: Math.max(1, (Date.now() - test.start) / 1000) })} />
              </ButtonRow>
            </>
          )}
          {test.phase === "tap" && (
            <>
              <Text>{`Timer stopped: ${Math.round((wordCount(p.text) / test.seconds) * 60)} words per minute. Now tap any word you didn't know or got stuck on. Tap again to unmark. Skip if none.`}</Text>
              <TapPassage text={p.text} tapped={test.tapped} onToggle={(w: string) => setTest({ ...test, tapped: test.tapped.includes(w) ? test.tapped.filter((x: string) => x !== w) : [...test.tapped, w] })} />
              <ButtonRow>
                <Text>{`${test.tapped.length} words marked`}</Text>
                <Button label="Go to questions" variant="primary" onClick={() => setTest({ ...test, phase: "questions" })} />
              </ButtonRow>
            </>
          )}
          {test.phase === "questions" && (
            <>
              <Text>Answer from memory, no looking back. This checks what you took in from one read.</Text>
              {p.questions.map((q: Question, qi: number) => (
                <ChoiceList key={`${test.current}-${qi}`} question={`${qi + 1}. ${q.q}`} options={q.options} value={test.answers[qi]} onChange={(v: number) => { const a = [...test.answers]; a[qi] = v; setTest({ ...test, answers: a }); }} />
              ))}
              <ButtonRow>
                <Button label="Submit answers" variant="primary" disabled={!allAnswered} onClick={submitPassage} />
                {!allAnswered && <Text>Answer all 5 to continue.</Text>}
              </ButtonRow>
            </>
          )}
        </Section>
      </Page>
    );
  }

  // ---------- RESULTS ----------
  if (screen === "results" && viewed) {
    const an = analyze(viewed);
    const probs = buildProblems(an, viewed);
    const top = probs[0];
    const p2 = probs[1];
    const p3 = probs[2];
    const practiced = profile.practice.includes(todayKey());
    const routineRows: string[][] = [
      ["Week 1", `${top.daily} (10 min) + ${p2 ? p2.daily : "Word bank flashcards"} (5 min)`, top.goal],
      ["Week 2", `${top.daily} (7 min) + ${p2 ? p2.daily : "Pacing drill"} (5 min) + ${p3 ? p3.daily : "Word bank flashcards"} (3 min)`, p2 ? p2.goal : "Keep the gains from week 1"],
      ["Week 3", `${top.daily} (5 min) + ${p2 ? p2.daily : "Word bank flashcards"} (5 min) + real reading with Preview-Question-Read-Review (5 min)`, "Use the skills on real reading"],
      ["End of week 3", "Retake the test", "Beat this score"],
    ];
    const o = an.oral;
    const oralMetrics = o ? [
      { value: `${Math.round(o.accuracy * 100)}%`, label: "Read-aloud accuracy", detail: "95% needed to pass a level", tone: (o.accuracy >= 0.95 ? "success" : "warning") as "success" | "warning" },
      { value: `${o.wcpm}`, label: "Words correct per minute", detail: `About ${o.norm} is typical out loud` },
      { value: `${o.fluency}/100`, label: "Fluency score" },
      { value: `${o.fixed} of ${o.total}`, label: "Mistakes fixed on re-read" },
    ] : [];
    return (
      <Page title="Your reading fix plan" summary={`${gradeLabel(an.grade)} reading level, taken ${shortDate(viewed.date)}. Here is what's holding you back and how to fix it, most important first.`}>
        {header}
        <Section heading="Fix this first">
          <Callout lead={top.title}>{`${top.what} Start today: ${top.daily}.`}</Callout>
          {an.fastFlag > 600 && <Callout tone="warning">{`One passage was timed at ${an.fastFlag} wpm, faster than real reading usually goes. If you pressed Done early, retest for an accurate speed.`}</Callout>}
        </Section>
        <Section heading="Your problems and fixes, by impact">
          {probs.map((pr: Problem, i: number) => (
            <Section key={pr.id} heading={`${i + 1}. ${pr.title}`} caption={`Impact: ${impactWord(pr.severity)}`}>
              <Text>{pr.what}</Text>
              <Text>{`What your test showed: ${pr.evidence}`}</Text>
              <Text>{`Why it holds you back: ${pr.why}`}</Text>
              <Steps steps={pr.fixes.map((f: Fix) => ({ title: f.title, detail: f.detail }))} />
            </Section>
          ))}
        </Section>
        <Section heading="Your 3-week daily routine (15 min a day)">
          <Table columns={["When", "Every day", "Goal"]} rows={routineRows} />
          <Text>{`Practice days logged: ${profile.practice.length} · current streak: ${streak(profile.practice)} day${streak(profile.practice) === 1 ? "" : "s"}.`}</Text>
          <ButtonRow>
            <Button label={practiced ? "Logged today" : "I did today's practice"} variant="primary" disabled={practiced} onClick={logPractice} />
            <Button label="Retest" icon="refresh" onClick={startTest} />
          </ButtonRow>
        </Section>
        {renderDrills(an)}
        <Section heading="Your scores">
          <Text>{viewed.attempts.some((a: Attempt) => passes(a)) ? `Estimated ${gradeText(an.grade)} reading level, from the hardest passage you passed with 80% or more on the questions${o ? " and 95% or more read-aloud accuracy" : ""}.` : `You didn't pass the easiest passage yet, so your level is estimated as ${gradeText(an.grade)}. Passing needs 80% or more on the questions${o ? " and 95% or more read-aloud accuracy" : ""}. Work the fix plan and retest.`}</Text>
          <Metrics metrics={[
            { value: gradeLabel(an.grade), label: "Reading level" },
            { value: `${an.wpm} wpm`, label: an.speedKind === "aloud" ? "Speed reading aloud" : "Reading speed", detail: `About ${an.norm} is typical at this level` },
            { value: `${Math.round(an.comp * 100)}%`, label: "Questions right" },
            { value: `${an.tapped.length + (o ? o.flags.length : 0)}`, label: "Words flagged" },
            ...oralMetrics,
          ]} />
          <Bars bars={SKILLS.map((s: Skill) => { const st = an.skills[s]; const v = st.total ? Math.round((st.right / st.total) * 100) : 0; return { label: SKILL_NAMES[s], value: v, display: `${v}%`, meta: `${st.right} of ${st.total}` }; })} />
          <Table columns={["Passage", "Speed", "Score", "Read aloud"]} align={["start", "end", "end", "end"]} rows={viewed.attempts.map((a: Attempt) => [
            `${PASSAGES[a.idx].label}: ${PASSAGES[a.idx].title}`, `${a.wpm} wpm`,
            { text: `${Math.round(a.score * 5)}/5`, tone: a.score >= 0.8 ? "success" : "warning" },
            a.oral ? { text: `${Math.round(a.oral.accuracy * 100)}% accurate`, tone: a.oral.accuracy >= 0.95 ? "success" : "warning" } : "Read silently",
          ])} />
        </Section>
        {o && (
          <Section heading="Read-aloud mistakes">
            <Text>{`${o.flags.length} mistake${o.flags.length === 1 ? "" : "s"} caught while you read. You fixed ${o.fixed} of ${o.total} on the re-read; the first reading is what counts for the score.`}</Text>
            <Table columns={["Passage", "Accuracy", "Correct/min", "Fluency", "Fixed"]} align={["start", "end", "end", "end", "end"]} rows={viewed.attempts.filter((a: Attempt) => !!a.oral).map((a: Attempt) => {
              const ov = a.oral as OralResult;
              const fx = ov.flags.filter((f: OralFlag) => !f.unread);
              return [PASSAGES[a.idx].title, { text: `${Math.round(ov.accuracy * 100)}%`, tone: ov.accuracy >= 0.95 ? "success" : "warning" }, `${ov.wcpm}`, `${ov.fluency}`, `${fx.filter((f: OralFlag) => !!f.fixed).length} of ${fx.length}`];
            })} />
            {o.flags.length > 0 && <Rows rows={o.flags.slice(0, 40).map((x: FlagRef) => ({ title: flagLabel(x.f), meta: PASSAGES[x.idx].title, status: x.f.fixed ? { label: "Fixed", tone: "success" as const } : { label: x.f.tries ? "Not fixed yet" : "Not tried" } }))} />}
          </Section>
        )}
        <Section heading="Answer review" collapsible defaultOpen={false}>
          <Rows rows={viewed.attempts.flatMap((a: Attempt) => PASSAGES[a.idx].questions.map((q: Question, qi: number) => ({ q, qi, a })).filter((x: { q: Question; qi: number; a: Attempt }) => !x.a.correct[x.qi]).map((x: { q: Question; qi: number; a: Attempt }) => ({
            title: x.q.q,
            detail: `Right answer: ${x.q.options[x.q.a]}. ${x.q.why}`,
            meta: `${PASSAGES[x.a.idx].title} · ${SKILL_NAMES[x.q.skill]}`,
          })))} />
          {viewed.attempts.every((a: Attempt) => a.correct.every((c: boolean) => c)) && <Text>You got every question right.</Text>}
        </Section>
        {aboutNote}
        {buildPlan}
      </Page>
    );
  }

  // ---------- DRILLS ----------
  if (screen === "drills") {
    const an = latest ? analyze(latest) : null;
    return (
      <Page title="Reading drills" summary="Short daily drills. 10–20 minutes a day is enough.">
        {header}
        {renderDrills(an)}
        <Section heading="Log practice">
          <Text>{`Practice days logged: ${profile.practice.length} · current streak: ${streak(profile.practice)}.`}</Text>
          <ButtonRow>
            <Button label={profile.practice.includes(todayKey()) ? "Logged today" : "I did today's practice"} variant="primary" disabled={profile.practice.includes(todayKey())} onClick={logPractice} />
          </ButtonRow>
        </Section>
      </Page>
    );
  }

  // ---------- DASHBOARD ----------
  const tests = profile.tests;
  const latestAn = latest ? analyze(latest) : null;
  const latestTop = latest && latestAn ? buildProblems(latestAn, latest)[0] : null;
  const backup = JSON.stringify(profile);
  const resumeRec = loadResume(user);
  return (
    <Page title={`Welcome, ${profile.name}`} summary={latestAn ? `Your latest level: ${gradeLabel(latestAn.grade)}. Keep working your fix plan, then retest.` : "Take the reading test to get your level and a fix plan built around your results."}>
      {header}
      <Section heading={latest ? "Next step" : "Start here"}>
        {latestTop && <Callout lead={`Fix first: ${latestTop.title}`}>{`Today: ${latestTop.daily}.`}</Callout>}
        {!latest && <Text>The test takes about 10–15 minutes: 2–4 short passages read out loud (or silently), a quick mistake review, questions after each, then your fix plan.</Text>}
        <ButtonRow>
          {resumeRec && <Button label={`Resume your test (passage ${resumeRec.test.attempts.length + 1})`} icon="play" variant="primary" onClick={() => { setTest({ ...resumeRec.test, phase: "intro" }); setHabits(resumeRec.habits || {}); setScreen("test"); }} />}
          <Button label={latest ? "Retest" : "Take the reading test"} icon="play" variant={resumeRec ? undefined : "primary"} onClick={startTest} />
          {latest && <Button label="Open my fix plan" onClick={() => { setViewId(latest.id); setScreen("results"); }} />}
          <Button label="Practice drills" onClick={() => setScreen("drills")} />
        </ButtonRow>
        {latest && <Text>{`Practice days logged: ${profile.practice.length} · current streak: ${streak(profile.practice)}.`}</Text>}
      </Section>
      {tests.length > 0 && (
        <Section heading="Your progress">
          {tests.length >= 2 && (
            <LineChart points={tests.map((t: TestRecord) => ({ label: shortDate(t.date), value: analyze(t).grade }))} ceiling={13} floor={2} format={(v: number) => (v >= 13 ? "College" : `Gr ${v}`)} labels={["Reading level"]} />
          )}
          <Table columns={["Date", "Level", "Speed", "Right", "Aloud", ""]} align={["start", "start", "end", "end", "end", "end"]} rows={[...tests].reverse().map((t: TestRecord) => {
            const a = analyze(t);
            return [shortDate(t.date), gradeLabel(a.grade), `${a.wpm} wpm`, `${Math.round(a.comp * 100)}%`, a.oral ? `${Math.round(a.oral.accuracy * 100)}%` : "–", <Button key={t.id} label="Open" onClick={() => { setViewId(t.id); setScreen("results"); }} />];
          })} />
        </Section>
      )}
      <Section heading="Check your microphone" collapsible defaultOpen={false}>
        <Text>Tap Test microphone, allow the microphone, and say “testing one two three”. On iPhone use Safari, allow the microphone (Settings → Apps → Safari → Microphone), and turn on Siri & Dictation.</Text>
        <MicTest />
      </Section>
      <Section heading="Save or move your progress" collapsible defaultOpen={false}>
        <Text>{saveOk ? "Progress saves automatically in this browser. To move it to another device or keep a copy, copy this backup code and paste it there." : "This browser isn't allowing saving, so copy this backup code to keep your progress, and paste it back next time."}</Text>
        <CodeBlock maxHeight={160}>{backup}</CodeBlock>
        <Input label="Restore from a backup code" value={restore} onChange={setRestore} placeholder="Paste a backup code" action={{ label: "Restore", onClick: () => {
          try {
            const p = JSON.parse(restore) as Profile;
            if (!validProfile(p)) throw new Error("bad");
            const key = p.name.trim().replace(/\s+/g, " ").toLowerCase();
            setStore((s: Store) => ({ last: key, profiles: { ...s.profiles, [key]: { name: p.name, created: p.created || new Date().toISOString(), tests: p.tests, vocab: p.vocab || {}, practice: p.practice || [], oralPractice: p.oralPractice || [] } } }));
            setUser(key); setRestore(""); setRestoreMsg(`Restored ${p.tests.length} test${p.tests.length === 1 ? "" : "s"} for ${p.name}.`);
          } catch (e) { setRestoreMsg("That code didn't work. Copy the whole code and try again."); }
        } }} />
        {restoreMsg && <Text>{restoreMsg}</Text>}
      </Section>
      {aboutNote}
      {buildPlan}
    </Page>
  );
}

export { PASSAGES, analyze, buildProblems, align, alignSegs, buildModel, readStats, buildOral, speechTokens, normTokens, passes, gradeLabel };
