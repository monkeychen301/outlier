"use client";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "motion/react";
import { BottomNav } from "./BottomNav";
import { useGame } from "./useGame";
import { LogoMark } from "./brand/Logo";

const noopSubscribe = () => () => {};
const NAV_ROUTES = ["/", "/quests", "/discover", "/leaderboard", "/ollie", "/profile", "/journal", "/results"];

export function AppShell({ children }: { children: ReactNode }) {
  // False during server render and hydration, true afterwards.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const state = useGame();
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (mounted && !state.profile && path !== "/onboarding" && !path.startsWith("/legal")) router.replace("/onboarding");
  }, [mounted, state.profile, path, router]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const needsProfile = !state.profile && path !== "/onboarding" && !path.startsWith("/legal");
  if (!mounted || needsProfile) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-busy="true">
        <LogoMark size={56} className="animate-pulse" />
      </div>
    );
  }

  const showNav = NAV_ROUTES.some((r) => (r === "/" ? path === "/" : path.startsWith(r)));
  return (
    <MotionConfig reducedMotion="user">
      <div className={`mx-auto min-h-dvh max-w-md ${showNav ? "pb-28" : ""}`}>{children}</div>
      {showNav && <BottomNav />}
    </MotionConfig>
  );
}
