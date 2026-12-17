import { brand } from "@/config/brand";

const GRID = [9, 19, 29];
const ROWS = [10, 20, 30];

/** Outlier mark. "mascot": the chameleon (default). "lens": a camera lens with the
 * lime find escaping its orbit. "breakaway": eight dots, one breaking away. */
export function LogoMark({ size = 32, className = "", variant = brand.logo }: { size?: number; className?: string; variant?: "mascot" | "lens" | "breakaway" }) {
  if (variant === "mascot") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tiny static logo, no optimization needed
      <img src="/brand/logo-256.png" width={size} height={size} alt="" aria-hidden="true" className={`rounded-[22%] ${className}`} />
    );
  }
  if (variant === "lens") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx={22} cy={26} r={11.5} fill="none" stroke="var(--color-fg, #FAF9F0)" strokeWidth={4.2} />
        <circle cx={22} cy={26} r={3.2} fill="#4A4D57" />
        <circle cx={36.5} cy={11.5} r={4.4} fill="var(--color-lime, #C6FF37)" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      {GRID.flatMap((x) =>
        ROWS.map((y) =>
          x === 29 && y === 10 ? null : <circle key={`${x}-${y}`} cx={x} cy={y + 9} r={3.6} fill="#4A4D57" />,
        ),
      )}
      <circle cx={38.5} cy={9.5} r={5.6} fill="var(--color-lime, #C6FF37)" />
    </svg>
  );
}

export function Logo({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label={brand.name}>
      <LogoMark size={size} />
      <span className="font-display font-bold lowercase tracking-[-0.04em]" style={{ fontSize: size * 0.82 }}>
        {brand.name}
      </span>
    </span>
  );
}
