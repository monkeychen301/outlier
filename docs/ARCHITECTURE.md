# Architecture

```
src/
  app/                 Next.js App Router pages (home, play, results, leaderboard, discover, profile, onboarding)
  components/          UI: AppShell, BottomNav, hunt/ (camera, flow), results/ (reveal, share card), ui/ primitives
  config/brand.ts      Name, tagline, colours, logo choice (brand is configurable pending trademark clearance)
  lib/
    prompts/           Original prompt library + deterministic daily schedule (3 objective + 2 creative)
    ai/                VisionProvider interface, demo provider, answer normalization
    scoring/           Rarity algorithm (pure, tested)
    demo/              DEMO-ONLY simulated crowd, players, leaderboards, Discover entries
    store/             Phase 1 persistence (localStorage + IndexedDB for photos)
    game/              Actions (start, answer, skip, score, delete) and stats/badges
    image.ts           Compression, EXIF stripping, perceptual hashing
    time.ts            Global 00:00 UTC reset, local-time display
```

## Design decisions

- **Client-only Phase 1.** No accounts or servers yet, so anyone can open the link and play. Everything is stored on the device. The modules that will move server-side (`scoring`, `ai`, `prompts/schedule`) have no browser dependencies.
- **Swappable AI.** `VisionProvider` is a small interface. Phase 2 adds a server route that calls a real vision model (chosen by `AI_PROVIDER`/`AI_MODEL`) and returns the same `AnalysisResult` shape.
- **Demo data is isolated** in `src/lib/demo/` and always labeled in the UI with a dashed "Demo" tag. Deleting that folder is part of Phase 2.
- **Game modes.** A hunt is a list of prompt ids plus answers. Blitz, Duel, Private Hunts and Mystery Prompts are other ways of producing that list (and other timers), so the player, results and scoring code can be reused.
- **PWA.** `app/manifest.ts`, generated icons and a small service worker (`public/sw.js`) for offline shell caching. The logic sits in plain TS modules, so a React Native/Expo app could reuse `lib/` later.

## Phase 2 backend plan (Supabase)

Tables: `profiles`, `universities`, `daily_hunts`, `prompts`, `hunt_prompts`, `submissions` (unique on user+hunt+prompt), `ai_results`, `answer_categories`, `scores`, `friendships`, `groups`, `achievements`, `likes`, `reports`, `moderation_actions`. Row-level security so players can only read their own submissions until a hunt closes. Photos in a private storage bucket served by signed URLs. A scheduled function closes each hunt at 00:00 UTC, finalizes categories and computes scores with `lib/scoring`.
