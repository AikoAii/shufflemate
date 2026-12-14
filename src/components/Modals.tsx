import React from 'react';
import { X, Trophy, Scale, RotateCcw, Home, Sparkles, BookOpen } from 'lucide-react';
import type {
  ArmyColor,
  GameState,
  Language,
  PromotablePieceType,
  WildOption,
} from '../types/game';
import {
  formatOutcomeText,
  getArmyName,
  getPieceName,
  UI_COPY,
} from '../i18n/translations';
import { ChessPieceSvg } from './ChessPieceSvg';

interface PromotionModalProps {
  lang: Language;
  army: ArmyColor;
  onSelect: (piece: PromotablePieceType) => void;
  onCancel: () => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  lang,
  army,
  onSelect,
  onCancel,
}) => {
  const copy = UI_COPY[lang];
  const choices: PromotablePieceType[] = ['q', 'r', 'b', 'n'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.promotionTitle}
    >
      <div className="w-full max-w-sm rounded-xl bg-[#181C23] border border-[#E5A93C]/40 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#F3EFE6]">
            {copy.promotionTitle}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label={copy.cancelLabel}
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-[#9DA4B0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-[#9DA4B0] mb-4">{copy.promotionDesc}</p>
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
              <span className="text-xs font-medium text-[#F3EFE6]">
                {getPieceName(lang, type)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface WildRevivalModalProps {
  lang: Language;
  army: ArmyColor;
  options: WildOption[];
  onSelect: (capturedPieceId: string) => void;
}

export const WildRevivalModal: React.FC<WildRevivalModalProps> = ({
  lang,
  army,
  options,
  onSelect,
}) => {
  const copy = UI_COPY[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.wildTitle}
    >
      <div className="w-full max-w-md rounded-xl bg-[#181C23] border border-[#E5A93C]/50 p-5 shadow-2xl">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-[#E5A93C]" />
          <h2 className="font-display text-lg font-bold text-[#F3EFE6]">{copy.wildTitle}</h2>
        </div>
        <p className="text-xs text-[#9DA4B0] mb-4 leading-relaxed">
          {copy.wildDesc} ({getArmyName(lang, army)})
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
                {getPieceName(lang, opt.capturedPiece.type)}
              </span>
              <span className="text-[11px] font-mono text-[#E5A93C]">
                {copy.toSquarePrefix} {opt.targetSquare}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SettingsRulesModalProps {
  lang: Language;
  soundEnabled: boolean;
  soundVolume: number;
  showMoveHints: boolean;
  isPlaying: boolean;
  onChangeLanguage: (lang: Language) => void;
  onToggleSound: () => void;
  onChangeVolume: (vol: number) => void;
  onToggleMoveHints: () => void;
  onOpenTutorial: () => void;
  onClose: () => void;
  onRestart?: () => void;
  onBackToTitle?: () => void;
}

export const SettingsRulesModal: React.FC<SettingsRulesModalProps> = ({
  lang,
  soundEnabled,
  soundVolume,
  showMoveHints,
  isPlaying,
  onChangeLanguage,
  onToggleSound,
  onChangeVolume,
  onToggleMoveHints,
  onOpenTutorial,
  onClose,
  onRestart,
  onBackToTitle,
}) => {
  const copy = UI_COPY[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.settingsTitle}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#161920] border border-white/12 shadow-2xl max-h-[86vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3 border-b border-white/10 shrink-0">
          <h2 className="font-display text-xl font-bold text-[#F3EFE6]">
            {copy.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeSettingsAria}
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-[#9DA4B0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-4 overflow-y-auto flex-1 space-y-4">
          {/* Language Selector */}
          <div className="rounded-lg bg-[#1D212A] border border-white/8 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-[#F3EFE6]">{copy.languageLabel}</span>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#12151B] border border-white/8">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#E5A93C] text-[#17130D]'
                    : 'text-[#9DA4B0] hover:text-[#F3EFE6]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('id')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'id'
                    ? 'bg-[#E5A93C] text-[#17130D]'
                    : 'text-[#9DA4B0] hover:text-[#F3EFE6]'
                }`}
              >
                Bahasa Indonesia
              </button>
            </div>
          </div>

          {/* Audio Controls */}
          <div className="rounded-lg bg-[#1D212A] border border-white/8 px-3.5 py-2.5 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#F3EFE6]">{copy.soundLabel}</div>
                <div className="text-xs text-[#9DA4B0]">{copy.soundDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={onToggleSound}
                className="w-4 h-4 accent-[#E5A93C]"
              />
            </label>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/8">
              <label htmlFor="sound-volume-slider" className="text-xs text-[#C8CDD6]">
                {copy.volumeLabel}
              </label>
              <div className="flex items-center gap-2.5 flex-1 max-w-[200px]">
                <input
                  id="sound-volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(soundVolume * 100)}
                  disabled={!soundEnabled}
                  onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                  className="w-full accent-[#E5A93C] disabled:opacity-40 cursor-pointer"
                />
                <span className="text-xs font-mono tabular-nums text-[#E5A93C] w-9 text-right">
                  {Math.round(soundVolume * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Legal Move Hints */}
          <label className="flex items-center justify-between rounded-lg bg-[#1D212A] border border-white/8 px-3.5 py-2.5 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#F3EFE6]">{copy.moveHintsLabel}</div>
              <div className="text-xs text-[#9DA4B0]">{copy.moveHintsDesc}</div>
            </div>
            <input
              type="checkbox"
              checked={showMoveHints}
              onChange={onToggleMoveHints}
              className="w-4 h-4 accent-[#E5A93C]"
            />
          </label>

          {/* Tutorial Replay */}
          <button
            type="button"
            onClick={onOpenTutorial}
            className="w-full py-2.5 px-3.5 rounded-lg border border-[#E5A93C]/35 bg-[#201D17] hover:bg-[#2B251B] text-xs font-semibold text-[#E5A93C] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>{copy.replayTutorial}</span>
          </button>

          {/* Rules Summary */}
          <div className="space-y-2.5 text-xs text-[#C8CDD6] leading-relaxed border-t border-white/10 pt-4">
            <h3 className="font-semibold text-sm text-[#E5A93C]">{copy.rulesHeader}</h3>
            <ul className="space-y-1.5 list-disc pl-4">
              {copy.rulesBullets.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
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
              <span>{copy.backToTitle}</span>
            </button>
          )}
          {isPlaying && onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className="py-2 px-3.5 rounded-lg border border-white/12 bg-[#1D212A] hover:bg-[#262B36] text-xs font-medium text-[#F3EFE6] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.restartShort}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-xs font-semibold text-[#17130D] cursor-pointer"
          >
            {isPlaying ? copy.resumeLabel : copy.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  lang: Language;
  game: GameState;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  lang,
  game,
  onPlayAgain,
  onBackToTitle,
}) => {
  const outcomeText = formatOutcomeText(lang, game.outcome);
  if (!outcomeText) return null;

  const copy = UI_COPY[lang];
  const isCheckmate = game.outcome.status === 'checkmate';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={outcomeText.headline}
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
          {outcomeText.headline}
        </h2>
        <p className="mt-1.5 text-sm text-[#C8CDD6]">{outcomeText.detail}</p>

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-lg bg-[#1D212A] border border-white/8 p-2.5">
            <div className="text-[11px] text-[#9DA4B0]">{copy.totalTurns}</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F3EFE6]">
              {game.turnNumber}
            </div>
          </div>
          <div className="rounded-lg bg-[#1D212A] border border-white/8 p-2.5">
            <div className="text-[11px] text-[#9DA4B0]">{copy.whiteCaptured}</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F3EFE6]">
              {game.captured.w.length}
            </div>
          </div>
          <div className="rounded-lg bg-[#1D212A] border border-white/8 p-2.5">
            <div className="text-[11px] text-[#9DA4B0]">{copy.blackCaptured}</div>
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
            {copy.backToTitle}
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="py-2.5 px-6 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-sm font-semibold text-[#17130D] cursor-pointer"
          >
            {copy.playAgain}
          </button>
        </div>
      </div>
    </div>
  );
};
