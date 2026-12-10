/**
 * Fixed canvas behind the page.
 *
 * It used to paint two teal radial blooms and a masked grid over a near-black
 * ground -- decoration standing in for art direction. The page is now paper:
 * the surface is flat, and the only texture is the grain pass on the root
 * element. Kept as a component because App.jsx mounts it and because a fixed
 * layer is still the right place for any future surface work.
 */
export default function Ambient() {
  return <div className="ambient" aria-hidden="true" />;
}
