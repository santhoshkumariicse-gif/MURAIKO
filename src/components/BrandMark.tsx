export function BrandMark() {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M21.5 3.5L2.8 10.6c-.8.3-.7 1.4.1 1.6l7.2 2.1 2.1 7.2c.2.8 1.3.9 1.6.1l7.1-18.7c.3-.8-.5-1.6-1.4-.4Z"
          fill="var(--accent-primary)"
        />
        <path d="M10.1 14.3L20.8 3.9" stroke="#110C09" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
        MURAIKO
      </span>
      <span
        className="rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums"
        style={{
          backgroundColor: 'var(--accent-primary-soft)',
          color: 'var(--accent-primary)',
        }}
      >
        2027
      </span>
    </div>
  );
}
