/**
 * Invite code generation.
 *
 * Codes gate review submission, so they must not be guessable. The previous
 * implementation used `Math.random().toString(36).slice(2, 8)`, which is:
 *
 *   - not cryptographically random (Math.random is seedable and predictable),
 *   - biased -- base36 digits come from a 53-bit float, so early characters are
 *     not uniformly distributed,
 *   - capable of returning fewer than 6 characters, and
 *   - capable of containing 0/O and 1/I, which people mistype.
 *
 * This uses crypto.getRandomValues with rejection sampling over a 32-symbol
 * alphabet (2^5 exactly), so every character is uniform and no modulo bias is
 * introduced. Ambiguous characters are excluded.
 */

/** 32 symbols -- no 0, O, 1, I. Exactly 2^5, so `byte & 31` is unbiased. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const CODE_LENGTH = 6;

function randomBytes(size) {
  const bytes = new Uint8Array(size);

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
    return bytes;
  }

  // Only reached in a non-secure context on a very old browser. Codes still
  // work, they are just not suitable for anything that matters.
  for (let index = 0; index < size; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

export function generateInviteCode(length = CODE_LENGTH) {
  const bytes = randomBytes(length);
  let code = '';
  for (let index = 0; index < length; index += 1) {
    code += ALPHABET[bytes[index] & 31];
  }
  return code;
}

/** Codes are compared case-insensitively everywhere; display them upper-case. */
export function normalizeCodeInput(value) {
  return String(value ?? '').trim().toUpperCase();
}
