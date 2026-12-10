import { useState } from 'react';
import { SAMPLES } from '../lib/constants';

const COPY = {
  tablistLabel: 'Translation and proofreading examples',
  sourceLabel: 'Original · English',
  targetLabel: 'Translated · Polish',
  machineLabel: 'Machine translation · Polish',
  correctedLabel: 'After proofreading · Polish',
};

/**
 * One column of the specimen. The label is a caption, not a chip: chips read
 * as metadata on a card, and this is a printed sample with a caption under the
 * plate.
 */
function TextPanel({ label, accent = false, children }) {
  return (
    <div
      className={`relative min-w-0 overflow-hidden border p-5 sm:p-6 ${
        accent ? 'border-line-strong bg-surface-2/50 pl-6 sm:pl-7' : 'border-line bg-surface'
      }`}
    >
      {accent && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-accent" />}
      <span
        className={`text-[0.6875rem] font-semibold uppercase tracking-[0.14em] ${
          accent ? 'text-accent' : 'text-faint'
        }`}
      >
        {label}
      </span>
      <p className={`mt-3 font-display text-h3 leading-snug ${accent ? 'text-ink' : 'text-muted'}`}>{children}</p>
    </div>
  );
}

function AnnotatedText({ segments, corrected }) {
  return segments.map((segment, index) => {
    if (!segment.changed) return <span key={index}>{segment.text}</span>;
    return corrected ? (
      <ins key={index} className="bg-transparent text-emerald-400 underline decoration-emerald-400/40 decoration-1 underline-offset-[3px]">
        {segment.text}
      </ins>
    ) : (
      <del key={index} className="bg-transparent text-accent line-through decoration-accent/50 decoration-1">
        {segment.text}
      </del>
    );
  });
}

export default function SampleTranslation({ initialSampleId = SAMPLES[0]?.id }) {
  const [activeId, setActiveId] = useState(initialSampleId);
  const active = SAMPLES.find((sample) => sample.id === activeId) ?? SAMPLES[0];

  if (!active) return null;

  return (
    <div>
      <div
        role="tablist"
        aria-label={COPY.tablistLabel}
        className="flex flex-wrap items-center gap-5 border-b border-line-strong"
      >
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            role="tab"
            id={`sample-tab-${sample.id}`}
            aria-selected={sample.id === active.id}
            aria-controls={`sample-panel-${sample.id}`}
            onClick={() => setActiveId(sample.id)}
            className={`-mb-px border-b-2 pb-2.5 text-caption transition-colors duration-250 ease-expo ${
              sample.id === active.id
                ? 'border-ink font-semibold text-ink'
                : 'border-transparent font-medium text-muted hover:text-ink'
            }`}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div key={active.id} id={`sample-panel-${active.id}`} role="tabpanel" aria-labelledby={`sample-tab-${active.id}`} className="animate-fade-up">
        {active.id === 'proofreading' ? (
          <div className="mt-6 space-y-4">
            <TextPanel label={COPY.sourceLabel}>{active.source}</TextPanel>
            <div className="grid gap-4 lg:grid-cols-2">
              <TextPanel label={COPY.machineLabel}><AnnotatedText segments={active.machine} corrected={false} /></TextPanel>
              <TextPanel label={COPY.correctedLabel} accent><AnnotatedText segments={active.corrected} corrected /></TextPanel>
            </div>
            <div className="border-t border-line pt-5">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink">What changed</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-body text-muted marker:text-line-strong">
                {active.changes.map((change) => <li key={change}>{change}</li>)}
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <TextPanel label={COPY.sourceLabel}>{active.source}</TextPanel>
              <TextPanel label={COPY.targetLabel} accent>{active.target}</TextPanel>
            </div>

            {active.note && (
              <div className="border-t border-line pt-5">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink">
                  Why this reads the way it does
                </p>
                <p className="mt-3 max-w-3xl text-body text-muted">{active.note}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
