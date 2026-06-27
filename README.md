# Felt & Flourish 🃏

A polished, interactive playing card deck built with **React**, **Vite**, **TypeScript**, and **Framer Motion**. It showcases a full 52-card deck with satisfying, physically-inspired shuffle animations, card dealing, flip reveals, and a dramatic fan spread.

![Cards](https://img.shields.io/badge/Cards-52-red?style=flat-square) ![Stack](https://img.shields.io/badge/Stack-React%2019-blue?style=flat-square) ![Animation](https://img.shields.io/badge/Animation-Framer%20Motion-ff69b4?style=flat-square)

## ✨ Features

### Shuffle Animations
- **Riffle Shuffle** – Splits the deck in half, then interleaves the two halves card-by-card with a classic casino-style merge.
- **Overhand Shuffle** – Peels packets of cards from the top and re-stacks them, simulating the casual shuffle you do at the kitchen table.
- **Cut the Deck** – Lifts the top half, splits the deck horizontally, swaps the halves, and re-stacks.

### Display Modes
- **Deal 5** – Flies cards out from the deck into a five-card hand. Each card arrives face-down and can be clicked to flip.
- **Fan Spread** – Arranges all 52 cards in a sweeping arc with each card rotated around a common pivot, faces visible.
- **Gather / Collect** – Smoothly returns cards to the deck from either display mode.

### Card Design
- Classic Bicycle-inspired card backs with ornate gold/red pattern.
- Clean card faces with proper pip layouts for 2–10, large ace suit marks, and stylized frames for J/Q/K.
- Full red (♥ ♦) and black (♠ ♣) suit coloring.

### Polish
- Casino-felt background with subtle radial gradient and woven texture.
- Elegant loading screen with a spinning card and gold accents.
- Responsive layout that scales the stage to fit any screen size — from phone to ultrawide.

## 🎮 Controls

The control bar at the bottom offers:

| Section | Action | Description |
|---------|--------|-------------|
| Shuffle | **Riffle** | Classic two-half interleaving shuffle |
| Shuffle | **Overhand** | Packet-by-packet shuffle |
| Shuffle | **Cut** | Split and swap halves |
| Display | **Deal 5** | Deal a five-card hand face-down |
| Display | **Fan Spread** | Show all 52 cards in a fan |
| — | **Gather / Collect** | Return cards to the deck |
| — | **New Deck** | Reset to a fresh sorted deck |

> While a dealt hand is visible, click any card to flip it over.

## 🛠 Tech Stack

- **React 19** – UI framework
- **Vite 7** – Build tool (single-file HTML output)
- **TypeScript** – Type-safe code
- **Tailwind CSS 4** – Utility-first styling
- **Framer Motion** – Spring-based physics animations

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The production build outputs a single self-contained `dist/index.html` (thanks to `vite-plugin-singlefile`) — perfect for sharing.

## 📁 Project Structure

```
src/
├── App.tsx                    # Main app — orchestration & state machine
├── main.tsx                   # Entry point
├── index.css                  # Global styles (felt background, buttons)
├── types.ts                   # Shared type definitions
├── components/
│   ├── PlayingCard.tsx        # Card front & back visual design
│   ├── DeckScene.tsx          # Stage that positions cards via Framer Motion
│   └── LoadingScreen.tsx      # Branded loading splash
└── utils/
    ├── deck.ts                # Deck construction & shuffle algorithms
    └── cn.ts                  # classname utility
```

## 🎬 How the Animations Work

Every card in the deck is rendered as its own element with a unique `id`. The `DeckScene` component receives a map of `{cardId → layout}` where each layout contains position (`x`, `y`), rotation (`rotateZ`), flip (`rotateY`), scale, opacity, and `z-index`.

When a layout value changes, **Framer Motion** interpolates using spring physics (`stiffness: 110`, `damping: 17`). This gives every animation that satisfying, slightly-overshooting feel that makes the interactions feel weighty and real.

Multi-step animations (like the riffle's split → merge → settle sequence) are coordinated with `async/await` and `setTimeout`, chaining layout updates through the state machine.

## 📱 Responsiveness

The stage is designed at a virtual size of 1100×520 and scaled via CSS `transform: scale()` to fit the available viewport. A custom `useStageScale()` hook listens to window resizes and recomputes the scale factor in real time. Header and footer remain at native pixel sizes for readable text at any viewport.

## 🎨 Design Notes

- **Color palette**: deep emerald felt (`#1f6b4a` → `#072318`), antique gold accents (`#e7c06a`), deep burgundy card backs (`#7a0f1a`).
- **Typography**: Georgia serif for display elements, system sans for UI.
- **Motion curves**: springs for positional movement, cubic-bezier easing for flips.

## 📜 License

MIT — use freely for learning, demos, or your next poker night.
