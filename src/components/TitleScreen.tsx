import React, { useState } from 'react';
import { BookOpen, Play } from 'lucide-react';

interface TitleScreenProps {
  onStart: () => void;
  onOpenRules: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart, onOpenRules }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#111418] flex flex-col justify-between">
      {/* Illustrated / Atmospheric Key-Art Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        {!imgFailed ? (
          <img
            src="/src/assets/images/title_bg_1797230121897.jpg"
            alt="Meja catur kayu walnut dengan bidak gading, eboni, dan tumpukan kartu strategi"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-85"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#171A20] via-[#1B1714] to-[#0D0F12]" />
        )}
        {/* Calm negative-space scrim on left third */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1014] via-[#0E1014]/88 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1014]/90 via-transparent to-[#0E1014]/40" />
      </div>

      {/* Top safe spacer */}
      <div className="relative z-10 h-6" />

      {/* Left-third negative-space title lockup & primary CTA */}
      <section className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-10">
        <div className="max-w-lg">
          {/* Bespoke inline SVG crest */}
          <svg
            viewBox="0 0 280 56"
            className="w-64 h-12 mb-4"
            aria-hidden="true"
          >
            <g stroke="#E5A93C" strokeWidth="1.5" fill="none">
              <rect x="2" y="10" width="26" height="36" rx="4" fill="#231D19" />
              <path d="M15 18v12M10 23h10" stroke="#F3EFE6" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="18" y="14" width="26" height="36" rx="4" fill="#A62A24" stroke="#F2B3A8" />
              <text
                x="31"
                y="37"
                textAnchor="middle"
                fill="#FFF4EE"
                fontSize="15"
                fontWeight="700"
                fontFamily="Fraunces, serif"
                stroke="none"
              >
                3
              </text>
            </g>
            <text
              x="60"
              y="36"
              fill="#F3EFE6"
              fontSize="26"
              fontWeight="700"
              fontFamily="Fraunces, serif"
              letterSpacing="-0.02em"
            >
              Chess × UNO
            </text>
          </svg>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F3EFE6] leading-[1.1] [text-wrap:balance]">
            Catur Klasik Bertemu Kartu Strategi
          </h1>

          <p className="mt-4 text-base text-[#C6CBD4] leading-relaxed max-w-md">
            Setiap giliran diawali dengan menarik satu kartu. Gerakkan beberapa bidak sekaligus, balikkan kepemilikan pasukan, atau bangkitkan bidak yang gugur.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="py-3 px-6 rounded-lg bg-[#E5A93C] hover:bg-[#EEB854] text-[#17130D] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Mulai Permainan</span>
            </button>

            <button
              type="button"
              onClick={onOpenRules}
              className="py-3 px-5 rounded-lg border border-white/15 bg-[#191D24]/90 hover:bg-[#232832] text-[#F3EFE6] font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Aturan Main</span>
            </button>
          </div>
        </div>
      </section>

      {/* Flat borderless bottom control-hint line */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pb-6">
        <p className="text-xs text-[#9DA4B0] tracking-wide">
          Klik bidak untuk memilih · Klik petak tujuan untuk melangkah · Spasi untuk tarik kartu · Esc jeda
        </p>
      </footer>
    </main>
  );
};
