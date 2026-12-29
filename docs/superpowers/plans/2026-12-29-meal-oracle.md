# 《今日开饭牌》Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a zero-backend, portrait-first (`9:16`) interactive H5 prototype of **《今日开饭牌》** combining a tactile 3-card tarot-style meal draw (`主食` / `配菜` / `饮品`), a persistent 30-card collection dex (`localStorage`), procedural Web Audio SFX, custom inline SVG artwork, and a `750×1200` shareable Canvas PNG poster.

**Architecture:** Vanilla HTML/CSS/JS structured into focused modules using a dual browser/CommonJS pattern (`window.MealOracle` + `module.exports`) so every file works directly via HTTP or `file://` with zero build step and zero CORS friction, while core data, draw, compliance, and persistence logic are unit-tested via Node 22's built-in `node --test`.

**Tech Stack:** HTML5, CSS3 (3D transforms, custom properties, keyframe choreography), Vanilla ES2022 JS, inline SVG, Web Audio API, HTML5 Canvas 2D, `localStorage`, Node 22 built-in test runner (`node --test`).

**Spec:** [2026-12-29-meal-oracle-design.md](file:///home/antigravity/meal-oracle/docs/superpowers/specs/2026-12-29-meal-oracle-design.md)

## Global Constraints

- 文案全部使用**简体中文 / 普通话**，严格去迷信化，严禁出现以下敏感词：`占卜`、`算命`、`运势`、`吉凶`、`改运`、`转运`、`化解`、`必准`、`宿命`、`塔罗占卜`、`加微信`、`二维码`、`私域`、`打赏`、`收费解牌`。
- 底部常驻低调提示：`仅供娱乐与点餐灵感参考`。
- 零外部网络请求、零外部 CDN/字体/图片依赖、零后端、零付费/广告。
- 首批固定 **30 张原创美食牌**：主食 `12` 张、配菜/小食 `10` 张、饮品 `8` 张；稀有度固定 3 档：`common`（普通）、`rare`（稀有）、`ssr`（隐藏）。
- 稀有度默认基础权重：`common: 68`、`rare: 24`、`ssr: 8`；命中当前口味筛选标签的卡牌获得额外权重加成（`×3`）。
- 竖屏 `9:16` 优先（桌面端居中手机画框展示），不出现冗长新手教程弹窗。
- 视觉风格：「深夜食堂 × 治愈系插画」（深青墨绿牌桌 `#0f2526`~`#163436`、暖米白棉纸卡面 `#f7f0e1`、烫金细线 `#d4af63`）。

## Review Focus

1. **Corrupted or unavailable `localStorage`** (e.g. private browsing quota error or malformed JSON): `store.js` must degrade gracefully in memory without crashing initialization or losing the current draw.
2. **Repeated filter draws with scarce matching cards** (e.g. a category has only 1 `quick` or `ssr` card): weighted draw must always return a valid card from the category (relaxing the tag filter if empty) and never throw or return `undefined`.
3. **Rapid double-taps during shuffle / deal / flip animations**: state transitions must be guarded so users cannot draw 4+ cards, lock the board in `shuffling`, or break slot indices.
4. **Canvas poster taint / missing image rendering**: `poster.js` must render card artwork using pure Canvas 2D vector primitives (not cross-origin images or SVG foreignObject) so `canvas.toDataURL('image/png')` always succeeds offline and on mobile WebViews.
5. **Sensitive-word regression in copy**: automated test scans all card names, descriptions, clues, and verdict strings against the forbidden list above.

---

## File Structure

- `meal-oracle/cards.js` — 30-card catalog, filter metadata, combo verdict generator, weighted draw helper.
- `meal-oracle/store.js` — `localStorage`-backed dex & mute-state store with safe fallback.
- `meal-oracle/art.js` — crisp inline SVG food emblems per card ID, card-back ornament, locked silhouette glyph.
- `meal-oracle/audio.js` — procedural Web Audio SFX (`playShuffle`, `playPick`, `playFlip`, `playRevealSSR`) with mute toggle & first-gesture unlock.
- `meal-oracle/poster.js` — Canvas 2D `750×1200` «今日开饭签» PNG generator (pure vector art so never tainted).
- `meal-oracle/index.html` — semantic shell, table/spread/slots, modals (Dex, Card Detail, Poster Preview).
- `meal-oracle/styles.css` — Midnight Teal × Cream Gold Foil design tokens, 3D card flip, fan spread layout, particles, responsive 9:16 framing.
- `meal-oracle/app.js` — state machine (`ready` → `shuffling` → `picking` → `revealing` → `summary`), UI binding, keyboard support.
- `meal-oracle/tests/cards.test.js` — `node --test` unit tests for deck integrity, compliance, weighted draw, fallback, and verdict output.
- `meal-oracle/tests/store.test.js` — `node --test` unit tests for persistence, unlock counts, corrupted JSON recovery, and quota errors.

---

### Task 1: Card Catalog, Draw Engine & Compliance Tests (`cards.js`)

**Files:**
- Create: `meal-oracle/cards.js`
- Test: `meal-oracle/tests/cards.test.js`

**Interfaces:**
- Produces (on `module.exports` and `window.MealOracle.Cards`):
  - `FILTERS`: `Array<{ id: 'all'|'warm'|'spicy'|'light'|'quick', label: string }>`
  - `CATEGORIES`: `Array<{ id: 'main'|'side'|'drink', label: string }>`
  - `RARITIES`: `{ common: { label: '普通', weight: 68 }, rare: { label: '稀有', weight: 24 }, ssr: { label: '隐藏', weight: 8 } }`
  - `CARDS`: `Array<{ id: string, name: string, category: 'main'|'side'|'drink', rarity: 'common'|'rare'|'ssr', tags: string[], mood: string, tip: string, clue: string, accent: string }>` (exact count: 30; main=12, side=10, drink=8)
  - `drawCardForCategory(category, filterId, rng = Math.random)` → returns a single card object from `CARDS`
  - `drawMealTrio(filterId, rng = Math.random)` → returns `{ main, side, drink }`
  - `buildComboVerdict(trio)` → returns `{ title: string, summary: string, tags: string[] }`

- [ ] **Step 1: Write failing tests in `meal-oracle/tests/cards.test.js`**
  - Assert `CARDS.length === 30` with unique `id`s and exact category counts (`main: 12`, `side: 10`, `drink: 8`).
  - Assert each category contains at least 1 `common`, 1 `rare`, and 1 `ssr` card.
  - Assert every card's `name`, `mood`, `tip`, `clue`, every filter label, and 50 generated `buildComboVerdict` outputs contain zero forbidden words (`占卜`, `算命`, `运势`, `吉凶`, `改运`, `转运`, `化解`, `必准`, `宿命`, `塔罗占卜`, `加微信`, `二维码`, `私域`, `打赏`, `收费解牌`).
  - Assert `drawCardForCategory(cat, filterId, rng)` always returns a card of matching category across all filters including an unknown filter `'nonexistent'` (graceful fallback).
  - Assert filter boost works: when `filterId` matches a subset of cards, matching cards receive higher total selection weight (`3×`).
  - Assert `drawMealTrio(filterId, rng)` returns `{ main, side, drink }` with matching categories and `buildComboVerdict(trio)` returns non-empty `{ title, summary, tags }`.
- [ ] **Step 2: Run `node --test meal-oracle/tests/cards.test.js`**
  - Expected: FAIL (`Cannot find module '../cards.js'`).
- [ ] **Step 3: Implement `meal-oracle/cards.js`**
  - Author 30 charming, appetizing, everyday Chinese/Cantonese-inspired comfort dishes (e.g., 主食: 番茄牛腩拌面, 腊味煲仔饭, 蛋炒饭(黄金版), 日式豚骨拉面, 鲜虾云吞面, 烤鸡腿沙拉碗, 韩式石锅拌饭, 沙县鸡腿饭, 鲜肉小笼包, 潮汕牛肉粿条, 芝士焗饭, 黑松露菌菇烩饭[SSR] etc.; 配菜: 拍黄瓜, 椒盐玉米, 冰镇毛豆, 烤鸡翅, 蒜蓉西兰花, 章鱼小丸子, 冰糖烤红薯, 麻辣鸭脖, 脆皮五花肉[SSR] etc.; 饮品: 冰美式, 港式丝袜奶茶, 杨枝甘露, 桂花酸梅汤, 热红枣姜茶, 青提冷萃茶, 芋泥波波鲜奶, 深夜桂花酒酿拿铁[SSR] etc.).
  - Keep copy witty, warm, strictly food/mood focused, zero superstition.
  - Implement `drawCardForCategory`, `drawMealTrio`, `buildComboVerdict`.
- [ ] **Step 4: Run `node --test meal-oracle/tests/cards.test.js`**
  - Expected: PASS.

---

### Task 2: Collection Dex Persistence (`store.js`)

**Files:**
- Create: `meal-oracle/store.js`
- Test: `meal-oracle/tests/store.test.js`

**Interfaces:**
- Produces (on `module.exports` and `window.MealOracle.Store`):
  - `createStore(storage, totalCards, nowFn = () => new Date().toISOString())`:
    - `getState()` → `{ unlocked: Record<string, { count: number, firstUnlockedAt: string }>, muted: boolean, totalDraws: number }`
    - `recordDraw(cardId)` → returns `{ isNew: boolean, entry: { count: number, firstUnlockedAt: string } }`
    - `recordTrioCompleted()` → increments `totalDraws`
    - `isMuted()` / `setMuted(muted: boolean)`
    - `getStats(cards)` → `{ unlockedCount, totalCount, byCategory: { main: { unlocked, total }, side: ..., drink: ... }, byRarity: { common: ..., rare: ..., ssr: ... } }`
    - `resetAll()` → clears stored state cleanly

- [ ] **Step 1: Write failing tests in `meal-oracle/tests/store.test.js`**
  - Test first unlock returns `isNew: true`, `count: 1`, valid ISO timestamp; second draw returns `isNew: false`, `count: 2` keeping original `firstUnlockedAt`.
  - Test persistence across two `createStore(mockStorage, ...)` instances.
  - Test corrupted JSON in storage recovers cleanly to default empty state without throwing.
  - Test storage that throws on `getItem`/`setItem` (private mode / quota exceeded) degrades gracefully in memory without throwing.
  - Test `getStats(cards)` returns exact counts by category and rarity.
  - Test `setMuted(true)` persists and `resetAll()` clears unlocked cards.
- [ ] **Step 2: Run `node --test meal-oracle/tests/store.test.js`**
  - Expected: FAIL (`Cannot find module '../store.js'`).
- [ ] **Step 3: Implement `meal-oracle/store.js`**
  - Storage key: `'meal-oracle:v1'`. Wrap all storage reads/writes in `try/catch`.
- [ ] **Step 4: Run `node --test meal-oracle/tests/store.test.js`**
  - Expected: PASS.

---

### Task 3: Inline SVG Card Artwork (`art.js`) & Procedural Audio (`audio.js`)

**Files:**
- Create: `meal-oracle/art.js`
- Create: `meal-oracle/audio.js`

**Interfaces:**
- `art.js` (`window.MealOracle.Art`):
  - `renderCardEmblem(card)` → returns inline SVG string (`viewBox="0 0 120 120"`) with bespoke geometric food illustration matching `card.id` (bowl/noodles, claypot, skewers, dumpling, teacup, boba, coffee, salad, etc.) accented by `card.accent`.
  - `renderCardBackSVG()` → ornate midnight-teal & antique-gold geometric compass/steam/chopstick botanical card back SVG.
  - `renderLockedSVG(category)` → minimalist brass outline silhouette matching category (`main` / `side` / `drink`).
- `audio.js` (`window.MealOracle.Audio`):
  - `createAudio({ isMuted })`:
    - `unlock()` (resumes `AudioContext` on first pointer interaction)
    - `playShuffle()` (filtered white-noise bursts mimicking riffled cardstock)
    - `playPick()` (warm wooden click/pluck)
    - `playFlip(rarity)` (crisp chime; richer fifth for `rare`)
    - `playRevealSSR()` (shimmering arpeggiated warm bell chord)

- [ ] **Step 1: Implement `meal-oracle/art.js`** with crisp, cohesive editorial-illustration SVG icons for all 30 cards (grouped cleanly around reusable SVG helpers for bowls, plates, glasses, steam swirls, stars/sparkle motifs so every dish looks distinct and appetizing).
- [ ] **Step 2: Implement `meal-oracle/audio.js`** with zero external audio files and complete `try/catch` safety when `AudioContext` is unavailable or blocked.
- [ ] **Step 3: Quick syntax check**
  - Run `node --check meal-oracle/art.js && node --check meal-oracle/audio.js`
  - Expected: exit code 0.

---

### Task 4: Portrait Stage, 3D Styles, Canvas Poster & App Controller

**Files:**
- Create: `meal-oracle/index.html`
- Create: `meal-oracle/styles.css`
- Create: `meal-oracle/poster.js`
- Create: `meal-oracle/app.js`

**Interfaces:**
- `poster.js` (`window.MealOracle.Poster`):
  - `generatePosterDataURL({ trio, verdict, dateLabel })` → synchronously renders a `750×1200` Canvas PNG with warm parchment + deep teal frame, gold double border, header `今日开饭签`, date stamp, 3 illustrated food cards (pure Canvas 2D vector icons, never tainted), rarity pills, combo verdict title & summary, footer `仅供娱乐与点餐灵感参考 · 今日开饭牌`. Returns `string` (`data:image/png;base64,...`).
- `app.js`:
  - State machine: `'ready' | 'shuffling' | 'picking' | 'revealing' | 'summary'`.
  - Guarded transitions so rapid taps cannot corrupt slot state or double-deal.
  - Full UI bindings: filter chips, `开始洗牌`, interactive fanned deck of 7 visual cards (picking 3 populates `主食` / `配菜` / `饮品` slots), individual 3D flip + `一键全翻`, SSR aura burst particles, `生成开饭签` modal with PNG preview & download link, `再抽一局`, `图鉴 X/30` drawer with category tabs + rarity pills + locked clues + card detail zoom modal, mute button, `Escape` closes active modal.

- [ ] **Step 1: Build `meal-oracle/index.html`** with clean semantic layout, ARIA dialog roles, safe-area viewport meta, and script load order (`cards.js`, `store.js`, `art.js`, `audio.js`, `poster.js`, `app.js`).
- [ ] **Step 2: Build `meal-oracle/styles.css`** with `9:16` centered desktop phone frame, responsive full-viewport mobile mode, subtle grain/linen backdrop texture via radial/repeating CSS gradients, antique-gold foil borders, animated shuffle riffle & fan spread, smooth 3D `perspective` + `rotateY(180deg)` card flips, SSR shimmer sweep & sparkle burst, clean Dex drawer & detail sheet.
- [ ] **Step 3: Build `meal-oracle/poster.js`** using pure Canvas 2D drawing commands (`roundRect` fallback helper included for older WebViews) and crisp system Chinese typography.
- [ ] **Step 4: Build `meal-oracle/app.js`** wiring `Cards`, `Store`, `Art`, `Audio`, and `Poster` cleanly.
- [ ] **Step 5: Run syntax check & all unit tests**
  - Run `node --check meal-oracle/poster.js && node --check meal-oracle/app.js && node --test meal-oracle/tests/*.test.js`
  - Expected: exit code 0, all tests PASS.

---

### Task 5: Live Browser Verification & Quality Polish

**Files:**
- Verify all files in `meal-oracle/`.

- [ ] **Step 1: Start a local static server serving `/home/antigravity/meal-oracle`** on a free port (using `IsDaemon: true`).
- [ ] **Step 2: Delegate interactive QA to the `browser` subagent** at mobile portrait viewport (`390×844`):
  - Verify initial screen looks balanced with zero overflow/clipping, clear `今日开饭牌` header, `图鉴 0/30`, filter chips, `开始洗牌`, and compliance footer.
  - Tap a craving filter → tap `开始洗牌` → wait for fan spread → pick 3 cards → verify 3 slots fill (`主食`/`配菜`/`饮品`).
  - Tap each card (or `一键全翻`) to reveal → verify 3D flipped cards show SVG emblems, dish names, rarity pills, witty text, and `NEW` badges.
  - Verify summary combo banner appears → tap `生成开饭签` → verify rendered poster PNG modal appears cleanly.
  - Open `图鉴` drawer → verify `3/30` unlocked, switch category tabs, tap an unlocked card for detail view, close with button/`Escape`.
  - Reload page → verify `图鉴` retains `3/30` (`localStorage` persistence).
  - Verify zero console errors / failed network requests.
- [ ] **Step 3: Fix any visual or interaction polish issues spotted during browser inspection**, re-run `node --test meal-oracle/tests/*.test.js`, and stop/clean up or keep the preview server clearly bookmarked per workspace guidelines.
- [ ] **Step 4: Initialize git repo / commit** or report workspace file list clearly + next steps for Douyin Xiaozhan CLI packaging (`https://creator.douyin.com/doubridge`).
