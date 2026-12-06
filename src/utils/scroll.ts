import { desktopKeyframes } from '../config/camera';
import { onHome } from './route';

/** Scroll position (px) inside the immersive section for a given chapter index. */
export function chapterScrollTop(index: number): number | null {
  const el = document.getElementById('world');
  if (!el) return null;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const travel = el.offsetHeight - window.innerHeight;
  const at = desktopKeyframes[index]?.at ?? 0;
  return top + travel * at;
}

const chapterFallback = (index: number) => ['arrival', 'companions', 'collection', 'philosophy', 'world'][index] ?? 'top';

export function scrollToChapter(index: number) {
  onHome(() => scrollToChapterNow(index), () => chapterScrollTop(index) !== null || !!document.getElementById(chapterFallback(index)));
}

function scrollToChapterNow(index: number) {
  const y = chapterScrollTop(index);
  if (y === null) return scrollToIdNow(chapterFallback(index));
  window.scrollTo({ top: y + 2, behavior: reduced() ? 'auto' : 'smooth' });
}

/** Scroll to a section by id. Sections that only exist on the home page take the visitor home first. */
export function scrollToId(id: string) {
  if (document.getElementById(id)) return scrollToIdNow(id);
  onHome(() => scrollToIdNow(id), () => !!document.getElementById(id));
}

function scrollToIdNow(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
}

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
