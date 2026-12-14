import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play, ShieldAlert, Crown, X } from 'lucide-react';
import type { Card, Language } from '../types/game';
import { UI_COPY } from '../i18n/translations';
import { CardBackButton, CardFront } from './CardVisual';
import { ChessPieceSvg } from './ChessPieceSvg';

interface TutorialModalProps {
  lang: Language;
  onComplete: () => void;
  onSkip: () => void;
}

const DEMO_NUMBER_CARD: Card = {
  id: 'tut-num-3',
  category: 'number',
  value: 3,
  color: 'cobalt',
};

const DEMO_ACTION_CARDS: Card[] = [
  { id: 'tut-skip', category: 'action', kind: 'skip', color: 'crimson' },
  { id: 'tut-rev', category: 'action', kind: 'reverse', color: 'amber' },
  { id: 'tut-d2', category: 'action', kind: 'draw_two', color: 'emerald' },
  { id: 'tut-wild', category: 'action', kind: 'wild', color: 'obsidian' },
];

export const TutorialModal: React.FC<TutorialModalProps> = ({
  lang,
  onComplete,
  onSkip,
}) => {
  const copy = UI_COPY[lang];
  const steps = copy.tutorialSteps;
  const [stepIdx, setStepIdx] = useState(0);

  // Interactive states inside tutorial steps for hands-on learning
  const [demoDrawn, setDemoDrawn] = useState(false);
  const [demoMovedKnight, setDemoMovedKnight] = useState(false);
  const [demoMovedPawn, setDemoMovedPawn] = useState(false);

  const currentStep = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;

  const renderStepVisual = () => {
    switch (stepIdx) {
      case 0:
        return (
          <div className="flex items-center justify-center gap-5 py-3">
            <CardBackButton
              lang={lang}
              compact
              interactive
              onClick={() => setDemoDrawn(true)}
              label={copy.drawCardCta}
            />
            <span className="text-[#9DA4B0] text-sm" aria-hidden="true">
              →
            </span>
            {demoDrawn ? (
              <div className="animate-card-reveal">
                <CardFront card={DEMO_NUMBER_CARD} lang={lang} compact />
              </div>
            ) : (
              <div className="w-20 h-28 rounded-xl border border-dashed border-[#E5A93C]/45 bg-[#1B2028] flex items-center justify-center text-center px-2">
                <span className="text-[11px] text-[#E5A93C]">
                  {lang === 'id' ? 'Klik untuk uji!' : 'Click to draw!'}
                </span>
              </div>
            )}
          </div>
        );

      case 1:
        return (
          <div className="flex items-center justify-center gap-3 py-3">
            {([1, 2, 3, 4] as const).map((n) => (
              <CardFront
                key={n}
                lang={lang}
                compact
                card={{
                  id: `tut-n-${n}`,
                  category: 'number',
                  value: n,
                  color:
                    n === 1 ? 'crimson' : n === 2 ? 'emerald' : n === 3 ? 'cobalt' : 'amber',
                }}
              />
            ))}
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col items-center gap-2.5 py-2">
            <div className="grid grid-cols-3 gap-1.5 p-2 rounded-lg bg-[#3D2417] border border-[#6E452E]">
              <button
                type="button"
                onClick={() => setDemoMovedKnight(true)}
                className={`w-14 h-14 rounded-sm flex items-center justify-center relative cursor-pointer ${
                  demoMovedKnight ? 'bg-[#8D5B3C]' : 'bg-[#EBD5B3] ring-2 ring-[#E5A93C]'
                }`}
              >
                <span className={`w-10 h-10 ${demoMovedKnight ? 'opacity-60' : ''}`}>
                  <ChessPieceSvg type="n" color="w" />
                </span>
                {demoMovedKnight && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#111418] text-[#E5A93C] text-[10px] font-bold flex items-center justify-center">
                    ✓
                  </span>
                )}
              </button>
              <div className="w-14 h-14 rounded-sm bg-[#8D5B3C]" />
              <button
                type="button"
                onClick={() => setDemoMovedPawn(true)}
                className={`w-14 h-14 rounded-sm flex items-center justify-center relative cursor-pointer ${
                  demoMovedPawn ? 'bg-[#8D5B3C]' : 'bg-[#EBD5B3] ring-2 ring-[#E5A93C]'
                }`}
              >
                <span className={`w-10 h-10 ${demoMovedPawn ? 'opacity-60' : ''}`}>
                  <ChessPieceSvg type="p" color="w" />
                </span>
                {demoMovedPawn && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#111418] text-[#E5A93C] text-[10px] font-bold flex items-center justify-center">
                    ✓
                  </span>
                )}
              </button>
            </div>
            <span className="text-[11px] text-[#E5A93C]">
              {demoMovedKnight && demoMovedPawn
                ? lang === 'id'
                  ? 'Hebat! Kedua bidak berbeda telah bergerak 1×.'
                  : 'Nice! Both distinct pieces moved once.'
                : lang === 'id'
                  ? 'Klik Kuda dan Pion untuk menandai gerakan unik.'
                  : 'Click both the Knight and Pawn to test separate moves.'}
            </span>
          </div>
        );

      case 3:
        return (
          <div className="flex flex-wrap items-center justify-center gap-2.5 py-3">
            {DEMO_ACTION_CARDS.map((card) => (
              <CardFront key={card.id} card={card} lang={lang} compact />
            ))}
          </div>
        );

      case 4:
        return (
          <div className="flex items-center justify-center gap-4 py-3">
            <div className="w-16 h-16 rounded-lg bg-[#DC2626]/30 border-2 border-[#FCA5A5] flex items-center justify-center p-2">
              <ChessPieceSvg type="k" color="b" />
            </div>
            <ShieldAlert className="w-7 h-7 text-[#FBBF24]" />
            <div className="rounded-lg bg-[#232834] border border-white/10 px-3 py-2 text-xs text-[#F3EFE6]">
              <div className="font-mono font-bold text-[#FBBF24] tabular-nums">
                {lang === 'id' ? 'Sisa Gerakan: 0' : 'Remaining Moves: 0'}
              </div>
              <div className="text-[11px] text-[#9DA4B0]">
                {lang === 'id' ? 'Berhenti saat Skak' : 'Turn stops on Check'}
              </div>
            </div>
          </div>
        );

      case 5:
      default:
        return (
          <div className="flex items-center justify-center gap-4 py-3">
            <div className="w-16 h-16 rounded-lg bg-[#E5A93C]/20 border border-[#E5A93C] flex items-center justify-center p-2">
              <ChessPieceSvg type="q" color="w" />
            </div>
            <Crown className="w-8 h-8 text-[#E5A93C]" />
            <div className="w-16 h-16 rounded-lg bg-[#DC2626]/35 border border-[#FCA5A5] flex items-center justify-center p-2">
              <ChessPieceSvg type="k" color="b" />
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.tutorialHeader}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#161920] border border-[#E5A93C]/35 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/10 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F3EFE6]">
              {copy.tutorialHeader}
            </h2>
            <p className="text-xs text-[#9DA4B0] tabular-nums">
              {copy.tutorialStepLabel} {stepIdx + 1} / {steps.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label={copy.tutorialSkip}
            className="text-xs font-medium text-[#9DA4B0] hover:text-[#F3EFE6] flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-white/8 cursor-pointer"
          >
            <span>{copy.tutorialSkip}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Step Progress Strip */}
        <div className="grid grid-cols-6 gap-1 px-5 pt-3 shrink-0" aria-hidden="true">
          {steps.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= stepIdx ? 'bg-[#E5A93C]' : 'bg-white/12'
              }`}
            />
          ))}
        </div>

        {/* Body */}
        <div className="px-5 py-4 overflow-y-auto flex-1">
          <div className="rounded-xl bg-[#111419] border border-white/8 px-4 py-3 mb-4">
            {renderStepVisual()}
          </div>

          <div className="text-xs font-medium text-[#E5A93C] mb-1">{currentStep.subtitle}</div>
          <h3 className="font-display text-xl font-bold text-[#F3EFE6]">
            {currentStep.title}
          </h3>
          <p className="mt-2 text-sm text-[#C8CDD6] leading-relaxed">
            {currentStep.description}
          </p>
          <p className="mt-3 text-xs text-[#9DA4B0]">{currentStep.tip}</p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-[#14171D] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            disabled={stepIdx === 0}
            className="py-2 px-3.5 rounded-lg border border-white/12 bg-[#1D212A] hover:bg-[#262B36] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-[#D8D4CA] flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{copy.tutorialPrev}</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onComplete}
              className="py-2 px-5 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-xs font-semibold text-[#17130D] flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{copy.tutorialStart}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              className="py-2 px-5 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-xs font-semibold text-[#17130D] flex items-center gap-1 cursor-pointer"
            >
              <span>{copy.tutorialNext}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
