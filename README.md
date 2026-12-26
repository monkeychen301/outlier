# Outlier

**Born to blend in. Built to stand out.**

Outlier is a daily real-world photo exploration game with a chameleon guide, **Ollie the Outlier**. Everyone gets the same main Daily Hunt prompt (plus optional bonus prompts). You go out and photograph something that answers it, and the fewer players who find the same thing, the more points you get. Between hunts you take on SideQuests, fill your Discovery Journal, level up and dress up Ollie.

> "Outlier" is a working name pending trademark clearance. The name, tagline and logo are configurable in `src/config/brand.ts`.

## Status: Phase 1.6, simpler and bubblier, launching at Boston College

- **One big thing:** Home is Ollie, today's prompt and an "Open camera" button. A camera button in the middle of the nav opens today's hunt (or Spotter Mode once you've played) from anywhere.
- **Bubbly look:** warm cream background, Fredoka and Nunito rounded type, chunky pressable buttons, bouncy Ollie reactions.
- **Ollie's color change:** results start with Ollie camouflaged, then a wave of color sweeps over him in the tier's color: Camouflaged, Spotted, Color Shift, Wild Find, Standout, Outlier. Unique answers in big crowds earn **One of a Find**.
- **Campus launch:** Boston College prompt pack, campus leaderboard first, campus gallery, campus-colors cosmetics. Campus players alternate campus and general main prompts and always have one prompt they can do from home. Add schools in `src/config/campuses.ts`.
- **Less clutter:** two-screen onboarding, fewer stats, bonus prompts tucked away, settings collapsed.

## Status: Phase 1.5, Ollie, progression and SideQuests

New in this phase (all on-device, details in [docs/PROGRESSION.md](docs/PROGRESSION.md)):

- **Daily Hunt v2:** one main competitive prompt sets your rank; three optional bonus prompts give XP and a tiebreak.
- **Ollie the Outlier:** layered SVG mascot with 55 earnable cosmetics (skins, patterns, hats, glasses, backpacks, accessories, outfits, expressions, scenes). No hunger, decay or guilt.
- **XP and levels:** idempotent XP ledger, anti-farming caps, level unlocks.
- **SideQuests:** 11 multi-photo quests with rewards.
- **Discovery Journal:** 11 collections with silhouettes for undiscovered slots and completion rewards.
- **Explorer profile:** Strava-style stats with a 7-day strip (no steps, calories or distance).
- **Fairer school board:** average main score per player, minimum 5 players, so big universities aren't favored.

## Phase 1 baseline

| Real and working | Simulated (labeled **Demo** in the app) |
|---|---|
| Five daily prompts from an original library of 86, same for everyone, reset 00:00 UTC | Photo checks: the demo "AI" reads your description of the photo, not the photo |
| In-app camera with preview, retake, and a fallback to the phone's camera app | Other players, friends and their scores |
| Photo compression + metadata/GPS stripping, perceptual duplicate detection | The crowd your answers are scored against |
| Answer grouping (synonyms, plurals, modifiers) and letter rules | Global rank, percentile and leaderboards (except your own row) |
| The full rarity scoring algorithm (tested) | Discover gallery entries (illustrated placeholders) |
| Results reveal, total, share card (PNG) with photo privacy toggle | Revealing before the hunt closes (a prototype shortcut) |
| Streaks, stats, badges, photo journal, settings, data deletion | Notifications (settings are saved but nothing is sent) |
| Installable PWA with offline shell | Accounts (your profile lives on this device) |

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

To try it on your phone, deploy to Vercel (below) or run `npm run dev -- -H 0.0.0.0` and open your computer's LAN address. Camera access requires HTTPS (or localhost), so the Vercel URL is the easiest option on a phone.

Other scripts: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run icons` (regenerate PWA icons), `npm run logo-concepts`.

**Testing tips:** Profile → *Prototype tools → Next day* jumps to tomorrow's hunt so you can test streaks and weekly boards. *Delete account and all data* resets everything.

## Deploy (free)

1. Push this repo to GitHub (private repo `outlier` on your account).
2. At vercel.com, sign in with GitHub → **Add New → Project** → import `outlier` → Deploy. The defaults are correct, and the Hobby plan is free.
3. Every push to `main` then deploys automatically. Pull requests get preview URLs.

There are no environment variables to set for Phase 1. See `.env.example` for Phase 2.

## Docs

- [How scoring works](docs/SCORING.md)
- [Architecture & Phase 2 backend plan](docs/ARCHITECTURE.md)
- [Fair play and safety](docs/ANTI_CHEAT.md)
- [Progression, Ollie and SideQuests](docs/PROGRESSION.md)
- [Third-party licenses](THIRD_PARTY_LICENSES.md)

## Estimated operating costs (rough, check current pricing)

Assumptions: each active player makes ~6 photo checks a day, each photo is ~150 KB after compression, a small vision model costs roughly $0.001–0.003 per check, and photos are kept for 90 days.

| Daily players | AI checks/month | Photo storage | Likely monthly cost |
|---|---|---|---|
| 100 | ~18k | ~8 GB | $0–55 (free tiers, plus AI) |
| 1,000 | ~180k | ~80 GB | ~$200–600 (AI dominates; Supabase Pro likely needed) |
| 10,000 | ~1.8M | ~800 GB | ~$2k–6k (worth negotiating or self-hosting a model) |

Levers: smaller images, caching identical hashes, cheaper models for objective prompts, shorter photo retention, and a hard daily cap on AI checks (`AI_DAILY_CHECK_LIMIT`). Nothing paid is set up; every upgrade needs your approval.

## Roadmap

1. **Phase 1: playable prototype** ✅
2. **Phase 2: functional MVP.** Supabase auth/DB/storage, real AI verification, server-side scoring after close, real global leaderboard, scheduled hunts, basic moderation.
3. **Phase 3: social.** Friends, university and country boards, Discover, voting, achievements, sharing.
4. **Phase 4: public beta.** Testing, accessibility and security reviews, legal drafts, balancing.
5. **Phase 5: improve from real players.**
