import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const loader = pathToFileURL(resolve(root, 'node_modules/tsx/dist/loader.mjs')).href;
let directory: string | undefined;

afterEach(() => {
  if (directory) {
    rmSync(join(directory, '.data', 'e2e-current'), { force: true });
    rmSync(join(directory, '.data', 'e2e-aaa.sqlite'), { force: true });
    rmdirSync(join(directory, '.data'));
    rmdirSync(directory);
    directory = undefined;
  }
});

describe('automation database isolation', () => {
  it.each(['run-e2e.ts', 'run-lighthouse.ts'])(
    '%s refuses to replace an active browser-test database',
    (script) => {
      directory = mkdtempSync(join(tmpdir(), 'overclocked-automation-'));
      const data = join(directory, '.data');
      mkdirSync(data);
      writeFileSync(join(data, 'e2e-current'), 'e2e-aaa.sqlite');
      writeFileSync(join(data, 'e2e-aaa.sqlite'), 'existing test data');

      const result = spawnSync(
        process.execPath,
        ['--import', loader, resolve(root, 'scripts', script)],
        {
          cwd: directory,
          encoding: 'utf8',
        },
      );

      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain('browser-test database is already active');
      expect(readFileSync(join(data, 'e2e-current'), 'utf8')).toBe('e2e-aaa.sqlite');
      expect(readFileSync(join(data, 'e2e-aaa.sqlite'), 'utf8')).toBe('existing test data');
    },
  );
});
