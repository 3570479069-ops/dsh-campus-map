#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const { build } = require('esbuild')

const PLATFORM_EXTERNALS = [
  'react',
  'react-dom',
  'react/jsx-runtime',
  'react-dom/client',
  '@deepseek-ai/dsh-client-ui-primitives',
]

function wrapClientBundle(id, cjsBody) {
  return [
    `window.__ModuleLoader__.load({`,
    `\tid: ${JSON.stringify(id)},`,
    `\tfactory: (require) => {`,
    `\t\tvar module = { exports: {} };`,
    `\t\tvar exports = module.exports;`,
    `\t\tObject.defineProperty(exports, Symbol.toStringTag, { value: "Module" });`,
    cjsBody,
    `\t\treturn module.exports;`,
    `\t}`,
    `});`,
    '',
  ].join('\n')
}

async function main() {
  const host = await readFile(join(ROOT, 'src', 'index.js'), 'utf8')
  await writeFile(join(ROOT, 'lib', 'index.js'), host)
  console.log('  ✓ host: lib/index.js')

  const result = await build({
    entryPoints: [join(ROOT, 'src', 'client.jsx')],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'browser',
    target: ['chrome120', 'safari17', 'firefox120'],
    jsx: 'automatic',
    jsxImportSource: 'react',
    external: PLATFORM_EXTERNALS,
    loader: { '.css': 'text' },
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    charset: 'utf8',
    minify: false,
    legalComments: 'none',
  })
  const raw = result.outputFiles[0].text
  const indented = raw.split('\n').map(line => (line.length ? '\t\t' + line : line)).join('\n')
  const wrapped = wrapClientBundle('dsh-campus-map', indented)
  await mkdir(join(ROOT, 'lib'), { recursive: true })
  await writeFile(join(ROOT, 'lib', 'client.js'), wrapped)
  console.log(`  ✓ client: lib/client.js (${(Buffer.byteLength(wrapped) / 1024).toFixed(1)} KiB)`)
}

main().catch((error) => {
  console.error('✗ build failed:', error.message)
  process.exit(1)
})
