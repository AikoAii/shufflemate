export type Language = 'en' | 'id';

export type PlayerId = 'A' | 'B';
export type ArmyColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PromotablePieceType = 'q' | 'r' | 'b' | 'n';

export type Square =
  | 'a8' | 'b8' | 'c8' | 'd8' | 'e8' | 'f8' | 'g8' | 'h8'
  | 'a7' | 'b7' | 'c7' | 'd7' | 'e7' | 'f7' | 'g7' | 'h7'
  | 'a6' | 'b6' | 'c6' | 'd6' | 'e6' | 'f6' | 'g6' | 'h6'
  | 'a5' | 'b5' | 'c5' | 'd5' | 'e5' | 'f5' | 'g5' | 'h5'
  | 'a4' | 'b4' | 'c4' | 'd4' | 'e4' | 'f4' | 'g4' | 'h4'
  | 'a3' | 'b3' | 'c3' | 'd3' | 'e3' | 'f3' | 'g3' | 'h3'
  | 'a2' | 'b2' | 'c2' | 'd2' | 'e2' | 'f2' | 'g2' | 'h2'
  | 'a1' | 'b1' | 'c1' | 'd1' | 'e1' | 'f1' | 'g1' | 'h1';

export interface PieceInstance {
  id: string;
  color: ArmyColor;
  type: PieceType;
  originalSquare: Square;
  hasMoved: boolean;
  isRevived: boolean;
  promotedFrom?: 'p';
}

export interface CapturedPiece {
  id: string;
  color: ArmyColor;
  /** Captured promoted pawns revert to 'p' for revival and display */
  type: Exclude<PieceType, 'k'>;
  originalSquare: Square;
  captureOrder: number;
}

export type CardColor = 'crimson' | 'cobalt' | 'emerald' | 'amber' | 'obsidian';

export type NumberCardValue = 1 | 2 | 3 | 4;

export type ActionCardKind = 'skip' | 'reverse' | 'draw_two' | 'wild';

export type Card =
  | {
      id: string;
      category: 'number';
      value: NumberCardValue;
      color: Exclude<CardColor, 'obsidian'>;
    }
  | {
      id: string;
      category: 'action';
      kind: ActionCardKind;
      color: CardColor;
    };

export type TurnPhase =
  | 'awaiting_draw'
  | 'awaiting_wild_selection'
  | 'moving_pieces'
  | 'game_over';

export type GameOutcome =
  | { status: 'ongoing' }
  | { status: 'checkmate'; winner: PlayerId; winningArmy: ArmyColor }
  | { status: 'stalemate' };

export interface CastlingRights {
  w: { k: boolean; q: boolean };
  b: { k: boolean; q: boolean };
}

export interface LegalChessMove {
  from: Square;
  to: Square;
  piece: PieceType;
  color: ArmyColor;
  san: string;
  captured?: Exclude<PieceType, 'k'>;
  promotion?: PromotablePieceType;
  isEnPassant: boolean;
  isKingsideCastle: boolean;
  isQueensideCastle: boolean;
  isBigPawn: boolean;
  epTargetSquare?: Square;
}

export interface RevivalSummaryItem {
  pieceType: Exclude<PieceType, 'k'>;
  square: Square;
}

export type HistoryEvent =
  | { kind: 'card_discarded_in_check'; card: Card }
  | { kind: 'card_number'; value: NumberCardValue; restricted: boolean; allowedMoves: number }
  | { kind: 'card_skip' }
  | { kind: 'card_reverse'; armyA: ArmyColor; armyB: ArmyColor }
  | { kind: 'card_draw_two_empty' }
  | { kind: 'card_draw_two_revive'; revivals: RevivalSummaryItem[] }
  | { kind: 'card_wild_empty' }
  | { kind: 'card_wild_prompt' }
  | { kind: 'card_wild_revive'; pieceType: Exclude<PieceType, 'k'>; square: Square }
  | { kind: 'move'; san: string; capturedType?: Exclude<PieceType, 'k'>; gaveCheck: boolean }
  | { kind: 'end_early'; used: number; max: number };

export interface MoveRecord {
  id: string;
  turnNumber: number;
  player: PlayerId;
  army: ArmyColor;
  type: 'card' | 'move' | 'revive' | 'system';
  event: HistoryEvent;
  san?: string;
}

export type NoticeEvent =
  | { kind: 'match_started' }
  | { kind: 'deck_empty' }
  | { kind: 'checkmate_no_escape'; army: ArmyColor }
  | { kind: 'checkmate_move'; san: string; winner: PlayerId }
  | { kind: 'stalemate' }
  | { kind: 'no_legal_moves_turn_pass'; player: PlayerId; value: NumberCardValue }
  | {
      kind: 'number_drawn';
      player: PlayerId;
      value: NumberCardValue;
      allowedMoves: number;
      restricted: boolean;
      inCheck: boolean;
      discardedCount: number;
      recycled: boolean;
    }
  | { kind: 'skip'; player: PlayerId }
  | { kind: 'reverse'; armyA: ArmyColor; armyB: ArmyColor }
  | { kind: 'draw_two'; revivals: RevivalSummaryItem[]; oppInCheckArmy: ArmyColor | null }
  | { kind: 'wild_prompt'; army: ArmyColor }
  | { kind: 'wild_done'; pieceType: Exclude<PieceType, 'k'>; square: Square; oppInCheckArmy: ArmyColor | null }
  | { kind: 'invalid_piece_army'; army: ArmyColor }
  | { kind: 'piece_already_moved' }
  | { kind: 'illegal_move'; mustResolveCheck: boolean }
  | { kind: 'stop_check'; san: string; oppArmy: ArmyColor }
  | { kind: 'turn_finished'; player: PlayerId; nextPlayer: PlayerId }
  | { kind: 'no_further_moves' }
  | { kind: 'move_success'; san: string; remaining: number }
  | { kind: 'cannot_end_in_check' }
  | { kind: 'ended_early'; player: PlayerId; remaining: number };

export interface ActionNotice {
  id: string;
  tone: 'info' | 'warning' | 'check' | 'checkmate' | 'reverse' | 'revive' | 'skip' | 'error';
  event: NoticeEvent;
}

export interface BoardState {
  pieces: Partial<Record<Square, PieceInstance>>;
  castling: CastlingRights;
  activeEnPassantTargets: Square[];
  pendingEnPassantTargets: Square[];
}

export interface WildOption {
  capturedPiece: CapturedPiece;
  targetSquare: Square;
}

export interface GameState {
  turnNumber: number;
  activePlayer: PlayerId;
  ownership: Record<PlayerId, ArmyColor>;
  openingRestricted: Record<PlayerId, boolean>;
  phase: TurnPhase;

  board: BoardState;
  captured: Record<ArmyColor, CapturedPiece[]>;
  nextCaptureOrder: number;

  drawPile: Card[];
  discardPile: Card[];
  currentCard: Card | null;
  discardedOnDraw: Card[];

  remainingMoves: number;
  maxMovesThisTurn: number;
  movedPieceIdsThisTurn: string[];
  mustResolveCheckFirst: boolean;

  isBoardRotated: boolean;
  lastMoveHighlight: { from: Square; to: Square; isCapture: boolean } | null;
  lastRevivedSquares: Square[];

  wildOptions: WildOption[];
  outcome: GameOutcome;
  inCheckArmy: ArmyColor | null;
  notice: ActionNotice | null;
  history: MoveRecord[];
}
