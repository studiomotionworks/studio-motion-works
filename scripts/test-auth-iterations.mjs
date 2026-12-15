import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const payloadRoot = path.dirname(path.dirname(require.resolve('payload')));
const load = (file) => import(pathToFileURL(path.join(payloadRoot, file)).href);
const { generatePasswordSaltHash, getPasswordHashParameters } = await load('dist/auth/strategies/local/generatePasswordSaltHash.js');
const { authenticateLocalStrategy } = await load('dist/auth/strategies/local/authenticate.js');
const originalPbkdf2 = crypto.pbkdf2;
const calls = [];
// Simulate Workers' native cap while running Payload's actual auth functions.
crypto.pbkdf2 = function (password, salt, iterations, keyLength, digest, callback) {
  calls.push(iterations);
  if (iterations > 100000) {
    const error = new Error('PBKDF2 iteration limit');
    error.name = 'NotSupportedError';
    queueMicrotask(() => callback(error));
    return;
  }
  return originalPbkdf2.call(this, password, salt, iterations, keyLength, digest, callback);
};
try {
  const password = crypto.randomBytes(32).toString('hex');
  const hash = await generatePasswordSaltHash({
    collection: { slug: 'users' },
    isPasswordAuthenticated: true,
    password,
    req: { payload: { config: { auth: { passwordHashIterations: 100000 } } } },
  });
  assert.equal(getPasswordHashParameters(hash.hash).iterations, 100000);
  const doc = { id: 1, ...hash };
  const result = await authenticateLocalStrategy({ doc, password, passwordHashIterations: 100000 });
  assert.equal(result.doc, doc);
  assert.equal(result.shouldUpdatePasswordHash, false);
  assert.equal(await authenticateLocalStrategy({ doc, password: crypto.randomBytes(32).toString('hex'), passwordHashIterations: 100000 }), null);
  assert.deepEqual(calls, [100000, 100000, 100000]);
  await assert.rejects(
    authenticateLocalStrategy({ doc: { ...doc, hash: 'pbkdf2-sha256-v1:' + '00'.repeat(32) }, password, passwordHashIterations: 100000 }),
    /must reset their password/,
  );
  console.log('Payload auth passed: 100k hashing, correct login, incorrect password rejection, and explicit recovery error for unsupported old hashes.');
} finally {
  crypto.pbkdf2 = originalPbkdf2;
}
