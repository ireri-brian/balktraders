const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const uiPackage = fs.realpathSync(path.join(repoRoot, 'node_modules', '@deriv-com', 'ui'));
const appLayout = path.join(uiPackage, 'dist', 'components', 'AppLayout');
const submenu = path.join(appLayout, 'Submenu');
const malformedSubmenu = path.join(appLayout, 'Submenu ');
const files = ['index.js', 'index.d.ts'];

if (!fs.existsSync(path.join(submenu, 'index.js'))) {
  const missingFiles = files.filter(
    (file) =>
      !fs.existsSync(path.join(submenu, file)) &&
      !fs.existsSync(path.join(malformedSubmenu, file))
  );

  if (missingFiles.length > 0) {
    throw new Error(
      `Could not normalize @deriv-com/ui Submenu files; missing: ${missingFiles.join(', ')}`
    );
  }

  fs.mkdirSync(submenu, { recursive: true });
  for (const file of files) {
    const source = path.join(malformedSubmenu, file);
    if (!fs.existsSync(path.join(submenu, file))) {
      fs.copyFileSync(source, path.join(submenu, file));
    }
  }
}
