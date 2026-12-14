# SHUFFLEMATE — Architecture & Technical Guide

This document describes the modular design of **SHUFFLEMATE**, focusing on how custom multi-move turn logic, chess rule validation, localization, and audio are separated cleanly from UI rendering.

---

## 1. Engine & State Architecture

Standard chess libraries enforce alternating 1-move turns (`w` → `b` → `w`). **SHUFFLEMATE** decouples turn ownership from `chess.js` via a custom state machine:

- **`src/engine/gameEngine.ts`** — Pure, immutable state transitions (`createInitialGameState`, `drawTurnCard`, `selectWildRevival`, `executeChessMove`, `endTurnEarly`). Tracks:
  - `activePlayer` (`'A' | 'B'`) and `ownership` (`Record<PlayerId, ArmyColor>`)
  - `openingPending` per player identity (`A` and `B`)
  - `remainingMoves`, `maxMovesThisTurn`, and `movedPieceIdsThisTurn`
  - `phase` (`awaiting_draw`, `moving_pieces`, `awaiting_wild_selection`, `game_over`)
  - Structured `notice`, `history`, and `outcome` events
- **`src/engine/chessAdapter.ts`** — Wraps `chess.js` (`skipValidation: true`) to validate legal chess moves for the active army regardless of standard alternation, while preserving:
  - Unique `PieceInstance.id` tracking across moves
  - `isRevived` flags (blocking 2-square revived pawn pushes and revived rook castling)
  - `promotedFrom: 'p'` metadata so captured promoted pawns return to the tray as Pawns
  - Full-turn `enPassantTarget` validity across multi-move turns
- **`src/engine/deck.ts`** — Generates the deterministic 40-card deck, Fisher-Yates shuffle, and automatic discard-pile recycling.
- **`src/engine/revivalEngine.ts`** — Computes revival priorities (`Draw Two`), eligible options (`Wild`), and deterministic home-square placement.

---

## 2. Internationalization (i18n)

- **`src/i18n/translations.ts`** provides complete **English (`en`)** and **Bahasa Indonesia (`id`)** copy.
- Game state stores typed event payloads (`NoticeEvent`, `HistoryEvent`, `GameOutcome`) instead of pre-formatted strings so switching languages mid-match immediately updates all historical logs, notices, card labels, and end-of-game screens cleanly.

---

## 3. UI & Presentation Layer

- **`src/components/ChessBoard.tsx`** — Renders the 8×8 board. Automatic orientation (`white-bottom` vs. `black-bottom`) rotates the square grid `180deg` smoothly via CSS while counter-rotating piece containers and coordinate rails so pieces and rank/file labels remain upright without mutating game coordinates.
- **`src/components/CardVisual.tsx` & `src/components/SidePanel.tsx`** — Card Table (Draw Pile, Active Card, Discard Pile), player ownership badges, movement budget meter, captured trays, and move history.
- **`src/components/TitleScreen.tsx`, `TutorialModal.tsx`, `Modals.tsx`** — Title screen, interactive 6-step onboarding tutorial, Promotion/Wild pickers, Settings/Rules dialog, and Game Over summary.
- **`src/utils/sound.ts`** — Lightweight Web Audio API synthesizer with per-channel throttling, mute toggle, and volume scaling (`0–100%`).

---

## 4. Verification & Testing

Deterministic engine tests live in `src/engine/gameEngine.test.ts` (using Node's built-in `node:test` runner via `tsx`):

```bash
npx --yes tsx --test src/engine/gameEngine.test.ts
```

For automated UI checks, the app exposes:
- `document.body.dataset.state` (`'title' | 'playing' | 'paused' | 'gameover'`)
- `data-orientation` (`'white-bottom' | 'black-bottom'`) on `[data-testid="chess-board"]`
- `?autostart=1` query parameter to launch straight into a live match
