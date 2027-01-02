import { expect, test } from 'bun:test';

import { cacheSummary } from './ci-cache';

const duration = { secs: 4, nanos: 250_000_000 };
const task = (target: string, status: string, ...types: string[]) => ({
  node: { action: 'run-task', params: { target } },
  status,
  duration,
  operations: types.map((type) => ({ meta: { type } })),
});
const report = {
  duration,
  actions: [
    { node: { action: 'sync-project' }, status: 'passed', duration, operations: [] },
    task('lib:build', 'cached', 'output-hydration'),
    task('teams:test', 'passed', 'output-hydration', 'task-execution', 'archive-creation'),
    task('root:integration', 'passed', 'hash-generation', 'task-execution'),
    task('root:lint', 'failed', 'task-execution'),
  ],
};

test('a PR archive match is independent of task hits, misses and failed or uncached tasks', () => {
  const text = cacheSummary(report, 'read-write', 'moon-pr-357-teams-abc');
  expect(text).toContain('Archive: this PR');
  expect(text).toContain('1 hit · 1 miss · 1 bypassed · 1 other');
  expect(text).toContain('Wall time: 4.25s');
  expect(text).toContain('| teams:test | miss | 4.25s |');
  expect(text).toContain('| root:lint | failed |');
  expect(text).not.toContain('sync-project');
  expect(cacheSummary(report, 'read-write', 'moon-teams-def')).toContain('Archive: main');
  expect(cacheSummary(report, 'read-write', '')).toContain('Archive: none');
});

test('write-only runs are not misses and never render arbitrary task markup', () => {
  const result = cacheSummary(
    { duration, actions: [task('<img src=test>', 'passed', 'output-hydration', 'task-execution')] },
    'write',
    '',
  );
  expect(result).toContain('Archive: disabled');
  expect(result).toContain('0 hits · 0 misses · 1 bypassed');
  expect(result).not.toContain('<img');
});
