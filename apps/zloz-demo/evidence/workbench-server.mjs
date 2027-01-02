import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { gzipSync, zstdCompressSync } from 'node:zlib';

import { chromium } from '@playwright/test';

// Serve only built workbench pages and hashed assets. No repository or dev server access.
export async function serveWorkbench() {
  const packed = process.env.ZLOZ_PACKED_DIST;
  const workspace = !packed && process.env.ZLOZ_WORKSPACE === '1';
  const root = packed
    ? pathToFileURL(packed + '/')
    : new URL(workspace ? './dist/' : '../dist/', import.meta.url);
  const encoding = process.env.ZLOZ_ENCODING ?? 'gzip';
  if (!['gzip', 'zstd'].includes(encoding)) throw new Error('Expected gzip or zstd');
  const rules = await readFile(new URL('_headers', root), 'utf8');
  const policy = 'public, max-age=31536000, immutable';
  if (rules.trim() !== '/_astro/*\n  Cache-Control: ' + policy)
    throw new Error('Expected immutable caching scoped to fingerprinted assets');
  const html = await readFile(
    new URL(packed ? 'qualification/1000-flat/index.html' : 'index.html', root),
  );
  const hash = createHash('sha256').update(html).digest('hex').slice(0, 16);
  const types = {
    js: 'text/javascript',
    css: 'text/css',
    woff2: 'font/woff2',
    svg: 'image/svg+xml',
    html: 'text/html',
  };
  const server = createServer(async (req, res) => {
    const path = req.url;
    if (
      !/^\/(?:(?:groups|history|connections)\/|qualification\/\d+-(?:nested|flat)\/|_astro\/[\w.-]+\.(?:js|css|woff2)|favicon\.svg)?$/.test(
        path,
      )
    ) {
      res.writeHead(404).end();
      return;
    }
    const file = path.endsWith('/') ? path + 'index.html' : path;
    await readFile(new URL(file.slice(1), root)).then(
      (data) => {
        // Playwright's API client and Chromium advertise different decoders.
        const accepted =
          req.headers['accept-encoding']?.split(',').map((item) => item.trim()) ?? [];
        const codec = accepted.includes(encoding)
          ? encoding
          : accepted.includes('gzip')
            ? 'gzip'
            : 'identity';
        const bytes =
          codec === 'zstd' ? zstdCompressSync(data) : codec === 'gzip' ? gzipSync(data) : data;
        res
          .writeHead(200, {
            'Content-Type': types[file.split('.').at(-1)],
            'Content-Encoding': codec,
            Vary: 'Accept-Encoding',
            'Content-Length': bytes.length,
            'Cache-Control': file.startsWith('/_astro/') ? policy : 'no-cache',
          })
          .end(bytes);
      },
      () => res.writeHead(404).end(),
    );
  });
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(0, '127.0.0.1', resolve),
  );
  console.log(
    JSON.stringify({
      encoding,
      workspace,
      packed: Boolean(packed),
      htmlHash: hash,
      editor: html.toString().match(/component-url="([^"]+)"/)?.[1],
    }),
  );
  return server;
}

export async function withWorkbench(run) {
  const server = await serveWorkbench();
  const origin = 'http://127.0.0.1:' + server.address().port;
  await chromium
    .launch({ executablePath: process.env.CHROME })
    .then((browser) => run(browser, origin).finally(() => browser.close()))
    .finally(() => server.close());
}
