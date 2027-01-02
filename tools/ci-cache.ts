import { appendFileSync } from 'node:fs';

// Moon 2.6 runReport.json. Only use task metadata, never logs, environment or arguments.
interface Duration {
  secs: number;
  nanos: number;
}
interface Action {
  node: { action: string; params?: { target?: string } };
  status: string;
  duration?: Duration;
  operations?: { meta: { type: string } }[];
}
interface Report {
  duration: Duration;
  actions: Action[];
}

const time = ({ secs, nanos }: Duration) => `${(secs + nanos / 1e9).toFixed(2)}s`;
const safe = (value: string) => value.replace(/[^a-zA-Z0-9:./-]/g, '?');

function outcome(action: Action, writeOnly: boolean) {
  if (action.status === 'cached') return 'hit';
  if (action.status !== 'passed') return 'other';
  // Even cache:false tasks generate a hash. Only count a miss if Moon tried the cache.
  const attempted = action.operations?.some(
    ({ meta }) => meta.type === 'output-hydration' || meta.type === 'archive-creation',
  );
  return !writeOnly && attempted ? 'miss' : 'bypassed';
}

export function cacheSummary(report: Report, mode: string, key: string) {
  const writeOnly = mode === 'write';
  const archive = writeOnly
    ? 'disabled'
    : !key
      ? 'none'
      : key.startsWith('moon-pr-')
        ? 'this PR'
        : 'main';
  const counts = { hit: 0, miss: 0, bypassed: 0, other: 0 };
  const rows = [];
  for (const action of report.actions) {
    if (action.node.action !== 'run-task') continue;
    const result = outcome(action, writeOnly);
    counts[result]++;
    const target = safe(action.node.params?.target ?? 'unknown');
    const status = result === 'other' ? safe(action.status) : result;
    rows.push(`| ${target} | ${status} | ${action.duration ? time(action.duration) : '—'} |`);
  }
  return [
    '### Moon cache',
    '',
    `Archive: ${archive} · Wall time: ${time(report.duration)}`,
    '',
    `${counts.hit} hit${counts.hit === 1 ? '' : 's'} · ${counts.miss} miss${counts.miss === 1 ? '' : 'es'} · ${counts.bypassed} bypassed · ${counts.other} other`,
    '',
    '<details><summary>Task results and timings</summary>',
    '',
    '| Task | Result | Duration |',
    '| --- | --- | ---: |',
    ...rows,
    '',
    '</details>',
    '',
  ].join('\n');
}

async function publishSummary() {
  const { GITHUB_STEP_SUMMARY, MOON_CACHE, MOON_RESTORE_KEY } = process.env;
  const report: Report = await Bun.file('.moon/cache/runReport.json').json();
  const summary = cacheSummary(report, MOON_CACHE ?? '', MOON_RESTORE_KEY ?? '');
  if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, summary);
  console.log(summary);
}

if (import.meta.main) {
  await publishSummary().catch(() => {
    console.warn('::warning::Moon task report unavailable. See the verification step for results.');
  });
}
