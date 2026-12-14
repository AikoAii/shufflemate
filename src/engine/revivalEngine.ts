import type {
  ArmyColor,
  BoardState,
  CapturedPiece,
  PieceInstance,
  PieceType,
  Square,
  WildOption,
} from '../types/game';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

/** Revival priority order for Draw Two (+2): Pawn -> Knight -> Bishop -> Rook -> Queen */
export const REVIVAL_PRIORITY: ReadonlyArray<Exclude<PieceType, 'k'>> = [
  'p',
  'n',
  'b',
  'r',
  'q',
];

function getFileIndex(sq: Square): number {
  return FILES.indexOf(sq[0] as (typeof FILES)[number]);
}

/**
 * Determines the deterministic deployment square for a captured piece,
 * returning null if all valid home squares for its type are currently occupied.
 */
export function findRevivalSquare(
  piece: CapturedPiece,
  board: BoardState,
  additionalOccupied: ReadonlySet<Square> = new Set()
): Square | null {
  const isOccupied = (sq: Square): boolean =>
    Boolean(board.pieces[sq]) || additionalOccupied.has(sq);

  if (piece.type === 'p') {
    const rank = piece.color === 'w' ? '2' : '7';
    const preferredSquare = `${piece.originalSquare[0]}${rank}` as Square;
    if (!isOccupied(preferredSquare)) {
      return preferredSquare;
    }

    const origFile = getFileIndex(piece.originalSquare);
    const candidates: Array<{ sq: Square; dist: number; fileIdx: number }> = [];
    for (let f = 0; f < FILES.length; f++) {
      const sq = `${FILES[f]}${rank}` as Square;
      if (!isOccupied(sq)) {
        candidates.push({ sq, dist: Math.abs(f - origFile), fileIdx: f });
      }
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.dist - b.dist || a.fileIdx - b.fileIdx);
    return candidates[0].sq;
  }

  const backRank = piece.color === 'w' ? '1' : '8';
  let homeSquares: Square[] = [];
  switch (piece.type) {
    case 'n':
      homeSquares = [`b${backRank}`, `g${backRank}`] as Square[];
      break;
    case 'b':
      homeSquares = [`c${backRank}`, `f${backRank}`] as Square[];
      break;
    case 'r':
      homeSquares = [`a${backRank}`, `h${backRank}`] as Square[];
      break;
    case 'q':
      homeSquares = [`d${backRank}`] as Square[];
      break;
  }

  for (const sq of homeSquares) {
    if (!isOccupied(sq)) {
      return sq;
    }
  }
  return null;
}

export interface RevivalAction {
  capturedPiece: CapturedPiece;
  targetSquare: Square;
  revivedPiece: PieceInstance;
}

/**
 * Plans up to 2 automatic revivals for Draw Two (+2) following strict priority:
 * 1. Pawn, 2. Knight, 3. Bishop, 4. Rook, 5. Queen
 * Within a type, earliest captured piece first.
 */
export function planDrawTwoRevivals(
  army: ArmyColor,
  capturedList: readonly CapturedPiece[],
  board: BoardState
): RevivalAction[] {
  const sortedPool = [...capturedList].sort((a, b) => a.captureOrder - b.captureOrder);
  const chosenIds = new Set<string>();
  const occupiedSquares = new Set<Square>();
  const revivals: RevivalAction[] = [];

  for (let slot = 0; slot < 2; slot++) {
    let foundForSlot = false;

    for (const pieceType of REVIVAL_PRIORITY) {
      const candidates = sortedPool.filter(
        (p) => p.type === pieceType && p.color === army && !chosenIds.has(p.id)
      );
      for (const candidate of candidates) {
        const sq = findRevivalSquare(candidate, board, occupiedSquares);
        if (sq) {
          chosenIds.add(candidate.id);
          occupiedSquares.add(sq);
          revivals.push({
            capturedPiece: candidate,
            targetSquare: sq,
            revivedPiece: {
              id: candidate.id,
              color: army,
              type: candidate.type,
              originalSquare: candidate.originalSquare,
              hasMoved: true,
              isRevived: true,
            },
          });
          foundForSlot = true;
          break;
        }
      }
      if (foundForSlot) break;
    }

    if (!foundForSlot) break;
  }

  return revivals;
}

/**
 * Returns all eligible captured pieces for Wild revival, each paired with its
 * deterministic target square.
 */
export function getWildRevivalOptions(
  army: ArmyColor,
  capturedList: readonly CapturedPiece[],
  board: BoardState
): WildOption[] {
  const sortedPool = [...capturedList]
    .filter((p) => p.color === army)
    .sort((a, b) => a.captureOrder - b.captureOrder);

  const options: WildOption[] = [];
  for (const piece of sortedPool) {
    const targetSquare = findRevivalSquare(piece, board);
    if (targetSquare) {
      options.push({ capturedPiece: piece, targetSquare });
    }
  }
  return options;
}

export function applyRevivalsToBoard(
  board: BoardState,
  captured: Record<ArmyColor, CapturedPiece[]>,
  army: ArmyColor,
  revivals: readonly RevivalAction[]
): { board: BoardState; captured: Record<ArmyColor, CapturedPiece[]> } {
  const nextPieces = { ...board.pieces };
  const revivedIds = new Set(revivals.map((r) => r.capturedPiece.id));

  for (const r of revivals) {
    nextPieces[r.targetSquare] = r.revivedPiece;
  }

  // Revived rooks never regain castling rights; board.castling remains unchanged.
  return {
    board: {
      ...board,
      pieces: nextPieces,
    },
    captured: {
      ...captured,
      [army]: captured[army].filter((c) => !revivedIds.has(c.id)),
    },
  };
}
