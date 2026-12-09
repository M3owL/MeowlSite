/**
 * Validation for the "add a person" flow.
 *
 * Kept out of the modal so the rules can be unit-tested and reused, and so the
 * form and the submit path can never drift apart. Every validator returns the
 * normalised value as well as an error, because the value written to the
 * database must be the value that was validated -- trimming in one place and
 * inserting the untrimmed original is how you get two "identical" rows.
 */

/** Collapse runs of whitespace and trim. Names are not emails. */
export function normalizeName(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

/** Practical checks, not RFC 5322 cosplay. Length limits are the real ones. */
export function validateEmail(rawEmail, { required = false } = {}) {
  const email = normalizeEmail(rawEmail);

  if (!email) {
    return required ? { ok: false, error: 'Email is required.' } : { ok: true, value: '' };
  }

  if (email.length > 254) {
    return { ok: false, error: 'Email is longer than 254 characters.' };
  }

  const [localPart] = email.split('@');
  if (localPart.length > 64) {
    return { ok: false, error: 'The part before @ is longer than 64 characters.' };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Enter a valid email address, for example name@studio.com.' };
  }

  return { ok: true, value: email };
}

export function validateName(rawName) {
  const name = normalizeName(rawName);

  if (!name) return { ok: false, error: 'Name is required.' };
  if (name.length < 2) return { ok: false, error: 'Name must be at least 2 characters.' };
  if (name.length > 60) return { ok: false, error: 'Name must be 60 characters or fewer.' };
  if (!/\p{L}/u.test(name)) return { ok: false, error: 'Name must contain at least one letter.' };

  return { ok: true, value: name };
}

/**
 * Validates a whole person record.
 *
 * @returns {{ok: boolean, errors: Record<string, string>, values: object}}
 *   `values` is only meaningful when `ok` is true.
 */
export function validatePerson({ name, email, role, gameTitle }) {
  const errors = {};

  const nameResult = validateName(name);
  if (!nameResult.ok) errors.name = nameResult.error;

  const emailResult = validateEmail(email);
  if (!emailResult.ok) errors.email = emailResult.error;

  const cleanRole = String(role ?? '').trim();
  if (cleanRole.length > 60) errors.role = 'Role must be 60 characters or fewer.';

  const cleanGameTitle = String(gameTitle ?? '').trim();
  if (cleanGameTitle.length > 120) {
    errors.gameTitle = 'Game title must be 120 characters or fewer.';
  }

  const ok = Object.keys(errors).length === 0;

  return {
    ok,
    errors,
    values: ok
      ? {
          name: nameResult.value,
          email: emailResult.value,
          role: cleanRole,
          gameTitle: cleanGameTitle,
        }
      : null,
  };
}

/**
 * Postgres unique violation (23505). Supabase reports the constraint name in
 * `message` and the offending key in `details`, so both are checked.
 */
export function isUniqueViolation(error) {
  return error?.code === '23505';
}

export function isDuplicateEmailError(error) {
  if (!isUniqueViolation(error)) return false;
  const text = `${error.message ?? ''} ${error.details ?? ''} ${error.hint ?? ''}`;
  return /email/i.test(text);
}
