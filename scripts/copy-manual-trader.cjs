const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

const repoRoot = path.resolve(__dirname, '..');
const source = path.join(repoRoot, 'dtemplate', 'packages', 'core', 'dist');

for (const file of ['.env.production.local', '.env.local', '.env.production', '.env']) {
  dotenv.config({ path: path.join(repoRoot, file), quiet: true });
}

const isDev = process.argv.includes('--dev');
const isPreview = process.env.NEXT_PUBLIC_APP_BUILD === 'true';
const previewPrefix = isPreview ? path.join('bot', 'preview') : '';
const destinationRoot = isDev
  ? path.join(repoRoot, 'public', previewPrefix)
  : path.join(repoRoot, isPreview ? 'out' : 'dist', isPreview ? 'preview' : '');
const destination = path.join(destinationRoot, 'manual-trader');
const publicPath = `/${[previewPrefix, 'manual-trader'].filter(Boolean).join('/')}/`.replace(/\\/g, '/');

if (!fs.existsSync(path.join(source, 'index.html'))) {
  throw new Error('Manual trader assets are missing; build the trader before copying it.');
}

if (fs.existsSync(destination)) {
  fs.rmSync(destination, { recursive: true, force: true });
}
fs.mkdirSync(destinationRoot, { recursive: true });
fs.cpSync(source, destination, { recursive: true });

const brandedIconSource = path.join(repoRoot, 'public', 'balktraders-logo.png');
const brandedIconDestination = path.join(destination, 'balktraders-logo.png');
const indexPath = path.join(destination, 'index.html');

if (!fs.existsSync(brandedIconSource)) {
  throw new Error('BALKTRADERS favicon asset is missing.');
}

fs.copyFileSync(brandedIconSource, brandedIconDestination);

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const htmlWithoutTemplateIcons = indexHtml.replace(
  /<link\b(?=[^>]*\brel=["'](?:icon|apple-touch-icon)["'])[^>]*>\s*/gi,
  ''
);

if (!/<\/head>/i.test(htmlWithoutTemplateIcons)) {
  throw new Error('Manual trader index is missing its closing head tag.');
}

const brandedIndexHtml = htmlWithoutTemplateIcons.replace(
  /<\/head>/i,
  `<link rel="icon" type="image/png" href="${publicPath}balktraders-logo.png"></head>`
);

fs.writeFileSync(indexPath, brandedIndexHtml);

console.log(`Copied manual trader assets to ${path.relative(repoRoot, destination)}.`);
