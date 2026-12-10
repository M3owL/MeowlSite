import { ABOUT, BRAND, CONTACT, SAMPLES, STATS } from '../lib/constants';
import Reveal from '../components/ui/Reveal';

function ArrowRight() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h16m-6-6 6 6-6 6" />
    </svg>
  );
}

/* The figure is simply the figure. Animating it up from zero on scroll is a
   dashboard trick, and on a page whose whole argument is "I write careful
   prose" it reads as decoration. */
function StatValue({ value, suffix }) {
  return (
    <span className="font-display text-display-2 leading-none tabular-nums text-ink">
      {Number(value).toLocaleString('en-US')}
      <span className="text-accent">{suffix}</span>
    </span>
  );
}

export default function AboutTab({ metrics = {}, onNavigate }) {
  const stats = STATS.map((stat) => ({ ...stat, value: Number(metrics[stat.id]) || 0 }))
    .filter((stat) => stat.value > 0);
  const sample = SAMPLES[0];

  return (
    <div className="mx-auto max-w-6xl">
      <section className="hero-layout" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="hero-kicker-line" />
            <span>{BRAND.role}</span>
            <span className="text-faint">/ {BRAND.location}</span>
          </div>

          <h2 id="hero-heading" className="hero-title">
            Words that<br />
            <span className="hero-title-accent">feel at home.</span>
          </h2>
          <p className="hero-subtitle">{ABOUT.heading}</p>
          <p className="lead mt-5 max-w-xl">{ABOUT.intro}</p>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-caption">
            <span className="inline-flex items-center gap-2 text-ink"><span className="h-1.5 w-1.5 rounded-full bg-ink/60" /> English → Polish</span>
            <span className="text-faint">{ABOUT.focus}</span>
          </div>

          {/* One action. Two equally-weighted buttons side by side is the
              template hero; the second path is a link, and it is set as one. */}
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <button type="button" className="btn-primary btn-lg" onClick={() => onNavigate?.('contact')}>
              Discuss a project <ArrowRight />
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('portfolio')}
              className="border-b border-line-strong pb-0.5 text-body text-muted transition-colors duration-250 ease-expo hover:border-ink hover:text-ink"
            >
              Explore the work
            </button>
          </div>
          <p className="mt-7 flex items-center gap-2 text-caption text-muted">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />{BRAND.availability.label}
          </p>
        </div>

        <aside className="hero-proof" aria-label="Illustrative translation sample">
          <div className="flex items-baseline justify-between border-b border-line px-6 py-4 sm:px-7">
            <span className="eyebrow">The craft in practice</span>
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-faint">EN / PL</span>
          </div>
          <div className="px-6 py-7 sm:px-7 sm:py-8">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-faint">Original · illustrative example</p>
            <p className="mt-3 max-w-sm font-display text-lg leading-snug text-muted sm:text-xl">“{sample.source}”</p>
            <div className="my-7 flex items-center gap-4"><span className="h-px flex-1 bg-line" /><span className="text-caption text-accent">↓</span><span className="h-px flex-1 bg-line" /></div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-accent">Localized for Polish players</p>
            <p className="mt-3 max-w-sm font-display text-xl leading-snug text-ink sm:text-2xl">„{sample.target}”</p>
          </div>
          <div className="border-t border-line bg-surface-2/50 px-6 py-4 sm:px-7">
            <p className="text-caption leading-relaxed text-muted">A translation should sound like it belongs in the world of the game.</p>
          </div>
        </aside>
      </section>

      {/* The right-hand "01 / 03" was decoration -- nothing on the page was
          ever numbered 02 or 03, so it read as a counter that counted nothing.
          The rule keeps its caption and closes the hero on its own. */}
      <div className="hero-bottom-rule" aria-hidden="true"><span>Language is part of the experience.</span></div>

      {stats.length > 0 && (
        <section className="mt-16 sm:mt-20" aria-labelledby="about-stats">
          <Reveal as="h2" id="about-stats" className="eyebrow">At a glance</Reveal>
          <div className="mt-6 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {stats.map((stat, index) => (
              <Reveal key={stat.id} index={index} className="py-6 sm:px-8 sm:py-7 first:pl-0">
                <StatValue value={stat.value} suffix={stat.suffix} />
                <span className="meta mt-3 block">{stat.label}</span>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="about-editorial" aria-labelledby="about-bio">
        <div>
          <Reveal as="p" className="eyebrow">A little about me</Reveal>
          <Reveal as="h2" id="about-bio" className="mt-4 max-w-md text-display-2">A precise voice for a new world.</Reveal>
          <Reveal as="p" className="mt-6 max-w-md text-body text-faint">{BRAND.name} · {BRAND.role}</Reveal>
        </div>
        <div className="space-y-6 border-l border-line-strong pl-6 sm:pl-10">
          {ABOUT.body.map((paragraph, index) => (
            <Reveal as="p" key={paragraph} index={index} className="text-body-lg text-muted">{paragraph}</Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="closing-panel" aria-labelledby="about-cta">
        <div>
          <p className="eyebrow">Next step</p>
          <h2 id="about-cta" className="mt-4 max-w-2xl text-display-2">{CONTACT.heading}</h2>
          <p className="lead mt-4 max-w-xl">{CONTACT.intro}</p>
        </div>
        <button type="button" className="btn-primary btn-lg mt-8 shrink-0 lg:mt-0" onClick={() => onNavigate?.('contact')}>
          Get in touch <ArrowRight />
        </button>
      </Reveal>
    </div>
  );
}
