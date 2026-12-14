import { Chess, type Move, type Square as ChessSquare } from 'chess.js';
import type {
  ArmyColor,
  BoardState,
  CapturedPiece,
  CastlingRights,
  LegalChessMove,
  PieceInstance,
  PieceType,
  PromotablePieceType,
  Square,
} from '../types/game';

const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export function createInitialBoardState(): BoardState {
  const pieces: Partial<Record<Square, PieceInstance>> = {};
  const backRow: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

  FILES.forEach((file, idx) => {
    const type = backRow[idx];
    const wSq = `${file}1` as Square;
    const bSq = `${file}8` as Square;
    const wpSq = `${file}2` as Square;
    const bpSq = `${file}7` as Square;

    pieces[wSq] = {
      id: `w-${type}-${wSq}`,
      color: 'w',
      type,
      originalSquare: wSq,
      hasMoved: false,
      isRevived: false,
    };
    pieces[wpSq] = {
      id: `w-p-${wpSq}`,
      color: 'w',
      type: 'p',
      originalSquare: wpSq,
      hasMoved: false,
      isRevived: false,
    };
    pieces[bSq] = {
      id: `b-${type}-${bSq}`,
      color: 'b',
      type,
      originalSquare: bSq,
      hasMoved: false,
      isRevived: false,
    };
    pieces[bpSq] = {
      id: `b-p-${bpSq}`,
      color: 'b',
      type: 'p',
      originalSquare: bpSq,
      hasMoved: false,
      isRevived: false,
    };
  });

  return {
    pieces,
    castling: {
      w: { k: true, q: true },
      b: { k: true, q: true },
    },
    activeEnPassantTargets: [],
    pendingEnPassantTargets: [],
  };
}

export function boardToFen(
  board: BoardState,
  turn: ArmyColor,
  epSquare: Square | null = null
): string {
  const rankStrings: string[] = [];

  for (const rank of RANKS) {
    let empty = 0;
    let row = '';
    for (const file of FILES) {
      const sq = `${file}${rank}` as Square;
      const piece = board.pieces[sq];
      if (!piece) {
        empty++;
      } else {
        if (empty > 0) {
          row += empty;
          empty = 0;
        }
        row += piece.color === 'w' ? piece.type.toUpperCase() : piece.type.toLowerCase();
      }
    }
    if (empty > 0) row += empty;
    rankStrings.push(row);
  }

  let castlingStr = '';
  const wKing = board.pieces.e1;
  const wKRook = board.pieces.h1;
  const wQRook = board.pieces.a1;
  if (
    board.castling.w.k &&
    wKing?.color === 'w' &&
    wKing.type === 'k' &&
    !wKing.hasMoved &&
    wKRook?.color === 'w' &&
    wKRook.type === 'r' &&
    !wKRook.hasMoved &&
    !wKRook.isRevived
  ) {
    castlingStr += 'K';
  }
  if (
    board.castling.w.q &&
    wKing?.color === 'w' &&
    wKing.type === 'k' &&
    !wKing.hasMoved &&
    wQRook?.color === 'w' &&
    wQRook.type === 'r' &&
    !wQRook.hasMoved &&
    !wQRook.isRevived
  ) {
    castlingStr += 'Q';
  }

  const bKing = board.pieces.e8;
  const bKRook = board.pieces.h8;
  const bQRook = board.pieces.a8;
  if (
    board.castling.b.k &&
    bKing?.color === 'b' &&
    bKing.type === 'k' &&
    !bKing.hasMoved &&
    bKRook?.color === 'b' &&
    bKRook.type === 'r' &&
    !bKRook.hasMoved &&
    !bKRook.isRevived
  ) {
    castlingStr += 'k';
  }
  if (
    board.castling.b.q &&
    bKing?.color === 'b' &&
    bKing.type === 'k' &&
    !bKing.hasMoved &&
    bQRook?.color === 'b' &&
    bQRook.type === 'r' &&
    !bQRook.hasMoved &&
    !bQRook.isRevived
  ) {
    castlingStr += 'q';
  }

  if (!castlingStr) castlingStr = '-';

  return `${rankStrings.join('/')} ${turn} ${castlingStr} ${epSquare ?? '-'} 0 1`;
}

function getEpPawnSquare(epSquare: Square, attackerColor: ArmyColor): Square | null {
  const file = epSquare[0];
  const rank = epSquare[1];
  // If attacker is White, epSquare is on rank 6 and enemy Black pawn is on rank 5.
  // If attacker is Black, epSquare is on rank 3 and enemy White pawn is on rank 4.
  if (attackerColor === 'w' && rank === '6') {
    return `${file}5` as Square;
  }
  if (attackerColor === 'b' && rank === '3') {
    return `${file}4` as Square;
  }
  return null;
}

function computeEpTargetFromBigPawn(from: Square, to: Square, color: ArmyColor): Square | undefined {
  const file = from[0];
  if (color === 'w' && from[1] === '2' && to[1] === '4') {
    return `${file}3` as Square;
  }
  if (color === 'b' && from[1] === '7' && to[1] === '5') {
    return `${file}6` as Square;
  }
  return undefined;
}

function mapChessMove(move: Move): LegalChessMove {
  const isBigPawn = move.isBigPawn();
  return {
    from: move.from as Square,
    to: move.to as Square,
    piece: move.piece as PieceType,
    color: move.color as ArmyColor,
    san: move.san,
    captured: move.captured ? (move.captured as Exclude<PieceType, 'k'>) : undefined,
    promotion: move.promotion ? (move.promotion as PromotablePieceType) : undefined,
    isEnPassant: move.isEnPassant(),
    isKingsideCastle: move.isKingsideCastle(),
    isQueensideCastle: move.isQueensideCastle(),
    isBigPawn,
    epTargetSquare: isBigPawn
      ? computeEpTargetFromBigPawn(move.from as Square, move.to as Square, move.color as ArmyColor)
      : undefined,
  };
}

export function isArmyInCheck(board: BoardState, army: ArmyColor): boolean {
  const fen = boardToFen(board, army, null);
  const chess = new Chess(fen, { skipValidation: true });
  return chess.isCheck();
}

export function getLegalMovesForArmy(
  board: BoardState,
  army: ArmyColor,
  movedPieceIdsThisTurn: ReadonlyArray<string> = []
): LegalChessMove[] {
  const movedSet = new Set(movedPieceIdsThisTurn);
  const baseFen = boardToFen(board, army, null);
  const baseChess = new Chess(baseFen, { skipValidation: true });
  const rawMoves = baseChess.moves({ verbose: true });

  const collected: LegalChessMove[] = [];
  const seenKeys = new Set<string>();

  const pushIfValid = (m: LegalChessMove) => {
    const piece = board.pieces[m.from];
    if (!piece || piece.color !== army) return;
    if (movedSet.has(piece.id)) return;

    // Revived pawns do NOT regain initial 2-square movement privilege.
    if (piece.isRevived && piece.type === 'p' && m.isBigPawn) {
      return;
    }

    // Never allow capturing a king (chess.js never generates king capture, extra safeguard)
    const targetPiece = board.pieces[m.to];
    if (targetPiece?.type === 'k') return;

    const key = `${m.from}-${m.to}-${m.promotion ?? ''}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      collected.push(m);
    }
  };

  for (const m of rawMoves) {
    pushIfValid(mapChessMove(m));
  }

  // Also check retained en passant targets from the opponent's previous turn
  for (const epSq of board.activeEnPassantTargets) {
    if (board.pieces[epSq]) continue;
    const pawnSq = getEpPawnSquare(epSq, army);
    if (!pawnSq) continue;
    const enemyPawn = board.pieces[pawnSq];
    if (!enemyPawn || enemyPawn.color === army || enemyPawn.type !== 'p') continue;

    const epFen = boardToFen(board, army, epSq);
    const epChess = new Chess(epFen, { skipValidation: true });
    const epMoves = epChess.moves({ verbose: true });
    for (const m of epMoves) {
      if (m.isEnPassant()) {
        pushIfValid(mapChessMove(m));
      }
    }
  }

  return collected;
}

export function getLegalMovesForSquare(
  board: BoardState,
  army: ArmyColor,
  square: Square,
  movedPieceIdsThisTurn: ReadonlyArray<string> = []
): LegalChessMove[] {
  return getLegalMovesForArmy(board, army, movedPieceIdsThisTurn).filter(
    (m) => m.from === square
  );
}

export interface AppliedMoveResult {
  board: BoardState;
  movedPieceIds: string[];
  capturedPiece: CapturedPiece | null;
  move: LegalChessMove;
  nextCaptureOrder: number;
}

function updateCastlingAfterMove(
  castling: CastlingRights,
  movingPiece: PieceInstance,
  from: Square,
  to: Square
): CastlingRights {
  const next: CastlingRights = {
    w: { ...castling.w },
    b: { ...castling.b },
  };

  if (movingPiece.color === 'w') {
    if (movingPiece.type === 'k') {
      next.w.k = false;
      next.w.q = false;
    }
    if (movingPiece.type === 'r') {
      if (from === 'h1') next.w.k = false;
      if (from === 'a1') next.w.q = false;
    }
  } else {
    if (movingPiece.type === 'k') {
      next.b.k = false;
      next.b.q = false;
    }
    if (movingPiece.type === 'r') {
      if (from === 'h8') next.b.k = false;
      if (from === 'a8') next.b.q = false;
    }
  }

  // If a rook on its home square is captured, strip that side's castling right
  if (to === 'h1') next.w.k = false;
  if (to === 'a1') next.w.q = false;
  if (to === 'h8') next.b.k = false;
  if (to === 'a8') next.b.q = false;

  return next;
}

export function applyChessMoveToBoard(
  board: BoardState,
  move: LegalChessMove,
  nextCaptureOrder: number
): AppliedMoveResult {
  const movingPiece = board.pieces[move.from];
  if (!movingPiece) {
    throw new Error(`No piece at ${move.from}`);
  }

  const nextPieces: Partial<Record<Square, PieceInstance>> = { ...board.pieces };
  const movedPieceIds: string[] = [movingPiece.id];
  let capturedPiece: CapturedPiece | null = null;
  let updatedCaptureOrder = nextCaptureOrder;

  // Handle capture (normal or en passant)
  let captureSquare: Square | null = null;
  if (move.isEnPassant) {
    captureSquare = getEpPawnSquare(move.to, movingPiece.color);
  } else if (nextPieces[move.to]) {
    captureSquare = move.to;
  }

  if (captureSquare && nextPieces[captureSquare]) {
    const target = nextPieces[captureSquare]!;
    if (target.type === 'k') {
      throw new Error('Cannot capture King');
    }
    // Previously promoted pawns return as Pawns if captured and revived
    const recordedType: Exclude<PieceType, 'k'> =
      target.promotedFrom === 'p' ? 'p' : target.type;
    capturedPiece = {
      id: target.id,
      color: target.color,
      type: recordedType,
      originalSquare: target.originalSquare,
      captureOrder: updatedCaptureOrder++,
    };
    delete nextPieces[captureSquare];
  }

  // Remove piece from origin square
  delete nextPieces[move.from];

  // Place moving piece on destination (handling promotion)
  const promotedType = move.promotion ? move.promotion : movingPiece.type;
  const promotedFrom =
    move.promotion && movingPiece.type === 'p' ? 'p' : movingPiece.promotedFrom;

  nextPieces[move.to] = {
    ...movingPiece,
    type: promotedType,
    hasMoved: true,
    promotedFrom,
  };

  // Handle castling rook movement (both King and Rook are marked as moved)
  if (move.isKingsideCastle) {
    const rookFrom = (movingPiece.color === 'w' ? 'h1' : 'h8') as Square;
    const rookTo = (movingPiece.color === 'w' ? 'f1' : 'f8') as Square;
    const rook = nextPieces[rookFrom];
    if (rook) {
      delete nextPieces[rookFrom];
      nextPieces[rookTo] = { ...rook, hasMoved: true };
      movedPieceIds.push(rook.id);
    }
  } else if (move.isQueensideCastle) {
    const rookFrom = (movingPiece.color === 'w' ? 'a1' : 'a8') as Square;
    const rookTo = (movingPiece.color === 'w' ? 'd1' : 'd8') as Square;
    const rook = nextPieces[rookFrom];
    if (rook) {
      delete nextPieces[rookFrom];
      nextPieces[rookTo] = { ...rook, hasMoved: true };
      movedPieceIds.push(rook.id);
    }
  }

  const nextCastling = updateCastlingAfterMove(board.castling, movingPiece, move.from, move.to);

  // Update en passant targets:
  // - If this move used an active en passant target, consume it
  // - Also if any active ep target's pawn was captured or square occupied, clean it up
  let nextActiveEp = board.activeEnPassantTargets.filter((sq) => {
    if (move.isEnPassant && sq === move.to) return false;
    if (nextPieces[sq]) return false;
    const pawnSq = getEpPawnSquare(sq, movingPiece.color);
    if (!pawnSq || !nextPieces[pawnSq]) return false;
    return true;
  });

  // Record 2-square pawn push into pendingEnPassantTargets for opponent's next turn
  const nextPendingEp = [...board.pendingEnPassantTargets];
  if (move.isBigPawn && move.epTargetSquare) {
    nextPendingEp.push(move.epTargetSquare);
  }

  // Also ensure activeEp doesn't conflict if opponent pawn moved? Opponent pieces can't move during our turn,
  // except if we somehow captured the pawn that caused activeEp (already filtered above).
  nextActiveEp = [...nextActiveEp];

  return {
    board: {
      pieces: nextPieces,
      castling: nextCastling,
      activeEnPassantTargets: nextActiveEp,
      pendingEnPassantTargets: nextPendingEp,
    },
    movedPieceIds,
    capturedPiece,
    move,
    nextCaptureOrder: updatedCaptureOrder,
  };
}

export function advanceEnPassantOnTurnEnd(board: BoardState): BoardState {
  // Pending EP targets created during the turn that just ended become active for the next player,
  // provided the target square is still empty and the pushed pawn still sits in front of it.
  const validNextEp = board.pendingEnPassantTargets.filter((epSq) => {
    if (board.pieces[epSq]) return false;
    const rank = epSq[1];
    const pawnSq = (rank === '3' ? `${epSq[0]}4` : `${epSq[0]}5`) as Square;
    const piece = board.pieces[pawnSq];
    return Boolean(piece && piece.type === 'p');
  });

  return {
    ...board,
    activeEnPassantTargets: validNextEp,
    pendingEnPassantTargets: [],
  };
}

export function getKingSquare(board: BoardState, army: ArmyColor): Square | null {
  for (const [sq, piece] of Object.entries(board.pieces) as Array<[Square, PieceInstance]>) {
    if (piece && piece.color === army && piece.type === 'k') {
      return sq;
    }
  }
  return null;
}

export type { ChessSquare };
