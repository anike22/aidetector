// Build only the extension; never run or modify the website SEO build.
import { build } from 'vite';
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const output = resolve('dist-extension');
const staged = resolve(output, 'extension');
await rm(output, { recursive: true, force: true });
await mkdir(staged, { recursive: true });
await cp(resolve('public/chrome-extension'), staged, { recursive: true });
await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir: staged,
    emptyOutDir: false,
    target: 'chrome120',
    lib: {
      entry: resolve('scripts/chrome-extension/website-analysis.ts'),
      formats: ['es'],
      fileName: () => 'website-analysis.js',
    },
  },
});
// Verify the built module, not an approximation or fixture.
const { analyzeWebsiteText } = await import(pathToFileURL(resolve(staged, 'website-analysis.js')).href);
for (const text of [
  'I walked to the market this morning. My neighbour told me about her new garden. We spent ten minutes chatting before I bought some tomatoes.',
  'This comprehensive analysis explores the multifaceted landscape of modern technology. Furthermore, it is essential to consider the implications of these advancements. In conclusion, the integration of innovative strategies can enhance efficiency and productivity.',
]) {
  const { balanced, strict } = await analyzeWebsiteText(text);
  for (const key of ['aiProbability', 'humanProbability', 'mixedProbability', 'confidence']) {
    assert.ok(Number.isFinite(balanced.overall[key]), key);
  }
  assert.equal(typeof balanced.explanation.simple, 'string');
  assert.equal(typeof balanced.explanation.technical, 'string');
  assert.ok(Array.isArray(balanced.explanation.factors));
  assert.ok(Array.isArray(balanced.sentences));
  assert.ok(balanced.sentences.every(s => typeof s.explanation === 'string'));
  assert.ok(Number.isFinite(strict.ai) && Number.isFinite(strict.human));
  assert.ok(!('mixed' in strict));
}
const manifestPath = resolve(staged, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
manifest.version = '1.0.11';
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
execFileSync('zip', ['-q', '-r', resolve(output, 'aidetector-chrome.zip'), '.'], { cwd: staged, stdio: 'inherit' });
console.log('Verified extension-only package: dist-extension/aidetector-chrome.zip');
