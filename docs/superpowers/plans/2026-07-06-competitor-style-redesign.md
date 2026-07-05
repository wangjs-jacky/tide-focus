# Competitor Style Redesign Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework Tide Focus from a tool-heavy focus timer into a Chinese ambient sleep, meditation, and sound content app using the approved competitor-language prototypes.

**Architecture:** Keep the current Expo Router and local state/audio stack. Replace the six-tab, card-heavy screens with four content-led tabs: 首页, 睡眠, 冥想, 声音. Reuse current scene images/audio and state actions, adding focused UI primitives for full-bleed media, shelves, glass cards, and a mini-player.

**Tech Stack:** Expo Router, React Native, TypeScript, expo-audio, expo-linear-gradient, react-native-svg, @expo/vector-icons.

---

### Task 1: Shared Design System

**Files:**
- Modify: `sources/components/ui.tsx`
- Modify: `sources/data/catalog.ts`

- [ ] Add dark/nature/glass design tokens and reusable primitives for immersive screens, media cards, shelves, mini-player, and content chips.
- [ ] Add content collections for recommendations, sleep programs, meditation programs, and scene shelves.

### Task 2: Four-Tab Navigation

**Files:**
- Modify: `sources/app/(tabs)/_layout.tsx`

- [ ] Replace six tabs with 首页, 睡眠, 冥想, 声音.
- [ ] Keep routes stable for OTA compatibility, but remove Focus/Stats from visible primary navigation.

### Task 3: Redesign Main Screens

**Files:**
- Modify: `sources/app/(tabs)/home.tsx`
- Modify: `sources/app/(tabs)/sleep.tsx`
- Modify: `sources/app/(tabs)/meditate.tsx`
- Modify: `sources/app/(tabs)/sounds.tsx`

- [ ] Rebuild Home as a full-bleed moment screen with time-aware title, weekday row, glass recommendations, and bottom-tab-safe layout.
- [ ] Rebuild Sleep as a dark content shelf with category chips, moon-phase hero, tools, recent content, and play actions.
- [ ] Rebuild Meditation as a nature-backed content channel with topic chips, editorial cards, and recent practice.
- [ ] Rebuild Sounds as a dark soundscape library with search, category chips, media cards, recent playback, and a persistent mini-player.

### Task 4: Compatibility Cleanup

**Files:**
- Modify as needed: `sources/app/(tabs)/focus.tsx`, `sources/app/(tabs)/stats.tsx`, `sources/components/OnboardingGate.tsx`

- [ ] Ensure hidden/legacy screens still typecheck or redirect gracefully.
- [ ] Keep onboarding and persistence compatible with existing installs.

### Task 5: Verify and Preview OTA

**Commands:**
- `pnpm typecheck`
- `pnpm ota:selfhost:preview`

- [ ] Fix TypeScript issues.
- [ ] Publish preview OTA with a clear display title/message.
- [ ] Verify manifest URL returns valid JSON with the new update id.
