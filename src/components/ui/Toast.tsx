import { useEffect, useState } from 'react';
import { useUiStore } from '../../stores/uiStore';

export function Toast() {
  const toast = useUiStore((s) => s.toast);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-6 left-1/2 z-[90]">
      {visible && toast && (
        <div key={toast.id} className="-translate-x-1/2 animate-[toast-in_.35s_ease] rounded-full bg-primary px-5 py-3 text-sm font-semibold text-cream shadow-xl">
          {toast.message}
        </div>
      )}
    </div>
  );
}
