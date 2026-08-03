/**
 * Pre-paint script: sets `.staxis-motion` on <html> before the browser paints,
 * which is what activates the `opacity: 0` starting states in marketing.css.
 *
 * Deliberately a Server Component with no "use client" — it is markup the
 * server streams, not behaviour React runs, and it must stay out of the client
 * bundle.
 *
 * This has to be an inline, parser-blocking script rather than something React
 * does on mount. The server sends fully-formed HTML, the browser paints it, and
 * only then does hydration run — so hiding elements from JS produces a visible
 * flash of the finished page collapsing into its start state. Setting the class
 * during parse means the CSS applies to the very first paint. It's the same
 * trick next-themes uses to avoid a flash of the wrong theme.
 *
 * The starting states live behind this class (rather than in plain CSS) so a
 * visitor with JavaScript disabled or blocked is never served an invisible
 * page — for them the class is never added and every element renders normally.
 *
 * The watchdog covers the remaining hole: JS enabled, class applied, but the
 * GSAP bundle fails to load or throws. Without it, that combination leaves the
 * page permanently blank. If the motion layer hasn't reported in within 2.5s,
 * the class comes off and everything falls back to static content.
 *
 * `unsafe-inline` is already present in the CSP's script-src (next.config.ts)
 * for Next's own runtime, so no nonce plumbing is needed here.
 */
const GATE = `(function(){try{var d=document.documentElement;d.classList.add('staxis-motion');setTimeout(function(){if(d.dataset.staxisMotion!=='ready'){d.classList.remove('staxis-motion')}},2500)}catch(e){}})()`;

export function MotionGate() {
  return <script dangerouslySetInnerHTML={{ __html: GATE }} />;
}
