"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

/* Original nav glyphs, drawn on a 24px grid. */
const icons = {
  home: (
    <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
  ),
  quests: (
    <>
      <path d="M12 3.5 3.5 8l8.5 4.5L20.5 8z" />
      <path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />
    </>
  ),
  ollie: (
    <>
      <path d="M8 15.5c-3 0-4.5-2-4.5-4.2S5.3 7 8 7s4 2 4 3.8-1.2 2.7-2.6 2.7-2-1-2-1.9" />
      <path d="M11 9.5c1-2.4 3-3.5 5.2-3.5 2.6 0 4.3 2 4.3 4.5S18.4 15 15.6 15H9" />
      <circle cx="16" cy="10" r="1.2" fill="currentColor" />
      <path d="M10 15v4M15 15v4" />
    </>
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
};

const ITEMS = [
  { href: "/", label: "Home", icon: icons.home },
  { href: "/quests", label: "SideQuests", icon: icons.quests },
  { href: "/discover", label: "Discover", icon: icons.discover },
  { href: "/leaderboard", label: "Ranks", icon: icons.leaderboard },
  { href: "/ollie", label: "My Ollie", icon: icons.ollie },
] as const;

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line/60 bg-bg/90 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-md justify-around px-2 pt-1.5">
        {ITEMS.map((item) => {
          const active = item.href === "/" ? path === "/" : path.startsWith(item.href) || (item.href === "/ollie" && (path.startsWith("/profile") || path.startsWith("/journal")));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-12 min-w-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 text-[11px] font-semibold transition-colors ${active ? "text-fg" : "text-faint hover:text-muted"}`}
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
