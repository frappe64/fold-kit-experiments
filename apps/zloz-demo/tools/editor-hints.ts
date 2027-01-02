import { readFile, writeFile } from 'node:fs/promises';
import { posix } from 'node:path';

import type { AstroIntegration } from 'astro';

type Graph = ReadonlyMap<string, readonly string[]>;

// The landing page has one client:load island. Start with Astro's two actual URLs.
// Chunk imports exclude dynamic layout engines and non-JS assets.
export function editorHints(html: string, graph: Graph): string[] {
  const tag = html.match(/<astro-island\s[^>]*>/)?.[0] ?? '';
  const pending = new Map<string, string>();
  for (const url of [
    tag.match(/\scomponent-url="([^"]+)"/)?.[1],
    tag.match(/\srenderer-url="([^"]+)"/)?.[1],
  ]) {
    if (!url || !/^(?:https?:\/\/|\/)[a-zA-Z0-9_./:-]+$/.test(url)) return [];
    const key = Array.from(graph.keys()).find((file) => url.endsWith('/' + file));
    if (!key) return [];
    pending.set(key, url);
  }
  // Map visits newly added entries in order and breaks cycles by chunk identity.
  for (const [key, url] of pending) {
    for (const child of graph.get(key) ?? []) {
      if (!graph.has(child) || pending.has(child) || !/^[\w./-]+$/.test(child)) continue;
      const relative = posix.relative(posix.dirname(key), child);
      const resolved = new URL(relative, new URL(url, 'https://workbench.invalid'));
      pending.set(child, url.startsWith('/') ? resolved.pathname : resolved.href);
    }
  }
  return [...pending.values()];
}

// Only the package entry points get a separate identity for lazy panels.
// Keep their relative dependencies (including the editor engine) shared.
const toolModules = new Set([
  'command',
  'update',
  'audit-comparison',
  'ddd-audit',
  'mapping-review',
  'c4-mapping-review',
  'c4-receipts',
  'export-review',
  'patch-review',
  'receipt-review',
  'png-review',
  'svg-review',
  'packet-reader',
  'review-packet',
  'native-history',
  'native-history-comparison',
  'native-history-playback',
  'native-history-audit',
  'native-ddd-inspector',
  'native-port-inspector',
  'native-port-settings',
  'native-workshop-inspector',
  'native-endpoints',
]);

export function editorBoundary(source: string, importer: string) {
  const secondary = '?secondary-workbench';
  const reader = '?initial-reader';
  // The initial model needs just the empty reader, not packet parsing and export.
  if (
    (source === '@opsydyn/foldkit-zloz-mermaid' && importer.endsWith('/src/editor/model.ts')) ||
    (importer.endsWith(reader) && source.startsWith('.'))
  )
    return reader;

  if (source === '@opsydyn/foldkit-zloz' || source === '@opsydyn/foldkit-zloz/effect-ui') {
    const name = importer.match(/\/src\/editor\/([^/]+)\.ts$/)?.[1];
    if (name && toolModules.has(name)) return '?editor-tools';
  }

  const nested = importer.endsWith(secondary);
  if (
    !nested &&
    !/\/src\/(?:group-workbench|history-workbench|connections|qualification)\//.test(importer)
  )
    return null;
  return source.startsWith('@opsydyn/foldkit-zloz') ||
    (nested && source.startsWith('.')) ||
    ['../architecture-palette', '../editor/theme'].includes(source)
    ? secondary
    : null;
}

export function editorPreload(): AstroIntegration {
  const graph = new Map<string, readonly string[]>();
  return {
    name: 'zloz-editor-preload',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'zloz-editor-static-imports',
                // The published core bundles many exports into a few files. Give
                // separate demo routes their own tree-shaking boundary, including
                // relative chunks of the package and shared palette/theme modules.
                apply: 'build',
                enforce: 'pre',
                async resolveId(source, importer, options) {
                  if (!importer || options.ssr || source.endsWith('.css')) return null;
                  const suffix = editorBoundary(source, importer);
                  if (!suffix) return null;
                  const resolved = await this.resolve(source, importer.split('?')[0], {
                    ...options,
                    skipSelf: true,
                  });
                  if (!resolved || resolved.external || resolved.id.includes('?')) return null;
                  return { ...resolved, id: resolved.id + suffix };
                },
                generateBundle(_, bundle) {
                  for (const part of Object.values(bundle))
                    if (part.type === 'chunk') graph.set(part.fileName, part.imports);
                },
              },
            ],
          },
        });
      },
      'astro:build:generated': async ({ dir }) => {
        const page = new URL('index.html', dir);
        const html = await readFile(page, 'utf8');
        const hints = editorHints(html, graph)
          .map((url) => '<link rel="modulepreload" href="' + url + '">')
          .join('');
        if (hints) await writeFile(page, html.replace('</head>', hints + '</head>'));
      },
    },
  };
}
