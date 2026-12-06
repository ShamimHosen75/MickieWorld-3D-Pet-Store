import { Minus, Plus } from 'lucide-react';
import { storeConfig } from '../../config/store';

export function QuantityStepper({
  value,
  onChange,
  label,
  size = 'md',
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  size?: 'sm' | 'md';
}) {
  const btn = size === 'sm' ? 'size-8' : 'size-10';
  return (
    <div className="inline-flex items-center rounded-md border border-line bg-white/70" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className={`${btn} grid place-items-center text-ink disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Decrease quantity of ${label}`}>
        <Minus className="size-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${btn} grid place-items-center text-ink disabled:opacity-30`}
        onClick={() => onChange(value + 1)}
        disabled={value >= storeConfig.maxQuantityPerLine}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
