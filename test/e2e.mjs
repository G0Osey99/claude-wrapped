#!/usr/bin/env node
// End-to-end check: writes a fake year of Claude Code transcripts into a temp folder,
// runs wrapped.mjs on it (via CLAUDE_CONFIG_DIR), and checks the stats every slide needs.
//
//   node test/e2e.mjs          run and clean up
//   node test/e2e.mjs --keep   keep the temp folder and print the page path, to open it in a browser
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEEP = process.argv.includes('--keep');
const YEAR = 2025; // a finished year, so no month is "in progress"
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-wrapped-e2e-'));
const OUT = path.join(TMP, 'out');

// ---------- deterministic fake data ----------
let seed = 42;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)];
const MAIN_EARLY = 'claude-sonnet-4-5-20250929', MAIN_LATE = 'claude-opus-5-5', SUB = 'claude-haiku-4-5-20251001';
const SLANG = ['bro fix the login bug rn', 'can u make the navbar sticky lol', 'ngl this looks broken, fix it pls', 'yo add dark mode tho', 'idk why the build fails, fr help'];
const PROPER = ['Please refactor the auth module into smaller files.', 'Why does the API return a 500 on empty input?', 'Write tests for the checkout flow. Thanks!'];
const TOOLS = [
  ['Read', { file_path: '/repo/src/app.ts' }], ['Edit', { file_path: '/repo/src/app.ts', old_string: 'a', new_string: 'b\nc' }],
  ['Write', { file_path: '/repo/scripts/job.py', content: 'x\ny\nz' }], ['Bash', { command: 'npm test' }],
  ['Bash', { command: 'git commit -m "update"' }], ['Bash', { command: 'git push origin main' }],
  ['Skill', { skill: 'frontend-design' }], ['Agent', { subagent_type: 'Explore', prompt: 'look around' }],
  ['mcp__github__create_pull_request', {}], ['mcp__ccd_turn__update_plan', {}], ['WebSearch', { query: 'x' }],
  ['WebFetch', { url: 'https://example.com' }], ['ExitPlanMode', {}],
];
const usage = { input_tokens: 5, output_tokens: 300, cache_read_input_tokens: 40000, cache_creation_input_tokens: 2000 };

let id = 0, expectPrompts = 0, expectCompactions = 0, expectSubFiles = 0;
const lines = (arr) => arr.map(o => JSON.stringify(o)).join('\n') + '\n';
const projects = ['saas-dashboard', 'portfolio-site', 'n8n-agents'];

function session(dir, start, nPrompts, model, cwd, lateNight) {
  const sid = `s${++id}`, out = [], sub = [];
  let t = start.getTime();
  const at = () => new Date(t).toISOString();
  for (let p = 0; p < nPrompts; p++) {
    const text = lateNight && p === nPrompts - 1 ? 'one more thing bro, fix the footer rn' : rnd() < .7 ? pick(SLANG) : pick(PROPER);
    if (lateNight && p === nPrompts - 1) t = lateNight.getTime();
    out.push({ type: 'user', timestamp: at(), cwd, entrypoint: 'cli', uuid: `u${++id}`, promptId: `p${id}`, message: { role: 'user', content: text } });
    expectPrompts++;
    for (let r = 0; r < 2; r++) {
      t += 40000 + rnd() * 80000;
      const [name, tpl] = pick(TOOLS);
      // Real file paths are absolute and differ per project, so put each project's files under its own folder.
      const input = tpl.file_path ? { ...tpl, file_path: tpl.file_path.replace('/repo', cwd) } : tpl;
      out.push({ type: 'assistant', timestamp: at(), cwd, uuid: `a${++id}`, message: { id: `msg_${id}`, model, usage,
        content: [{ type: 'text', text: 'On it. Here is the change.' }, { type: 'tool_use', id: `t${id}`, name, input }] } });
      // A Haiku subagent doing more messages than the main thread: the model journey must ignore these.
      // 40 per spawn outnumbers the main thread's messages each month.
      if (name === 'Agent') for (let k = 0; k < 40; k++) sub.push({ type: 'assistant', timestamp: at(), uuid: `sa${++id}`,
        message: { id: `msg_${id}`, model: SUB, usage, content: [{ type: 'text', text: 'Found it.' }] } });
    }
    t += 60000 + rnd() * 120000;
  }
  if (rnd() < .08) { out.push({ type: 'user', timestamp: at(), cwd, isCompactSummary: true, uuid: `c${++id}`, message: { role: 'user', content: 'This session is being continued from a previous conversation.' } }); expectCompactions++; }
  fs.writeFileSync(path.join(dir, `${sid}.jsonl`), lines(out));
  if (sub.length) { const sd = path.join(dir, sid, 'subagents'); fs.mkdirSync(sd, { recursive: true }); fs.writeFileSync(path.join(sd, 'agent-1.jsonl'), lines(sub)); expectSubFiles++; }
}

const LATE = new Date(YEAR, 2, 15, 3, 12); // the latest night: 3:12 AM on March 15
for (let d = new Date(YEAR, 0, 1); d.getFullYear() === YEAR; d.setDate(d.getDate() + 1)) {
  const m = d.getMonth();
  if (rnd() > .35 + m * .04) continue; // busier as the year goes on
  const proj = pick(projects), dir = path.join(TMP, 'projects', `C--repo-${proj}`);
  fs.mkdirSync(dir, { recursive: true });
  const isLate = m === 2 && d.getDate() === 14;
  const start = new Date(d.getFullYear(), m, d.getDate(), isLate ? 23 : 9 + Math.floor(rnd() * 10), Math.floor(rnd() * 60));
  session(dir, start, 3 + Math.floor(rnd() * 5), m < 4 ? MAIN_EARLY : MAIN_LATE, `/repo/${proj}`, isLate ? LATE : null);
}
// Last year's Wrapped in the output folder, for the then-vs-now slide.
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `claude-wrapped-${YEAR - 1}.json`), JSON.stringify({ year: YEAR - 1,
  totals: { prompts: 200, activeHours: 20, activeDays: 30, tokens: 5e6 }, personality: { name: 'The Night Owl' } }));

// ---------- run ----------
const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'wrapped.mjs'), '--year', String(YEAR), '--name', 'Tester', '--out', OUT, '--no-open'],
  { env: { ...process.env, CLAUDE_CONFIG_DIR: TMP }, encoding: 'utf8' });
if (run.status !== 0) { console.error(run.stderr); console.error(`wrapped.mjs exited with ${run.status}`); process.exit(1); }
const D = JSON.parse(fs.readFileSync(path.join(OUT, `claude-wrapped-${YEAR}.json`), 'utf8'));
const html = fs.readFileSync(path.join(OUT, `claude-wrapped-${YEAR}.html`), 'utf8');

// ---------- checks ----------
let failed = 0;
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `  (got ${JSON.stringify(got)})`}`); if (!ok) failed++; };
const T = D.totals;
check('every prompt counted', T.prompts === expectPrompts, { got: T.prompts, want: expectPrompts });
check('tokens add up', T.tokens === T.input + T.output + T.cacheRead + T.cacheWrite && T.tokens > 0, T);
check('cost and caching savings', D.value.usd > 0 && D.value.cacheSaved > 0, D.value);
check('hungriest token day', !!D.tokenPeak?.date && D.tokenPeak.tokens > 0, D.tokenPeak);
check('twelve months of activity', D.months.length === 12 && D.months.every(m => m.prompts > 0), D.months.map(m => m.prompts));
check('later months busier', D.months[11].prompts > D.months[0].prompts, [D.months[0].prompts, D.months[11].prompts]);
check('journey starts on Sonnet 4.5', D.modelByMonth[0] === 'Sonnet 4.5', D.modelByMonth);
check('journey ends on Opus 5.5, not the Haiku subagents', D.modelByMonth[11] === 'Opus 5.5', D.modelByMonth);
check('latest night is 3:12 AM on March 15', D.latestNight?.time === '3:12 AM' && D.latestNight.date === `${YEAR}-03-15`, D.latestNight);
check('prompter ID built', !!D.prompter && D.prompter.age >= 13 && D.prompter.age <= 72, D.prompter);
check('slangy lowercase prompter reads as iPad kid', D.prompter?.style === 'iPad kid', D.prompter?.style);
check('commits and pushes', T.commits > 0 && T.pushes > 0, [T.commits, T.pushes]);
check('files touched and lines written', T.filesTouched === 2 * projects.length && T.linesWritten > 0, [T.filesTouched, T.linesWritten]);
check('web searches and fetches', T.webSearches > 0 && T.webFetches > 0, [T.webSearches, T.webFetches]);
check('plan mode counted', T.planMode > 0, T.planMode);
check('compactions counted', T.compactions === expectCompactions, { got: T.compactions, want: expectCompactions });
check('subagents and their type', T.subagents > 0 && D.agentTypes[0]?.name === 'Explore', D.agentTypes);
check('connectors keep github, drop app internals', D.mcp.some(m => m.name === 'github') && !D.mcp.some(m => m.name.startsWith('ccd_')), D.mcp);
check('last year picked up', D.lastYear?.year === YEAR - 1 && D.lastYear.prompts === 200, D.lastYear);
check('top skill', D.skills[0]?.name === 'frontend-design', D.skills);
check('data inlined into the page', html.includes('"prompter":{') && !html.includes('/*__WRAPPED_DATA__*/'), null);
check('logos inlined into the page', !html.includes('__AIS_LOGO_DARK__'), null);

console.log(`\n${failed ? failed + ' failed' : 'all passed'} (${expectPrompts} prompts, ${expectSubFiles} subagent files)`);
if (KEEP) console.log(`page: ${path.join(OUT, `claude-wrapped-${YEAR}.html`)}`);
else fs.rmSync(TMP, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
