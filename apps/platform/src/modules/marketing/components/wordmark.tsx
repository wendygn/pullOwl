type WordmarkProps = {
  className?: string;
};

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] ${className ?? ""}`}
    >
      <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
        <rect fill="var(--primary)" height="24" rx="7" width="24" />
        <circle cx="8.4" cy="9.6" fill="#ffffff" r="2.1" />
        <circle cx="15.6" cy="9.6" fill="#ffffff" r="2.1" />
        <path d="M12 12.4 10.3 16h3.4z" fill="#ffffff" />
      </svg>
      pullOwl
    </span>
  );
}
