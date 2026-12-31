import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import './prepare-e2e.js';
import { cleanupE2e } from './cleanup-e2e.js';

async function runPlaywright(): Promise<number> {
  const child = spawn(process.execPath, [resolve('node_modules/playwright/cli.js'), 'test'], {
    stdio: 'inherit',
  });
  return new Promise((resolveExit, reject) => {
    child.once('error', reject);
    child.once('close', (code) => resolveExit(code ?? 1));
  });
}

let exitCode = 1;
try {
  exitCode = await runPlaywright();
} finally {
  cleanupE2e();
}
process.exitCode = exitCode;
