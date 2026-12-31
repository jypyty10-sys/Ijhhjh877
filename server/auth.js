import crypto from 'node:crypto';

export const newId = () => crypto.randomBytes(12).toString('hex');
export const newToken = () => crypto.randomBytes(32).toString('hex');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(String(hash), 'hex');
  if (expected.length !== candidate.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

/**
 * A random derangement: every participant gives exactly once and receives
 * exactly once, and nobody is ever drawn for themselves.
 */
export function drawAssignments(ids) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const shuffled = ids.slice();
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = crypto.randomInt(i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.every((value, index) => value !== ids[index])) {
      return ids.map((giverId, index) => ({ giverId, receiverId: shuffled[index] }));
    }
  }
  // Guaranteed derangement fallback: rotate the ring by a random offset.
  const offset = crypto.randomInt(1, ids.length);
  return ids.map((giverId, index) => ({
    giverId,
    receiverId: ids[(index + offset) % ids.length],
  }));
}
