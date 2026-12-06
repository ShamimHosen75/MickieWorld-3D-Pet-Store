import { X } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { useSceneStore } from '../../stores/sceneStore';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { navLinks } from './Header';
import { scrollToChapter, scrollToId } from '../../utils/scroll';
import { navigate } from '../../utils/route';
import { BrandLockup } from './Wordmark';
import { ViewToggle } from './ViewToggle';

export function MobileMenu() {
  const overlay = useUiStore((s) => s.overlay);
  const close = useUiStore((s) => s.close);
  const viewMode = useSceneStore((s) => s.viewMode);
  const open = overlay === 'menu';
  const ref = useFocusTrap<HTMLDivElement>(open, close);
  if (!open) return null;
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[85] flex flex-col bg-cream px-6 pb-8 pt-4">
      <div className="flex items-center justify-between">
        <BrandLockup compact />
        <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full hover:bg-sand" aria-label="Close menu">
          <X className="size-6" />
        </button>
      </div>
      <nav aria-label="Mobile" className="mt-12 flex-1">
        <ul className="space-y-2">
          {[...navLinks, { label: 'Build a care box', id: 'builder' }, { label: 'Delivery & ordering', id: 'delivery' }, { label: 'FAQs', id: 'faqs' }].map((l) => (
            <li key={l.id}>
              <button
                type="button"
                className="display w-full border-b border-line py-3 text-left text-3xl"
                onClick={() => {
                  close();
                  setTimeout(() => (l.id === 'shop' ? navigate('/shop') : 'chapter' in l && viewMode === 'immersive' ? scrollToChapter(l.chapter) : scrollToId(l.id)), 50);
                }}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <ViewToggle />
    </div>
  );
}
