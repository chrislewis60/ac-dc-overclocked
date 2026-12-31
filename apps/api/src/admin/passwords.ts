import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const COST = 16_384;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;
const KEY_LENGTH = 64;
const MAX_MEMORY = 64 * 1024 * 1024;
const SALT_LENGTH = 16;
const DUMMY_PASSWORD_HASH = createDummyPasswordHash();

function deriveKey(password: string, salt: Buffer, cost: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      {
        N: cost,
        r: BLOCK_SIZE,
        p: PARALLELIZATION,
        maxmem: MAX_MEMORY,
      },
      (error, key) => {
        if (error) {
          reject(error);
        } else {
          resolve(key);
        }
      },
    );
  });
}

async function createDummyPasswordHash(): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey('unusable local dummy password', salt, COST);
  return [
    'scrypt-v1',
    COST,
    BLOCK_SIZE,
    PARALLELIZATION,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length < 12 || password.length > 200) {
    throw new Error('Password must be between 12 and 200 characters');
  }
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt, COST);
  return [
    'scrypt-v1',
    COST,
    BLOCK_SIZE,
    PARALLELIZATION,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  const [version, rawCost, rawBlockSize, rawParallelization, encodedSalt, encodedKey, extra] =
    passwordHash.split('$');
  const cost = Number(rawCost);
  const blockSize = Number(rawBlockSize);
  const parallelization = Number(rawParallelization);
  if (
    version !== 'scrypt-v1' ||
    cost !== COST ||
    blockSize !== BLOCK_SIZE ||
    parallelization !== PARALLELIZATION ||
    !encodedSalt ||
    !encodedKey ||
    extra !== undefined
  ) {
    return false;
  }
  const salt = Buffer.from(encodedSalt, 'base64url');
  const expectedKey = Buffer.from(encodedKey, 'base64url');
  if (salt.length !== SALT_LENGTH || expectedKey.length !== KEY_LENGTH) {
    return false;
  }
  const actualKey = await deriveKey(password, salt, cost);
  return timingSafeEqual(actualKey, expectedKey);
}

export async function verifyPasswordOrDummy(
  password: string,
  passwordHash: string | undefined,
): Promise<boolean> {
  const hash = passwordHash ?? (await DUMMY_PASSWORD_HASH);
  const valid = await verifyPassword(password, hash);
  return Boolean(passwordHash && valid);
}
