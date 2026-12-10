import { RATE_NOTES, RATES } from '../lib/constants';

/**
 * Rates, set as a table rather than as a pricing card.
 *
 * The accent border, the tinted header and the tinted footer were three
 * separate emphasis treatments competing inside one 380px box. A ruled table
 * with the figures set large and tabular does the same job with one device:
 * the rules.
 */
export default function RateCard({ onNavigate }) {
  return (
    <section className="overflow-hidden border border-line-strong bg-surface" aria-labelledby="services-rates">
      <div className="border-b border-line-strong px-6 py-4 sm:px-7">
        <p className="eyebrow">Rates at a glance</p>
        <h3 id="services-rates" className="mt-2 text-h3 font-semibold">A clear starting point.</h3>
      </div>

      <ul className="divide-y divide-line px-6 sm:px-7">
        {RATES.map((rate) => (
          <li key={rate.service} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4">
            <div className="min-w-0">
              <p className="text-body font-medium text-ink">{rate.service}</p>
              {rate.minimum && <p className="mt-0.5 text-caption text-faint">{rate.minimum}</p>}
            </div>
            <div className="shrink-0 text-right">
              {rate.prefix && <p className="text-caption text-faint">{rate.prefix}</p>}
              <p className="font-display text-h2 leading-none tabular-nums text-ink">{rate.price}</p>
              <p className="mt-1 text-caption text-faint">{rate.unit}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-t border-line bg-surface-2/60 px-6 py-4 sm:px-7">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink">
          Included with localization
        </p>
        <p className="mt-1.5 text-caption leading-relaxed text-muted">{RATE_NOTES.included}</p>
      </div>

      <div className="border-t border-line px-6 py-5 sm:px-7">
        <p className="text-caption leading-relaxed text-muted">Send the files or build access, scope and deadline for a quote.</p>
        <button type="button" className="btn-primary mt-4 w-full" onClick={() => onNavigate?.('contact')}>
          Request a quote <span aria-hidden="true">↗</span>
        </button>
      </div>

      <details className="group border-t border-line px-6 py-4 sm:px-7">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-caption font-semibold text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
          How pricing and delivery work
          <span aria-hidden="true" className="text-ink transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="space-y-3 pt-4 text-caption leading-relaxed text-muted">
          {RATE_NOTES.model.map((line) => <p key={line}>{line}</p>)}
          {RATE_NOTES.drivers.map((line) => <p key={line}>{line}</p>)}
          <p>{RATE_NOTES.turnaround}</p>
          <p>{RATE_NOTES.revisions}</p>
          <p>{RATE_NOTES.payment}</p>
        </div>
      </details>
    </section>
  );
}
