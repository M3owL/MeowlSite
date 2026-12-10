import ReviewCard from '../components/ReviewCard';
import Reveal from '../components/ui/Reveal';
import Stars from '../components/ui/Stars';
import { DEFAULT_CATEGORIES } from '../lib/constants';

/**
 * 0-5 value for one `{category, value}` entry, or `null` when the entry carries
 * no usable number.
 *
 * The explicit `null` / `''` guards are load-bearing: `Number(null)` and
 * `Number('')` are both `0`, so a null value would otherwise be counted as a
 * genuine zero rating -- dragging the average down and painting a phantom
 * empty bar. Anything non-finite is dropped rather than coerced.
 */
function ratingValue(entry) {
  const raw = entry?.value;
  if (raw === null || raw === undefined || raw === '') return null;

  const value = Number(raw);
  if (!Number.isFinite(value)) return null;

  return Math.max(0, Math.min(5, value));
}

/** `ratings` is always an array post-normalize; this keeps the maths total anyway. */
function entriesOf(review) {
  return Array.isArray(review.ratings) ? review.ratings : [];
}

/**
 * Rolls every rating on the visible reviews into an overall average plus a
 * per-category average.
 *
 * Returns `null` when nothing is rated at all, so the caller can drop the block
 * entirely rather than render a `0.0 / 5` built from zero data (and so no
 * division by zero can reach the UI).
 */
function buildSummary(reviews) {
  const values = [];
  const buckets = new Map();

  reviews.forEach((review) => {
    entriesOf(review).forEach((entry) => {
      const value = ratingValue(entry);
      if (value === null) return;

      values.push(value);

      const category = String(entry?.category ?? '').trim();
      if (!category) return;

      // A bucket only ever exists once something has been added to it, so
      // `count` is >= 1 wherever it is read -- the per-category mean can never
      // be 0/0 or Infinity.
      const bucket = buckets.get(category) ?? { sum: 0, count: 0 };
      bucket.sum += value;
      bucket.count += 1;
      buckets.set(category, bucket);
    });
  });

  if (values.length === 0) return null;

  // Speed / Communication / Professionalism / Reliability first, in the order
  // the rating editor uses, then anything else alphabetically.
  const preferred = DEFAULT_CATEGORIES.map((entry) => entry.category);
  const rank = (category) => {
    const index = preferred.indexOf(category);
    return index === -1 ? preferred.length : index;
  };

  const categories = [...buckets.entries()]
    .map(([category, bucket]) => ({ category, average: bucket.sum / bucket.count }))
    .sort((a, b) => rank(a.category) - rank(b.category) || a.category.localeCompare(b.category));

  const contributors = reviews.filter((review) =>
    entriesOf(review).some((entry) => ratingValue(entry) !== null),
  ).length;

  return {
    overall: values.reduce((sum, value) => sum + value, 0) / values.length,
    categories,
    contributors,
  };
}

/**
 * Public feedback wall.
 *
 * The aggregate block is derived from the same `visible` list the grid renders,
 * so an admin previewing the tab sees the numbers a guest would see -- plus the
 * unpublished reviews they are allowed to see.
 */
export default function ReviewsTab({ reviews, isAdmin, openCodeModal }) {
  const visible = isAdmin ? reviews : reviews.filter((review) => review.published);
  const summary = buildSummary(visible);

  return (
    <div className="relative">
      <div className="section-head">
        <p className="eyebrow section-label">Reviews</p>

        <div>
          <h2 className="text-h1">What clients say</h2>
          <p className="lead mt-3 max-w-2xl">Feedback from people I have worked with, in their own words.</p>
        </div>

        {!isAdmin && (
          <button type="button" onClick={openCodeModal} className="btn-ghost btn-sm section-action">
            I have an invite code
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="border-t border-line py-10 text-body text-muted">No feedbacks yet.</p>
      ) : (
        <>
          {summary && (
            <Reveal className="mb-10">
              <section className="panel" aria-label="Average ratings">
                <div className="grid gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-start">
                  <div>
                    <p className="eyebrow">Average rating</p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-display-1 leading-none tabular-nums text-ink">
                        {summary.overall.toFixed(1)}
                      </span>
                      <span className="text-h3 text-faint">/ 5</span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                      <Stars value={summary.overall} size="md" />
                      <span className="text-caption text-muted">
                        Based on {summary.contributors}{' '}
                        {summary.contributors === 1 ? 'review' : 'reviews'}
                      </span>
                    </div>
                  </div>

                  {/* Four numbers, set as a ruled list. Bars for a 0-5 scale
                      where every value is 5.0 were four identical lines: they
                      carried no information and made the panel look mechanical. */}
                  <dl className="grid gap-x-10 border-t border-line sm:grid-cols-2">
                    {summary.categories.map((entry) => (
                      <div
                        key={entry.category}
                        className="flex items-baseline justify-between gap-3 border-b border-line py-2.5"
                      >
                        <dt className="text-caption text-muted">{entry.category}</dt>
                        <dd className="text-caption font-semibold tabular-nums text-ink">
                          {entry.average.toFixed(1)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>
            </Reveal>
          )}

          {/* A real grid, not CSS columns.
              Multi-column balancing is greedy: with `break-inside-avoid` on
              every card it filled the first column short and dumped the rest
              into columns two and three, leaving a half-screen hole bottom-left
              and a container that was 11px shorter than its own content. A grid
              keeps the reading order left-to-right and every row flat. */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((review, index) => (
              <Reveal key={review.id} index={index}>
                <ReviewCard review={review} />
              </Reveal>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
