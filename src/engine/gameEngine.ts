import type {
  ActionNotice,
  ArmyColor,
  GameState,
  MoveRecord,
  PlayerId,
  PromotablePieceType,
  Square,
} from '../types/game';
import {
  advanceEnPassantOnTurnEnd,
  applyChessMoveToBoard,
  createInitialBoardState,
  getLegalMovesForArmy,
  getLegalMovesForSquare,
  isArmyInCheck,
} from './chessAdapter';
import { createShuffledDeck, drawFromPiles } from './deck';
import {
  applyRevivalsToBoard,
  getWildRevivalOptions,
  planDrawTwoRevivals,
} from './revivalEngine';

let noticeSeq = 1;
let historySeq = 1;

function nextNoticeId(): string {
  return `notice-${noticeSeq++}`;
}

function nextHistoryId(): string {
  return `hist-${historySeq++}`;
}

export function getOpponentPlayer(player: PlayerId): PlayerId {
  return player === 'A' ? 'B' : 'A';
}

export function getOpponentArmy(army: ArmyColor): ArmyColor {
  return army === 'w' ? 'b' : 'w';
}

export function createInitialGameState(rng: () => number = Math.random): GameState {
  const drawPile = createShuffledDeck(rng);
  const board = createInitialBoardState();

  return {
    turnNumber: 1,
    activePlayer: 'A',
    ownership: { A: 'w', B: 'b' },
    openingRestricted: { A: true, B: true },
    phase: 'awaiting_draw',

    board,
    captured: { w: [], b: [] },
    nextCaptureOrder: 1,

    drawPile,
    discardPile: [],
    currentCard: null,
    discardedOnDraw: [],

    remainingMoves: 0,
    maxMovesThisTurn: 0,
    movedPieceIdsThisTurn: [],
    mustResolveCheckFirst: false,

    isBoardRotated: false,
    lastMoveHighlight: null,
    lastRevivedSquares: [],

    wildOptions: [],
    outcome: { status: 'ongoing' },
    inCheckArmy: null,
    notice: {
      id: nextNoticeId(),
      tone: 'info',
      event: { kind: 'match_started' },
    },
    history: [],
  };
}

/**
 * Evaluates whether the incoming active player is already in checkmate or stalemate
 * before or after drawing.
 */
function checkStartOfTurnTerminalState(state: GameState): GameState {
  const activeArmy = state.ownership[state.activePlayer];
  const inCheck = isArmyInCheck(state.board, activeArmy);
  const legalMoves = getLegalMovesForArmy(state.board, activeArmy, []);

  if (inCheck && legalMoves.length === 0) {
    const winner = getOpponentPlayer(state.activePlayer);
    const winningArmy = state.ownership[winner];
    return {
      ...state,
      phase: 'game_over',
      remainingMoves: 0,
      maxMovesThisTurn: 0,
      mustResolveCheckFirst: false,
      inCheckArmy: activeArmy,
      outcome: {
        status: 'checkmate',
        winner,
        winningArmy,
      },
      notice: {
        id: nextNoticeId(),
        tone: 'checkmate',
        event: { kind: 'checkmate_no_escape', army: activeArmy },
      },
    };
  }

  if (!inCheck && legalMoves.length === 0) {
    const wildTargets = getWildRevivalOptions(
      activeArmy,
      state.captured[activeArmy],
      state.board
    );
    const drawTwoTargets = planDrawTwoRevivals(
      activeArmy,
      state.captured[activeArmy],
      state.board
    );

    if (wildTargets.length === 0 && drawTwoTargets.length === 0) {
      return {
        ...state,
        phase: 'game_over',
        remainingMoves: 0,
        maxMovesThisTurn: 0,
        mustResolveCheckFirst: false,
        inCheckArmy: null,
        outcome: { status: 'stalemate' },
        notice: {
          id: nextNoticeId(),
          tone: 'info',
          event: { kind: 'stalemate' },
        },
      };
    }
  }

  return {
    ...state,
    inCheckArmy: inCheck ? activeArmy : null,
    mustResolveCheckFirst: inCheck,
  };
}

function advanceToNextTurn(
  state: GameState,
  notice: ActionNotice | null,
  extraHistory: MoveRecord[] = [],
  overrides: Partial<GameState> = {},
  clearCurrentCard = true
): GameState {
  const nextPlayer = getOpponentPlayer(state.activePlayer);
  const nextBoard = advanceEnPassantOnTurnEnd(state.board);
  const nextArmy = (overrides.ownership ?? state.ownership)[nextPlayer];
  const nextInCheck = isArmyInCheck(nextBoard, nextArmy);

  const nextState: GameState = {
    ...state,
    ...overrides,
    turnNumber: state.turnNumber + 1,
    activePlayer: nextPlayer,
    phase: 'awaiting_draw',
    board: nextBoard,
    currentCard: clearCurrentCard ? null : (overrides.currentCard ?? state.currentCard),
    remainingMoves: 0,
    maxMovesThisTurn: 0,
    movedPieceIdsThisTurn: [],
    wildOptions: [],
    inCheckArmy: nextInCheck ? nextArmy : null,
    mustResolveCheckFirst: nextInCheck,
    notice,
    history: [...state.history, ...extraHistory],
  };

  return checkStartOfTurnTerminalState(nextState);
}

/**
 * Draws a card at the start of the active player's turn and resolves it immediately.
 */
export function drawTurnCard(
  inputState: GameState,
  rng: () => number = Math.random
): GameState {
  if (inputState.phase !== 'awaiting_draw' || inputState.outcome.status !== 'ongoing') {
    return inputState;
  }

  const stateAfterCheckEval = checkStartOfTurnTerminalState(inputState);
  if (stateAfterCheckEval.phase === 'game_over') {
    return stateAfterCheckEval;
  }

  const player = stateAfterCheckEval.activePlayer;
  const army = stateAfterCheckEval.ownership[player];
  const inCheck = isArmyInCheck(stateAfterCheckEval.board, army);

  let drawPile = [...stateAfterCheckEval.drawPile];
  let discardPile = [...stateAfterCheckEval.discardPile];
  const discardedThisStep: typeof drawPile = [];
  const addedHistory: MoveRecord[] = [];
  let recycledDeck = false;

  const maxAttempts = drawPile.length + discardPile.length + 5;
  let attempts = 0;

  while (attempts < maxAttempts) {
    attempts++;
    const drawResult = drawFromPiles(drawPile, discardPile, rng);
    drawPile = drawResult.drawPile;
    discardPile = drawResult.discardPile;
    if (drawResult.recycled) {
      recycledDeck = true;
    }

    const card = drawResult.card;
    if (!card) {
      return {
        ...stateAfterCheckEval,
        drawPile,
        discardPile,
        notice: {
          id: nextNoticeId(),
          tone: 'error',
          event: { kind: 'deck_empty' },
        },
      };
    }

    if (inCheck && card.category === 'action') {
      discardPile.push(card);
      discardedThisStep.push(card);
      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        event: { kind: 'card_discarded_in_check', card },
      });
      continue;
    }

    if (card.category === 'number') {
      const wasRestricted = stateAfterCheckEval.openingRestricted[player];
      const allowedMoves = wasRestricted ? 1 : card.value;

      discardPile.push(card);

      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        event: {
          kind: 'card_number',
          value: card.value,
          restricted: wasRestricted,
          allowedMoves,
        },
      });

      const legalMoves = getLegalMovesForArmy(stateAfterCheckEval.board, army, []);
      if (legalMoves.length === 0) {
        const endNotice: ActionNotice = {
          id: nextNoticeId(),
          tone: 'info',
          event: { kind: 'no_legal_moves_turn_pass', player, value: card.value },
        };
        return advanceToNextTurn(
          {
            ...stateAfterCheckEval,
            drawPile,
            discardPile,
            currentCard: card,
            discardedOnDraw: discardedThisStep,
            openingRestricted: { ...stateAfterCheckEval.openingRestricted, [player]: false },
            lastRevivedSquares: [],
          },
          endNotice,
          addedHistory,
          {},
          false
        );
      }

      return {
        ...stateAfterCheckEval,
        phase: 'moving_pieces',
        drawPile,
        discardPile,
        currentCard: card,
        discardedOnDraw: discardedThisStep,
        openingRestricted: {
          ...stateAfterCheckEval.openingRestricted,
          [player]: false,
        },
        remainingMoves: allowedMoves,
        maxMovesThisTurn: allowedMoves,
        movedPieceIdsThisTurn: [],
        mustResolveCheckFirst: inCheck,
        lastRevivedSquares: [],
        notice: {
          id: nextNoticeId(),
          tone: inCheck ? 'check' : 'info',
          event: {
            kind: 'number_drawn',
            player,
            value: card.value,
            allowedMoves,
            restricted: wasRestricted,
            inCheck,
            discardedCount: discardedThisStep.length,
            recycled: recycledDeck,
          },
        },
        history: [...stateAfterCheckEval.history, ...addedHistory],
      };
    }

    if (card.kind === 'skip') {
      discardPile.push(card);
      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        event: { kind: 'card_skip' },
      });

      const skipNotice: ActionNotice = {
        id: nextNoticeId(),
        tone: 'skip',
        event: { kind: 'skip', player },
      };

      return advanceToNextTurn(
        {
          ...stateAfterCheckEval,
          drawPile,
          discardPile,
          currentCard: card,
          discardedOnDraw: discardedThisStep,
          lastRevivedSquares: [],
        },
        skipNotice,
        addedHistory,
        {},
        false
      );
    }

    if (card.kind === 'reverse') {
      discardPile.push(card);
      const nextOwnership: Record<PlayerId, ArmyColor> = {
        A: stateAfterCheckEval.ownership.B,
        B: stateAfterCheckEval.ownership.A,
      };
      const nextRotated = !stateAfterCheckEval.isBoardRotated;

      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        event: {
          kind: 'card_reverse',
          armyA: nextOwnership.A,
          armyB: nextOwnership.B,
        },
      });

      const reverseNotice: ActionNotice = {
        id: nextNoticeId(),
        tone: 'reverse',
        event: {
          kind: 'reverse',
          armyA: nextOwnership.A,
          armyB: nextOwnership.B,
        },
      };

      return advanceToNextTurn(
        {
          ...stateAfterCheckEval,
          drawPile,
          discardPile,
          currentCard: card,
          discardedOnDraw: discardedThisStep,
          lastRevivedSquares: [],
        },
        reverseNotice,
        addedHistory,
        {
          ownership: nextOwnership,
          isBoardRotated: nextRotated,
        },
        false
      );
    }

    if (card.kind === 'draw_two') {
      const revivals = planDrawTwoRevivals(
        army,
        stateAfterCheckEval.captured[army],
        stateAfterCheckEval.board
      );

      if (revivals.length === 0) {
        discardPile.push(card);
        discardedThisStep.push(card);
        addedHistory.push({
          id: nextHistoryId(),
          turnNumber: stateAfterCheckEval.turnNumber,
          player,
          army,
          type: 'card',
          event: { kind: 'card_draw_two_empty' },
        });
        continue;
      }

      discardPile.push(card);
      const { board: revivedBoard, captured: nextCaptured } = applyRevivalsToBoard(
        stateAfterCheckEval.board,
        stateAfterCheckEval.captured,
        army,
        revivals
      );

      const revivalItems = revivals.map((r) => ({
        pieceType: r.capturedPiece.type,
        square: r.targetSquare,
      }));

      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'revive',
        event: { kind: 'card_draw_two_revive', revivals: revivalItems },
      });

      const oppArmy = getOpponentArmy(army);
      const oppInCheck = isArmyInCheck(revivedBoard, oppArmy);

      const reviveNotice: ActionNotice = {
        id: nextNoticeId(),
        tone: 'revive',
        event: {
          kind: 'draw_two',
          revivals: revivalItems,
          oppInCheckArmy: oppInCheck ? oppArmy : null,
        },
      };

      return advanceToNextTurn(
        {
          ...stateAfterCheckEval,
          drawPile,
          discardPile,
          currentCard: card,
          discardedOnDraw: discardedThisStep,
          board: revivedBoard,
          captured: nextCaptured,
          lastRevivedSquares: revivals.map((r) => r.targetSquare),
        },
        reviveNotice,
        addedHistory,
        {},
        false
      );
    }

    if (card.kind === 'wild') {
      const options = getWildRevivalOptions(
        army,
        stateAfterCheckEval.captured[army],
        stateAfterCheckEval.board
      );

      if (options.length === 0) {
        discardPile.push(card);
        discardedThisStep.push(card);
        addedHistory.push({
          id: nextHistoryId(),
          turnNumber: stateAfterCheckEval.turnNumber,
          player,
          army,
          type: 'card',
          event: { kind: 'card_wild_empty' },
        });
        continue;
      }

      discardPile.push(card);
      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        event: { kind: 'card_wild_prompt' },
      });

      return {
        ...stateAfterCheckEval,
        phase: 'awaiting_wild_selection',
        drawPile,
        discardPile,
        currentCard: card,
        discardedOnDraw: discardedThisStep,
        wildOptions: options,
        lastRevivedSquares: [],
        notice: {
          id: nextNoticeId(),
          tone: 'revive',
          event: { kind: 'wild_prompt', army },
        },
        history: [...stateAfterCheckEval.history, ...addedHistory],
      };
    }
  }

  return stateAfterCheckEval;
}

/**
 * Resolves the player's manual selection for a Wild card revival.
 */
export function selectWildRevival(state: GameState, capturedPieceId: string): GameState {
  if (state.phase !== 'awaiting_wild_selection') {
    return state;
  }

  const chosen = state.wildOptions.find((opt) => opt.capturedPiece.id === capturedPieceId);
  if (!chosen) {
    return state;
  }

  const player = state.activePlayer;
  const army = state.ownership[player];

  const { board: revivedBoard, captured: nextCaptured } = applyRevivalsToBoard(
    state.board,
    state.captured,
    army,
    [
      {
        capturedPiece: chosen.capturedPiece,
        targetSquare: chosen.targetSquare,
        revivedPiece: {
          id: chosen.capturedPiece.id,
          color: army,
          type: chosen.capturedPiece.type,
          originalSquare: chosen.capturedPiece.originalSquare,
          hasMoved: true,
          isRevived: true,
        },
      },
    ]
  );

  const oppArmy = getOpponentArmy(army);
  const oppInCheck = isArmyInCheck(revivedBoard, oppArmy);

  const reviveRecord: MoveRecord = {
    id: nextHistoryId(),
    turnNumber: state.turnNumber,
    player,
    army,
    type: 'revive',
    event: {
      kind: 'card_wild_revive',
      pieceType: chosen.capturedPiece.type,
      square: chosen.targetSquare,
    },
  };

  const notice: ActionNotice = {
    id: nextNoticeId(),
    tone: 'revive',
    event: {
      kind: 'wild_done',
      pieceType: chosen.capturedPiece.type,
      square: chosen.targetSquare,
      oppInCheckArmy: oppInCheck ? oppArmy : null,
    },
  };

  return advanceToNextTurn(
    {
      ...state,
      board: revivedBoard,
      captured: nextCaptured,
      lastRevivedSquares: [chosen.targetSquare],
    },
    notice,
    [reviveRecord],
    {},
    false
  );
}

/**
 * Executes a legal chess move for the active player during 'moving_pieces' phase.
 */
export function executeChessMove(
  state: GameState,
  from: Square,
  to: Square,
  promotion?: PromotablePieceType
): GameState {
  if (state.phase !== 'moving_pieces' || state.remainingMoves <= 0) {
    return state;
  }

  const player = state.activePlayer;
  const army = state.ownership[player];
  const movingPiece = state.board.pieces[from];

  if (!movingPiece || movingPiece.color !== army) {
    return {
      ...state,
      notice: {
        id: nextNoticeId(),
        tone: 'error',
        event: { kind: 'invalid_piece_army', army },
      },
    };
  }

  if (state.movedPieceIdsThisTurn.includes(movingPiece.id)) {
    return {
      ...state,
      notice: {
        id: nextNoticeId(),
        tone: 'warning',
        event: { kind: 'piece_already_moved' },
      },
    };
  }

  const squareMoves = getLegalMovesForSquare(
    state.board,
    army,
    from,
    state.movedPieceIdsThisTurn
  );

  const chosenMove = squareMoves.find(
    (m) => m.to === to && (m.promotion ? m.promotion === (promotion ?? 'q') : !promotion)
  );

  if (!chosenMove) {
    return {
      ...state,
      notice: {
        id: nextNoticeId(),
        tone: 'warning',
        event: { kind: 'illegal_move', mustResolveCheck: state.mustResolveCheckFirst },
      },
    };
  }

  const applied = applyChessMoveToBoard(state.board, chosenMove, state.nextCaptureOrder);
  const nextMovedIds = [...state.movedPieceIdsThisTurn, ...applied.movedPieceIds];
  const nextCaptured = { ...state.captured };

  if (applied.capturedPiece) {
    const capColor = applied.capturedPiece.color;
    nextCaptured[capColor] = [...nextCaptured[capColor], applied.capturedPiece];
  }

  const nextRemaining = state.remainingMoves - 1;
  const oppArmy = getOpponentArmy(army);
  const gaveCheck = isArmyInCheck(applied.board, oppArmy);
  const stillInCheck = isArmyInCheck(applied.board, army);

  const moveRecord: MoveRecord = {
    id: nextHistoryId(),
    turnNumber: state.turnNumber,
    player,
    army,
    type: 'move',
    san: chosenMove.san,
    event: {
      kind: 'move',
      san: chosenMove.san,
      capturedType: applied.capturedPiece?.type,
      gaveCheck,
    },
  };

  const baseUpdated: GameState = {
    ...state,
    board: applied.board,
    captured: nextCaptured,
    nextCaptureOrder: applied.nextCaptureOrder,
    remainingMoves: nextRemaining,
    movedPieceIdsThisTurn: nextMovedIds,
    mustResolveCheckFirst: stillInCheck,
    lastMoveHighlight: {
      from: chosenMove.from,
      to: chosenMove.to,
      isCapture: Boolean(applied.capturedPiece),
    },
    lastRevivedSquares: [],
  };

  // Stop-Check Rule: Giving check immediately ends the turn (or ends game on checkmate)
  if (gaveCheck) {
    const oppMoves = getLegalMovesForArmy(applied.board, oppArmy, []);
    if (oppMoves.length === 0) {
      return {
        ...baseUpdated,
        phase: 'game_over',
        remainingMoves: 0,
        maxMovesThisTurn: 0,
        mustResolveCheckFirst: false,
        inCheckArmy: oppArmy,
        outcome: {
          status: 'checkmate',
          winner: player,
          winningArmy: army,
        },
        notice: {
          id: nextNoticeId(),
          tone: 'checkmate',
          event: { kind: 'checkmate_move', san: chosenMove.san, winner: player },
        },
        history: [...state.history, moveRecord],
      };
    }

    const checkNotice: ActionNotice = {
      id: nextNoticeId(),
      tone: 'check',
      event: { kind: 'stop_check', san: chosenMove.san, oppArmy },
    };

    return advanceToNextTurn(
      { ...baseUpdated, remainingMoves: 0 },
      checkNotice,
      [moveRecord]
    );
  }

  // If budget exhausted, end turn
  if (nextRemaining <= 0) {
    const nextPlayer = getOpponentPlayer(player);
    const turnDoneNotice: ActionNotice = {
      id: nextNoticeId(),
      tone: 'info',
      event: { kind: 'turn_finished', player, nextPlayer },
    };
    return advanceToNextTurn(baseUpdated, turnDoneNotice, [moveRecord]);
  }

  // Check if any remaining unmoved piece still has legal moves
  const furtherMoves = getLegalMovesForArmy(applied.board, army, nextMovedIds);
  if (furtherMoves.length === 0) {
    const noMovesNotice: ActionNotice = {
      id: nextNoticeId(),
      tone: 'info',
      event: { kind: 'no_further_moves' },
    };
    return advanceToNextTurn(
      { ...baseUpdated, remainingMoves: 0 },
      noMovesNotice,
      [moveRecord]
    );
  }

  return {
    ...baseUpdated,
    inCheckArmy: stillInCheck ? army : null,
    notice: {
      id: nextNoticeId(),
      tone: 'info',
      event: { kind: 'move_success', san: chosenMove.san, remaining: nextRemaining },
    },
    history: [...state.history, moveRecord],
  };
}

/**
 * Allows a player to voluntarily use fewer moves than their Number Card grants,
 * provided they are NOT currently required to resolve an active check.
 */
export function endTurnEarly(state: GameState): GameState {
  if (state.phase !== 'moving_pieces') {
    return state;
  }

  if (state.mustResolveCheckFirst) {
    return {
      ...state,
      notice: {
        id: nextNoticeId(),
        tone: 'warning',
        event: { kind: 'cannot_end_in_check' },
      },
    };
  }

  const player = state.activePlayer;
  const army = state.ownership[player];
  const usedMoves = state.maxMovesThisTurn - state.remainingMoves;

  const endRecord: MoveRecord = {
    id: nextHistoryId(),
    turnNumber: state.turnNumber,
    player,
    army,
    type: 'system',
    event: { kind: 'end_early', used: usedMoves, max: state.maxMovesThisTurn },
  };

  return advanceToNextTurn(
    state,
    {
      id: nextNoticeId(),
      tone: 'info',
      event: { kind: 'ended_early', player, remaining: state.remainingMoves },
    },
    [endRecord]
  );
}

/**
 * Helper for UI: returns legal moves for a specific square if the piece can move this turn.
 */
export function getSelectableMovesForSquare(state: GameState, square: Square) {
  if (state.phase !== 'moving_pieces' || state.remainingMoves <= 0) {
    return [];
  }
  const army = state.ownership[state.activePlayer];
  const piece = state.board.pieces[square];
  if (!piece || piece.color !== army) {
    return [];
  }
  if (state.movedPieceIdsThisTurn.includes(piece.id)) {
    return [];
  }
  return getLegalMovesForSquare(state.board, army, square, state.movedPieceIdsThisTurn);
}

/**
 * Checks whether a pawn move requires promotion selection UI.
 */
export function requiresPromotionChoice(
  state: GameState,
  from: Square,
  to: Square
): boolean {
  const moves = getSelectableMovesForSquare(state, from).filter((m) => m.to === to);
  return moves.some((m) => Boolean(m.promotion));
}
