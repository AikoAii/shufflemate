import React from 'react';
import { Ban, RefreshCw, Layers, Sparkles } from 'lucide-react';
import type { Card, CardColor, Language } from '../types/game';
import { getCardFooterLabel, UI_COPY } from '../i18n/translations';

const COLOR_STYLES: Record<
  CardColor,
  {
    bg: string;
    border: string;
    innerFrame: string;
    text: string;
  }
> = {
  crimson: {
    bg: 'bg-[#A62A24]',
    border: 'border-[#F2B3A8]/35',
    innerFrame: 'border-[#FCE5DF]/25',
    text: 'text-[#FFF4EE]',
  },
  cobalt: {
    bg: 'bg-[#1D4FA8]',
    border: 'border-[#A3C5FF]/35',
    innerFrame: 'border-[#E0ECFF]/25',
    text: 'text-[#F2F7FF]',
  },
  emerald: {
    bg: 'bg-[#147448]',
    border: 'border-[#9BE8C3]/35',
    innerFrame: 'border-[#DCFCEB]/25',
    text: 'text-[#F0FDF6]',
  },
  amber: {
    bg: 'bg-[#B36A12]',
    border: 'border-[#FAD68F]/35',
    innerFrame: 'border-[#FEF2D6]/25',
    text: 'text-[#FFF9EC]',
  },
  obsidian: {
    bg: 'bg-[#2C1D4E]',
    border: 'border-[#E5A93C]/55',
    innerFrame: 'border-[#E5A93C]/35',
    text: 'text-[#FDF7E7]',
  },
};

interface CardFrontProps {
  card: Card;
  lang: Language;
  compact?: boolean;
  className?: string;
}

export const CardFront: React.FC<CardFrontProps> = ({
  card,
  lang,
  compact = false,
  className = '',
}) => {
  const style = COLOR_STYLES[card.color];

  let cornerLabel = '';
  if (card.category === 'number') {
    cornerLabel = String(card.value);
  } else {
    switch (card.kind) {
      case 'skip':
        cornerLabel = 'SKP';
        break;
      case 'reverse':
        cornerLabel = 'REV';
        break;
      case 'draw_two':
        cornerLabel = '+2';
        break;
      case 'wild':
        cornerLabel = 'WLD';
        break;
    }
  }

  const footerLabel = getCardFooterLabel(lang, card);

  return (
    <div
      className={`relative select-none rounded-xl border ${style.bg} ${style.border} ${style.text} shadow-lg flex flex-col justify-between overflow-hidden ${
        compact ? 'w-20 h-28 p-2' : 'w-28 h-40 p-2.5'
      } ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-1.5 rounded-lg border ${style.innerFrame}`}
      />

      <div className="relative z-10 flex items-center justify-between leading-none">
        <span
          className={`font-mono font-bold tabular-nums tracking-tight ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          {cornerLabel}
        </span>
        {card.category === 'action' && card.kind === 'wild' && (
          <span className="flex gap-0.5" aria-hidden="true">
            <span className="w-1.5 h-1.5 rounded-sm bg-[#E24B42]" />
            <span className="w-1.5 h-1.5 rounded-sm bg-[#3C7EE8]" />
            <span className="w-1.5 h-1.5 rounded-sm bg-[#23A86B]" />
            <span className="w-1.5 h-1.5 rounded-sm bg-[#E5A93C]" />
          </span>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-center flex-1">
        {card.category === 'number' ? (
          <span
            className={`font-display font-bold tabular-nums leading-none drop-shadow-sm ${
              compact ? 'text-4xl' : 'text-5xl'
            }`}
          >
            {card.value}
          </span>
        ) : (
          <div className="flex flex-col items-center justify-center">
            {card.kind === 'skip' && <Ban className={compact ? 'w-8 h-8' : 'w-11 h-11'} strokeWidth={2.2} />}
            {card.kind === 'reverse' && (
              <RefreshCw className={compact ? 'w-8 h-8' : 'w-11 h-11'} strokeWidth={2.2} />
            )}
            {card.kind === 'draw_two' && (
              <div className="flex flex-col items-center">
                <Layers className={compact ? 'w-6 h-6 mb-0.5' : 'w-8 h-8 mb-0.5'} strokeWidth={2.1} />
                <span className={`font-mono font-bold leading-none ${compact ? 'text-lg' : 'text-2xl'}`}>
                  +2
                </span>
              </div>
            )}
            {card.kind === 'wild' && (
              <Sparkles className={compact ? 'w-8 h-8 text-[#E5A93C]' : 'w-11 h-11 text-[#E5A93C]'} strokeWidth={2} />
            )}
          </div>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-between leading-none">
        <span
          className={`font-semibold tracking-wide uppercase ${
            compact ? 'text-[9px] w-full text-center' : 'text-[10px]'
          } opacity-95`}
        >
          {footerLabel}
        </span>
        {!compact && (
          <span className="font-mono font-bold tabular-nums rotate-180 opacity-75 text-xs">
            {cornerLabel}
          </span>
        )}
      </div>
    </div>
  );
};

interface CardBackProps {
  lang: Language;
  compact?: boolean;
  count?: number;
  interactive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  label?: string;
}

export const CardBackButton: React.FC<CardBackProps> = ({
  lang,
  compact = false,
  count,
  interactive = false,
  disabled = false,
  onClick,
  label,
}) => {
  const copy = UI_COPY[lang];
  const cardUnit = lang === 'id' ? 'kartu' : 'left';

  const content = (
    <div
      className={`relative select-none rounded-xl border border-[#E5A93C]/45 bg-[#201917] shadow-lg flex flex-col items-center justify-center overflow-hidden ${
        compact ? 'w-20 h-28 p-2' : 'w-28 h-40 p-2.5'
      } ${
        interactive && !disabled
          ? 'ring-2 ring-[#E5A93C] ring-offset-2 ring-offset-[#1a1e24] group-hover:-translate-y-1 transition-transform duration-150'
          : ''
      }`}
    >
      <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#E5A93C]/25" />
      <svg viewBox="0 0 64 64" className={compact ? 'w-9 h-9' : 'w-12 h-12'} aria-hidden="true">
        <polygon
          points="32,6 56,32 32,58 8,32"
          fill="none"
          stroke="#E5A93C"
          strokeWidth="2"
          opacity="0.7"
        />
        <polygon
          points="32,14 48,32 32,50 16,32"
          fill="#3A2922"
          stroke="#E5A93C"
          strokeWidth="1.2"
          opacity="0.9"
        />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="#F5E5C0"
          fontSize="11"
          fontWeight="700"
          fontFamily="Fraunces, serif"
        >
          SM
        </text>
      </svg>
      <span className="mt-1.5 text-[11px] font-semibold text-[#F3EFE6] tracking-wide whitespace-nowrap">
        {interactive ? (disabled ? copy.waitingLabel : copy.tapToDraw) : copy.drawPileLabel}
      </span>
      {typeof count === 'number' && (
        <span className="mt-0.5 text-[11px] font-mono tabular-nums text-[#E5A93C]">
          {count} {cardUnit}
        </span>
      )}
    </div>
  );

  if (!interactive) {
    return content;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label ?? copy.drawCardCta}
      className="group relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
    >
      {content}
    </button>
  );
};
