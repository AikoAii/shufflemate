import React from 'react';
import {
  ArrowLeftRight,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { GameState, PlayerId } from '../types/game';
import { getArmyLabelId, getCardLabelId, getPlayerLabelId } from '../engine/gameEngine';
import { CardBackButton, CardFront } from './CardVisual';
import { ChessPieceSvg } from './ChessPieceSvg';

interface SidePanelProps {
  game: GameState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onFlipBoard: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onDrawCard: () => void;
  onEndTurnEarly: () => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  game,
  soundEnabled,
  onToggleSound,
  onFlipBoard,
  onOpenSettings,
  onRestart,
  onDrawCard,
  onEndTurnEarly,
}) => {
  const activeArmy = game.ownership[game.activePlayer];
  const isResolvingCurrentCard =
    game.phase === 'moving_pieces' || game.phase === 'awaiting_wild_selection';
  const displayedDiscard = isResolvingCurrentCard
    ? game.discardPile.length > 1
      ? game.discardPile[game.discardPile.length - 2]
      : null
    : game.discardPile.length > 0
      ? game.discardPile[game.discardPile.length - 1]
      : null;

  const renderPlayerCard = (player: PlayerId) => {
    const army = game.ownership[player];
    const isActive = game.activePlayer === player && game.outcome.status === 'ongoing';
    const isRestricted = game.openingRestricted[player];
    const inCheck = game.inCheckArmy === army;

    return (
      <div
        key={player}
        className={`flex-1 rounded-lg px-3 py-2.5 border transition-colors ${
          isActive
            ? 'bg-[#252A34] border-[#E5A93C]/70'
            : 'bg-[#171B21] border-white/8 opacity-80'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-3 h-3 rounded-sm shrink-0 border ${
                army === 'w'
                  ? 'bg-[#F7F2E7] border-[#2A211B]'
                  : 'bg-[#1E2025] border-[#D8D0C0]'
              }`}
              aria-hidden="true"
            />
            <span className="font-semibold text-sm text-[#F3EFE6] truncate">
              {getPlayerLabelId(player)}
            </span>
          </div>
          {isActive && (
            <span className="text-[11px] font-semibold text-[#E5A93C] whitespace-nowrap">
              Giliran
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#9DA4B0]">
          <span>{getArmyLabelId(army)}</span>
          {inCheck && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#F87171] font-semibold">Skak!</span>
            </>
          )}
          {!inCheck && isRestricted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#D4B475]">Pembuka 1×</span>
            </>
          )}
        </div>
      </div>
    );
  };

  const noticeAccent =
    game.notice?.kind === 'check' || game.notice?.kind === 'checkmate'
      ? 'border-[#DC2626]/50 bg-[#2C1618]'
      : game.notice?.kind === 'reverse'
        ? 'border-[#7C3AED]/50 bg-[#211A30]'
        : game.notice?.kind === 'revive'
          ? 'border-[#1E9E63]/50 bg-[#14271F]'
          : game.notice?.kind === 'warning' || game.notice?.kind === 'error'
            ? 'border-[#D97706]/50 bg-[#292014]'
            : 'border-white/10 bg-[#191D24]';

  return (
    <aside className="w-full lg:w-[420px] xl:w-[450px] shrink-0 flex flex-col gap-3.5 bg-[#16191F] border border-white/10 rounded-xl p-4 shadow-xl">
      {/* Compact Header & Utility Buttons */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold tracking-tight text-[#F3EFE6] leading-tight">
            Chess × UNO
          </h1>
          <p className="text-xs text-[#9DA4B0] tabular-nums truncate">
            Giliran {game.turnNumber} · {getPlayerLabelId(game.activePlayer)} ({getArmyLabelId(activeArmy)})
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            title={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            className="w-9 h-9 rounded-lg border border-white/10 bg-[#1E222A] hover:bg-[#272C36] text-[#D8D4CA] flex items-center justify-center transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onFlipBoard}
            aria-label="Putar orientasi papan"
            title="Putar papan"
            className="w-9 h-9 rounded-lg border border-white/10 bg-[#1E222A] hover:bg-[#272C36] text-[#D8D4CA] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Pengaturan dan aturan"
            title="Pengaturan & Aturan"
            className="w-9 h-9 rounded-lg border border-white/10 bg-[#1E222A] hover:bg-[#272C36] text-[#D8D4CA] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRestart}
            aria-label="Mulai ulang pertandingan"
            title="Mulai Ulang"
            className="h-9 px-3 rounded-lg border border-white/10 bg-[#1E222A] hover:bg-[#2C2320] hover:border-[#E5A93C]/50 text-[#F3EFE6] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulang</span>
          </button>
        </div>
      </div>

      {/* Player Ownership Row */}
      <div className="flex gap-2.5">
        {renderPlayerCard('A')}
        {renderPlayerCard('B')}
      </div>

      {/* Card Arena: Draw Pile · Active Card · Discard Pile */}
      <div className="rounded-xl bg-[#111419] border border-white/8 p-3">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-[#D8D4CA]">Meja Kartu</span>
          <span className="text-xs text-[#9DA4B0] tabular-nums">
            Tumpukan {game.drawPile.length} · Terbuang {game.discardPile.length}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-1.5">
            <CardBackButton
              compact
              interactive
              disabled={game.phase !== 'awaiting_draw'}
              count={game.drawPile.length}
              onClick={onDrawCard}
              label="Tarik kartu dari tumpukan"
            />
            <span className="text-[11px] text-[#9DA4B0]">Tumpukan</span>
          </div>

          {/* Active Card Slot */}
          <div className="flex flex-col items-center gap-1.5 flex-1">
            {game.currentCard ? (
              <div key={`${game.turnNumber}-${game.currentCard.id}`} className="animate-card-reveal">
                <CardFront card={game.currentCard} compact />
              </div>
            ) : (
              <div className="w-20 h-28 rounded-xl border border-dashed border-white/15 bg-[#171B22] flex items-center justify-center text-center px-2">
                <span className="text-[11px] text-[#7D8594]">Belum ditarik</span>
              </div>
            )}
            <span className="text-[11px] font-medium text-[#E5A93C] text-center truncate max-w-[120px]">
              {game.currentCard ? getCardLabelId(game.currentCard) : 'Kartu Aktif'}
            </span>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-1.5">
            {displayedDiscard ? (
              <div className="relative">
                <CardFront card={displayedDiscard} compact className="opacity-85" />
              </div>
            ) : (
              <div className="w-20 h-28 rounded-xl border border-dashed border-white/10 bg-[#15181E] flex items-center justify-center text-center px-2">
                <span className="text-[11px] text-[#6B7280]">Kosong</span>
              </div>
            )}
            <span className="text-[11px] text-[#9DA4B0]">Terbuang</span>
          </div>
        </div>

        {/* Primary Draw Action CTA when awaiting_draw */}
        {game.phase === 'awaiting_draw' && game.outcome.status === 'ongoing' && (
          <button
            type="button"
            onClick={onDrawCard}
            className="mt-3 w-full py-2.5 px-4 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-[#17130D] font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            Tarik Kartu ({getPlayerLabelId(game.activePlayer)})
          </button>
        )}

        {/* Discarded during check notice */}
        {game.discardedOnDraw.length > 0 && (
          <p className="mt-2 text-[11px] text-[#D4B475] text-center">
            {game.discardedOnDraw.length} kartu tidak dapat digunakan lalu dilewati otomatis:{' '}
            {game.discardedOnDraw.map((c) => getCardLabelId(c)).join(', ')}
          </p>
        )}
      </div>

      {/* Movement Budget & Turn Control */}
      <div className="rounded-xl bg-[#1B1F27] border border-white/8 p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[#9DA4B0]">Sisa Gerakan Giliran Ini</div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span
                className="font-mono text-2xl font-bold tabular-nums text-[#F3EFE6]"
                data-testid="remaining-moves"
              >
                {game.remainingMoves}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#9DA4B0]">
                / {game.maxMovesThisTurn} maks.
              </span>
            </div>
          </div>

          {game.phase === 'moving_pieces' && (
            <button
              type="button"
              onClick={onEndTurnEarly}
              disabled={game.mustResolveCheckFirst}
              title={
                game.mustResolveCheckFirst
                  ? 'Harus menyelamatkan Raja dari skak terlebih dahulu'
                  : 'Akhiri giliran tanpa memakai sisa gerakan'
              }
              className="py-2 px-3.5 rounded-lg border border-white/15 bg-[#262C37] hover:bg-[#313846] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold text-[#F3EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Akhiri Giliran
            </button>
          )}
        </div>

        {/* Visual Movement Pips */}
        {game.maxMovesThisTurn > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: game.maxMovesThisTurn }).map((_, idx) => {
              const used = idx < game.maxMovesThisTurn - game.remainingMoves;
              return (
                <span
                  key={idx}
                  className={`h-2 flex-1 rounded-sm transition-colors ${
                    used ? 'bg-[#3C4352]' : 'bg-[#E5A93C]'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Turn Notice Feedback */}
      {game.notice && (
        <div className={`rounded-lg border px-3 py-2.5 text-xs ${noticeAccent}`}>
          <div className="flex items-center gap-1.5 font-semibold text-[#F3EFE6]">
            {game.notice.kind === 'check' ||
            game.notice.kind === 'checkmate' ||
            game.notice.kind === 'warning' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />
            )}
            <span>{game.notice.title}</span>
          </div>
          <p className="mt-1 text-[#C6CBD4] leading-relaxed">{game.notice.detail}</p>
        </div>
      )}

      {/* Captured Pieces Trays (By Army Color) */}
      <div className="grid grid-cols-2 gap-2.5">
        {(['w', 'b'] as const).map((army) => {
          const list = game.captured[army];
          return (
            <div
              key={army}
              className="rounded-lg bg-[#12151A] border border-white/8 p-2.5"
              data-testid={`captured-${army}`}
            >
              <div className="flex items-center justify-between text-[11px] text-[#9DA4B0] mb-1.5">
                <span>Tertangkap ({getArmyLabelId(army)})</span>
                <span className="font-mono tabular-nums">{list.length}</span>
              </div>
              {list.length === 0 ? (
                <div className="text-[11px] text-[#5C6472] italic">Belum ada</div>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {list.map((p) => (
                    <span
                      key={p.id}
                      className="w-6 h-6 inline-flex items-center justify-center"
                      title={`${p.type.toUpperCase()} (${p.originalSquare})`}
                    >
                      <ChessPieceSvg type={p.type} color={p.color} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Move & Action History */}
      <div className="rounded-lg bg-[#12151A] border border-white/8 p-2.5 flex-1 min-h-[110px] max-h-[175px] flex flex-col">
        <div className="flex items-center justify-between text-xs font-semibold text-[#D8D4CA] mb-1.5">
          <span>Riwayat Langkah</span>
          <span className="text-[11px] font-mono tabular-nums text-[#9DA4B0]">
            {game.history.length}
          </span>
        </div>
        {game.history.length === 0 ? (
          <p className="text-xs text-[#6B7280] my-auto text-center">
            Tarik kartu pertama untuk memulai permainan.
          </p>
        ) : (
          <ol className="overflow-y-auto space-y-1 pr-1 text-xs">
            {[...game.history].reverse().map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-2 py-1 border-b border-white/5 last:border-none"
              >
                <span className="font-mono text-[11px] tabular-nums text-[#7C8594] shrink-0">
                  #{item.turnNumber}
                </span>
                <span className="text-[#E5A93C] font-medium shrink-0">
                  {item.player === 'A' ? 'A' : 'B'}·{item.army === 'w' ? 'P' : 'H'}
                </span>
                <span className="text-[#D4D8DF] leading-snug">{item.summary}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
};
