import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectDir, 'dist');
const htmlPath = path.join(distDir, 'index.html');
const html = await readFile(htmlPath, 'utf8');
const references = [...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1]);

if (references.length === 0) {
  throw new Error('No built JavaScript, CSS, or icon assets were found in dist/index.html.');
}

for (const reference of references) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
  if (reference.startsWith('/')) {
    throw new Error(`Electron file:// builds cannot load a root-relative asset: ${reference}`);
  }

  const relativePath = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
  const assetPath = path.resolve(distDir, relativePath);
  if (assetPath !== distDir && !assetPath.startsWith(`${distDir}${path.sep}`)) {
    throw new Error(`Built asset escapes the dist directory: ${reference}`);
  }
  await access(assetPath);
}

const javascriptReference = references.find((reference) => /\.js(?:[?#]|$)/i.test(reference));
if (!javascriptReference) {
  throw new Error('The built page does not reference a JavaScript bundle.');
}
const javascript = await readFile(path.resolve(distDir, javascriptReference), 'utf8');
if (!javascript.includes('./netscape-mark.svg')) {
  throw new Error('The browser logo must use a relative URL for packaged Electron file:// pages.');
}

console.log(`Verified ${references.length} relative, existing Electron app assets.`);
