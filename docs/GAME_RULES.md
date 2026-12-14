# SHUFFLEMATE — Complete Game Rules

**SHUFFLEMATE** combines standard 8×8 Chess piece movement with a shared 40-card tactical deck. Two local players (**Player A** and **Player B**) share one device and alternate turns.

---

## 1. Setup & Ownership

- Standard 8×8 starting chess position (16 pieces per army).
- **Player A** starts controlling **White**; **Player B** starts controlling **Black**.
- White moves first.
- All 40 cards are shuffled into one shared **Draw Pile**.
- There is **no hand** and **no card saving**—every drawn card resolves immediately and enters the **Discard Pile**.
- Card colors are purely decorative.

---

## 2. Deck Composition (40 Cards)

| Category | Card | Count | Effect |
| :--- | :--- | :---: | :--- |
| **Number** | `1` | 9 | Up to **1** chess move |
| **Number** | `2` | 8 | Up to **2** chess moves |
| **Number** | `3` | 7 | Up to **3** chess moves |
| **Number** | `4` | 4 | Up to **4** chess moves |
| **Action** | `Skip` | 3 | Ends drawing player's turn immediately |
| **Action** | `Reverse` | 2 | Swaps White/Black ownership & ends turn |
| **Action** | `Draw Two (+2)` | 4 | Auto-revives up to 2 captured pieces & ends turn |
| **Action** | `Wild` | 3 | Manually revives 1 captured piece & ends turn |

When the Draw Pile becomes empty, the Discard Pile is automatically shuffled back into a fresh Draw Pile.

---

## 3. Number Card Rules

- **Movement Budget**: Sets the maximum number of legal chess moves you can make this turn.
- **Early Turn End**: You may end your turn before spending all remaining moves (unless your King is currently in check).
- **One Move Per Physical Piece**: Each physical piece on the board can move **at most once per turn** (marked with `✓`). Moving different pieces—including multiple separate Pawns—is allowed.
- **No Capture Bonus**: Capturing an opponent's piece consumes 1 move and grants no extra cards or moves.
- **Opening Restriction**: Each player identity's (**Player A** / **Player B**) very first Number Card allows at most **1 move**, even if a `2`, `3`, or `4` is drawn.

---

## 4. Action Card Rules

Action cards trigger immediately when drawn and consume the turn (no chess moves are granted):

- **Skip**: Forfeits the current turn immediately.
- **Reverse**: Swaps army ownership (`White ↔ Black`) between Player A and Player B, automatically rotating the chessboard to the next active army, and ends the turn.
- **Draw Two (`+2`)**: Revives up to **2** captured pieces belonging to the active player's army using deterministic priority:
  1. `Pawn → Knight → Bishop → Rook → Queen`
  2. Within the same piece type, **earliest captured first**.
  3. If no captured pieces can legally deploy, the card is discarded with no effect.
- **Wild**: Opens a selection modal to revive **1** eligible captured piece from your army. If none can deploy onto a valid empty home square, the card is discarded.

### Revival Placement & Restrictions

- **Pawns**: Return to their original file on the home pawn rank (`rank 2` for White, `rank 7` for Black). If occupied, the nearest open square on that rank is chosen. Revived Pawns **cannot** make a 2-square initial advance.
- **Knights**: `b1` / `g1` (White) or `b8` / `g8` (Black).
- **Bishops**: `c1` / `f1` (White) or `c8` / `f8` (Black).
- **Rooks**: `a1` / `h1` (White) or `a8` / `h8` (Black). Revived Rooks **cannot** participate in castling.
- **Queens**: `d1` (White) or `d8` (Black).
- **Promoted Pawns**: If a promoted Pawn is captured, it returns to the captured pool as a **Pawn**.

---

## 5. Check, Checkmate & Stalemate

- **Stop-Check Rule**: Delivering **check** immediately ends your turn and forfeits any remaining moves.
- **Starting a Turn in Check**:
  - Drawn **Action Cards** are automatically discarded and redrawn until a **Number Card** is drawn.
  - Your **first move** must resolve the check.
- **Checkmate**: Declared when an army is in check with no legal moves to escape—ending the match immediately and awarding victory to the opponent.
- **Stalemate**: Declared when an army is not in check and has no legal moves (or usable revival actions).
