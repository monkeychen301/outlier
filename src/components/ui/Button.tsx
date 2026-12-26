import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

const styles: Record<Variant, string> = {
  primary: "pop border-2 border-ink bg-lime text-ink hover:bg-[#d4ff66]",
  secondary: "border-2 border-line bg-surface text-fg hover:bg-surface-2 active:scale-[0.98]",
  ghost: "bg-transparent text-muted hover:text-fg",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-6 font-display text-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
    />
  );
}
