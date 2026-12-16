type WordmarkProps = {
  className?: string;
};

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span
      className={`wordmark inline-flex items-center gap-2 text-[20px] leading-none font-medium tracking-[-0.02em] sm:text-[22px] ${className ?? ""}`}
    >
      <svg aria-hidden="true" className="size-5 sm:size-[22px]" viewBox="0 0 24 24">
        <g fill="var(--primary)">
          <rect height="5.5" rx="2.75" width="20" x="2" y="2.5" />
          <rect height="5.5" rx="2.75" width="14" x="2" y="9.25" />
          <rect height="5.5" rx="2.75" width="8" x="2" y="16" />
        </g>
      </svg>
      pullOwl
    </span>
  );
}
