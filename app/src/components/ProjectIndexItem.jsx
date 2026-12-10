import SteamImage from './SteamImage';
import { bannerCandidatesFor, parseSteamAppId } from '../lib/steam';
import { calculateAverageRating } from '../lib/format';

/** Short public summary used by the overview and list display modes. */
export default function ProjectIndexItem({ project, reviews = [], view, onExpand, isAdmin, onEdit }) {
  const appId = parseSteamAppId(project.steamLink);
  const banners = bannerCandidatesFor({ customUrl: project.bg_url, appId });
  const isList = view === 'list';
  const reviewsById = new Map(reviews.map((review) => [String(review.id), review]));
  const pinnedReviews = (project.pinnedReviews || [])
    .map((id) => reviewsById.get(String(id)))
    .filter((review) => review && (isAdmin || review.published !== false));
  const fallback = (
    <div className="flex h-full w-full items-center justify-center bg-surface-3 font-display text-3xl text-ink/25" aria-hidden="true">
      {project.title?.charAt(0) || '•'}
    </div>
  );

  return (
    <article className={`card-interactive overflow-hidden ${project.pinned ? 'border-ink/45' : ''} ${isList ? 'flex items-start gap-4 p-3 sm:gap-5' : 'flex flex-col'}`}>
      <div className={`relative shrink-0 overflow-hidden bg-surface-3 ${isList ? 'h-16 w-20 sm:h-[72px] sm:w-32' : 'aspect-[2.3/1] w-full'}`}>
        <SteamImage
          candidates={banners}
          fallback={fallback}
          alt=""
          sizes={isList ? '128px' : '(min-width: 1024px) 390px, (min-width: 640px) 45vw, 100vw'}
          className="h-full w-full object-cover"
          style={{ objectPosition: `calc(50% + ${project.bg_offset_x}px) calc(50% + ${project.bg_offset_y}px)` }}
        />
        {!isList && project.pinned && (
          <span className="absolute right-2 top-2 border border-transparent bg-ink/80 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-void">
            Pinned
          </span>
        )}
      </div>

      <div className={`min-w-0 flex-1 ${isList ? 'flex flex-wrap items-center justify-between gap-x-4 gap-y-2' : 'flex flex-col p-4'}`}>
        <div className={isList ? 'min-w-0 flex-1' : 'min-w-0'}>
          <div className="flex items-baseline gap-2">
            <h3 className={`truncate font-display text-ink ${isList ? 'text-h4' : 'text-h3'}`}>{project.title}</h3>
            {isList && project.pinned && (
              <span className="shrink-0 text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-accent">Pinned</span>
            )}
          </div>
          {project.details && (
            <p className={`mt-1.5 text-caption leading-relaxed text-muted ${isList ? 'line-clamp-1' : 'line-clamp-3 min-h-[3.5rem]'}`}>{project.details}</p>
          )}
        </div>

        <div className={`flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-caption ${isList ? '' : 'mt-4 border-t border-line pt-3'}`}>
          <button
            type="button"
            onClick={() => onExpand(project.id)}
            className="font-medium text-ink underline decoration-line-strong underline-offset-2 transition-colors hover:decoration-ink"
          >
            Details
          </button>
          {project.steamLink && (
            <a
              href={project.steamLink}
              target="_blank"
              rel="noreferrer noopener"
              className="text-muted underline decoration-line underline-offset-2 transition-colors hover:text-ink hover:decoration-ink"
            >
              Steam <span aria-hidden="true">↗</span>
            </a>
          )}
          {isAdmin && (
            <button type="button" onClick={() => onEdit(project)} className="text-muted transition-colors hover:text-ink">
              Edit
            </button>
          )}
        </div>

        {pinnedReviews.length > 0 && (
          <div className={`w-full border-t border-line pt-3 ${isList ? '' : 'mt-4'}`}>
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-faint">
              Pinned reviews
            </p>
            {/* In list mode the row is ~750px wide and an unconstrained quote
                ran to 160 characters a line. Capped to a readable measure. */}
            <ul className={`mt-2.5 space-y-2.5 ${isList ? 'max-w-2xl' : ''}`}>
              {pinnedReviews.map((review) => {
                const rating = calculateAverageRating(review.ratings);
                return (
                  <li key={review.id} className="min-w-0">
                    {/* No literal quote marks. The text is clamped to two
                        lines, so a closing ” was being clipped and the card
                        showed an opening quote that never closed. The italic
                        serif plus the attribution under it already say
                        "quotation" without the broken punctuation. */}
                    <p className="line-clamp-2 font-display text-caption italic leading-snug text-muted">
                      {review.text}
                    </p>
                    <div className={`mt-1.5 flex items-center gap-2 text-[0.6875rem] ${isList ? '' : 'justify-between'}`}>
                      <span className="truncate text-faint">{review.nickname}</span>
                      {rating > 0 && (
                        <span className="shrink-0 tabular-nums text-faint" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
                          {rating.toFixed(1)} / 5
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
