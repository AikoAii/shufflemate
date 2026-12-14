import React from 'react';
import type {
  ArmyColor,
  BoardState,
  LegalChessMove,
  PlayerId,
  Square,
} from '../types/game';
import { getArmyLabelId, getPieceNameId, getPlayerLabelId } from '../engine/gameEngine';
import { ChessPieceSvg } from './ChessPieceSvg';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

interface ChessBoardProps {
  board: BoardState;
  activePlayer: PlayerId;
  ownership: Record<PlayerId, ArmyColor>;
  flipped: boolean;
  reverseAnimKey: number;
  selectedSquare: Square | null;
  legalMovesFromSelection: LegalChessMove[];
  movedPieceIdsThisTurn: string[];
  lastMoveHighlight: { from: Square; to: Square; isCapture: boolean } | null;
  lastRevivedSquares: Square[];
  inCheckArmy: ArmyColor | null;
  showMoveHints: boolean;
  canInteract: boolean;
  onSquareClick: (square: Square) => void;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  board,
  activePlayer,
  ownership,
  flipped,
  reverseAnimKey,
  selectedSquare,
  legalMovesFromSelection,
  movedPieceIdsThisTurn,
  lastMoveHighlight,
  lastRevivedSquares,
  inCheckArmy,
  showMoveHints,
  canInteract,
  onSquareClick,
}) => {
  const displayRanks = flipped ? [...RANKS].reverse() : [...RANKS];
  const displayFiles = flipped ? [...FILES].reverse() : [...FILES];

  const topArmy: ArmyColor = flipped ? 'w' : 'b';
  const bottomArmy: ArmyColor = flipped ? 'b' : 'w';
  const topOwner: PlayerId = ownership.A === topArmy ? 'A' : 'B';
  const bottomOwner: PlayerId = ownership.A === bottomArmy ? 'A' : 'B';

  const legalTargetMap = new Map<Square, LegalChessMove>();
  for (const m of legalMovesFromSelection) {
    if (!legalTargetMap.has(m.to)) {
      legalTargetMap.set(m.to, m);
    }
  }

  const movedSet = new Set(movedPieceIdsThisTurn);
  const revivedSet = new Set(lastRevivedSquares);
  const activeArmy = ownership[activePlayer];

  return (
    <div className="flex flex-col items-center w-full max-w-[min(82vh,640px)] mx-auto select-none">
      {/* Top Side Seat Strip */}
      <div className="w-full flex items-center justify-between px-2 pb-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-sm border ${
              topArmy === 'w'
                ? 'bg-[#F7F2E7] border-[#2A211B]'
                : 'bg-[#1E2025] border-[#D8D0C0]'
            }`}
            aria-hidden="true"
          />
          <span className="font-semibold text-[#F3EFE6]">
            {getPlayerLabelId(topOwner)}
          </span>
          <span className="text-[#9DA4B0]" aria-hidden="true">·</span>
          <span className="text-[#9DA4B0]">Pasukan {getArmyLabelId(topArmy)}</span>
        </div>
        {activePlayer === topOwner && (
          <span className="font-medium text-[#E5A93C]">Giliran Aktif</span>
        )}
      </div>

      {/* Mahogany Frame + 8x8 Board */}
      <div
        key={reverseAnimKey}
        className={`relative w-full aspect-square rounded-xl p-2 sm:p-3 bg-[#3D2417] border border-[#6E452E] shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-transform duration-300 ${
          reverseAnimKey > 0 ? 'animate-piece-arrive' : ''
        }`}
        data-testid="chess-board"
      >
        <div className="grid grid-cols-[14px_1fr_14px] grid-rows-[16px_1fr_16px] gap-1 w-full h-full">
          {/* Top-left spacer */}
          <span aria-hidden="true" />
          {/* Top File Coordinates */}
          <div className="grid grid-cols-8 items-center text-[10px] font-mono text-[#D5BFA8]/80 text-center">
            {displayFiles.map((f) => (
              <span key={`top-${f}`}>{f}</span>
            ))}
          </div>
          {/* Top-right spacer */}
          <span aria-hidden="true" />

          {/* Left Rank Coordinates */}
          <div className="grid grid-rows-8 items-center text-center text-[10px] font-mono text-[#D5BFA8]/80">
            {displayRanks.map((r) => (
              <span key={`left-${r}`}>{r}</span>
            ))}
          </div>

          {/* 64 Squares Grid */}
          <div className="grid grid-cols-8 grid-rows-8 w-full h-full rounded-sm overflow-hidden border border-[#24130B]">
            {displayRanks.map((rank, rIdx) =>
              displayFiles.map((file, fIdx) => {
                const sq = `${file}${rank}` as Square;
                const fileNum = FILES.indexOf(file);
                const rankNum = Number(rank);
                const isLightSquare = (fileNum + rankNum) % 2 === 1;

                const piece = board.pieces[sq];
                const isSelected = selectedSquare === sq;
                const legalTarget = legalTargetMap.get(sq);
                const isLegalMove = Boolean(legalTarget);
                const isCaptureTarget = Boolean(
                  legalTarget && (piece || legalTarget.isEnPassant)
                );
                const isLastMove =
                  lastMoveHighlight?.from === sq || lastMoveHighlight?.to === sq;
                const isRevivedHere = revivedSet.has(sq);
                const isKingInCheck = Boolean(
                  piece && piece.type === 'k' && piece.color === inCheckArmy
                );
                const hasMovedThisTurn = Boolean(piece && movedSet.has(piece.id));
                const isOwnActivePiece = Boolean(
                  canInteract && piece && piece.color === activeArmy && !hasMovedThisTurn
                );

                // Accessible label for screen readers & automated tests
                const pieceDesc = piece
                  ? `${getPieceNameId(piece.type)} ${getArmyLabelId(piece.color)}`
                  : 'Kosong';
                const stateHints: string[] = [];
                if (isSelected) stateHints.push('terpilih');
                if (isLegalMove) {
                  stateHints.push(isCaptureTarget ? 'dapat ditangkap' : 'tujuan sah');
                }
                if (hasMovedThisTurn) stateHints.push('sudah bergerak');
                if (isKingInCheck) stateHints.push('skak');

                const ariaLabel = `Petak ${sq}, ${pieceDesc}${
                  stateHints.length > 0 ? `, ${stateHints.join(', ')}` : ''
                }`;

                return (
                  <button
                    key={sq}
                    type="button"
                    data-square={sq}
                    aria-label={ariaLabel}
                    onClick={() => onSquareClick(sq)}
                    className={`relative flex items-center justify-center w-full h-full focus:outline-none focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-[#E5A93C] transition-colors duration-100 ${
                      isLightSquare ? 'bg-[#EBD5B3]' : 'bg-[#8D5B3C]'
                    } ${
                      isOwnActivePiece || isLegalMove
                        ? 'cursor-pointer'
                        : 'cursor-default'
                    }`}
                  >
                    {/* Last Move Highlight */}
                    {isLastMove && !isSelected && (
                      <span
                        className="pointer-events-none absolute inset-0 bg-[#E5A93C]/30"
                        aria-hidden="true"
                      />
                    )}

                    {/* Revived Square Arrival Highlight */}
                    {isRevivedHere && (
                      <span
                        className="pointer-events-none absolute inset-0 bg-[#1E9E63]/35 ring-2 ring-inset ring-[#34D399]"
                        aria-hidden="true"
                      />
                    )}

                    {/* Selected Square Ring */}
                    {isSelected && (
                      <span
                        className="pointer-events-none absolute inset-0 bg-[#E5A93C]/45 ring-2 ring-inset ring-[#FFF3D1]"
                        aria-hidden="true"
                      />
                    )}

                    {/* King in Check Danger Highlight */}
                    {isKingInCheck && (
                      <span
                        className="pointer-events-none absolute inset-0 bg-[#DC2626]/55 ring-2 ring-inset ring-[#FCA5A5]"
                        aria-hidden="true"
                      />
                    )}

                    {/* Piece SVG */}
                    {piece && (
                      <div
                        className={`relative z-10 w-[84%] h-[84%] transition-transform duration-150 ${
                          isSelected ? 'scale-105' : ''
                        } ${isRevivedHere ? 'animate-piece-arrive' : ''} ${
                          hasMovedThisTurn ? 'opacity-65' : ''
                        }`}
                      >
                        <ChessPieceSvg type={piece.type} color={piece.color} />
                        {/* Already moved this turn badge */}
                        {hasMovedThisTurn && (
                          <span
                            className="pointer-events-none absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#111418]/90 border border-[#E5A93C]/80 flex items-center justify-center text-[8px] font-bold text-[#E5A93C]"
                            title="Sudah bergerak pada giliran ini"
                            aria-hidden="true"
                          >
                            ✓
                          </span>
                        )}
                      </div>
                    )}

                    {/* Legal Destination Indicator */}
                    {showMoveHints && isLegalMove && !isCaptureTarget && (
                      <span
                        className="pointer-events-none relative z-20 w-3.5 h-3.5 rounded-full bg-[#1B1815]/45 ring-2 ring-[#FFF8EB]/55"
                        aria-hidden="true"
                      />
                    )}

                    {/* Legal Capture Indicator */}
                    {showMoveHints && isCaptureTarget && (
                      <span
                        className="pointer-events-none absolute inset-1 z-20 rounded-full border-[3px] border-[#DC2626]/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45)]"
                        aria-hidden="true"
                      />
                    )}

                    {/* Tiny corner coordinate on edge squares for quick orientation */}
                    {fIdx === 0 && (
                      <span
                        className={`pointer-events-none absolute top-0.5 left-1 text-[9px] font-mono leading-none opacity-65 ${
                          isLightSquare ? 'text-[#5C3A21]' : 'text-[#F3E2C7]'
                        }`}
                        aria-hidden="true"
                      >
                        {rank}
                      </span>
                    )}
                    {rIdx === 7 && (
                      <span
                        className={`pointer-events-none absolute bottom-0.5 right-1 text-[9px] font-mono leading-none opacity-65 ${
                          isLightSquare ? 'text-[#5C3A21]' : 'text-[#F3E2C7]'
                        }`}
                        aria-hidden="true"
                      >
                        {file}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Right Rank Coordinates */}
          <div className="grid grid-rows-8 items-center text-center text-[10px] font-mono text-[#D5BFA8]/80">
            {displayRanks.map((r) => (
              <span key={`right-${r}`}>{r}</span>
            ))}
          </div>

          {/* Bottom-left spacer */}
          <span aria-hidden="true" />
          {/* Bottom File Coordinates */}
          <div className="grid grid-cols-8 items-center text-[10px] font-mono text-[#D5BFA8]/80 text-center">
            {displayFiles.map((f) => (
              <span key={`bot-${f}`}>{f}</span>
            ))}
          </div>
          {/* Bottom-right spacer */}
          <span aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Side Seat Strip */}
      <div className="w-full flex items-center justify-between px-2 pt-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-sm border ${
              bottomArmy === 'w'
                ? 'bg-[#F7F2E7] border-[#2A211B]'
                : 'bg-[#1E2025] border-[#D8D0C0]'
            }`}
            aria-hidden="true"
          />
          <span className="font-semibold text-[#F3EFE6]">
            {getPlayerLabelId(bottomOwner)}
          </span>
          <span className="text-[#9DA4B0]" aria-hidden="true">·</span>
          <span className="text-[#9DA4B0]">Pasukan {getArmyLabelId(bottomArmy)}</span>
        </div>
        {activePlayer === bottomOwner && (
          <span className="font-medium text-[#E5A93C]">Giliran Aktif</span>
        )}
      </div>
    </div>
  );
};
