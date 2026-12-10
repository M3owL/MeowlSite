import { useEffect, useRef, useState } from 'react';
import SteamImage from './SteamImage';
import SteamLogo from './SteamLogo';
import PinnedReviews from './PinnedReviews';
import { parseSteamAppId, bannerCandidatesFor, logoCandidatesFor } from '../lib/steam';

/**
 * Project card.
 *
 * Wide, compact desktop rows give the artwork and project description room.
 * Pinned projects remain first and keep their badge and accent border.
 * Work-scope selections inform the report without appearing as public tags.
 *
 * The art frame stays 16:9 on narrow screens and fills its row on desktop.
 *
 * The old card painted the art as a CSS background at `opacity-20`, underneath
 * a `.glass` panel that was itself 75% opaque, and then laid a near-opaque
 * gradient on top. Net visible contribution was roughly 5% of an already-dark
 * image, which is why the background looked like it never loaded.
 */

/** Logo inset in px. Must match the `bottom-4 left-4` anchor in the markup. */
const LOGO_INSET = 16;

const clampNumber = (value, min, max) => Math.min(Math.max(value, min), max);

function ChevronLeftIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
    </svg>
  );
}

export default function ProjectCard({
  project,
  reviews,
  isAdmin,
  index,
  total,
  onEdit,
  onDelete,
  onTogglePin,
  onMove,
  busy = false,
}) {
  const appId = parseSteamAppId(project.steamLink);

  const banners = bannerCandidatesFor({ customUrl: project.bg_url, appId });
  const logos = logoCandidatesFor({ customUrl: project.logo_url, appId });
  const pinnedReviews = project.pinnedReviews
    .map((id) => reviews.find((review) => review.id === id))
    .filter(Boolean);

  const [artLoading, setArtLoading] = useState(banners.length > 0);
  const [expanded, setExpanded] = useState(false);
  const [detailsOverflowing, setDetailsOverflowing] = useState(false);
  const [logoBounds, setLogoBounds] = useState(null);

  const artRef = useRef(null);
  const logoRef = useRef(null);
  const detailsRef = useRef(null);

  /**
   * Clamp the admin's logo nudge so the wordmark can never be pushed out of the
   * art frame. The logo is anchored `bottom-4 left-4`, so the travel available
   * is the frame box minus the logo box minus the inset on both sides -- all of
   * which is layout, not paint, so ResizeObserver keeps it honest.
   */
  useEffect(() => {
    const frame = artRef.current;
    const logo = logoRef.current;

    if (!frame || !logo) {
      setLogoBounds(null);
      return undefined;
    }

    const measure = () => {
      const frameWidth = frame.clientWidth;
      const frameHeight = frame.clientHeight;
      const logoWidth = logo.offsetWidth;
      const logoHeight = logo.offsetHeight;

      if (!frameWidth || !frameHeight || !logoWidth || !logoHeight) return;

      setLogoBounds({
        minX: -LOGO_INSET,
        maxX: Math.max(-LOGO_INSET, frameWidth - LOGO_INSET * 2 - logoWidth),
        minY: -Math.max(0, frameHeight - LOGO_INSET * 2 - logoHeight),
        maxY: LOGO_INSET,
      });
    };

    measure();

    if (typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(logo);
    return () => observer.disconnect();
  }, [project.logo_url, appId]);

  /** Long details get clamped, but only offer the toggle when they really clip. */
  useEffect(() => {
    if (expanded) return undefined;

    const node = detailsRef.current;
    if (!node) return undefined;

    const measure = () => setDetailsOverflowing(node.scrollHeight > node.clientHeight + 2);

    measure();

    if (typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [expanded, project.details]);

  const rawLogoX = Number(project.logo_offset_x) || 0;
  const rawLogoY = Number(project.logo_offset_y) || 0;

  const logoX = logoBounds ? clampNumber(rawLogoX, logoBounds.minX, logoBounds.maxX) : rawLogoX;
  const logoY = logoBounds ? clampNumber(rawLogoY, logoBounds.minY, logoBounds.maxY) : rawLogoY;

  const artFallback = <div className="h-full w-full bg-surface-2" />;

  return (
    <article
      className={`group card-interactive relative w-full overflow-hidden ${
        project.pinned ? 'border-accent/40' : ''
      }`}
    >
      <div className="flex flex-col lg:flex-row">
        {/* ---- fixed-ratio artwork frame ---- */}
        <div
          ref={artRef}
          className="relative aspect-[16/9] w-full overflow-hidden bg-surface-2 lg:aspect-auto lg:min-h-[290px] lg:w-[45%] lg:shrink-0"
        >
          {artLoading && <div className="skeleton absolute inset-0 rounded-none" aria-hidden="true" />}

          <SteamImage
            candidates={banners}
            fallback={artFallback}
            alt=""
            sizes="(min-width: 1280px) 520px, (min-width: 1024px) 45vw, 100vw"
            onLoadingChange={setArtLoading}
            className="h-full w-full object-cover transition-transform duration-700 ease-expo group-hover:scale-[1.06]"
            style={{
              objectPosition: `calc(50% + ${project.bg_offset_x}px) calc(50% + ${project.bg_offset_y}px)`,
            }}
          />

          {/* A flat scrim, not a bottom-up gradient. It unifies artwork that
              arrives in wildly different palettes, which is the real reason to
              darken it -- the logo needs a ground, not a vignette. */}
          <div
            className="pointer-events-none absolute inset-0 bg-void/20"
            aria-hidden="true"
          />

          {project.pinned && (
            <span className="absolute right-3 top-3 z-10 border border-transparent bg-ink/85 px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-void">
              Pinned
            </span>
          )}

          {logos.length > 0 && (
            <span
              ref={logoRef}
              className="absolute bottom-4 left-4 z-10 block max-w-[55%]"
              style={{ transform: `translate(${logoX}px, ${logoY}px)` }}
            >
              <SteamLogo
                candidates={logos}
                alt={`${project.title} logo`}
                className="max-h-10 w-auto max-w-full object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] sm:max-h-12"
              />
            </span>
          )}
        </div>

        {/* ---- content ---- */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-5 lg:gap-4 lg:p-7">
          <h3 className="font-display text-h2 text-ink">{project.title}</h3>

          {project.steamLink && (
            <a
              href={project.steamLink}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex w-fit items-center gap-1.5 text-caption font-medium text-ink underline decoration-line-strong underline-offset-2 transition-colors duration-250 ease-expo hover:decoration-ink"
            >
              Steam Page
              <ExternalLinkIcon />
            </a>
          )}

          {project.details && (
            <div className="min-w-0">
              <p
                ref={detailsRef}
                className={`whitespace-pre-wrap text-body text-muted ${
                  expanded ? '' : 'line-clamp-4 lg:line-clamp-none'
                }`}
              >
                {project.details}
              </p>

              {detailsOverflowing && (
                <button
                  type="button"
                  onClick={() => setExpanded((current) => !current)}
                  aria-expanded={expanded}
                  className="btn-quiet -ml-3 mt-1"
                >
                  {expanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>
          )}

          {isAdmin && (
            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => onTogglePin(project)}
                className={project.pinned ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}
              >
                {project.pinned ? 'Unpin' : 'Pin'}
              </button>

              <button
                type="button"
                disabled={busy || index === 0}
                onClick={() => onMove(index, -1)}
                title="Move earlier"
                aria-label="Move project earlier"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-line-strong bg-transparent text-muted transition-colors duration-250 ease-expo hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeftIcon />
              </button>

              <button
                type="button"
                disabled={busy || index === total - 1}
                onClick={() => onMove(index, 1)}
                title="Move later"
                aria-label="Move project later"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-line-strong bg-transparent text-muted transition-colors duration-250 ease-expo hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRightIcon />
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => onEdit(project)}
                className="btn-ghost btn-sm ml-auto"
              >
                Edit
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(project)}
                className="btn-danger"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {pinnedReviews.length > 0 && <PinnedReviews reviews={pinnedReviews} />}
    </article>
  );
}
