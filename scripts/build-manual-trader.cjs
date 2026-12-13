const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const dotenv = require('dotenv');

const repoRoot = path.resolve(__dirname, '..');
const traderRoot = path.join(repoRoot, 'dtemplate');
const coreDist = path.join(traderRoot, 'packages', 'core', 'dist');

for (const file of ['.env.production.local', '.env.local', '.env.production', '.env']) {
  dotenv.config({ path: path.join(repoRoot, file), quiet: true });
}

const appPrefix = process.env.NEXT_PUBLIC_APP_BUILD === 'true' ? 'bot/preview/' : '';
const basePath = `${appPrefix}manual-trader`;
const env = {
  ...process.env,
  NODE_ENV: 'production',
  NEXT_PUBLIC_DERIV_ENV: process.env.NEXT_PUBLIC_DERIV_ENV?.trim() || 'production',
  OAUTH_CLIENT_ID: process.env.NEXT_PUBLIC_DERIV_APP_ID ?? '34dW9DIkkb8AWcPRK27Mh',
  ...(process.env.NEXT_PUBLIC_MANUAL_TRADER_REDIRECT_URI && {
    OAUTH_REDIRECT_URI: process.env.NEXT_PUBLIC_MANUAL_TRADER_REDIRECT_URI,
  }),
};

function runNode(args, cwd = traderRoot) {
  const result = spawnSync(process.execPath, args, { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function runNpm(args, customEnv = env) {
  const command = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : 'npm';
  const commandArgs =
    process.platform === 'win32' ? ['/d', '/s', '/c', ['npm', ...args].join(' ')] : args;
  const result = spawnSync(command, commandArgs, {
    cwd: traderRoot,
    env: customEnv,
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!fs.existsSync(path.join(traderRoot, 'node_modules', 'webpack-cli', 'package.json'))) {
  runNpm(['ci', '--no-audit', '--no-fund', '--include=dev', '--ignore-scripts'], {
    ...env,
    NODE_ENV: 'development',
  });
}

runNode([path.join(traderRoot, 'scripts', 'generate-colors.js')]);

const webpackCli = require.resolve('webpack-cli/bin/cli.js', { paths: [traderRoot] });
const packageRoot = name => path.join(traderRoot, 'packages', name);
const buildWorkspaceBundle = (name, config) => {
  runNode(
    [
      webpackCli,
      '--config',
      path.join(packageRoot(name), 'build', config),
      '--env',
      `base=${basePath}`,
    ],
    packageRoot(name)
  );
};

runNpm(['run', 'build', '--workspace=@deriv/components']);
buildWorkspaceBundle('reports', 'webpack.config.js');
buildWorkspaceBundle('trader', 'webpack.config.js');

runNode(
  [
    webpackCli,
    '--config',
    path.join(traderRoot, 'packages', 'core', 'build', 'webpack.config.js'),
    '--env',
    `base=${basePath}`,
  ],
  path.join(traderRoot, 'packages', 'core')
);

if (!fs.existsSync(path.join(coreDist, 'index.html'))) {
  throw new Error('Manual trader build completed without producing its index.html.');
}
