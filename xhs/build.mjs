/**
 * Build the Xiaohongshu mini tool: xhs/dist/ and xhs/wordart-xhs.zip.
 *
 * The container is offline, forbids workers, and its oldest WebView is
 * Chrome 61, so the app is one ES2017 IIFE and modern-screenshot is trimmed
 * of everything that would fetch, spawn workers or read computed defaults
 * from an iframe (patched at bundle time, see SCREENSHOT_PATCHES).
 */
import { execFileSync } from 'node:child_process'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parse } from 'acorn'
import { build } from 'esbuild'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))
const dist = here('./dist/')
const zip = here('./wordart-xhs.zip')

const SCREENSHOT_PATCHES = new Map([
  // default styles come from a sandbox iframe, which the container blocks
  ['getDefaultStyle', '{ return new Map(); }'],
  // the headline is pre-painted to <img data-poster-glyphs> by paint-headline.js
  ['embedNode', '{ if (IN_SAFARI && cloned.querySelector("img[data-poster-glyphs]")) context.drawImageCount += 2; }'],
  // fonts are local; embed only the CSS passed in, never fetch
  ['embedWebFont', `{
    const { ownerDocument, svgStyleElement, font } = context;
    if (font && font.cssText) {
      svgStyleElement.appendChild(ownerDocument.createTextNode(font.cssText));
      if (IN_SAFARI || IN_FIREFOX) context.drawImageCount += 2;
    }
  }`],
  ['waitUntilLoad', '{}'],
  ['cloneElement', '{ return node.cloneNode(false); }'],
])

const patchScreenshot = (source) => {
  const ast = parse(source, { ecmaVersion: 'latest', sourceType: 'module' })
  let out = source
  let patched = 0
  for (const node of ast.body.toReversed()) {
    if (node.type !== 'FunctionDeclaration' || !SCREENSHOT_PATCHES.has(node.id.name)) continue
    out = out.slice(0, node.body.start) + SCREENSHOT_PATCHES.get(node.id.name) + out.slice(node.body.end)
    patched++
  }
  if (patched !== SCREENSHOT_PATCHES.size) throw new Error('modern-screenshot changed: not every patch applied')
  const start = out.indexOf('    workers: [')
  const end = out.indexOf('    fontFamilies:', start)
  if (start < 0 || end < 0) throw new Error('modern-screenshot changed: worker option not found')
  return out.slice(0, start) + '    workers: [],\n' + out.slice(end)
}

const trimScreenshot = {
  name: 'trim-modern-screenshot',
  setup(b) {
    b.onLoad({ filter: /node_modules[\\/]modern-screenshot[\\/]dist[\\/]index\.mjs$/ }, async (args) => ({
      contents: patchScreenshot(await readFile(args.path, 'utf8')),
      loader: 'js',
    }))
  },
}

await rm(dist, { recursive: true, force: true })
await mkdir(dist)

const licenses = [
  await readFile(here('../LICENSE'), 'utf8'),
  await readFile(here('../node_modules/modern-screenshot/LICENSE'), 'utf8'),
].map((l) => l.trim()).join('\n\n')

await build({
  entryPoints: [here('./main.js')],
  outfile: dist + 'app.js',
  bundle: true,
  target: ['es2017', 'chrome61'],
  format: 'iife',
  charset: 'utf8',
  plugins: [trimScreenshot],
  banner: { js: `/*!\nhttps://github.com/dragon-fish/beautiful-wordart\n\n${licenses}\n*/` },
})
// esbuild only lowers syntax it knows the target lacks; make sure nothing newer slipped in
parse(await readFile(dist + 'app.js', 'utf8'), { ecmaVersion: 2017 })

await cp(here('./index.html'), dist + 'index.html')
await mkdir(dist + 'fonts')
for (const name of ['fonts.css', 'zhimangxing.woff2', 'mashanzheng.woff2', 'maokenround.woff2', 'notoserifblack.woff2']) {
  await cp(here('./fonts/' + name), dist + 'fonts/' + name)
}

await rm(zip, { force: true })
execFileSync('zip', ['-qrX', zip, '.'], { cwd: dist })
console.log('built', zip)
