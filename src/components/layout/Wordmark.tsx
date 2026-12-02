export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`display inline-flex items-baseline text-[1.55rem] leading-none tracking-[-0.045em] ${className}`}>
      mickie<span className="text-secondary">world</span>
      <span className="text-accent">.</span>
    </span>
  );
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/branding/mickie-icon-96.webp" alt="" width={40} height={40} className={compact ? 'size-8' : 'size-10'} />
      <Wordmark className={compact ? 'text-[1.3rem]' : ''} />
    </span>
  );
}
