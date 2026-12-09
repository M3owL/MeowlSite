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

// ---------------------------------------------------------------- projects

/** Upper bound for a project description. Long enough for a paragraph, short
 *  enough that the portfolio card stays a card. */
export const DESCRIPTION_MAX = 1200;

/**
 * Trim trailing spaces per line, normalise CRLF, drop leading/trailing blank
 * lines. Paragraph breaks inside the text are preserved -- the card renders
 * with `whitespace-pre-wrap`, so a manual description is allowed to have them.
 */
export function normalizeDescription(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function validateDescription(rawDescription, { required = true } = {}) {
  const description = normalizeDescription(rawDescription);

  if (!description) {
    return required
      ? { ok: false, error: 'Write a description or switch back to generating one.' }
      : { ok: true, value: '' };
  }

  if (description.length > DESCRIPTION_MAX) {
    return {
      ok: false,
      error: `Description must be ${DESCRIPTION_MAX} characters or fewer (currently ${description.length}).`,
    };
  }

  return { ok: true, value: description };
}

/**
 * Decide what the description field should contain.
 *
 * `auto`   -> derived from the selected work areas, so nothing is stored here
 *             and `value` is null. The caller keeps the generated report.
 * `manual` -> the admin's own text, validated and normalised, and that is what
 *             gets written to `projects.details`.
 *
 * The point of the mode is that the two can never fight: previously the form
 * quietly regenerated the report over hand-written text as soon as a work area
 * was ticked.
 */
export function validateProjectDescription({ mode, details, workScope }) {
  const resolvedMode = mode === 'manual' ? 'manual' : 'auto';

  if (resolvedMode === 'manual') {
    const result = validateDescription(details);
    if (!result.ok) return { ok: false, mode: resolvedMode, error: result.error, value: null };
    return { ok: true, mode: resolvedMode, error: '', value: result.value };
  }

  const scope = Array.isArray(workScope) ? workScope.filter(Boolean) : [];
  if (scope.length === 0) {
    return {
      ok: false,
      mode: resolvedMode,
      error: 'Select at least one completed work area, or switch to writing the description manually.',
      value: null,
    };
  }

  return { ok: true, mode: resolvedMode, error: '', value: null };
}
