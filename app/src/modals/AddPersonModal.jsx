import { useState } from 'react';
import Modal from '../components/ui/Modal';
import Field from '../components/ui/Field';
import { ErrorNote, Section, Spinner } from '../components/ui/FormBits';
import { getSupabase, describeError } from '../lib/supabase';
import { generateInviteCode } from '../lib/codes';
import { copyText } from '../lib/clipboard';
import { validatePerson, isUniqueViolation, isDuplicateEmailError } from '../lib/validation';

/**
 * Adds a person who is not reachable through Discord.
 *
 * In this project a "user" is an invite row: an identity plus the single-use
 * code that lets them submit feedback. This modal creates that row, so the
 * admin supplies a name and (optionally) an email instead of a Discord handle.
 *
 * The code is returned here rather than emailed. There is no mail service wired
 * into this site, so the admin copies it and sends it however they already talk
 * to that client. That is a deliberate limitation, not an oversight -- see the
 * README section on configuration.
 */

const MAX_CODE_ATTEMPTS = 6;

const EMPTY_FORM = { name: '', email: '', role: '', gameTitle: '' };

export default function AddPersonModal({ onClose, onCreated, onToast }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);

  const patch = (changes) => {
    setForm((current) => ({ ...current, ...changes }));
    // Clear the error for the field being edited, so the message disappears as
    // soon as the admin starts fixing it.
    setFieldErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(changes)) delete next[key];
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();

    const client = getSupabase();
    if (!client) {
      setError('Could not connect to Supabase.');
      return;
    }

    const result = validatePerson(form);
    if (!result.ok) {
      setFieldErrors(result.errors);
      setError('Check the highlighted fields.');
      return;
    }

    const { name, email, role, gameTitle } = result.values;

    setSaving(true);
    setError('');
    setFieldErrors({});

    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
      const code = generateInviteCode();

      const { error: insertError } = await client.from('invite_codes').insert({
        code,
        nickname: name,
        email: email || null,
        role: role || null,
        game_title: gameTitle || null,
        discord_username: null,
        avatar_url: null,
        used: false,
      });

      if (!insertError) {
        setSaving(false);
        setCreated({ code, name, email });
        onToast(`${name} added. Code ${code}.`);
        await onCreated();
        return;
      }

      // An existing pending invite for this address is a real answer, not a
      // collision to retry: report it on the field and stop.
      if (isDuplicateEmailError(insertError)) {
        setSaving(false);
        setFieldErrors({ email: 'An active invite already exists for this email.' });
        setError('This person already has a pending invite.');
        return;
      }

      // Anything else that is not a code collision is a genuine failure.
      if (!isUniqueViolation(insertError)) {
        setSaving(false);
        const message = describeError(insertError);
        setError(message);
        return;
      }

      // 23505 on the code column: draw again.
    }

    setSaving(false);
    setError(`Could not generate a unique code after ${MAX_CODE_ATTEMPTS} attempts. Try again.`);
  };

  const copyCode = async () => {
    if (!created) return;
    const ok = await copyText(created.code);
    onToast(ok ? `Code ${created.code} copied.` : 'Could not copy. Select the code manually.');
  };

  // ------------------------------------------------------------ result view

  if (created) {
    return (
      <Modal
        title="Person added"
        subtitle="Send them the code below. It works once."
        onClose={onClose}
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-line bg-surface-2/50 p-4">
            <p className="text-caption font-semibold uppercase tracking-[0.14em] text-accent">
              Invite code
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-accent/25 bg-accent/[0.07] px-3 py-2.5">
              <code className="min-w-0 flex-1 truncate font-mono text-h3 font-semibold tracking-[0.22em] text-accent-2">
                {created.code}
              </code>
              <button
                type="button"
                onClick={copyCode}
                className="btn-quiet shrink-0"
                aria-label={`Copy code ${created.code}`}
              >
                Copy
              </button>
            </div>

            <dl className="mt-4 space-y-1.5 text-caption">
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-faint">Name</dt>
                <dd className="min-w-0 truncate text-ink">{created.name}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-faint">Email</dt>
                <dd className="min-w-0 truncate text-ink">
                  {created.email || <span className="text-faint">Not provided</span>}
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-caption leading-relaxed text-muted">
            The code appears under People &amp; invite codes, where you can copy it again or revoke
            it. Nothing is emailed automatically.
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row-reverse">
            <button type="button" onClick={onClose} className="btn-primary flex-1">
              Done
            </button>
            <button
              type="button"
              onClick={() => {
                setCreated(null);
                setForm(EMPTY_FORM);
                setFieldErrors({});
                setError('');
              }}
              className="btn-ghost flex-1"
            >
              Add another
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  // -------------------------------------------------------------- form view

  return (
    <Modal
      title="Add person"
      subtitle="For clients who are not on Discord. Creates a single-use review code."
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Section title="Person">
          <div className="space-y-4">
            <Field
              label="Name"
              hint={fieldErrors.name ? <span className="text-red-300">{fieldErrors.name}</span> : 'Shown on the feedback card.'}
            >
              <input
                value={form.name}
                onChange={(event) => patch({ name: event.target.value })}
                className="form-input"
                autoFocus
                autoComplete="off"
                maxLength={60}
                aria-invalid={Boolean(fieldErrors.name)}
              />
            </Field>

            <Field
              label="Email"
              hint={
                fieldErrors.email ? (
                  <span className="text-red-300">{fieldErrors.email}</span>
                ) : (
                  'Optional. Used to identify them and to stop duplicate invites.'
                )
              }
            >
              <input
                type="email"
                value={form.email}
                onChange={(event) => patch({ email: event.target.value })}
                className="form-input"
                autoComplete="off"
                inputMode="email"
                maxLength={254}
                aria-invalid={Boolean(fieldErrors.email)}
              />
            </Field>
          </div>
        </Section>

        <Section title="Details" hint="Optional">
          <div className="space-y-4">
            <Field
              label="Role"
              hint={fieldErrors.role ? <span className="text-red-300">{fieldErrors.role}</span> : 'e.g. Developer, Studio Owner'}
            >
              <input
                value={form.role}
                onChange={(event) => patch({ role: event.target.value })}
                className="form-input"
                maxLength={60}
                aria-invalid={Boolean(fieldErrors.role)}
              />
            </Field>

            <Field
              label="Game title"
              hint={fieldErrors.gameTitle ? <span className="text-red-300">{fieldErrors.gameTitle}</span> : null}
            >
              <input
                value={form.gameTitle}
                onChange={(event) => patch({ gameTitle: event.target.value })}
                className="form-input"
                maxLength={120}
                aria-invalid={Boolean(fieldErrors.gameTitle)}
              />
            </Field>
          </div>
        </Section>

        {error && <ErrorNote>{error}</ErrorNote>}

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row-reverse">
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving && <Spinner />}
            {saving ? 'Adding...' : 'Add person'}
          </button>

          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
