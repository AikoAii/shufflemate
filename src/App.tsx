import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PromotablePieceType, Square } from './types/game';
import {
  createInitialGameState,
  drawTurnCard,
  endTurnEarly,
  executeChessMove,
  getSelectableMovesForSquare,
  requiresPromotionChoice,
  selectWildRevival,
} from './engine/gameEngine';
import { ChessBoard } from './components/ChessBoard';
import { SidePanel } from './components/SidePanel';
import {
  GameOverModal,
  PromotionModal,
  SettingsRulesModal,
  WildRevivalModal,
} from './components/Modals';
import { TitleScreen } from './components/TitleScreen';
import { soundFx } from './utils/sound';

type ScreenMode = 'title' | 'playing' | 'paused' | 'gameover';

export default function App() {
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
  const [manualFlip, setManualFlip] = useState(false);
  const [reverseAnimKey, setReverseAnimKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showMoveHints, setShowMoveHints] = useState(true);
  const [rulesOpenOnTitle, setRulesOpenOnTitle] = useState(false);

  const prevRotatedRef = useRef(game.isBoardRotated);

  // Sync document.body.dataset.state cleanly
  useEffect(() => {
    let bodyState: ScreenMode = screenMode;
    if (game.phase === 'game_over' && screenMode !== 'title') {
      bodyState = 'gameover';
    } else if (screenMode === 'title' && rulesOpenOnTitle) {
      bodyState = 'paused';
    }
    document.body.dataset.state = bodyState;
  }, [screenMode, game.phase, rulesOpenOnTitle]);

  // Sync sound engine enabled state
  useEffect(() => {
    soundFx.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // Trigger reverse animation key when board rotates via Reverse card
  useEffect(() => {
    if (game.isBoardRotated !== prevRotatedRef.current) {
      prevRotatedRef.current = game.isBoardRotated;
      setReverseAnimKey((k) => k + 1);
    }
  }, [game.isBoardRotated]);

  const handleStartGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGame(createInitialGameState());
    setSelectedSquare(null);
    setPendingPromotion(null);
    setManualFlip(false);
    setReverseAnimKey(0);
    setRulesOpenOnTitle(false);
    setScreenMode('playing');
  }, []);

  const handleRestartMatch = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGame(createInitialGameState());
    setSelectedSquare(null);
    setPendingPromotion(null);
    setManualFlip(false);
    setReverseAnimKey(0);
    setScreenMode('playing');
  }, []);

  const handleDrawCard = useCallback(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    setGame((prev) => {
      const next = drawTurnCard(prev);
      if (next.phase === 'game_over') {
        soundFx.playVictory();
      } else if (next.currentCard?.category === 'action' && next.currentCard.kind === 'reverse') {
        soundFx.playReverse();
      } else if (next.lastRevivedSquares.length > 0) {
        soundFx.playRevive();
      } else if (next.inCheckArmy) {
        soundFx.playCheck();
      } else {
        soundFx.playCardDraw();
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
      } else {
        soundFx.playMove();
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
        } else if (next.notice?.kind === 'warning' || next.notice?.kind === 'error') {
          soundFx.playInvalid();
        } else {
          soundFx.playMove();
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

      // Select a piece belonging to the active army
      if (clickedPiece && clickedPiece.color === activeArmy) {
        if (game.movedPieceIdsThisTurn.includes(clickedPiece.id)) {
          soundFx.playInvalid();
          setSelectedSquare(null);
          setGame((prev) => ({
            ...prev,
            notice: {
              id: `ui-moved-${Date.now()}`,
              kind: 'warning',
              title: 'Bidak Sudah Bergerak',
              detail: 'Setiap bidak fisik hanya bisa bergerak satu kali dalam satu giliran.',
            },
          }));
          return;
        }
        const moves = getSelectableMovesForSquare(game, square);
        if (moves.length === 0) {
          soundFx.playInvalid();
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

      if (screenMode === 'title') {
        if (rulesOpenOnTitle && e.key === 'Escape') {
          setRulesOpenOnTitle(false);
          return;
        }
        if (!rulesOpenOnTitle && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleStartGame();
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
  }, [screenMode, rulesOpenOnTitle, game.phase, pendingPromotion, handleStartGame, handleDrawCard]);

  if (screenMode === 'title') {
    return (
      <>
        <TitleScreen
          onStart={handleStartGame}
          onOpenRules={() => setRulesOpenOnTitle(true)}
        />
        {rulesOpenOnTitle && (
          <SettingsRulesModal
            soundEnabled={soundEnabled}
            showMoveHints={showMoveHints}
            isPlaying={false}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            onToggleMoveHints={() => setShowMoveHints((s) => !s)}
            onClose={() => setRulesOpenOnTitle(false)}
          />
        )}
      </>
    );
  }

  const effectiveFlipped = game.isBoardRotated !== manualFlip;
  const activeArmy = game.ownership[game.activePlayer];

  return (
    <div className="min-h-screen w-full bg-[#111418] text-[#F3EFE6] flex items-center justify-center p-3 sm:p-5 lg:p-6">
      <div className="w-full max-w-[1260px] flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-5 lg:gap-7">
        {/* Center Interactive 8x8 Chessboard */}
        <main className="w-full flex-1 flex items-center justify-center">
          <ChessBoard
            board={game.board}
            activePlayer={game.activePlayer}
            ownership={game.ownership}
            flipped={effectiveFlipped}
            reverseAnimKey={reverseAnimKey}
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
          game={game}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onFlipBoard={() => setManualFlip((f) => !f)}
          onOpenSettings={() => setScreenMode('paused')}
          onRestart={handleRestartMatch}
          onDrawCard={handleDrawCard}
          onEndTurnEarly={handleEndTurnEarly}
        />
      </div>

      {/* Pawn Promotion Picker */}
      {pendingPromotion && (
        <PromotionModal
          army={activeArmy}
          onSelect={(piece) => commitMove(pendingPromotion.from, pendingPromotion.to, piece)}
          onCancel={() => setPendingPromotion(null)}
        />
      )}

      {/* Wild Card Manual Revival Picker */}
      {game.phase === 'awaiting_wild_selection' && game.wildOptions.length > 0 && (
        <WildRevivalModal
          army={activeArmy}
          options={game.wildOptions}
          onSelect={handleWildSelect}
        />
      )}

      {/* Settings & Rules Modal */}
      {screenMode === 'paused' && (
        <SettingsRulesModal
          soundEnabled={soundEnabled}
          showMoveHints={showMoveHints}
          isPlaying={true}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onToggleMoveHints={() => setShowMoveHints((s) => !s)}
          onClose={() => setScreenMode('playing')}
          onRestart={handleRestartMatch}
          onBackToTitle={() => {
            setScreenMode('title');
          }}
        />
      )}

      {/* Game Over Modal */}
      {game.phase === 'game_over' && (
        <GameOverModal
          game={game}
          onPlayAgain={handleRestartMatch}
          onBackToTitle={() => setScreenMode('title')}
        />
      )}
    </div>
  );
}
