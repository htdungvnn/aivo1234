#!/usr/bin/env node
/**
 * Prepare local env files and stop processes listening on the configured dev
 * ports before running `turbo run dev`.
 *
 * `node ./scripts/dev.mjs --setup` only creates local env files (and applies
 * local D1 migrations) without starting dev servers.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cliArgs = new Set(process.argv.slice(2));
const setupOnly = cliArgs.has('--setup');
const apiAndWebOnly = cliArgs.has('--api-web');

function readEnvFile(path) {
  const values = {};
  let content;
  try {
    content = readFileSync(path, 'utf8');
  } catch {
    return values;
  }
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator <= 0) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    value = value.replace(/^(['"])(.*)\1$/, '$2');
    values[key] = value;
  }
  return values;
}

function ensureLocalEnv(relativePath) {
  const target = resolve(root, relativePath);
  if (existsSync(target)) return;
  const example = target.endsWith('.env.local')
    ? `${target}.example`
    : `${target}.example`;
  if (!existsSync(example)) {
    throw new Error(`Missing local env template: ${example}`);
  }
  let content = readFileSync(example, 'utf8');
  if (relativePath === 'apps/api/.env.local' && !process.env.BETTER_AUTH_SECRET) {
    const secret = spawnSync('openssl', ['rand', '-hex', '32'], { encoding: 'utf8' });
    if (secret.status !== 0 || !secret.stdout.trim()) {
      throw new Error('Unable to generate BETTER_AUTH_SECRET with openssl');
    }
    content = content.replace(
      'BETTER_AUTH_SECRET=replace-with-a-long-random-secret-min-32-chars',
      `BETTER_AUTH_SECRET=${secret.stdout.trim()}`,
    );
  }
  copyFileSync(example, target);
  writeFileSync(target, content);
  console.log(`[dev] created ${relativePath} from ${relativePath}.example`);
}

function configuredPorts(envFile, key, fallback) {
  const fileValues = readEnvFile(resolve(root, envFile));
  const raw = process.env[key] ?? fileValues[key] ?? String(fallback);
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid ${key}="${raw}" (expected a TCP port 1-65535)`);
  }
  return port;
}

function listListeningPids(port) {
  const result = spawnSync('lsof', ['-nP', '-tiTCP:' + port, '-sTCP:LISTEN'], {
    encoding: 'utf8',
  });
  if (result.error) {
    if (result.error.code === 'ENOENT') return [];
    throw result.error;
  }
  return [...new Set(result.stdout.split(/\s+/).filter(Boolean).map(Number))].filter(
    (pid) => Number.isInteger(pid) && pid > 0,
  );
}

function stopProcess(pid) {
  if (pid === process.pid) return;
  try {
    process.kill(pid, 'SIGTERM');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

function waitUntilFree(port, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (listListeningPids(port).length === 0) return true;
    spawnSync('sleep', ['0.1']);
  }
  return listListeningPids(port).length === 0;
}

const apiEnvPath = resolve(root, 'apps/api/.env.local');
const apiFirstRun = !existsSync(apiEnvPath);

ensureLocalEnv('apps/api/.env.local');
ensureLocalEnv('apps/web/.env.local');
ensureLocalEnv('apps/mobile/.env');

if (apiFirstRun || setupOnly) {
  const apiEnv = readEnvFile(apiEnvPath);
  const dbId = apiEnv.AIVO_D1_LOCAL_DATABASE_ID ?? '81d02fe0-4655-41ae-998c-d8fb805916a9';
  const cfBin = resolve(root, 'apps/api/node_modules/.bin/cf');
  const migration = spawnSync(
    cfBin,
    ['d1', 'migrations', 'apply', dbId, '--local'],
    { cwd: resolve(root, 'apps/api'), stdio: 'inherit', env: process.env },
  );
  if (migration.status !== 0) {
    throw new Error(`Local D1 migration failed with exit code ${migration.status}`);
  }
}

if (setupOnly) process.exit(0);

const apiPort = configuredPorts('apps/api/.env.local', 'AIVO_API_PORT', 8787);
const webPort = configuredPorts('apps/web/.env.local', 'AIVO_WEB_PORT', 5173);
const ports = [...new Set([apiPort, webPort])];

for (const port of ports) {
  for (const pid of listListeningPids(port)) {
    console.log(`[dev] stopping PID ${pid} listening on port ${port}`);
    stopProcess(pid);
  }
}

for (const port of ports) {
  if (!waitUntilFree(port)) {
    throw new Error(`Port ${port} is still in use after SIGTERM; stop the process manually.`);
  }
}

const turboBin = resolve(root, 'node_modules/.bin/turbo');
const turbo = spawnSync(turboBin, apiAndWebOnly ? ['run', 'dev', '--filter=api', '--filter=web'] : ['run', 'dev'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    // pnpm 11 attempts a workspace install before scripts; this monorepo keeps
    // its existing node_modules/lockfile and should not repair them on dev.
    pnpm_config_verify_deps_before_run: 'false',
    AIVO_API_PORT: String(apiPort),
    AIVO_WEB_PORT: String(webPort),
  },
});

if (turbo.error) {
  console.error(turbo.error);
  process.exit(1);
}
process.exit(turbo.status ?? 1);
