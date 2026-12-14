import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Language, PromotablePieceType, Square } from './types/game';
import {
  createInitialGameState,
  drawTurnCard,
  endTurnEarly,
  executeChessMove,
  getSelectableMovesForSquare,
  requiresPromotionChoice,
  selectWildRevival,
} from './engine/gameEngine';
import { UI_COPY } from './i18n/translations';
import { ChessBoard } from './components/ChessBoard';
import { SidePanel } from './components/SidePanel';
import {
  GameOverModal,
  PromotionModal,
  SettingsRulesModal,
  WildRevivalModal,
} from './components/Modals';
import { TutorialModal } from './components/TutorialModal';
import { TitleScreen } from './components/TitleScreen';
import { soundFx } from './utils/sound';

type ScreenMode = 'title' | 'playing' | 'paused' | 'gameover';

const LANG_STORAGE_KEY = 'shufflemate_lang';
const TUTORIAL_SEEN_KEY = 'shufflemate_tutorial_seen';
const VOLUME_STORAGE_KEY = 'shufflemate_volume';

function getInitialLanguage(): Language {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  }
  return 'en';
}

function getInitialVolume(): number {
  if (typeof window !== 'undefined') {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw !== null) {
      const num = Number(raw);
      if (!Number.isNaN(num) && num >= 0 && num <= 1) return num;
    }
  }
  return 0.7;
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [screenMode, setScreenMode] = useState<ScreenMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });

  const [game, setGame] = useState(() => createInitialGameState());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundVolume, setSoundVolume] = useState(getInitialVolume);
  const [showMoveHints, setShowMoveHints] = useState(true);
  const [settingsOpenOnTitle, setSettingsOpenOnTitle] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [startAfterTutorial, setStartAfterTutorial] = useState(false);

  // Persist language & sync document metadata
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = UI_COPY[lang].pageTitle;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  // Sync document.body.dataset.state cleanly
  useEffect(() => {
    let bodyState: ScreenMode = screenMode;
    if (game.phase === 'game_over' && screenMode !== 'title') {
      bodyState = 'gameover';
    } else if (screenMode === 'title' && (settingsOpenOnTitle || tutorialOpen)) {
      bodyState = 'paused';
    }
    document.body.dataset.state = bodyState;
  }, [screenMode, game.phase, settingsOpenOnTitle, tutorialOpen]);

  // Sync audio settings
  useEffect(() => {
    soundFx.setEnabled(soundEnabled);
    soundFx.setVolume(soundVolume);
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(soundVolume));
    } catch {
      // ignore
    }
  }, [soundEnabled, soundVolume]);

  const startNewMatch = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGame(createInitialGameState());
    setSelectedSquare(null);
    setPendingPromotion(null);
    setSettingsOpenOnTitle(false);
    setTutorialOpen(false);
    setStartAfterTutorial(false);
    setScreenMode('playing');
  }, []);

  const handlePlayFromTitle = useCallback(() => {
    soundFx.playUiClick();
    let seen = false;
    try {
      seen = window.localStorage.getItem(TUTORIAL_SEEN_KEY) === '1';
    } catch {
      seen = true;
    }

    if (!seen) {
      setStartAfterTutorial(true);
      setTutorialOpen(true);
      return;
    }
    startNewMatch();
  }, [startNewMatch]);

  const handleFinishOrSkipTutorial = useCallback(() => {
    soundFx.playUiClick();
    try {
      window.localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
    } catch {
      // ignore
    }
    setTutorialOpen(false);
    if (startAfterTutorial) {
      setStartAfterTutorial(false);
      startNewMatch();
    }
  }, [startAfterTutorial, startNewMatch]);

  const handleRestartMatch = useCallback(() => {
    soundFx.playUiClick();
    startNewMatch();
  }, [startNewMatch]);

  const handleDrawCard = useCallback(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    setGame((prev) => {
      const next = drawTurnCard(prev);
      soundFx.playCardDraw();

      if (next.phase === 'game_over') {
        soundFx.playVictory();
      } else if (next.currentCard?.category === 'action') {
        if (next.currentCard.kind === 'reverse') {
          soundFx.playReverse();
        } else if (next.lastRevivedSquares.length > 0) {
          soundFx.playRevive();
        } else {
          soundFx.playActionCard();
        }
      } else if (next.currentCard?.category === 'number') {
        soundFx.playNumberCard(next.currentCard.value);
      }

      if (next.inCheckArmy && next.phase !== 'game_over') {
        soundFx.playCheck();
      }
      return next;
    });
  }, []);

  const handleEndTurnEarly = useCallback(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    setGame((prev) => {
      const next = endTurnEarly(prev);
      if (next.phase === 'game_over') {
        soundFx.playVictory();
      } else if (next.notice?.event.kind === 'cannot_end_in_check') {
        soundFx.playInvalid();
      } else {
        soundFx.playTurnTransition();
      }
      return next;
    });
  }, []);

  const handleWildSelect = useCallback((capturedPieceId: string) => {
    setGame((prev) => {
      const next = selectWildRevival(prev, capturedPieceId);
      if (next.phase === 'game_over') {
        soundFx.playVictory();
      } else if (next.inCheckArmy) {
        soundFx.playCheck();
      } else {
        soundFx.playRevive();
      }
      return next;
    });
  }, []);

  const commitMove = useCallback(
    (from: Square, to: Square, promotion?: PromotablePieceType) => {
      setSelectedSquare(null);
      setPendingPromotion(null);
      setGame((prev) => {
        const next = executeChessMove(prev, from, to, promotion);
        if (next.phase === 'game_over') {
          soundFx.playVictory();
        } else if (next.inCheckArmy) {
          soundFx.playCheck();
        } else if (next.lastMoveHighlight?.isCapture) {
          soundFx.playCapture();
        } else if (next.notice?.tone === 'warning' || next.notice?.tone === 'error') {
          soundFx.playInvalid();
        } else {
          soundFx.playMove();
          if (next.activePlayer !== prev.activePlayer) {
            soundFx.playTurnTransition();
          }
        }
        return next;
      });
    },
    []
  );

  const legalMovesFromSelection = useMemo(() => {
    if (!selectedSquare) return [];
    return getSelectableMovesForSquare(game, selectedSquare);
  }, [game, selectedSquare]);

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (screenMode !== 'playing' || game.phase !== 'moving_pieces') {
        return;
      }

      const activeArmy = game.ownership[game.activePlayer];
      const clickedPiece = game.board.pieces[square];

      if (selectedSquare) {
        if (selectedSquare === square) {
          setSelectedSquare(null);
          return;
        }

        const isLegalDestination = legalMovesFromSelection.some((m) => m.to === square);
        if (isLegalDestination) {
          if (requiresPromotionChoice(game, selectedSquare, square)) {
            setPendingPromotion({ from: selectedSquare, to: square });
            return;
          }
          commitMove(selectedSquare, square);
          return;
        }
      }

      if (clickedPiece && clickedPiece.color === activeArmy) {
        if (game.movedPieceIdsThisTurn.includes(clickedPiece.id)) {
          soundFx.playInvalid();
          setSelectedSquare(null);
          setGame((prev) => ({
            ...prev,
            notice: {
              id: `ui-moved-${Date.now()}`,
              tone: 'warning',
              event: { kind: 'piece_already_moved' },
            },
          }));
          return;
        }
        const moves = getSelectableMovesForSquare(game, square);
        if (moves.length === 0) {
          soundFx.playInvalid();
        } else {
          soundFx.playUiClick();
        }
        setSelectedSquare(square);
        return;
      }

      setSelectedSquare(null);
    },
    [screenMode, game, selectedSquare, legalMovesFromSelection, commitMove]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (tutorialOpen) {
        if (e.key === 'Escape') {
          handleFinishOrSkipTutorial();
        }
        return;
      }

      if (screenMode === 'title') {
        if (settingsOpenOnTitle && e.key === 'Escape') {
          setSettingsOpenOnTitle(false);
          return;
        }
        if (!settingsOpenOnTitle && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handlePlayFromTitle();
        }
        return;
      }

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (pendingPromotion) {
          setPendingPromotion(null);
          return;
        }
        if (game.phase !== 'game_over') {
          setScreenMode((prev) => (prev === 'paused' ? 'playing' : 'paused'));
        }
        return;
      }

      if (screenMode === 'playing' && game.phase === 'awaiting_draw' && e.key === ' ') {
        e.preventDefault();
        handleDrawCard();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screenMode,
    tutorialOpen,
    settingsOpenOnTitle,
    game.phase,
    pendingPromotion,
    handlePlayFromTitle,
    handleFinishOrSkipTutorial,
    handleDrawCard,
  ]);

  if (screenMode === 'title') {
    return (
      <>
        <TitleScreen
          lang={lang}
          onChangeLanguage={(nextLang) => {
            soundFx.playUiClick();
            setLang(nextLang);
          }}
          onStart={handlePlayFromTitle}
          onOpenTutorial={() => {
            soundFx.playUiClick();
            setStartAfterTutorial(false);
            setTutorialOpen(true);
          }}
          onOpenSettings={() => {
            soundFx.playUiClick();
            setSettingsOpenOnTitle(true);
          }}
        />
        {settingsOpenOnTitle && (
          <SettingsRulesModal
            lang={lang}
            soundEnabled={soundEnabled}
            soundVolume={soundVolume}
            showMoveHints={showMoveHints}
            isPlaying={false}
            onChangeLanguage={(nextLang) => {
              soundFx.playUiClick();
              setLang(nextLang);
            }}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            onChangeVolume={setSoundVolume}
            onToggleMoveHints={() => setShowMoveHints((s) => !s)}
            onOpenTutorial={() => {
              setSettingsOpenOnTitle(false);
              setStartAfterTutorial(false);
              setTutorialOpen(true);
            }}
            onClose={() => setSettingsOpenOnTitle(false)}
          />
        )}
        {tutorialOpen && (
          <TutorialModal
            lang={lang}
            onComplete={handleFinishOrSkipTutorial}
            onSkip={handleFinishOrSkipTutorial}
          />
        )}
      </>
    );
  }

  const activeArmy = game.ownership[game.activePlayer];

  return (
    <div className="min-h-screen w-full bg-[#111418] text-[#F3EFE6] flex items-center justify-center p-3 sm:p-5 lg:p-6">
      <div className="w-full max-w-[1260px] flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-5 lg:gap-7">
        {/* Center Interactive 8x8 Chessboard (auto-oriented to active player's army) */}
        <main className="w-full flex-1 flex items-center justify-center">
          <ChessBoard
            lang={lang}
            board={game.board}
            activePlayer={game.activePlayer}
            ownership={game.ownership}
            selectedSquare={selectedSquare}
            legalMovesFromSelection={legalMovesFromSelection}
            movedPieceIdsThisTurn={game.movedPieceIdsThisTurn}
            lastMoveHighlight={game.lastMoveHighlight}
            lastRevivedSquares={game.lastRevivedSquares}
            inCheckArmy={game.inCheckArmy}
            showMoveHints={showMoveHints}
            canInteract={screenMode === 'playing' && game.phase === 'moving_pieces'}
            onSquareClick={handleSquareClick}
          />
        </main>

        {/* Side Tabletop Deck & Status Panel */}
        <SidePanel
          lang={lang}
          game={game}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onOpenSettings={() => {
            soundFx.playUiClick();
            setScreenMode('paused');
          }}
          onRestart={handleRestartMatch}
          onDrawCard={handleDrawCard}
          onEndTurnEarly={handleEndTurnEarly}
        />
      </div>

      {/* Pawn Promotion Picker */}
      {pendingPromotion && (
        <PromotionModal
          lang={lang}
          army={activeArmy}
          onSelect={(piece) => commitMove(pendingPromotion.from, pendingPromotion.to, piece)}
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {/* Wild Card Manual Revival Picker */}
      {game.phase === 'awaiting_wild_selection' && game.wildOptions.length > 0 && (
        <WildRevivalModal
          lang={lang}
          army={activeArmy}
          options={game.wildOptions}
          onSelect={handleWildSelect}
        />
      )}

      {/* Settings & Rules Modal */}
      {screenMode === 'paused' && !tutorialOpen && (
        <SettingsRulesModal
          lang={lang}
          soundEnabled={soundEnabled}
          soundVolume={soundVolume}
          showMoveHints={showMoveHints}
          isPlaying={true}
          onChangeLanguage={(nextLang) => {
            soundFx.playUiClick();
            setLang(nextLang);
          }}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onChangeVolume={setSoundVolume}
          onToggleMoveHints={() => setShowMoveHints((s) => !s)}
          onOpenTutorial={() => {
            setScreenMode('playing');
            setStartAfterTutorial(false);
            setTutorialOpen(true);
          }}
          onClose={() => setScreenMode('playing')}
          onRestart={handleRestartMatch}
          onBackToTitle={() => setScreenMode('title')}
        />
      )}

      {/* Interactive Tutorial Modal */}
      {tutorialOpen && (
        <TutorialModal
          lang={lang}
          onComplete={handleFinishOrSkipTutorial}
          onSkip={handleFinishOrSkipTutorial}
        />
      )}

      {/* Game Over Modal */}
      {game.phase === 'game_over' && (
        <GameOverModal
          lang={lang}
          game={game}
          onPlayAgain={handleRestartMatch}
          onBackToTitle={() => setScreenMode('title')}
        />
      )}
    </div>
  );
}
