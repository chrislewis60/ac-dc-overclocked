import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const dataDirectory = resolve('.data');
const databasePointer = resolve(dataDirectory, 'e2e-current');

export function cleanupE2e(): void {
  if (!existsSync(databasePointer)) {
    return;
  }
  const databaseName = readFileSync(databasePointer, 'utf8').trim();
  if (!/^e2e-[0-9a-f-]+\.sqlite$/.test(databaseName)) {
    throw new Error('The browser-test database name is invalid.');
  }
  const databasePath = resolve(dataDirectory, databaseName);
  if (dirname(databasePath) !== dataDirectory) {
    throw new Error('The browser-test database must be inside .data.');
  }

  for (const path of [databasePath, `${databasePath}-shm`, `${databasePath}-wal`]) {
    rmSync(path, { force: true });
  }
  rmSync(databasePointer, { force: true });
}
