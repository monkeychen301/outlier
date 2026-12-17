"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

/* Original nav glyphs, drawn on a 24px grid. */
const icons = {
  home: (
    <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
  ),
  discover: (
    <>
      <rect x="3.5" y="3.5" width="7.5" height="10" rx="2" />
      <rect x="13" y="3.5" width="7.5" height="6" rx="2" />
      <rect x="3.5" y="15.5" width="7.5" height="5" rx="2" />
      <rect x="13" y="11.5" width="7.5" height="9" rx="2" />
    </>
  ),
  leaderboard: (
    <>
      <rect x="3.5" y="11" width="5" height="9.5" rx="1.5" />
      <rect x="9.5" y="5" width="5" height="15.5" rx="1.5" />
      <rect x="15.5" y="14" width="5" height="6.5" rx="1.5" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4.5 20.5c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6" />
    </>
  ),
};

const ITEMS = [
  { href: "/", label: "Home", icon: icons.home },
  { href: "/discover", label: "Discover", icon: icons.discover },
  { href: "/leaderboard", label: "Leaderboard", icon: icons.leaderboard },
  { href: "/profile", label: "Profile", icon: icons.profile },
] as const;

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line/60 bg-bg/90 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-md justify-around px-2 pt-1.5">
        {ITEMS.map((item) => {
          const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-12 min-w-16 flex-col items-center justify-center gap-0.5 rounded-2xl px-3 text-[11px] font-semibold transition-colors ${active ? "text-fg" : "text-faint hover:text-muted"}`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                  {item.icon}
                </svg>
                {item.label}
                {active && <motion.span layoutId="nav-dot" className="absolute -top-1.5 h-1 w-6 rounded-full bg-lime" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
