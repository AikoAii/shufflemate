import type {
  ActionNotice,
  ArmyColor,
  Card,
  GameState,
  LegalChessMove,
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

export function getArmyLabelId(army: ArmyColor): string {
  return army === 'w' ? 'Putih' : 'Hitam';
}

export function getPlayerLabelId(player: PlayerId): string {
  return player === 'A' ? 'Pemain A' : 'Pemain B';
}

export function getPieceNameId(type: string): string {
  switch (type) {
    case 'p':
      return 'Pion';
    case 'n':
      return 'Kuda';
    case 'b':
      return 'Gajah';
    case 'r':
      return 'Benteng';
    case 'q':
      return 'Menteri';
    case 'k':
      return 'Raja';
    default:
      return 'Bidak';
  }
}

export function getCardLabelId(card: Card): string {
  if (card.category === 'number') {
    return `Angka ${card.value}`;
  }
  switch (card.kind) {
    case 'skip':
      return 'Lewati (Skip)';
    case 'reverse':
      return 'Tukar Pasukan (Reverse)';
    case 'draw_two':
      return 'Tarik Dua (+2)';
    case 'wild':
      return 'Bebas (Wild)';
  }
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
      kind: 'info',
      title: 'Pertandingan Dimulai',
      detail: 'Pemain A (Putih) menarik kartu pertama. Pembatasan pembuka aktif (maks. 1 langkah).',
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
      inCheckArmy: activeArmy,
      outcome: {
        status: 'checkmate',
        winner,
        winningArmy,
        reason: `${getPlayerLabelId(winner)} (${getArmyLabelId(winningArmy)}) menang dengan Skakmat!`,
      },
      notice: {
        id: nextNoticeId(),
        kind: 'checkmate',
        title: 'Skakmat!',
        detail: `${getArmyLabelId(activeArmy)} tidak memiliki langkah sah untuk keluar dari skak.`,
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
        inCheckArmy: null,
        outcome: {
          status: 'stalemate',
          reason: 'Remis (Stalemate): Tidak ada langkah catur maupun kebangkitan bidak yang sah.',
        },
        notice: {
          id: nextNoticeId(),
          kind: 'info',
          title: 'Permainan Seri (Stalemate)',
          detail: 'Tidak ada langkah sah maupun aksi kebangkitan bidak yang tersedia.',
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
  overrides: Partial<GameState> = {}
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
 * Draws a card at the start of the active player's turn and resolves it immediately:
 * - If player is in check: Action Cards are discarded and redrawn until a Number Card is drawn.
 * - If an Action Card cannot resolve (Draw Two / Wild with no valid targets): discarded and redrawn.
 * - Opening restriction: First Number Card for each player caps moves at 1.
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
  const discardedThisStep: Card[] = [];
  const addedHistory: MoveRecord[] = [];
  let recycledDeck = false;

  // Guard against infinite loop in pathological test decks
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
      // No cards anywhere (only happens if deck was mocked empty)
      return {
        ...stateAfterCheckEval,
        drawPile,
        discardPile,
        notice: {
          id: nextNoticeId(),
          kind: 'error',
          title: 'Tumpukan Kartu Kosong',
          detail: 'Tidak ada kartu tersisa untuk ditarik.',
        },
      };
    }

    // Rule: While in check, Action Cards are unusable — discard & redraw until a Number Card is drawn
    if (inCheck && card.category === 'action') {
      discardPile.push(card);
      discardedThisStep.push(card);
      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        summary: `Menarik ${getCardLabelId(card)} saat skak — dibuang otomatis.`,
      });
      continue;
    }

    if (card.category === 'number') {
      const wasRestricted = stateAfterCheckEval.openingRestricted[player];
      const allowedMoves = wasRestricted ? 1 : card.value;

      // Move card immediately to discard pile as per rules ("resolved and placed in discard pile")
      discardPile.push(card);

      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        summary: wasRestricted
          ? `Menarik Angka ${card.value} (Pembatasan pembuka: maks. 1 gerakan).`
          : `Menarik Angka ${card.value} (Maks. ${allowedMoves} gerakan).`,
      });

      const legalMoves = getLegalMovesForArmy(stateAfterCheckEval.board, army, []);
      if (legalMoves.length === 0) {
        // No legal moves available -> turn ends immediately
        const endNotice: ActionNotice = {
          id: nextNoticeId(),
          kind: 'info',
          title: `${getPlayerLabelId(player)} tidak memiliki langkah sah`,
          detail: `Kartu Angka ${card.value} tidak dapat dimainkan. Giliran berpindah.`,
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
          addedHistory
        );
      }

      const detailParts: string[] = [];
      if (wasRestricted) {
        detailParts.push(`Pembatasan pembuka: hanya 1 langkah diizinkan meski kartu bernilai ${card.value}.`);
      } else {
        detailParts.push(`Anda dapat menggerakkan hingga ${allowedMoves} bidak berbeda.`);
      }
      if (inCheck) {
        detailParts.push('Raja dalam skak — langkah pertama wajib menghilangkan skak.');
      }
      if (discardedThisStep.length > 0) {
        detailParts.push(`${discardedThisStep.length} kartu aksi dilewati karena kondisi skak.`);
      }
      if (recycledDeck) {
        detailParts.push('Kartu terbuang dikocok ulang ke tumpukan.');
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
          kind: inCheck ? 'check' : 'info',
          title: inCheck
            ? `Skak! ${getCardLabelId(card)}`
            : `${getPlayerLabelId(player)} menarik ${getCardLabelId(card)}`,
          detail: detailParts.join(' '),
        },
        history: [...stateAfterCheckEval.history, ...addedHistory],
      };
    }

    // Action Cards (only reachable when NOT in check)
    if (card.kind === 'skip') {
      discardPile.push(card);
      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'card',
        summary: `Menarik Lewati (Skip) — giliran ${getPlayerLabelId(player)} berakhir.`,
      });

      const skipNotice: ActionNotice = {
        id: nextNoticeId(),
        kind: 'skip',
        title: `${getPlayerLabelId(player)} terkena Skip!`,
        detail: 'Tidak ada bidak yang boleh bergerak. Giliran langsung berpindah ke lawan.',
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
        addedHistory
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
        summary: `Menarik Reverse! Pemain A kini mengendalikan ${getArmyLabelId(
          nextOwnership.A
        )}, Pemain B mengendalikan ${getArmyLabelId(nextOwnership.B)}.`,
      });

      const reverseNotice: ActionNotice = {
        id: nextNoticeId(),
        kind: 'reverse',
        title: 'Tukar Pasukan (Reverse)!',
        detail: `Kepemilikan pasukan bertukar: Pemain A (${getArmyLabelId(
          nextOwnership.A
        )}) · Pemain B (${getArmyLabelId(nextOwnership.B)}). Papan diputar 180°.`,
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
        }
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
          summary: `Menarik Tarik Dua (+2) tetapi tidak ada bidak yang dapat dibangkitkan — dibuang.`,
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
      const revivedSummary = revivals
        .map((r) => `${getPieceNameId(r.capturedPiece.type)} di ${r.targetSquare}`)
        .join(' dan ');

      addedHistory.push({
        id: nextHistoryId(),
        turnNumber: stateAfterCheckEval.turnNumber,
        player,
        army,
        type: 'revive',
        summary: `Tarik Dua (+2) membangkitkan ${revivedSummary}.`,
      });

      const oppArmy = getOpponentArmy(army);
      const oppInCheck = isArmyInCheck(revivedBoard, oppArmy);

      const reviveNotice: ActionNotice = {
        id: nextNoticeId(),
        kind: 'revive',
        title: `Tarik Dua (+2): ${revivals.length} Bidak Bangkit`,
        detail: `${revivedSummary} kembali ke medan perang.${
          oppInCheck ? ` Raja ${getArmyLabelId(oppArmy)} terkena Skak!` : ''
        }`,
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
        addedHistory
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
          summary: `Menarik Kartu Bebas (Wild) tetapi tidak ada target kebangkitan yang sah — dibuang.`,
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
        summary: `Menarik Kartu Bebas (Wild) — memilih 1 bidak untuk dibangkitkan.`,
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
          kind: 'revive',
          title: 'Kartu Bebas (Wild)',
          detail: `Pilih satu bidak ${getArmyLabelId(army)} yang tertangkap untuk dibangkitkan ke petak asalnya.`,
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
  const pieceLabel = getPieceNameId(chosen.capturedPiece.type);

  const reviveRecord: MoveRecord = {
    id: nextHistoryId(),
    turnNumber: state.turnNumber,
    player,
    army,
    type: 'revive',
    summary: `Wild membangkitkan ${pieceLabel} ke petak ${chosen.targetSquare}.`,
  };

  const notice: ActionNotice = {
    id: nextNoticeId(),
    kind: 'revive',
    title: `${pieceLabel} Bangkit di ${chosen.targetSquare}`,
    detail: `Efek Kartu Bebas selesai. Giliran berpindah ke lawan.${
      oppInCheck ? ` Raja ${getArmyLabelId(oppArmy)} terkena Skak!` : ''
    }`,
  };

  return advanceToNextTurn(
    {
      ...state,
      board: revivedBoard,
      captured: nextCaptured,
      lastRevivedSquares: [chosen.targetSquare],
    },
    notice,
    [reviveRecord]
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
        kind: 'error',
        title: 'Bidak Tidak Sah',
        detail: `Pilih bidak ${getArmyLabelId(army)} milik Anda.`,
      },
    };
  }

  if (state.movedPieceIdsThisTurn.includes(movingPiece.id)) {
    return {
      ...state,
      notice: {
        id: nextNoticeId(),
        kind: 'warning',
        title: 'Bidak Sudah Bergerak',
        detail: 'Setiap bidak hanya boleh bergerak satu kali dalam satu giliran.',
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
        kind: 'warning',
        title: 'Langkah Tidak Sah',
        detail: state.mustResolveCheckFirst
          ? 'Raja sedang skak — langkah harus menyelamatkan Raja.'
          : 'Petak tujuan bukan langkah catur yang sah.',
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
    summary: `${chosenMove.san}${
      applied.capturedPiece ? ` (menangkap ${getPieceNameId(applied.capturedPiece.type)})` : ''
    }${gaveCheck ? ' — Skak!' : ''}`,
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
        inCheckArmy: oppArmy,
        outcome: {
          status: 'checkmate',
          winner: player,
          winningArmy: army,
          reason: `${getPlayerLabelId(player)} (${getArmyLabelId(army)}) menang dengan Skakmat!`,
        },
        notice: {
          id: nextNoticeId(),
          kind: 'checkmate',
          title: 'Skakmat!',
          detail: `${chosenMove.san} mengakhiri pertandingan. ${getPlayerLabelId(player)} menang!`,
        },
        history: [...state.history, moveRecord],
      };
    }

    const checkNotice: ActionNotice = {
      id: nextNoticeId(),
      kind: 'check',
      title: 'Skak! Giliran Berakhir',
      detail: `${chosenMove.san} menempatkan Raja ${getArmyLabelId(oppArmy)} dalam skak. Sisa gerakan hangus.`,
    };

    return advanceToNextTurn(
      { ...baseUpdated, remainingMoves: 0 },
      checkNotice,
      [moveRecord]
    );
  }

  // If budget exhausted, end turn
  if (nextRemaining <= 0) {
    const turnDoneNotice: ActionNotice = {
      id: nextNoticeId(),
      kind: 'info',
      title: `Giliran ${getPlayerLabelId(player)} Selesai`,
      detail: `Giliran berpindah ke ${getPlayerLabelId(getOpponentPlayer(player))}.`,
    };
    return advanceToNextTurn(baseUpdated, turnDoneNotice, [moveRecord]);
  }

  // Check if any remaining unmoved piece still has legal moves
  const furtherMoves = getLegalMovesForArmy(applied.board, army, nextMovedIds);
  if (furtherMoves.length === 0) {
    const noMovesNotice: ActionNotice = {
      id: nextNoticeId(),
      kind: 'info',
      title: 'Tidak Ada Gerakan Lanjutan',
      detail: 'Semua bidak lain tidak memiliki langkah sah. Giliran berpindah.',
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
      kind: 'info',
      title: `Langkah ${chosenMove.san} Berhasil`,
      detail: `Tersisa ${nextRemaining} gerakan lagi. Pilih bidak lain atau akhiri giliran lebih awal.`,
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
        kind: 'warning',
        title: 'Tidak Bisa Mengakhiri Giliran',
        detail: 'Raja sedang dalam skak — Anda wajib melangkah untuk menyelamatkan Raja.',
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
    summary: `Mengakhiri giliran lebih awal (${usedMoves}/${state.maxMovesThisTurn} gerakan digunakan).`,
  };

  return advanceToNextTurn(
    state,
    {
      id: nextNoticeId(),
      kind: 'info',
      title: 'Giliran Diakhiri',
      detail: `${getPlayerLabelId(player)} memilih tidak memakai sisa ${state.remainingMoves} gerakan.`,
    },
    [endRecord]
  );
}

/**
 * Helper for UI: returns legal moves for a specific square if the piece can move this turn.
 */
export function getSelectableMovesForSquare(state: GameState, square: Square): LegalChessMove[] {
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
