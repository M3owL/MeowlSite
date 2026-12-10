import { BRAND, CONTACT, NAV_TABS, SITE_META } from '../lib/constants';
import { formatBuildStamp } from '../lib/format';

function scrollBehavior() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'auto';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/**
 * Colophon.
 *
 * This used to repeat the closing call to action at full display size, so the
 * page ended with two near-identical headlines stacked 200px apart. A footer
 * closes the page: it names the person, gives the address, and lists the
 * sections. The emphasis stays on the address, not on a third slogan.
 */
export default function Footer({ onNavigate }) {
  const year = new Date().getFullYear();
  const buildDate = formatBuildStamp(SITE_META.builtAt);
  const builtAtTitle = SITE_META.builtAt ? `Build ${SITE_META.builtAt}` : 'Development build';

  const goToTop = () => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  return (
    <footer className="relative z-10 border-t border-line-strong bg-surface-2/40">
      <div className="container-page py-12 sm:py-14">
        <div className="grid gap-10 border-b border-line pb-10 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div>
            <p className="eyebrow">Let's make it read right</p>
            <h2 className="mt-3 max-w-lg text-h2">Bring your game to Polish players.</h2>

            <a
              href={`mailto:${BRAND.email}`}
              className="mt-5 inline-flex items-baseline gap-1.5 border-b border-ink/30 pb-0.5 text-body-lg font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              {BRAND.email}
              <span aria-hidden="true" className="text-caption">↗</span>
            </a>

            <p className="mt-3 text-caption text-faint">
              Alternative email:{' '}
              <a
                href={`mailto:${CONTACT.alternateEmail}`}
                className="text-muted underline decoration-line-strong underline-offset-2 transition-colors hover:text-accent"
              >
                {CONTACT.alternateEmail}
              </a>
            </p>
          </div>

          <div className="lg:justify-self-end lg:text-right">
            <p className="font-display text-h3 text-ink">{BRAND.name}</p>
            <p className="mt-1 text-caption text-muted">
              {BRAND.role} · {BRAND.location}
            </p>
            <p className="mt-4 text-caption text-faint">
              Discord <span className="font-medium text-ink">{BRAND.discord}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate?.(tab.id)}
                className="text-caption text-muted transition-colors hover:text-ink"
              >
                {tab.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={goToTop}
            className="self-start text-caption text-muted transition-colors hover:text-ink sm:self-auto"
          >
            Back to top ↑
          </button>
        </div>

        <div className="mt-7 flex flex-col gap-1.5 border-t border-line pt-4 text-[0.6875rem] uppercase tracking-[0.1em] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {BRAND.name} · {BRAND.handle}
          </p>

          <p title={builtAtTitle}>
            v{SITE_META.version}
            {buildDate && <span> · Updated {buildDate}</span>}
          </p>
        </div>
      </div>
    </footer>
  );
}
