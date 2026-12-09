import { useEffect, useMemo, useRef, useState } from 'react';
import { trimLogo } from '../lib/logoTrim';

/**
 * Wordmark loader.
 *
 * Same job as <SteamImage> -- walk the candidate list until something loads --
 * with two differences that matter for logos specifically:
 *
 * 1. It crops the transparent padding off the asset before showing it, so every
 *    wordmark on the page renders at the same optical size instead of inheriting
 *    whatever 16:9 canvas padding the developer happened to upload. See
 *    lib/logoTrim.js.
 *
 * 2. It retries a URL without `crossOrigin` when the CORS-enabled load fails.
 *    Trimming needs a readable canvas, which needs `Access-Control-Allow-Origin`
 *    on the image host. Both Steam and Supabase storage send it today, but a
 *    custom upload from a host that does not would otherwise fail to load *at
 *    all* -- so a failed probe falls back to the plain, untrimmed image instead
 *    of losing the logo.
 *
 * Renders `null` when every candidate fails; the caller shows the title instead.
 */
const LOAD_TIMEOUT_MS = 9000;

/**
 * Floor for a usable wordmark. Two of the uploads in the live data are 32x32
 * JPEGs -- crops of character art, not logos -- and at the size the card
 * renders them they were an unreadable blur. A candidate below this floor is
 * skipped in favour of the next one. The height floor is lower than the width
 * floor because real wordmarks are often very wide and quite short.
 */
const MIN_LOGO_WIDTH = 64;
const MIN_LOGO_HEIGHT = 24;

export default function SteamLogo({
  candidates = [],
  alt = '',
  className = '',
  style,
  onResolved,
  onUnavailable,
  onRejected,
}) {
  const urls = useMemo(
    () => candidates.filter((url) => typeof url === 'string' && url.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(candidates)],
  );

  const primary = urls[0] ?? null;

  const [index, setIndex] = useState(0);
  /** True once the CORS probe failed and we are retrying the same URL plainly. */
  const [plain, setPlain] = useState(false);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);

  const src = urls[Math.min(index, urls.length - 1)] ?? null;

  useEffect(() => {
    setIndex(0);
    setPlain(false);
    setResult(null);
    setFailed(false);
  }, [primary]);

  // Callbacks live in refs so an inline arrow from the parent does not restart
  // the load or re-fire the effects below on every render.
  const resolvedRef = useRef(onResolved);
  const unavailableRef = useRef(onUnavailable);
  const rejectedRef = useRef(onRejected);
  useEffect(() => {
    resolvedRef.current = onResolved;
    unavailableRef.current = onUnavailable;
    rejectedRef.current = onRejected;
  });

  const srcRef = useRef(src);
  useEffect(() => {
    srcRef.current = src;
  });

  const advance = () => {
    if (index + 1 < urls.length) {
      setIndex(index + 1);
      setPlain(false);
    } else {
      setFailed(true);
      unavailableRef.current?.();
    }
  };

  /** A stalled request fires neither load nor error; do not hang on it forever. */
  useEffect(() => {
    if (!src || result || failed) return undefined;
    const timer = setTimeout(advance, LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, plain, result, failed]);

  const handleLoad = async (event) => {
    const url = srcRef.current;
    if (!url) return;

    const image = event.currentTarget;
    const naturalWidth = image.naturalWidth || image.width;
    const naturalHeight = image.naturalHeight || image.height;

    // Too small to be a wordmark: skip it rather than render a blur.
    if (naturalWidth < MIN_LOGO_WIDTH || naturalHeight < MIN_LOGO_HEIGHT) {
      rejectedRef.current?.(url, { width: naturalWidth, height: naturalHeight });
      advance();
      return;
    }

    if (plain) {
      setResult({ src: url, trimmed: null });
      resolvedRef.current?.(url, null);
      return;
    }

    const trimmed = await trimLogo(url);

    // The candidate list changed while we were measuring.
    if (srcRef.current !== url) return;

    if (trimmed) {
      setResult({ src: trimmed.src, trimmed });
      resolvedRef.current?.(url, trimmed);
    } else {
      setResult({ src: url, trimmed: null });
      resolvedRef.current?.(url, null);
    }
  };

  const handleError = () => {
    if (!plain) {
      // Retry the same asset without the CORS requirement.
      setPlain(true);
      return;
    }
    advance();
  };

  if (!urls.length || failed) return null;

  return (
    <>
      {!result && src && (
        <img
          key={`${src}|${plain ? 'plain' : 'cors'}`}
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          crossOrigin={plain ? undefined : 'anonymous'}
          referrerPolicy="no-referrer"
          onLoad={handleLoad}
          onError={handleError}
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            opacity: 0,
            pointerEvents: 'none',
          }}
        />
      )}

      {result && (
        <img
          src={result.src}
          alt={alt}
          className={className}
          style={style}
          draggable={false}
          decoding="async"
        />
      )}
    </>
  );
}
