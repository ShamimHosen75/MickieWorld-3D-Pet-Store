import { desktopKeyframes } from '../config/camera';

/** Scroll position (px) inside the immersive section for a given chapter index. */
export function chapterScrollTop(index: number): number | null {
  const el = document.getElementById('world');
  if (!el) return null;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const travel = el.offsetHeight - window.innerHeight;
  const at = desktopKeyframes[index]?.at ?? 0;
  return top + travel * at;
}

export function scrollToChapter(index: number) {
  const y = chapterScrollTop(index);
  if (y === null) return scrollToId(['arrival', 'companions', 'collection', 'philosophy', 'world'][index] ?? 'top');
  window.scrollTo({ top: y + 2, behavior: reduced() ? 'auto' : 'smooth' });
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
}

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
