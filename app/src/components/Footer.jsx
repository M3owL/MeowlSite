import { BRAND, CONTACT, NAV_TABS, SITE_META } from '../lib/constants';
import { formatBuildStamp } from '../lib/format';

function scrollBehavior() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'auto';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export default function Footer({ onNavigate }) {
  const year = new Date().getFullYear();
  const buildDate = formatBuildStamp(SITE_META.builtAt);
  const builtAtTitle = SITE_META.builtAt ? `Build ${SITE_META.builtAt}` : 'Development build';

  const goToTop = () => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  return (
    <footer className="relative z-10 border-t border-line bg-surface/50">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-12 border-b border-line pb-12 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow">Let's make it read right</p>
            <h2 className="mt-4 max-w-2xl text-display-2">Bring your game to Polish players.</h2>
            <a href={`mailto:${BRAND.email}`} className="mt-7 inline-flex items-center gap-2 font-display text-h4 text-accent transition-colors hover:text-accent-2">
              {BRAND.email}<span aria-hidden="true">↗</span>
            </a>
            <p className="mt-3 text-caption text-faint">
              Alternative email: <a href={`mailto:${CONTACT.alternateEmail}`} className="text-muted transition-colors hover:text-accent">{CONTACT.alternateEmail}</a>
            </p>
          </div>
          <div className="lg:justify-self-end">
            <p className="font-display text-h3 text-ink">{BRAND.name}</p>
            <p className="mt-1 text-caption text-muted">{BRAND.role} · {BRAND.location}</p>
            <p className="mt-4 text-caption text-faint">Discord <span className="font-mono text-ink">{BRAND.discord}</span></p>
          </div>
        </div>

        <div className="flex flex-col gap-7 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {NAV_TABS.map((tab) => (
              <button key={tab.id} type="button" onClick={() => onNavigate?.(tab.id)} className="text-caption text-muted transition-colors hover:text-accent">
                {tab.label}
              </button>
            ))}
          </nav>
          <button type="button" onClick={goToTop} className="self-start text-caption text-muted transition-colors hover:text-accent">
            Back to top ↑
          </button>
        </div>
        <div className="mt-8 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-faint">© {year} {BRAND.name} · {BRAND.handle}</p>

          <p className="font-mono text-xs text-faint" title={builtAtTitle}>
            v{SITE_META.version}
            {buildDate && <span> · Updated {buildDate}</span>}
          </p>
        </div>
      </div>
    </footer>
  );
}
