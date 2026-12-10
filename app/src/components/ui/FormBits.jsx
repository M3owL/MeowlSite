/**
 * Small presentational pieces shared by every form modal.
 *
 * These three were copy-pasted verbatim into GenerateCodeModal, InviteCodeModal
 * and ReviewFormModal. Identical duplicates drift: a padding fix in one modal
 * silently leaves the other two behind. One definition, imported everywhere.
 */

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} animate-spin`} fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ErrorNote({ children }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 border-l-2 border-red-400 bg-red-50 px-3 py-2.5 text-caption text-red-300"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="mt-px h-4 w-4 shrink-0 text-red-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5" />
        <path d="M12 16h.01" />
      </svg>
      <span className="min-w-0">{children}</span>
    </div>
  );
}

export function Section({ title, hint, children }) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3 border-b border-line-strong pb-2">
        <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink">
          {title}
        </h3>
        {hint && <span className="shrink-0 text-caption text-faint">{hint}</span>}
      </div>
      {children}
    </section>
  );
}
