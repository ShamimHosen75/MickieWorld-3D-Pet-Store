import { lazy, Suspense, useRef, useState } from 'react';
import { Expand, Pause, Play, RotateCcw } from 'lucide-react';

const ProductViewerCanvas = lazy(() => import('../../three/ProductViewerCanvas'));

/**
 * Reusable interactive 3D product viewer: drag/touch to rotate, scroll/pinch to zoom,
 * auto-rotation with pause, reset and fullscreen. One canvas per viewer instance.
 */
export function ProductViewer({ productId, label, className = '' }: { productId: string; label: string; className?: string }) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [reset, setReset] = useState(0);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const fullscreen = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => undefined);
  };
  return (
    <div ref={box} className={`relative overflow-hidden rounded-xl bg-muted ${className}`} role="group" aria-label={`Interactive 3D view of ${label}. Drag to rotate, scroll or pinch to zoom.`}>
      <Suspense fallback={null}>
        <ProductViewerCanvas productId={productId} autoRotate={autoRotate} resetSignal={reset} onReady={() => setReady(true)} />
      </Suspense>
      {!ready && (
        <div className="absolute inset-0 grid place-items-center text-xs font-semibold text-ink-soft" role="status">
          <span className="flex flex-col items-center gap-3">
            <span className="h-px w-24 overflow-hidden bg-line">
              <span className="block h-full w-1/2 animate-pulse bg-primary" />
            </span>
            Preparing 3D view…
          </span>
        </div>
      )}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-cream/90 p-1 shadow-sm backdrop-blur">
        <ViewerBtn label={autoRotate ? 'Pause rotation' : 'Start rotation'} onClick={() => setAutoRotate((v) => !v)}>
          {autoRotate ? <Pause className="size-4" /> : <Play className="size-4" />}
        </ViewerBtn>
        <ViewerBtn label="Reset view" onClick={() => setReset((n) => n + 1)}>
          <RotateCcw className="size-4" />
        </ViewerBtn>
        <ViewerBtn label="Toggle fullscreen" onClick={fullscreen}>
          <Expand className="size-4" />
        </ViewerBtn>
      </div>
      <p className="pointer-events-none absolute left-3 top-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">Drag to rotate · Scroll to zoom</p>
    </div>
  );
}

function ViewerBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="grid size-9 place-items-center rounded-full text-ink hover:bg-sand" aria-label={label} title={label}>
      {children}
    </button>
  );
}
