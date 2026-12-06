import { create } from 'zustand';

/** The site has two pages: the home page (`/`) and the full shop (`/shop`). */
export type Route = 'home' | 'shop';

const routeFromPath = (path: string): Route => (path.replace(/\/+$/, '') === '/shop' ? 'shop' : 'home');

export const useRouteStore = create<{ route: Route; search: string }>(() => ({
  route: typeof window === 'undefined' ? 'home' : routeFromPath(window.location.pathname),
  search: typeof window === 'undefined' ? '' : window.location.search,
}));

const sync = () =>
  useRouteStore.setState({ route: routeFromPath(window.location.pathname), search: window.location.search });
if (typeof window !== 'undefined') window.addEventListener('popstate', sync);

/** Client-side navigation without a page reload. `path` may carry a query string. */
export function navigate(path: string) {
  const url = new URL(path, window.location.origin);
  if (url.pathname + url.search === window.location.pathname + window.location.search) return;
  window.history.pushState(null, '', url.pathname + url.search);
  sync();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export const isHome = () => useRouteStore.getState().route === 'home';

/**
 * Run `fn` on the home page. From another page, go home first and wait (up to ~4s)
 * until `ready()` says the home sections are mounted.
 */
export function onHome(fn: () => void, ready: () => boolean) {
  if (isHome()) return fn();
  navigate('/');
  const started = performance.now();
  const tick = () => {
    if (ready()) return fn();
    if (performance.now() - started < 4000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
