/**
 * Branding is configurable because "Outlier" is a working name pending
 * trademark clearance. Change these values (or set the env vars) to rebrand.
 */
export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "Outlier",
  tagline: process.env.NEXT_PUBLIC_BRAND_TAGLINE ?? "Find what nobody else finds.",
  shortDescription:
    "A daily real-world photo hunt. Five prompts. Find the answer nobody else finds.",
  /** Logo concept: "lens" (current) or "breakaway". See brand/concepts/. */
  logo: "lens" as "lens" | "breakaway",
  colors: {
    background: "#141518",
    accent: "#C6FF3D",
  },
} as const;
