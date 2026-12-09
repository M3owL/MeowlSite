/**
 * Tests for the "add person" validation and the invite code generator.
 * Run: node app/scripts/test-validation.mjs
 *
 * Both are pure modules, so they are tested directly rather than through the
 * modal. A duplicate email that only fails in the browser after an insert is a
 * bug you find in production; here it fails before the build ships.
 */
import {
  normalizeName,
  normalizeEmail,
  validateEmail,
  validateName,
  validatePerson,
  isDuplicateEmailError,
  isUniqueViolation,
  normalizeDescription,
  validateDescription,
  validateProjectDescription,
  DESCRIPTION_MAX,
} from '../src/lib/validation.js';
import { generateInviteCode, CODE_LENGTH } from '../src/lib/codes.js';
import { alphaBounds } from '../src/lib/logoTrim.js';

let passed = 0;
let failed = 0;

function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed += 1;
  } else {
    failed += 1;
    console.error(
      `FAIL  ${label}\n      expected ${JSON.stringify(expected)}\n      got      ${JSON.stringify(actual)}`,
    );
  }
}

function truthy(label, value) {
  check(label, Boolean(value), true);
}

function falsy(label, value) {
  check(label, Boolean(value), false);
}

// --- normalisation --------------------------------------------------------

check('name trims', normalizeName('  Koob  '), 'Koob');
check('name collapses inner whitespace', normalizeName('David   Made  This'), 'David Made This');
check('name keeps non-ASCII', normalizeName('  Łukasz Żółć '), 'Łukasz Żółć');
check('name of null is empty', normalizeName(null), '');
check('email lowercases', normalizeEmail('  Jacob@PolishForGames.COM '), 'jacob@polishforgames.com');

// --- name rules -----------------------------------------------------------

truthy('name accepts a normal value', validateName('Koob').ok);
truthy('name rejects empty', !validateName('   ').ok);
truthy('name rejects one character', !validateName('K').ok);
truthy('name rejects digits only', !validateName('12345').ok);
truthy('name rejects 61 characters', !validateName('a'.repeat(61)).ok);
truthy('name accepts exactly 60', validateName('a'.repeat(60)).ok);

// --- email rules ----------------------------------------------------------

truthy('email is optional', validateEmail('').ok);
check('empty email normalises to empty string', validateEmail('').value, '');
truthy('valid email accepted', validateEmail('name@studio.com').ok);
truthy('email with plus tag accepted', validateEmail('name+localization@studio.co.uk').ok);
truthy('email with subdomain accepted', validateEmail('a@mail.studio.example.com').ok);
truthy('email without dot rejected', !validateEmail('name@studio').ok);
truthy('email without @ rejected', !validateEmail('name.studio.com').ok);
truthy('email with space rejected', !validateEmail('name @studio.com').ok);
truthy('email with two @ rejected', !validateEmail('a@b@c.com').ok);
truthy('email longer than 254 rejected', !validateEmail(`${'a'.repeat(250)}@x.com`).ok);
truthy('local part longer than 64 rejected', !validateEmail(`${'a'.repeat(65)}@x.com`).ok);
truthy('required email rejects empty', !validateEmail('', { required: true }).ok);

// --- whole record ---------------------------------------------------------

const good = validatePerson({ name: '  Anna  Nowak ', email: ' ANNA@Studio.COM ', role: ' CM ' });
truthy('valid person passes', good.ok);
check('valid person trims name', good.values?.name, 'Anna Nowak');
check('valid person lowercases email', good.values?.email, 'anna@studio.com');
check('valid person trims role', good.values?.role, 'CM');

const noEmail = validatePerson({ name: 'Anna', email: '' });
truthy('person without email passes', noEmail.ok);
check('person without email stores empty string', noEmail.values?.email, '');

const badEmail = validatePerson({ name: 'Anna', email: 'anna@' });
falsy('person with bad email fails', badEmail.ok);
truthy('bad email is reported on the email field', Boolean(badEmail.errors.email));
falsy('bad email reports no name error', Boolean(badEmail.errors.name));

const badBoth = validatePerson({ name: '', email: 'nope' });
truthy('both fields can fail together', Boolean(badBoth.errors.name) && Boolean(badBoth.errors.email));
check('failed validation returns no values', badBoth.values, null);

truthy('role longer than 60 rejected', Boolean(validatePerson({ name: 'Anna', role: 'x'.repeat(61) }).errors.role));
truthy('game title longer than 120 rejected', Boolean(validatePerson({ name: 'Anna', gameTitle: 'x'.repeat(121) }).errors.gameTitle));

// --- Postgres error mapping ----------------------------------------------

truthy('23505 is a unique violation', isUniqueViolation({ code: '23505' }));
falsy('other codes are not', isUniqueViolation({ code: '23503' }));
truthy(
  'duplicate email detected from constraint name',
  isDuplicateEmailError({
    code: '23505',
    message: 'duplicate key value violates unique constraint "invite_codes_pending_email_key"',
  }),
);
truthy(
  'duplicate email detected from details',
  isDuplicateEmailError({
    code: '23505',
    message: 'duplicate key value violates unique constraint',
    details: 'Key (lower(email))=(anna@studio.com) already exists.',
  }),
);
falsy(
  'code collision is not a duplicate email',
  isDuplicateEmailError({
    code: '23505',
    message: 'duplicate key value violates unique constraint "invite_codes_code_key"',
    details: 'Key (code)=(ABC123) already exists.',
  }),
);
falsy('non-unique error is not a duplicate email', isDuplicateEmailError({ code: '42501', message: 'denied' }));

// --- code generator -------------------------------------------------------

const ALPHABET = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/;

check('code has the expected length', generateInviteCode().length, CODE_LENGTH);
truthy('code uses only the unambiguous alphabet', ALPHABET.test(generateInviteCode()));
falsy('code never contains O', /O/.test(generateInviteCode(40)));
falsy('code never contains I', /I/.test(generateInviteCode(40)));
falsy('code never contains 0 or 1', /[01]/.test(generateInviteCode(40)));

const batch = new Set();
for (let index = 0; index < 5000; index += 1) batch.add(generateInviteCode());
// 32^6 = 1.07e9. 5000 draws colliding would mean the generator is broken.
check('5000 codes are all distinct', batch.size, 5000);

// Rough uniformity: every symbol should appear at least once over 5000 draws.
const seen = new Set();
for (const code of batch) for (const char of code) seen.add(char);
check('all 32 symbols appear across 5000 codes', seen.size, 32);

// --- project descriptions -------------------------------------------------

check('description trims', normalizeDescription('  Hello  '), 'Hello');
check('description normalises CRLF', normalizeDescription('a\r\nb'), 'a\nb');
check('description strips trailing spaces per line', normalizeDescription('a   \nb'), 'a\nb');
check('description keeps paragraph breaks', normalizeDescription('one\n\ntwo'), 'one\n\ntwo');
check('description collapses 3+ blank lines', normalizeDescription('one\n\n\n\ntwo'), 'one\n\ntwo');
check('description of null is empty', normalizeDescription(null), '');

truthy('description accepts normal text', validateDescription('Translated the whole game.').ok);
falsy('description rejects empty', validateDescription('   ').ok);
falsy('description rejects too long', validateDescription('x'.repeat(DESCRIPTION_MAX + 1)).ok);
truthy('description accepts exactly the limit', validateDescription('x'.repeat(DESCRIPTION_MAX)).ok);
check('valid description returns the normalised value', validateDescription('  a  \n b  ').value, 'a\n b');

const manual = validateProjectDescription({ mode: 'manual', details: ' Hand written. ', workScope: [] });
truthy('manual mode passes without any work areas', manual.ok);
check('manual mode returns the text to store', manual.value, 'Hand written.');
check('manual mode reports its mode', manual.mode, 'manual');

falsy('manual mode rejects empty text', validateProjectDescription({ mode: 'manual', details: '  ' }).ok);

const autoOk = validateProjectDescription({ mode: 'auto', details: 'ignored', workScope: ['ui'] });
truthy('auto mode passes with a work area', autoOk.ok);
check('auto mode stores nothing', autoOk.value, null);

const autoEmpty = validateProjectDescription({ mode: 'auto', details: 'stale text', workScope: [] });
falsy('auto mode with no work areas fails', autoEmpty.ok);
truthy('auto failure explains the two ways out', /switch to writing the description manually/.test(autoEmpty.error));

// An unknown mode must never silently mean "manual" -- that would let a bad
// value overwrite the generated report with whatever is in the box.
check('unknown mode falls back to auto', validateProjectDescription({ mode: 'nonsense', workScope: ['ui'] }).mode, 'auto');

// --- logo alpha bounds ----------------------------------------------------

/** RGBA buffer with `inked` pixels set to an alpha value. */
function canvas(width, height, inked = []) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (const [x, y, alpha = 255] of inked) data[(y * width + x) * 4 + 3] = alpha;
  return data;
}

check(
  'alpha box wraps the inked pixels',
  alphaBounds(canvas(8, 8, [[1, 1], [2, 1], [1, 2], [2, 2]]), 8, 8),
  { x: 1, y: 1, width: 2, height: 2 },
);
check('fully transparent image is not trimmed', alphaBounds(canvas(8, 8), 8, 8), null);
check(
  'an image already filling its canvas is left alone',
  alphaBounds(canvas(4, 4, [[0, 0], [3, 0], [0, 3], [3, 3]]), 4, 4),
  null,
);
check('a stray pixel is not treated as the logo', alphaBounds(canvas(100, 100, [[50, 50]]), 100, 100), null);
check(
  'alpha below the threshold is ignored',
  alphaBounds(canvas(8, 8, [[1, 1, 4]]), 8, 8),
  null,
);
check(
  'alpha above the threshold counts',
  alphaBounds(canvas(8, 8, [[1, 1, 20]]), 8, 8, { minCoverage: 0 }),
  { x: 1, y: 1, width: 1, height: 1 },
);
check('empty buffer is not trimmed', alphaBounds(null, 0, 0), null);

// The real shape: a 640x360 Steam canvas with a wordmark inset 60px top and
// bottom, which is what makes every card render at a different size.
const inset = [];
for (let y = 60; y < 300; y += 1) {
  for (let x = 20; x < 620; x += 1) inset.push([x, y]);
}
check(
  'steam canvas is cropped to the wordmark',
  alphaBounds(canvas(640, 360, inset), 640, 360),
  { x: 20, y: 60, width: 600, height: 240 },
);

// --- report ---------------------------------------------------------------

console.log(`\nvalidation + codes: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);