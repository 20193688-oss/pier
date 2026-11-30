/* The landing's and the welcome's entrance (src/styles/global.css, «The entrance») plays once per
   visit, and never for someone who asked for reduced motion: whoever comes back to the page in the
   same visit finds it already in place. */
const KEY = 'pier.intro.';

/** Whether the entrance `name` should play now; the first call in a visit records it. */
export function playIntro(
  name: string,
  env: { storage?: Pick<Storage, 'getItem' | 'setItem'>; reducedMotion?: boolean } = {},
): boolean {
  let reduced = env.reducedMotion;
  if (reduced === undefined) {
    try {
      reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduced = false;
    }
  }
  if (reduced) return false;
  try {
    const storage = env.storage ?? sessionStorage;
    if (storage.getItem(KEY + name)) return false;
    storage.setItem(KEY + name, '1');
  } catch {
    /* storage blocked: play it */
  }
  return true;
}
