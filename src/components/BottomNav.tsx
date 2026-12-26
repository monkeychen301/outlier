"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useGame, useNow } from "./useGame";
import { huntIdFor } from "@/lib/time";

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

const LEFT = [
  { href: "/", label: "Home", icon: icons.home },
  { href: "/leaderboard", label: "Ranks", icon: icons.leaderboard },
] as const;
const RIGHT = [
  { href: "/quests", label: "Quests", icon: icons.quests },
  { href: "/ollie", label: "Ollie", icon: icons.ollie },
] as const;

function isActive(path: string, href: string) {
  if (href === "/") return path === "/";
  if (href === "/ollie") return path.startsWith("/ollie") || path.startsWith("/profile") || path.startsWith("/journal");
  if (href === "/leaderboard") return path.startsWith("/leaderboard") || path.startsWith("/discover");
  return path.startsWith(href);
}

function NavLink({ item, path }: { item: (typeof LEFT)[number] | (typeof RIGHT)[number]; path: string }) {
  const active = isActive(path, item.href);
  return (
    <li>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`relative flex min-h-12 min-w-16 flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 font-display text-[12px] font-semibold transition-colors ${active ? "text-forest" : "text-faint hover:text-muted"}`}
      >
        <motion.svg whileTap={{ scale: 0.8 }} width="26" height="26" viewBox="0 0 24 24" fill={active ? "#C6FF37" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          {item.icon}
        </motion.svg>
        {item.label}
      </Link>
    </li>
  );
}

/** Four tabs and a big camera button in the middle: the Daily Hunt is one tap away from anywhere. */
export function BottomNav() {
  const path = usePathname();
  const state = useGame();
  const t = useNow(30_000);
  const huntId = t ? huntIdFor(t) : null;
  const hunt = huntId ? state.hunts[huntId] : undefined;
  const mainId = hunt?.promptIds[0];
  const mainDone = !!(mainId && hunt?.answers[mainId]);
  const cameraHref = mainDone ? "/snap?camera=1" : "/play?camera=1";
  return (
    <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-bg/95 backdrop-blur-xl">
      <ul className="mx-auto flex max-w-md items-end justify-around px-2 pt-1.5">
        {LEFT.map((item) => <NavLink key={item.href} item={item} path={path} />)}
        <li className="-mt-8">
          <Link href={cameraHref} aria-label={mainDone ? "Spotter Mode camera" : "Play today's hunt"} className="block">
            <motion.span
              whileTap={{ scale: 0.88 }}
              animate={mainDone ? undefined : { scale: [1, 1.06, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="pop flex h-[72px] w-[72px] items-center justify-center rounded-full border-[3px] border-ink bg-lime text-ink"
            >
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
                <circle cx="12" cy="12.5" r="3.4" />
              </svg>
            </motion.span>
          </Link>
        </li>
        {RIGHT.map((item) => <NavLink key={item.href} item={item} path={path} />)}
      </ul>
    </nav>
  );
}
