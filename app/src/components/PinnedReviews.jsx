import { useId } from 'react';
import { avatarFallback } from '../lib/format';
import { RatingBadge } from './ui/Stars';

/**
 * Client feedback pinned to a project.
 *
 * One list at every breakpoint: a snap-scrolling row on narrow screens, a
 * wrapping grid on wide ones. It used to swap to an auto-scrolling marquee on
 * desktop, which meant the same review was in the DOM twice, the row moved
 * under the pointer, and the whole thing read as a widget rather than as
 * something a person had set.
 */
export default function PinnedReviews({ reviews }) {
  const labelId = useId();

  if (!reviews.length) return null;

  return (
    <section
      aria-labelledby={labelId}
      className="relative z-10 w-full border-t border-line bg-surface-2/40"
    >
      <p
        id={labelId}
        className="px-4 pb-2.5 pt-4 text-eyebrow font-semibold uppercase text-faint sm:px-5"
      >
        Pinned reviews
      </p>

      <ul className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 sm:px-5 lg:flex-wrap lg:overflow-visible">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="flex w-[85%] shrink-0 snap-start flex-col gap-2 border border-line bg-surface p-3.5 lg:w-72"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={review.pfp || avatarFallback(review.nickname)}
                  alt=""
                  className="h-7 w-7 shrink-0 border border-line object-cover"
                  onError={(event) => {
                    event.currentTarget.src = avatarFallback(review.nickname);
                  }}
                />

                <div className="min-w-0">
                  <p className="truncate text-caption font-semibold text-ink">{review.nickname}</p>
                  <p className="truncate text-caption text-faint">{review.role}</p>
                </div>
              </div>

              <RatingBadge ratings={review.ratings} size="sm" />
            </div>

            {review.game_title && (
              <p className="truncate text-caption text-faint">{review.game_title}</p>
            )}

            {/* No literal quote marks: the text is clamped to two lines, so a
                closing ” was clipped and left an opening quote hanging. */}
            <p className="line-clamp-2 font-display text-caption italic leading-snug text-muted">
              {review.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
