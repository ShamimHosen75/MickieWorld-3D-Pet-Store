import { useSceneStore } from '../../stores/sceneStore';

/** "Simpler view" switch — persisted, mirrors the reference's lower-left control. */
export function ViewToggle({ className = '' }: { className?: string }) {
  const viewMode = useSceneStore((s) => s.viewMode);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const simple = viewMode === 'simple';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={simple}
      onClick={() => {
        setViewMode(simple ? 'immersive' : 'simple');
        window.scrollTo({ top: 0 });
      }}
      className={`inline-flex items-center gap-2 text-xs font-semibold text-ink ${className}`}
    >
      <span className={`grid size-4 place-items-center rounded-[3px] border ${simple ? 'border-primary bg-primary text-cream' : 'border-ink/50'}`} aria-hidden="true">
        {simple && '✓'}
      </span>
      Simpler view
    </button>
  );
}
