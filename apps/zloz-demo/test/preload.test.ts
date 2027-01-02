import { expect, test } from 'vitest';

import { editorBoundary, editorHints } from '../tools/editor-hints';
const graph = new Map([
  ['_astro/editor.js', ['_astro/shared.js', '_astro/style.css']],
  ['_astro/renderer.js', ['_astro/shared.js']],
  ['_astro/shared.js', ['_astro/editor.js']],
  ['_astro/layout.js', []],
]);
test('resolves the static editor closure once across cycles and preserves the asset prefix', () => {
  const base = 'https://assets.example/site/_astro/';
  const tag =
    '<astro-island component-url="' + base + 'editor.js" renderer-url="' + base + 'renderer.js">';
  expect(editorHints(tag, graph)).toEqual(
    ['editor', 'renderer', 'shared'].map((name) => base + name + '.js'),
  );
});
test('never guesses hints from missing or unrelated entries', () => {
  expect(editorHints('<astro-island component-url="/_astro/editor.js">', graph)).toEqual([]);
  expect(
    editorHints(
      '<astro-island component-url="/_astro/editor.js" renderer-url="/unknown.js">',
      graph,
    ),
  ).toEqual([]);
});

test('isolates specialist exports without forking the shared engine or the initial canvas', () => {
  const core = '@opsydyn/foldkit-zloz';
  const editor = '/app/src/editor/';
  expect(editorBoundary(core, editor + 'update.ts')).toBe('?editor-tools');
  expect(editorBoundary(core + '/effect-ui', editor + 'native-history-playback.ts')).toBe(
    '?editor-tools',
  );
  expect(editorBoundary('./graph.mjs', 'index.mjs?editor-tools')).toBeNull();
  expect(editorBoundary(core, editor + 'canvas-update.ts')).toBeNull();
  expect(editorBoundary(core + '/effect-ui', editor + 'native-canvas.ts')).toBeNull();
  expect(editorBoundary(core + '-mermaid', editor + 'model.ts')).toBe('?initial-reader');
  expect(editorBoundary('./reader.mjs', 'index.mjs?initial-reader')).toBe('?initial-reader');
  expect(editorBoundary(core + '-mermaid', editor + 'packet-reader.ts')).toBeNull();
  expect(editorBoundary(core, '/app/src/qualification/main.ts')).toBe('?secondary-workbench');
});
