import muraikoLogo from '@/assets/brand/muraiko-logo.svg';
import muraikoWordmark from '@/assets/brand/muraiko-wordmark.svg';

interface BrandMarkProps {
  variant?: 'compact' | 'symbol' | 'wordmark';
  size?: number;
  className?: string;
}

/**
 * Approved MURAIKAL Interlock brand mark (bundled locally offline).
 * No outer glow, no wordmark inside icon, no 2027 badge.
 */
export function BrandMark({ variant = 'compact', size = 24, className = '' }: BrandMarkProps) {
  if (variant === 'symbol') {
    return (
      <span className={`muraiko-brand-chip ${className}`}>
        <img
          src={muraikoLogo}
          alt="MURAIKAL"
          width={size}
          height={size}
          draggable={false}
          className="shrink-0 select-none"
        />
      </span>
    );
  }

  if (variant === 'wordmark') {
    return (
      <img
        src={muraikoWordmark}
        alt="MURAIKAL"
        height={size}
        draggable={false}
        style={{ height: `${size}px`, width: 'auto' }}
        className={`shrink-0 select-none ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      <span className="muraiko-brand-chip">
        <img
          src={muraikoLogo}
          alt=""
          aria-hidden="true"
          width={size}
          height={size}
          draggable={false}
          className="shrink-0"
        />
      </span>
      <span className="text-[15px] font-bold tracking-[0.04em] text-[var(--text-primary)]">
        MURAIKAL
      </span>
    </div>
  );
}
