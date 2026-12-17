/** Marks anything simulated, so demo data is never mistaken for real players or real AI. */
export function DemoTag({ label = "Demo", className = "" }: { label?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-dashed border-faint/70 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wider text-muted ${className}`}
      title="Simulated data for the Phase 1 prototype"
    >
      {label}
    </span>
  );
}
