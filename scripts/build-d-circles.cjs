const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const dotenv = require('dotenv');

const repoRoot = path.resolve(__dirname, '..');
const appRoot = path.join(repoRoot, 'd-circles-app');
const appPath = process.env.NEXT_PUBLIC_APP_BUILD === 'true' ? '/bot/preview' : '';
const basePath = `${appPath}/d-circles`;

for (const file of ['.env.production.local', '.env.local', '.env.production', '.env']) {
  dotenv.config({ path: path.join(repoRoot, file), quiet: true });
}

const env = {
  ...process.env,
  NEXT_PUBLIC_BASE_PATH: basePath,
  NEXT_PUBLIC_DERIV_APP_ID:
    process.env.NEXT_PUBLIC_DERIV_APP_ID ?? '34dW9DIkkb8AWcPRK27Mh',
  NEXT_PUBLIC_DERIV_ENV: process.env.NEXT_PUBLIC_DERIV_ENV ?? 'production',
  NEXT_PUBLIC_DERIV_CIRCLES_REDIRECT_URI:
    process.env.NEXT_PUBLIC_DERIV_CIRCLES_REDIRECT_URI ?? '',
  NEXT_PUBLIC_DERIV_REFERRAL_LINK: process.env.NEXT_PUBLIC_DERIV_REFERRAL_LINK ?? '',
  NEXT_PUBLIC_DERIV_OAUTH_SCOPES: process.env.NEXT_PUBLIC_DERIV_OAUTH_SCOPES ?? '',
  NEXT_PUBLIC_DERIV_APP_NAME: process.env.NEXT_PUBLIC_DERIV_APP_NAME ?? '',
  NEXT_PUBLIC_DERIV_EMBEDDED: 'true',
};

function runNpm(args) {
  const command = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : 'npm';
  const commandArgs =
    process.platform === 'win32' ? ['/d', '/s', '/c', ['npm', ...args].join(' ')] : args;
  const result = spawnSync(command, commandArgs, {
    cwd: appRoot,
    env,
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!fs.existsSync(path.join(appRoot, 'node_modules', 'next', 'package.json'))) {
  runNpm(['ci', '--no-audit', '--no-fund']);
}

runNpm(['run', 'build']);
