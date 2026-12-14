<div align="center">

# ♟️ SHUFFLEMATE

**Classic Chess × UNO Tactical Card Strategy**

[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![chess.js](https://img.shields.io/badge/Engine-chess.js-8B5A2B?style=flat-square)](https://github.com/jhlywa/chess.js)
[![i18n](https://img.shields.io/badge/Languages-EN%20%7C%20ID-E5A93C?style=flat-square)](#highlights)
[![License: MIT](https://img.shields.io/badge/License-MIT-2EA44F?style=flat-square)](LICENSE)

[Features](#highlights) • [Cards & Rules](#card-reference-40-cards) • [Quick Start](#quick-start) • [Documentation](#documentation) • [Contributing](docs/CONTRIBUTING.md) • [License](#license)

</div>

---

## Overview

**SHUFFLEMATE** is a local 2-player strategy game blending classic 8×8 **Chess** with **UNO-inspired tactical cards**. Every turn begins by drawing a single card from a shared **40-card deck**—commanding multiple pieces at once, skipping turns, swapping White and Black army control mid-match, or reviving fallen pieces back onto the board.

## Highlights

- **Custom Multi-Move Engine** — Full legal chess validation (`chess.js`) with multi-move turns, opening caps, castling, en passant, promotion, and Stop-Check rules.
- **Auto-Rotating Board** — Smoothly flips the board so the active player's controlled army (including after **Reverse** swaps) is always at the bottom with upright pieces and coordinates.
- **Bilingual (EN / ID)** — Seamless **English** and **Bahasa Indonesia** support across all menus, cards, live notices, and move history.
- **Interactive 6-Step Tutorial** — Hands-on onboarding walkthrough that can be skipped or replayed anytime from the Title Screen or Settings.
- **Tabletop Web Audio** — Subtle procedural sound effects for moves, captures, card draws, revivals, and check alerts with mute and volume controls.

---

## Card Reference (40 Cards)

| Card | Count | Effect |
| :--- | :---: | :--- |
| **1 / 2 / 3 / 4** | 9 / 8 / 7 / 4 | Move up to that many **different** pieces this turn *(first Number Card per player is capped at 1)*. |
| **Skip** | 3 | Forfeit your turn immediately with no chess moves. |
| **Reverse** | 2 | Swap White & Black army ownership between Player A and Player B, then end the turn. |
| **Draw Two (`+2`)** | 4 | Automatically revive up to 2 captured pieces (`Pawn → Knight → Bishop → Rook → Queen`). |
| **Wild** | 3 | Manually choose 1 eligible captured piece to revive onto its open home square. |

### Core Rules at a Glance

1. **One Card Per Turn** — Cards resolve immediately and enter the discard pile (no saved hand).
2. **One Move Per Piece** — A physical piece cannot move twice in the same turn.
3. **Stop-Check Rule** — Giving **check** immediately ends your turn; starting a turn in check skips Action cards until a Number card is drawn.
4. **Revival Limits** — Revived Pawns cannot push 2 squares, revived Rooks cannot castle, and captured promoted Pawns return as Pawns.
5. **Victory** — **Checkmate** wins the match; **Stalemate** ends in a draw.

---

## Quick Start

```bash
npm install     # Install dependencies
npm run dev     # Start dev server on http://localhost:3000
```

### Scripts & Testing

```bash
npm run lint                                        # Type-check with TypeScript
npm run build                                       # Build production bundle
npx --yes tsx --test src/engine/gameEngine.test.ts  # Run engine unit tests
```

---

## Documentation

| Document | Description |
| :--- | :--- |
| [**Game Rules**](docs/GAME_RULES.md) | Complete ruleset, 40-card deck details, revival priorities, and check/checkmate edge cases |
| [**Architecture**](docs/ARCHITECTURE.md) | Custom turn state machine, `chess.js` adapter, i18n event model, and testing hooks |
| [**Contributing**](docs/CONTRIBUTING.md) | Local setup, code & translation guidelines, verification checklist, and PR workflow |

---

## Project Layout

```text
├── docs/                   # Game rules, architecture & contributing guides
├── LICENSE                 # MIT License
└── src/
    ├── App.tsx             # Game shell, screen states, audio & modal wiring
    ├── components/         # Chessboard, card visuals, title screen, tutorial & HUD
    ├── engine/             # Turn controller, chess.js adapter, deck & revival logic
    ├── i18n/               # English & Bahasa Indonesia translations
    ├── types/              # TypeScript domain types & structured events
    └── utils/              # Web Audio procedural sound effects
```

---

## License

Released under the [MIT License](LICENSE).
