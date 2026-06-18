# Which State Am I? — Indian Geography Chronicles (Vite + React + TS)

"Which State Am I?" is a highly-interactive, production-grade geography guessing challenge. Players test their knowledge of the **28 States of India** through progressive, multi-tier clues, dynamic visual tracking tools, synthesised sounds, and local leaderboards.

---

## 🚀 Key Architectural highlights

1. **Rich Authoritative Dataset (`/src/data/statesData.ts`)**: No mock stubs or placeholders. Houses precise, complete profiles for all 28 states, including capitals, zones, primary languages, progressive difficulty clues (easy, medium, hard), tourist hotspots, and verified fun facts.
2. **Dynamic Audio Synthesizer Engine (`/src/components/AudioEngine.ts`)**: Built natively using the browser's **HTML5 Web Audio API** to generate rich synthesizer chimes (success fanfare, errors, clock ticking) without requiring external audio asset files.
3. **SVG Vector Map (`/src/components/IndianStatesMap.tsx`)**: High-contrast, interactive vector map representing the 6 regions of India, custom highlight markers, and live accessibility labeling.
4. **Local Durable Persistence (`/src/App.tsx`)**: Stores player names, leaderboard rankings, and theme states (dark/light) inside `localStorage`.
5. **Typescript Strictness & Performance Optimization**: Built with 100% strict compiler flags, leveraging `useMemo` for search filters, and `React.memo` for static components.

---
## Primary: https://which-state-am-i.vercel.app
  Direct production URL: https://which-state-am-i-htf7qtl86.vercel.app 
## 🛠️ Step-by-Step setup

Follow these instructions to configure, run, and test the application.

### 1. Prerequisites
Ensure you have the following packages installed on your local computer:
- **Node.js** (v18.x or newer recommended)
- **npm** (v9.x or newer)

---

### 2. Dependency Installation
First, open your computer terminal inside the project root folder and execute the following command:
```bash
npm install
```
This installs the core packages:
- `react` & `react-dom` (v19)
- `motion` (v12 for fluid state transitions)
- `lucide-react` (for icons)
- `vite` & `@tailwindcss/vite` (v4 for fast builds)
- `@types/react`, `@types/react-dom`, `@types/jest` (for absolute type-safety)

---

### 3. Local Development execution
To launch the Hot-Module Reloading dev server locally, run:
```bash
npm run dev
```
Once boot completes, open your preferred web browser and navigate to:
```
http://localhost:3000
```

---

### 4. Running Unit Tests
We have created test files for checking state dataset attributes and audio configuration states using standard Jest conventions. To trigger these test files, you can install a test runner like Jest and run:
```bash
npm run test
```

---

### 5. Compiling for Production
We optimize the production build and bundles into static assets. Run the compiler:
```bash
npm run build
```
The compiled, optimized distribution bundles are generated inside the `/dist` directory. To test this compiled builds locally, run:
```bash
npm run preview
```

---

### 6. Cloud Deployment
Since "Which State Am I?" is a standard Single-Page App (SPA), the compiled `/dist` folder can be served by any static file hosting service. 
- **Github Pages**: Install `gh-pages` and use `npm run deploy` after setting the `base` path in `vite.config.ts`.
- **Vercel / Netlify**: Connect your code repository and select the default Vite build preset (`npm run build` with output directory `dist`).
- **Cloud Run / Docker**: The repository includes a standardized dockerized container ingress configuration routing exclusively on Port `3000`.

---

## 🌟 Visual Theme Pairings & UI Mechanics

- **Cosmic Slate Theme**: Dark mode is activated by default, designed using high contrast whites, deep zinc cards, and warm orange-red gradients. Soft light theme support compiles dynamically on a single toggle click.
- **Progressive Hint Penalisations**: Unlocking clues or revealing capitals reduces potential round values, forcing strategic gameplay.
- **Streak Multipliers**: Getting correct answers in row locks an active multiplier, boosting potential scores up to **3.5x** in Hardest tiers!
- **Accessibility (A11y)**: Renders with clear keyboard navigation (use numeric keys `1-4` for multiple choices, typed search options with `Enter` captures inside Hard, and `Tab` anchors focus). Integrated with screen-reader friendly `aria-live` and `role` attributes.
