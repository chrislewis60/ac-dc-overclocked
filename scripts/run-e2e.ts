import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanupE2e } from './cleanup-e2e.js';

if (existsSync(resolve('.data/e2e-current'))) {
  throw new Error(
    'A browser-test database is already active. Finish that run before starting another.',
  );
}
await import('./prepare-e2e.js');
const pointer = resolve('.data/e2e-current');
const database = readFileSync(pointer, 'utf8');

async function runPlaywright(): Promise<number> {
  const child = spawn(
    process.execPath,
    [resolve('node_modules/playwright/cli.js'), 'test', ...process.argv.slice(2)],
    { stdio: 'inherit' },
  );
  return new Promise((resolveExit, reject) => {
    child.once('error', reject);
    child.once('close', (code) => resolveExit(code ?? 1));
  });
}

let exitCode = 1;
try {
  exitCode = await runPlaywright();
} finally {
  if (!existsSync(pointer) || readFileSync(pointer, 'utf8') !== database) {
    console.error('The browser-test database pointer changed; refusing to remove its files.');
    exitCode = 1;
  } else {
    cleanupE2e();
  }
}
process.exitCode = exitCode;
