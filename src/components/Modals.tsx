import React from 'react';
import { X, Trophy, Scale, RotateCcw, Home, Sparkles } from 'lucide-react';
import type {
  ArmyColor,
  GameState,
  PromotablePieceType,
  WildOption,
} from '../types/game';
import { getArmyLabelId, getPieceNameId, getPlayerLabelId } from '../engine/gameEngine';
import { ChessPieceSvg } from './ChessPieceSvg';

interface PromotionModalProps {
  army: ArmyColor;
  onSelect: (piece: PromotablePieceType) => void;
  onCancel: () => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  army,
  onSelect,
  onCancel,
}) => {
  const choices: PromotablePieceType[] = ['q', 'r', 'b', 'n'];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Promosi Pion"
    >
      <div className="w-full max-w-sm rounded-xl bg-[#181C23] border border-[#E5A93C]/40 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#F3EFE6]">Promosi Pion</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Batal promosi"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-[#9DA4B0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-[#9DA4B0] mb-4">
          Pilih bidak baru untuk menggantikan pion Anda. Bidak hasil promosi tidak dapat bergerak lagi pada giliran ini.
        </p>
        <div className="grid grid-cols-4 gap-2.5">
          {choices.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onSelect(type)}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-white/10 bg-[#222731] hover:border-[#E5A93C] hover:bg-[#2A303D] p-3 transition-colors cursor-pointer"
            >
              <span className="w-10 h-10">
                <ChessPieceSvg type={type} color={army} />
              </span>
              <span className="text-xs font-medium text-[#F3EFE6]">{getPieceNameId(type)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface WildRevivalModalProps {
  army: ArmyColor;
  options: WildOption[];
  onSelect: (capturedPieceId: string) => void;
}

export const WildRevivalModal: React.FC<WildRevivalModalProps> = ({
  army,
  options,
  onSelect,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Bidak untuk Dibangkitkan (Kartu Bebas)"
    >
      <div className="w-full max-w-md rounded-xl bg-[#181C23] border border-[#E5A93C]/50 p-5 shadow-2xl">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-[#E5A93C]" />
          <h2 className="font-display text-lg font-bold text-[#F3EFE6]">
            Kartu Bebas (Wild) — Bangkitkan Bidak
          </h2>
        </div>
        <p className="text-xs text-[#9DA4B0] mb-4 leading-relaxed">
          Pilih satu bidak {getArmyLabelId(army)} yang telah tertangkap untuk dikembalikan ke petak asalnya yang kosong.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
          {options.map((opt) => (
            <button
              key={opt.capturedPiece.id}
              type="button"
              onClick={() => onSelect(opt.capturedPiece.id)}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-white/12 bg-[#212630] hover:border-[#E5A93C] hover:bg-[#2B313E] p-3 transition-colors cursor-pointer"
            >
              <span className="w-10 h-10">
                <ChessPieceSvg type={opt.capturedPiece.type} color={army} />
              </span>
              <span className="text-xs font-semibold text-[#F3EFE6]">
                {getPieceNameId(opt.capturedPiece.type)}
              </span>
              <span className="text-[11px] font-mono text-[#E5A93C]">
                → petak {opt.targetSquare}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SettingsRulesModalProps {
  soundEnabled: boolean;
  showMoveHints: boolean;
  isPlaying: boolean;
  onToggleSound: () => void;
  onToggleMoveHints: () => void;
  onClose: () => void;
  onRestart?: () => void;
  onBackToTitle?: () => void;
}

export const SettingsRulesModal: React.FC<SettingsRulesModalProps> = ({
  soundEnabled,
  showMoveHints,
  isPlaying,
  onToggleSound,
  onToggleMoveHints,
  onClose,
  onRestart,
  onBackToTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan dan Aturan Permainan"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#161920] border border-white/12 shadow-2xl max-h-[86vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3 border-b border-white/10 shrink-0">
          <h2 className="font-display text-xl font-bold text-[#F3EFE6]">
            Pengaturan & Aturan Main
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-[#9DA4B0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-4 overflow-y-auto flex-1 space-y-4">
          {/* Settings toggles */}
          <div className="space-y-2.5">
            <label className="flex items-center justify-between rounded-lg bg-[#1D212A] border border-white/8 px-3.5 py-2.5 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#F3EFE6]">Efek Suara Meja</div>
                <div className="text-xs text-[#9DA4B0]">Suara langkah bidak, penarikan kartu, dan skak</div>
              </div>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={onToggleSound}
                className="w-4 h-4 accent-[#E5A93C]"
              />
            </label>

            <label className="flex items-center justify-between rounded-lg bg-[#1D212A] border border-white/8 px-3.5 py-2.5 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#F3EFE6]">Petunjuk Langkah Sah</div>
                <div className="text-xs text-[#9DA4B0]">Tampilkan titik tujuan dan lingkaran tangkap di papan</div>
              </div>
              <input
                type="checkbox"
                checked={showMoveHints}
                onChange={onToggleMoveHints}
                className="w-4 h-4 accent-[#E5A93C]"
              />
            </label>
          </div>

          {/* Concise Rules Summary in Bahasa Indonesia */}
          <div className="space-y-3 text-xs text-[#C8CDD6] leading-relaxed border-t border-white/10 pt-4">
            <h3 className="font-semibold text-sm text-[#E5A93C]">Aturan Ringkas Chess × UNO</h3>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>
                <strong className="text-[#F3EFE6]">Kartu Angka (1–4):</strong> Menentukan batas maksimal bidak berbeda yang boleh digerakkan pada giliran tersebut. Satu bidak fisik hanya bisa bergerak 1× per giliran.
              </li>
              <li>
                <strong className="text-[#F3EFE6]">Pembatasan Pembuka:</strong> Kartu Angka pertama yang ditarik masing-masing pemain dibatasi maksimal 1 gerakan.
              </li>
              <li>
                <strong className="text-[#F3EFE6]">Aturan Berhenti Skak:</strong> Menyerang Raja lawan (Skak) langsung mengakhiri giliran dan menghanguskan sisa gerakan. Saat dalam skak, kartu aksi dibuang otomatis dan langkah pertama wajib menyelamatkan Raja.
              </li>
              <li>
                <strong className="text-[#F3EFE6]">Lewati (Skip):</strong> Pemain kehilangan seluruh giliran tanpa menggerakkan bidak.
              </li>
              <li>
                <strong className="text-[#F3EFE6]">Tukar Pasukan (Reverse):</strong> Menukar kendali Putih dan Hitam antara Pemain A dan Pemain B lalu memutar papan 180°.
              </li>
              <li>
                <strong className="text-[#F3EFE6]">Tarik Dua (+2) & Bebas (Wild):</strong> Membangkitkan kembali bidak yang tertangkap ke petak awalnya (Tarik Dua otomatis hingga 2 bidak sesuai prioritas Pion→Kuda→Gajah→Benteng→Menteri; Wild memilih 1 bidak secara manual).
              </li>
            </ul>
          </div>
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-white/10 bg-[#14171D] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          {isPlaying && onBackToTitle && (
            <button
              type="button"
              onClick={onBackToTitle}
              className="py-2 px-3.5 rounded-lg border border-white/12 bg-[#1D212A] hover:bg-[#262B36] text-xs font-medium text-[#D8D4CA] flex items-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Layar Judul</span>
            </button>
          )}
          {isPlaying && onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className="py-2 px-3.5 rounded-lg border border-white/12 bg-[#1D212A] hover:bg-[#262B36] text-xs font-medium text-[#F3EFE6] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Mulai Ulang</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-xs font-semibold text-[#17130D] cursor-pointer"
          >
            {isPlaying ? 'Lanjutkan' : 'Tutup'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  game: GameState;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  game,
  onPlayAgain,
  onBackToTitle,
}) => {
  if (game.outcome.status === 'ongoing') return null;

  const isCheckmate = game.outcome.status === 'checkmate';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pertandingan Selesai"
    >
      <div className="w-full max-w-md rounded-xl bg-[#161920] border border-[#E5A93C]/50 p-6 shadow-2xl text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-[#262118] border border-[#E5A93C]/40 flex items-center justify-center mb-3">
          {isCheckmate ? (
            <Trophy className="w-6 h-6 text-[#E5A93C]" />
          ) : (
            <Scale className="w-6 h-6 text-[#9DA4B0]" />
          )}
        </div>

        <h2 className="font-display text-2xl font-bold text-[#F3EFE6]">
          {game.outcome.status === 'checkmate'
            ? `${getPlayerLabelId(game.outcome.winner)} Menang!`
            : 'Permainan Seri (Stalemate)'}
        </h2>
        <p className="mt-1.5 text-sm text-[#C8CDD6]">
          {game.outcome.status === 'checkmate'
            ? `Skakmat dengan pasukan ${getArmyLabelId(game.outcome.winningArmy)}.`
            : game.outcome.reason}
        </p>

        {/* Match Metrics */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-lg bg-[#1D212A] border border-white/8 p-2.5">
            <div className="text-[11px] text-[#9DA4B0]">Total Giliran</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F3EFE6]">
              {game.turnNumber}
            </div>
          </div>
          <div className="rounded-lg bg-[#1D212A] border border-white/8 p-2.5">
            <div className="text-[11px] text-[#9DA4B0]">Putih Jatuh</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F3EFE6]">
              {game.captured.w.length}
            </div>
          </div>
          <div className="rounded-lg bg-[#1D212A] border border-white/8 p-2.5">
            <div className="text-[11px] text-[#9DA4B0]">Hitam Jatuh</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F3EFE6]">
              {game.captured.b.length}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBackToTitle}
            className="py-2.5 px-4 rounded-lg border border-white/15 bg-[#1D212A] hover:bg-[#262B36] text-sm font-medium text-[#D8D4CA] cursor-pointer"
          >
            Layar Judul
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="py-2.5 px-6 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-sm font-semibold text-[#17130D] cursor-pointer"
          >
            Main Lagi
          </button>
        </div>
      </div>
    </div>
  );
};
