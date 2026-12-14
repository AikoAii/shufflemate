import React, { useState } from 'react';
import { BookOpen, Play, Settings } from 'lucide-react';
import type { Card, Language } from '../types/game';
import { UI_COPY } from '../i18n/translations';
import { CardFront } from './CardVisual';
import { ChessPieceSvg } from './ChessPieceSvg';

interface TitleScreenProps {
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  onStart: () => void;
  onOpenTutorial: () => void;
  onOpenSettings: () => void;
}

const SHOWCASE_CARD_A: Card = {
  id: 'title-card-3',
  category: 'number',
  value: 3,
  color: 'crimson',
};

const SHOWCASE_CARD_B: Card = {
  id: 'title-card-rev',
  category: 'action',
  kind: 'reverse',
  color: 'cobalt',
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  onChangeLanguage,
  onStart,
  onOpenTutorial,
  onOpenSettings,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const copy = UI_COPY[lang];

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#0E1014] flex flex-col justify-between">
      {/* Tabletop Key-Art Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        {!imgFailed ? (
          <img
            src="/src/assets/images/title_bg_1797230121897.jpg"
            alt="Walnut chessboard with carved ivory and ebony pieces and tactical game cards"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-75"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#171A20] via-[#1B1714] to-[#0D0F12]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0E12] via-[#0C0E12]/90 to-[#0C0E12]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E12] via-transparent to-[#0C0E12]/50" />
      </div>

      {/* Top Language Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-5 flex items-center justify-end">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#161920]/90 border border-white/12"
          role="group"
          aria-label={copy.languageLabel}
        >
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              lang === 'en'
                ? 'bg-[#E5A93C] text-[#17130D]'
                : 'text-[#9DA4B0] hover:text-[#F3EFE6]'
            }`}
          >
            EN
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
            ID
          </button>
        </div>
      </header>

      {/* Main Split Showcase */}
      <section className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-8 flex flex-col lg:flex-row items-center justify-between gap-10">
        {/* Left Lockup & Actions */}
        <div className="max-w-xl w-full">
          {/* Custom SHUFFLEMATE SVG Crest + Wordmark */}
          <div className="flex items-center gap-3.5 mb-5">
            <svg viewBox="0 0 60 60" className="w-14 h-14 shrink-0" aria-hidden="true">
              <rect
                x="4"
                y="8"
                width="34"
                height="44"
                rx="6"
                fill="#221914"
                stroke="#E5A93C"
                strokeWidth="2"
                transform="rotate(-8 21 30)"
              />
              <rect
                x="22"
                y="8"
                width="34"
                height="44"
                rx="6"
                fill="#A62A24"
                stroke="#F5D799"
                strokeWidth="2"
                transform="rotate(7 39 30)"
              />
              <path
                d="M39 20l3 6 6-2-2 11H32l-2-11 6 2 3-6z"
                fill="#FFF4EE"
              />
              <rect x="31" y="37" width="16" height="3.5" rx="1.5" fill="#E5A93C" />
            </svg>
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3EFE6] leading-none">
                SHUFFLEMATE
              </div>
              <div className="mt-1 text-xs font-medium tracking-wider uppercase text-[#E5A93C]">
                {copy.subtitleTag}
              </div>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F3EFE6] leading-[1.12] [text-wrap:balance]">
            {copy.titleHeadline}
          </h1>

          <p className="mt-4 text-base text-[#C6CBD4] leading-relaxed max-w-md">
            {copy.titleBody}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="py-3 px-6 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-[#17130D] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{copy.playGame}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTutorial}
              className="py-3 px-5 rounded-lg border border-white/15 bg-[#191D24]/90 hover:bg-[#232832] text-[#F3EFE6] font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{copy.howToPlay}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="py-3 px-5 rounded-lg border border-white/15 bg-[#191D24]/90 hover:bg-[#232832] text-[#F3EFE6] font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span>{copy.settings}</span>
            </button>
          </div>
        </div>

        {/* Right Subtle Animated Chess & Card Vignette (Desktop) */}
        <div
          className="hidden lg:flex relative w-[340px] h-[280px] items-center justify-center shrink-0 pointer-events-none"
          aria-hidden="true"
        >
          <div className="absolute -left-2 top-6 animate-float-slow">
            <CardFront card={SHOWCASE_CARD_B} lang={lang} />
          </div>
          <div className="relative z-10 translate-x-6 -translate-y-2 animate-float-slow-alt">
            <CardFront card={SHOWCASE_CARD_A} lang={lang} />
          </div>
          <div className="absolute right-0 bottom-2 w-20 h-20 drop-shadow-2xl">
            <ChessPieceSvg type="k" color="w" />
          </div>
          <div className="absolute left-4 bottom-0 w-16 h-16 drop-shadow-2xl">
            <ChessPieceSvg type="n" color="b" />
          </div>
        </div>
      </section>

      {/* Flat Borderless Control Hint Line */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pb-6">
        <p className="text-xs text-[#9DA4B0] tracking-wide">{copy.titleHint}</p>
      </footer>
    </main>
  );
};
