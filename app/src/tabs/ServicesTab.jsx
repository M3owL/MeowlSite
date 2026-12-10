import { PROCESS, SERVICES } from '../lib/constants';
import Reveal from '../components/ui/Reveal';
import RateCard from '../components/RateCard';
import SampleTranslation from '../components/SampleTranslation';

export default function ServicesTab({ onNavigate }) {
  return (
    <div className="mx-auto max-w-6xl space-y-16 sm:space-y-24">
      {/* The copy column is deliberately shorter than the rate card. Pinning the
          meta line to the bottom was tried and reverted: it put a rule 240px
          below the paragraph it belongs to, which reads as an orphan. The
          ragged bottom of an asymmetric hero is the honest outcome. */}
      <section className="grid gap-9 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:items-start lg:gap-14" aria-labelledby="services-heading">
        <header className="pt-2 lg:pt-8">
          <p className="eyebrow">Services / EN → PL</p>
          <h2 id="services-heading" className="mt-5 max-w-xl text-display-1">Polish that belongs in your game.</h2>
          <p className="lead mt-6 max-w-lg">English to Polish localization, standalone proofreading and linguistic QA inside your game.</p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-caption text-faint">
            <span>English → Polish</span>
            <span>Per-word and hourly rates</span>
          </div>
        </header>
        <RateCard onNavigate={onNavigate} />
      </section>

      <section aria-labelledby="services-scope">
        <div className="section-head">
          <p className="eyebrow section-label">What I work on</p>
          <div>
            <h2 id="services-scope" className="text-display-2">The details players notice.</h2>
            <p className="lead mt-4 max-w-2xl">From a single set of strings to a full script, the work is shaped around what your game needs.</p>
          </div>
        </div>
        <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {SERVICES.map((service, index) => (
            <Reveal key={service.id} as="article" index={index} className={`border-t border-line-strong pt-5 ${service.id === 'lqa' ? 'md:col-span-2' : ''}`}>
              <div className="flex items-start gap-5">
                <span className="shrink-0 pt-1 text-caption font-semibold tabular-nums text-faint">0{index + 1}</span>
                <div>
                  <h3 className="text-h3">{service.title}</h3>
                  <p className="mt-2 text-body font-medium text-ink/85">{service.summary}</p>
                  <p className="mt-4 text-body text-muted">{service.detail}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="services-samples">
        <div className="section-head">
          <Reveal as="p" className="eyebrow section-label">A closer look</Reveal>
          <div>
            <Reveal as="h2" id="services-samples" className="text-display-2">The choices behind the words.</Reveal>
            <Reveal as="p" className="lead mt-4 max-w-2xl">Three illustrative examples: a line of dialogue, a UI string that has to survive markup and variables, and a simulated machine translation with the proofreading changes marked in the text.</Reveal>
          </div>
        </div>
        <Reveal className="mt-8"><SampleTranslation /></Reveal>
      </section>

      <section aria-labelledby="services-process">
        <div className="section-head">
          <Reveal as="p" className="eyebrow section-label">From brief to delivery</Reveal>
          <div>
            <Reveal as="h2" id="services-process" className="text-display-2">A straightforward process.</Reveal>
          </div>
        </div>
        <ol className="mt-10 grid gap-x-8 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {PROCESS.map((item, index) => (
            <Reveal key={item.step} as="li" index={index} className="border-t border-line-strong pt-4">
              <span className="text-caption font-semibold tabular-nums text-faint">{item.step} / 06</span>
              <h3 className="mt-4 text-h4 font-semibold">{item.title}</h3>
              <p className="mt-2 text-body text-muted">{item.detail}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </div>
  );
}
