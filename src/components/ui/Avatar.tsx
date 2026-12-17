export function Avatar({ name, hue, size = 40, ring = false }: { name: string; hue: number; size?: number; ring?: boolean }) {
  const initials = name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold ${ring ? "ring-2 ring-lime ring-offset-2 ring-offset-bg" : ""}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `oklch(0.42 0.09 ${hue})`,
        color: `oklch(0.93 0.05 ${hue})`,
      }}
    >
      {initials}
    </span>
  );
}
