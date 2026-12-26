# Progression, Ollie and SideQuests

Everything here runs on-device in the prototype (localStorage + IndexedDB). The rules are written so they can move to the server unchanged in Phase 2.

## Daily Hunt
- One **main** prompt per day (from the `everyday` pool) decides your rank. Three **bonus** prompts are optional.
- Valid answers get XP immediately (main 60, bonus 25). Rarity is revealed after close and adds XP (Unusual 10, Rare 25, Exceptional 50, Outlier 100).
- Leaderboards sort by main score; ties break on bonus points.
- Reset at 00:00 UTC. Up to 3 photo checks per prompt.

## XP ledger
- Every award is an event with a unique id (`hunt:<day>:<prompt>:valid`, `quest:<id>:claim`, ...). Awarding the same id twice does nothing, so XP is idempotent.
- Anti-farming: explore photos give 10 XP, max 8 per day. Perceptual duplicate detection blocks reused photos. A collection slot or new category pays once.
- Levels: total XP for level L is `50 · L · (L − 1)`.

## Discovery Journal
- 11 collections. Each slot matches tags from the photo check. Undiscovered slots show as silhouettes.
- A slot pays 10 XP once; completing a collection unlocks its cosmetic.

## SideQuests
- 11 quests, each a set of photo asks. Only discoveries made after you start a quest count.
- States: available, active, ready to claim, claimed. Claiming pays XP and unlocks the reward cosmetic.

## Ollie
- Layered SVG: skin, pattern, hat, glasses, backpack, accessory, outfit, expression, scene.
- 55 items. Unlocks come from levels, quests, collections and achievements (Golden skin = 3 Exceptional-or-better results). Nothing is bought, and nothing decays.
- Ollie reacts to results and greets you on Home, but never guilt-trips.

## School leaderboard
- Score = average main score per player per hunt played, minimum 5 players. Big schools get no advantage from headcount.

## Rarity reveal (Phase 1.6)
- Results open on the main prompt. Ollie starts camouflaged, then changes to the tier color (see docs/SCORING.md, section 5).
- Rarity XP: Spotted 10, Color Shift 20, Wild Find 35, Standout 60, Outlier 100. One of a Find adds 50.
- Golden Ollie: 3 Standout-or-better results.

## Campuses
- `src/config/campuses.ts` lists campuses (name, colors, disclaimer, break dates). Boston College is first.
- `src/lib/prompts/campus/<campus>.ts` holds each campus's prompt pack. Campus prompts carry the `campus` tag, so they count for the Campus Spirit and Campus Explorer quests and the Campus collection.
- Schedule: campus main prompt on even days, general on odd days, and a general prompt among the bonus prompts every day. During listed breaks campus players get the general hunt.
- Campus cosmetics: Campus colors beanie (Campus Spirit quest), Campus colors scarf (level 3), Campus quad scene (Campus Explorer quest), Campus Ollie skin in maroon and gold (Campus collection). They use plain school colors, never logos or marks.
