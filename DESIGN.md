# Design System: 脆箋 (ThreadFolio)

## 1. Visual Theme & Atmosphere
An editorial warm-washi reading desk interface (`Daily App Balanced` density 5, `Offset Asymmetric` variance 6, `Fluid Spring` motion 5). The atmosphere evokes cream handmade cotton paper (`#FAF7F2`), terracotta bookmark ribbons (`#C45D3E`), and folded origami desk companions resting beside personal reading excerpts—calm, tactile, and free of ad clutter or algorithmic noise.

## 2. Color Palette & Roles

### Light Mode (Sunlit Washi)
- **Washi Canvas** (`#FAF7F2`) — Primary screen background surface
- **Cotton Sheet** (`#FFFFFF`) — Post card and input surface fill
- **Pressed Fiber** (`#F2ECE1`) — Secondary chip, pull-quote, and subtle inset surface
- **Elevated Card** (`#FFFDF9`) — Floating Quick-Save sheet and modal highlight surface
- **Deep Sumi Ink** (`#1F1D1A`) — Primary body text and headings (`14.8:1` contrast on Washi Canvas)
- **Warm Graphite** (`#665F56`) — Secondary prose and pull-quote notes (`6.1:1` contrast)
- **Aged Bark** (`#72695E`) — Metadata, `@handle`, timestamps, and input placeholders (`4.92:1` on Washi Canvas, `5.25:1` on Cotton Sheet; WCAG AA compliant)
- **Hairline Fiber** (`#E8DFD1`) / **Bound Edge** (`#D6C9B6`) — Structural `1px` borders
- **Terracotta Ribbon** (`#C45D3E`) — Singular primary brand accent for CTAs, bookmark ribbons, and search keyword highlights

### Dark Mode (Night Study Lamp)
- **Lamp Charcoal** (`#161412`) — Primary screen background (never pure `#000000`)
- **Warm Slate Sheet** (`#211E1B`) — Post card container fill
- **Muted Cedar** (`#2B2723`) — Secondary surface and pill fills
- **Warm Parchment Ink** (`#F4EFE6`) — Primary reading text (`14.1:1` contrast)
- **Soft Ash** (`#ABA397`) — Secondary text (`7.1:1` contrast)
- **Lamp Stone** (`#9B9286`) — Metadata, `@handle`, and placeholders (`5.14:1` on Warm Slate Sheet; WCAG AA compliant)
- **Kiln Terracotta** (`#E07A5F`) — Dark-mode calibrated primary accent

## 3. Typography Rules
- **Display & Editorial Pull-Quotes:** `Noto Serif TC` (Web/Android serif) / `PingFangTC-Semibold` (iOS) — Used strictly for brand masthead, modal titles, personal pull-quote notes, and origami companion whispers.
- **UI & Reading Body:** `Noto Sans TC` / system humanist sans — `15px` body with `23.5px` relaxed line-height and `0.15px` tracking; max container measure `720px` centered on tablets and desktop.
- **Numeric Rhythm:** `tabular-nums` alignment for counts and countdowns without introducing a third monospace font family.

## 4. Component Stylings
- **Buttons & Pills:** Tactile `0.97–0.992` scale response and subtle opacity shift on press (`80–150ms`), zero outer neon glows, minimum `44pt` (iOS) / `48dp` (Android) effective touch area via padding or `hitSlop`.
- **Post Cards:** `20px` rounded corners (`RADII.lg`), `1px` warm border (`borderSubtle`), diffused warm umber shadow (`#2A2118` at low opacity), signature top-right `13×20` terracotta bookmark ribbon SVG on starred posts, and `3px` left accent border on personal notes.
- **Color Swatches & Tags:** Always pair hue with text labels or accessible names (`陶土紅`, `鼠尾草`, `暖琥珀`, etc.) so state is never communicated by color alone.

## 5. Layout & Accessibility Principles
- Single-column reading stream capped at `720px` centered width on wide screens and tablets, with centered bottom navigation bar.
- Full `SafeAreaView` top/bottom compliance across notches and gesture bars.
- Screen reader `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` on all icon-only controls, tabs, and tag filters.

## 6. Motion Philosophy
- Hardware-accelerated `transform` and `opacity` animations via Reanimated worklets (`damping: 18–20, stiffness: 220`).
- Respect OS `Reduce Motion` (`AccessibilityInfo.isReduceMotionEnabled` and `prefers-reduced-motion: reduce`): pause continuous companion strolling loops while keeping direct tap interactions responsive.

## 7. Anti-Patterns (Banned)
- No pure black (`#000000`) backgrounds or shadows, and no purple/blue neon AI glows.
- No emojis used as structural navigation or action icons (vector Lucide/SVG icons only; `🎄` reserved strictly for seasonal edition data badge text).
- No chatty filler particles (`囉`, `喔`, `吧`, `試著`) or exclamation-mark spam in system UI copy.
- No incorrect casing of `Threads` (never `THREADS` or `threads` in prose).
