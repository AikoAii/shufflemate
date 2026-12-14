import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrderedDeck } from './deck';
import {
  createInitialGameState,
  drawTurnCard,
  endTurnEarly,
  executeChessMove,
  getSelectableMovesForSquare,
  selectWildRevival,
} from './gameEngine';
import type { BoardState, Card, GameState, PieceInstance, Square } from '../types/game';

function emptyBoard(pieces: Partial<Record<Square, PieceInstance>>): BoardState {
  return {
    pieces,
    castling: { w: { k: true, q: true }, b: { k: true, q: true } },
    activeEnPassantTargets: [],
    pendingEnPassantTargets: [],
  };
}

function makePiece(
  id: string,
  color: 'w' | 'b',
  type: PieceInstance['type'],
  originalSquare: Square,
  opts: Partial<PieceInstance> = {}
): PieceInstance {
  return {
    id,
    color,
    type,
    originalSquare,
    hasMoved: false,
    isRevived: false,
    ...opts,
  };
}

function numCard(id: string, value: 1 | 2 | 3 | 4): Card {
  return { id, category: 'number', value, color: 'crimson' };
}

function actCard(id: string, kind: 'skip' | 'reverse' | 'draw_two' | 'wild'): Card {
  return { id, category: 'action', kind, color: kind === 'wild' ? 'obsidian' : 'cobalt' };
}

test('1. Deck contains exactly 40 cards with exact composition', () => {
  const deck = createOrderedDeck();
  assert.equal(deck.length, 40);

  const counts = {
    n1: 0,
    n2: 0,
    n3: 0,
    n4: 0,
    skip: 0,
    reverse: 0,
    draw_two: 0,
    wild: 0,
  };

  for (const c of deck) {
    if (c.category === 'number') {
      counts[`n${c.value}` as 'n1' | 'n2' | 'n3' | 'n4']++;
    } else {
      counts[c.kind]++;
    }
  }

  assert.deepEqual(counts, {
    n1: 9,
    n2: 8,
    n3: 7,
    n4: 4,
    skip: 3,
    reverse: 2,
    draw_two: 4,
    wild: 3,
  });
});

test('2. Opening restriction applies per player identity even after Action Card', () => {
  let state = createInitialGameState();
  // Force deck: Player A draws Reverse, Player B draws 3, Player A draws 4
  state = {
    ...state,
    drawPile: [actCard('a1', 'reverse'), numCard('n1', 3), numCard('n2', 4)],
  };

  // Player A draws Reverse -> swaps ownership (A=Black, B=White), A still openingRestricted
  state = drawTurnCard(state);
  assert.equal(state.activePlayer, 'B');
  assert.deepEqual(state.ownership, { A: 'b', B: 'w' });
  assert.equal(state.openingRestricted.A, true);
  assert.equal(state.openingRestricted.B, true);

  // Player B draws Number 3 -> restricted to 1 move
  state = drawTurnCard(state);
  assert.equal(state.remainingMoves, 1);
  assert.equal(state.openingRestricted.B, false);

  state = executeChessMove(state, 'e2', 'e4');
  assert.equal(state.activePlayer, 'A');

  // Player A draws Number 4 -> still restricted to 1 move because Reverse wasn't a Number card!
  state = drawTurnCard(state);
  assert.equal(state.remainingMoves, 1);
  assert.equal(state.openingRestricted.A, false);
});

test('3, 4, 5. Number 3 allows up to 3 different pieces, prevents moving same piece twice, and supports early end', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [numCard('n3', 3), numCard('n2', 2)],
  };

  state = drawTurnCard(state);
  assert.equal(state.remainingMoves, 3);

  // Move 1: e2 -> e4
  state = executeChessMove(state, 'e2', 'e4');
  assert.equal(state.remainingMoves, 2);
  assert.equal(state.activePlayer, 'A');

  // Same piece e4 cannot move again this turn
  assert.equal(getSelectableMovesForSquare(state, 'e4').length, 0);
  const blockedAttempt = executeChessMove(state, 'e4', 'e5');
  assert.equal(blockedAttempt.remainingMoves, 2);

  // Move 2: g1 -> f3 (different piece)
  state = executeChessMove(state, 'g1', 'f3');
  assert.equal(state.remainingMoves, 1);

  // Player may voluntarily use fewer moves (end early)
  state = endTurnEarly(state);
  assert.equal(state.activePlayer, 'B');
  assert.equal(state.phase, 'awaiting_draw');
});

test('6. Captures do not generate bonus cards or extra moves', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [numCard('n1', 1), numCard('n2', 2)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      d4: makePiece('wp', 'w', 'p', 'd2', { hasMoved: true }),
      e5: makePiece('bp', 'b', 'p', 'e7', { hasMoved: true }),
    }),
  };

  const initialDeckTotal = state.drawPile.length + state.discardPile.length;
  state = drawTurnCard(state);
  state = executeChessMove(state, 'd4', 'e5');

  assert.equal(state.captured.b.length, 1);
  assert.equal(state.activePlayer, 'B');
  assert.equal(state.drawPile.length + state.discardPile.length, initialDeckTotal);
});

test('7 & 8. Giving check immediately ends turn; checkmate ends match', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [numCard('n4', 4), numCard('n2', 2)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      d1: makePiece('wq', 'w', 'q', 'd1'),
      a2: makePiece('wp', 'w', 'p', 'a2'),
    }),
  };

  state = drawTurnCard(state);
  assert.equal(state.remainingMoves, 4);

  // Queen gives check d1 -> e2 (or e1 blocked, wait d1->h5 checks e8? No, h5-g6-f7-e8 is diagonal!)
  state = executeChessMove(state, 'd1', 'h5');
  // Stop-check rule: turn ends immediately, remaining 3 moves lost!
  assert.equal(state.activePlayer, 'B');
  assert.equal(state.remainingMoves, 0);
  assert.equal(state.inCheckArmy, 'b');

  // Now test Checkmate (Fool's mate setup)
  let mateState = createInitialGameState();
  mateState = {
    ...mateState,
    activePlayer: 'B',
    openingRestricted: { A: false, B: false },
    drawPile: [numCard('n3', 3)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      d1: makePiece('wq', 'w', 'q', 'd1'),
      d2: makePiece('wp0', 'w', 'p', 'd2'),
      e2: makePiece('wp1', 'w', 'p', 'e2'),
      f1: makePiece('wb', 'w', 'b', 'f1'),
      f3: makePiece('wp2', 'w', 'p', 'f2', { hasMoved: true }),
      g4: makePiece('wp3', 'w', 'p', 'g2', { hasMoved: true }),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      d8: makePiece('bq', 'b', 'q', 'd8'),
    }),
  };

  mateState = drawTurnCard(mateState);
  mateState = executeChessMove(mateState, 'd8', 'h4');
  assert.equal(mateState.phase, 'game_over');
  assert.equal(mateState.outcome.status, 'checkmate');
  if (mateState.outcome.status === 'checkmate') {
    assert.equal(mateState.outcome.winner, 'B');
  }
});

test('9. Player in check discards Action Cards until Number Card, and first move must resolve check', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [actCard('s1', 'skip'), actCard('r1', 'reverse'), numCard('n2', 2)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      a2: makePiece('wp', 'w', 'p', 'a2'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      e6: makePiece('br', 'b', 'r', 'a8', { hasMoved: true }),
    }),
  };

  // White King on e1 is in check from Black Rook on e6!
  state = drawTurnCard(state);
  // Skip and Reverse must be discarded; Number 2 drawn
  assert.equal(state.activePlayer, 'A');
  assert.equal(state.currentCard?.category, 'number');
  assert.equal(state.discardedOnDraw.length, 2);
  assert.equal(state.mustResolveCheckFirst, true);

  // Moving unrelated pawn a2->a3 is illegal while in check
  assert.equal(getSelectableMovesForSquare(state, 'a2').length, 0);

  // Moving King e1->d1 resolves check, leaving 1 move for pawn a2->a3!
  state = executeChessMove(state, 'e1', 'd1');
  assert.equal(state.activePlayer, 'A');
  assert.equal(state.remainingMoves, 1);
  assert.equal(state.mustResolveCheckFirst, false);

  state = executeChessMove(state, 'a2', 'a3');
  assert.equal(state.activePlayer, 'B');
});

test('10. Skip ends drawing player turn with no moves', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    drawPile: [actCard('s1', 'skip'), numCard('n1', 1)],
  };

  state = drawTurnCard(state);
  assert.equal(state.activePlayer, 'B');
  assert.equal(state.phase, 'awaiting_draw');
  assert.equal(state.discardPile.length, 1);
});

test('11. Reverse swaps army ownership and rotates board 180 degrees', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    drawPile: [actCard('r1', 'reverse'), numCard('n1', 1)],
  };

  assert.deepEqual(state.ownership, { A: 'w', B: 'b' });
  assert.equal(state.isBoardRotated, false);

  state = drawTurnCard(state);
  assert.deepEqual(state.ownership, { A: 'b', B: 'w' });
  assert.equal(state.isBoardRotated, true);
  assert.equal(state.activePlayer, 'B');
});

test('12, 14, 15. Draw Two revives up to 2 pieces by priority, skips occupied squares, and revives promoted pawn as pawn without 2-step', () => {
  let state = createInitialGameState();
  // Create board where c2 is occupied by another piece, e2 is empty, b1 is empty, g1 is occupied
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [actCard('d2', 'draw_two'), numCard('n1', 1)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      c2: makePiece('wb_blocker', 'w', 'b', 'c1', { hasMoved: true }),
      g1: makePiece('wn_blocker', 'w', 'n', 'g1'),
    }),
    captured: {
      w: [
        // Promoted pawn that was captured -> stored as 'p'
        { id: 'w-p-a2', color: 'w', type: 'p', originalSquare: 'a2', captureOrder: 1 },
        // Queen captured earlier than Knight, but Knight has higher priority than Queen!
        { id: 'w-q-d1', color: 'w', type: 'q', originalSquare: 'd1', captureOrder: 2 },
        { id: 'w-n-b1', color: 'w', type: 'n', originalSquare: 'b1', captureOrder: 3 },
      ],
      b: [],
    },
  };

  state = drawTurnCard(state);
  // Priority: Pawn (a2) first, then Knight (b1), NOT Queen!
  assert.equal(state.board.pieces.a2?.type, 'p');
  assert.equal(state.board.pieces.a2?.isRevived, true);
  assert.equal(state.board.pieces.b1?.type, 'n');
  assert.equal(state.board.pieces.b1?.isRevived, true);
  assert.equal(state.board.pieces.d1, undefined);
  assert.equal(state.captured.w.length, 1);

  // Verify revived pawn on a2 CANNOT move 2 squares to a4
  state = {
    ...state,
    activePlayer: 'A',
    phase: 'awaiting_draw',
    drawPile: [numCard('n1', 1)],
  };
  state = drawTurnCard(state);
  const pawnMoves = getSelectableMovesForSquare(state, 'a2').map((m) => m.to);
  assert.deepEqual(pawnMoves, ['a3']);
});

test('13. Wild allows manual selection of 1 eligible captured piece, or discards if none eligible', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    drawPile: [actCard('w1', 'wild'), numCard('n1', 1)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
    }),
    captured: {
      w: [
        { id: 'w-p-e2', color: 'w', type: 'p', originalSquare: 'e2', captureOrder: 1 },
        { id: 'w-q-d1', color: 'w', type: 'q', originalSquare: 'd1', captureOrder: 2 },
      ],
      b: [],
    },
  };

  state = drawTurnCard(state);
  assert.equal(state.phase, 'awaiting_wild_selection');
  assert.equal(state.wildOptions.length, 2);

  // Player manually picks the Queen
  state = selectWildRevival(state, 'w-q-d1');
  assert.equal(state.board.pieces.d1?.type, 'q');
  assert.equal(state.captured.w.length, 1);
  assert.equal(state.activePlayer, 'B');
});

test('15. Captured promoted Pawn is recorded as Pawn in captured tray', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [numCard('n2', 2), numCard('n2b', 2)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      a7: makePiece('w-p-a2', 'w', 'p', 'a2', { hasMoved: true }),
      b8: makePiece('b-r-h8', 'b', 'r', 'h8', { hasMoved: true }),
    }),
  };

  // White promotes a7 -> a8 to Queen
  state = drawTurnCard(state);
  state = executeChessMove(state, 'a7', 'a8', 'q');
  assert.equal(state.board.pieces.a8?.type, 'q');
  assert.equal(state.board.pieces.a8?.promotedFrom, 'p');
  // Promoted piece cannot move again in the same turn
  assert.equal(getSelectableMovesForSquare(state, 'a8').length, 0);

  state = endTurnEarly(state);
  // Black captures the promoted Queen on a8 with Rook on b8
  state = drawTurnCard(state);
  state = executeChessMove(state, 'b8', 'a8');
  assert.equal(state.captured.w.length, 1);
  assert.equal(state.captured.w[0].type, 'p');
});

test('16. Castling marks both King and Rook moved; En Passant lasts full opponent turn even after another move', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [numCard('n2', 2), numCard('n2b', 2)],
    board: emptyBoard({
      e1: makePiece('wk', 'w', 'k', 'e1'),
      h1: makePiece('wrh1', 'w', 'r', 'h1'),
      d2: makePiece('wp_d2', 'w', 'p', 'd2'),
      e8: makePiece('bk', 'b', 'k', 'e8'),
      a7: makePiece('bp_a7', 'b', 'p', 'a7'),
      e4: makePiece('bp_e4', 'b', 'p', 'e7', { hasMoved: true }),
    }),
  };

  // White Turn: Move 1 castles kingside (e1->g1, h1->f1); Move 2 pushes d2->d4 (creates EP on d3)
  state = drawTurnCard(state);
  state = executeChessMove(state, 'e1', 'g1');
  assert.equal(state.board.pieces.g1?.type, 'k');
  assert.equal(state.board.pieces.f1?.type, 'r');
  // Neither King nor Rook can move again this turn
  assert.equal(getSelectableMovesForSquare(state, 'g1').length, 0);
  assert.equal(getSelectableMovesForSquare(state, 'f1').length, 0);

  state = executeChessMove(state, 'd2', 'd4');
  assert.equal(state.activePlayer, 'B');
  assert.deepEqual(state.board.activeEnPassantTargets, ['d3']);

  // Black Turn: Move 1 moves a7->a6 (NOT en passant), Move 2 STILL can capture en passant e4xd3!
  state = drawTurnCard(state);
  state = executeChessMove(state, 'a7', 'a6');
  const epMoves = getSelectableMovesForSquare(state, 'e4').filter((m) => m.isEnPassant);
  assert.equal(epMoves.length, 1);
  assert.equal(epMoves[0].to, 'd3');

  state = executeChessMove(state, 'e4', 'd3');
  assert.equal(state.board.pieces.d4, undefined);
  assert.equal(state.captured.w.length, 1);
});

test('17. Discard pile recycles into draw pile when draw pile is empty', () => {
  let state = createInitialGameState();
  state = {
    ...state,
    openingRestricted: { A: false, B: false },
    drawPile: [],
    discardPile: [numCard('recycled-2', 2)],
  };

  state = drawTurnCard(state);
  assert.equal(state.currentCard?.id, 'recycled-2');
  assert.equal(state.remainingMoves, 2);
});

test('18. Restart creates completely fresh initial state', () => {
  const fresh = createInitialGameState();
  assert.equal(fresh.turnNumber, 1);
  assert.equal(fresh.activePlayer, 'A');
  assert.deepEqual(fresh.ownership, { A: 'w', B: 'b' });
  assert.deepEqual(fresh.openingRestricted, { A: true, B: true });
  assert.equal(fresh.drawPile.length, 40);
  assert.equal(fresh.discardPile.length, 0);
  assert.equal(Object.keys(fresh.board.pieces).length, 32);
  assert.equal(fresh.captured.w.length, 0);
  assert.equal(fresh.captured.b.length, 0);
});
