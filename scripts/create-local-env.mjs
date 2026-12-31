import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const environmentPath = fileURLToPath(new URL('../.env', import.meta.url));
const templatePath = fileURLToPath(new URL('../.env.example', import.meta.url));

if (existsSync(environmentPath)) {
  throw new Error('.env already exists; refusing to replace local settings or secrets.');
}

const environment = readFileSync(templatePath, 'utf8')
  .replace('SESSION_SECRET=', `SESSION_SECRET=${randomBytes(32).toString('base64url')}`)
  .replace('TOKEN_SECRET=', `TOKEN_SECRET=${randomBytes(32).toString('base64url')}`);

writeFileSync(environmentPath, environment, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
process.stdout.write('Created .env with independent local session and token secrets.\n');
