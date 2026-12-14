import type {
  ArmyColor,
  Card,
  GameOutcome,
  HistoryEvent,
  Language,
  NoticeEvent,
  PieceType,
  PlayerId,
  RevivalSummaryItem,
} from '../types/game';

export interface TutorialStepCopy {
  title: string;
  subtitle: string;
  description: string;
  tip: string;
}

export function getPlayerName(lang: Language, player: PlayerId): string {
  if (lang === 'id') {
    return player === 'A' ? 'Pemain A' : 'Pemain B';
  }
  return player === 'A' ? 'Player A' : 'Player B';
}

export function getArmyName(lang: Language, army: ArmyColor): string {
  if (lang === 'id') {
    return army === 'w' ? 'Putih' : 'Hitam';
  }
  return army === 'w' ? 'White' : 'Black';
}

export function getPieceName(lang: Language, type: PieceType): string {
  if (lang === 'id') {
    switch (type) {
      case 'p':
        return 'Pion';
      case 'n':
        return 'Kuda';
      case 'b':
        return 'Gajah';
      case 'r':
        return 'Benteng';
      case 'q':
        return 'Menteri';
      case 'k':
        return 'Raja';
    }
  }
  switch (type) {
    case 'p':
      return 'Pawn';
    case 'n':
      return 'Knight';
    case 'b':
      return 'Bishop';
    case 'r':
      return 'Rook';
    case 'q':
      return 'Queen';
    case 'k':
      return 'King';
  }
}

export function getCardName(lang: Language, card: Card): string {
  if (card.category === 'number') {
    return lang === 'id' ? `Angka ${card.value}` : `Number ${card.value}`;
  }
  if (lang === 'id') {
    switch (card.kind) {
      case 'skip':
        return 'Lewati (Skip)';
      case 'reverse':
        return 'Tukar Pasukan (Reverse)';
      case 'draw_two':
        return 'Tarik Dua (+2)';
      case 'wild':
        return 'Bebas (Wild)';
    }
  }
  switch (card.kind) {
    case 'skip':
      return 'Skip';
    case 'reverse':
      return 'Reverse';
    case 'draw_two':
      return 'Draw Two (+2)';
    case 'wild':
      return 'Wild';
  }
}

export function getCardFooterLabel(lang: Language, card: Card): string {
  if (card.category === 'number') {
    return lang === 'id' ? `Angka ${card.value}` : `Move ${card.value}`;
  }
  if (lang === 'id') {
    switch (card.kind) {
      case 'skip':
        return 'Lewati';
      case 'reverse':
        return 'Tukar';
      case 'draw_two':
        return 'Bangkit 2';
      case 'wild':
        return 'Bebas';
    }
  }
  switch (card.kind) {
    case 'skip':
      return 'Skip';
    case 'reverse':
      return 'Reverse';
    case 'draw_two':
      return 'Revive 2';
    case 'wild':
      return 'Wild';
  }
}

function formatRevivals(lang: Language, revivals: RevivalSummaryItem[]): string {
  const joinWord = lang === 'id' ? ' dan ' : ' and ';
  return revivals
    .map((r) => `${getPieceName(lang, r.pieceType)} (${r.square})`)
    .join(joinWord);
}

export function formatHistoryEvent(lang: Language, event: HistoryEvent): string {
  switch (event.kind) {
    case 'card_discarded_in_check': {
      const cName = getCardName(lang, event.card);
      return lang === 'id'
        ? `Menarik ${cName} saat skak — dibuang otomatis.`
        : `Drew ${cName} while in check — automatically discarded.`;
    }
    case 'card_number': {
      if (lang === 'id') {
        return event.restricted
          ? `Menarik Angka ${event.value} (Pembatasan pembuka: maks. 1 gerakan).`
          : `Menarik Angka ${event.value} (Maks. ${event.allowedMoves} gerakan).`;
      }
      return event.restricted
        ? `Drew Number ${event.value} (Opening restriction: max 1 move).`
        : `Drew Number ${event.value} (Max ${event.allowedMoves} moves).`;
    }
    case 'card_skip':
      return lang === 'id'
        ? 'Menarik Lewati (Skip) — giliran dilewati.'
        : 'Drew Skip — turn forfeited.';
    case 'card_reverse': {
      const a = getArmyName(lang, event.armyA);
      const b = getArmyName(lang, event.armyB);
      return lang === 'id'
        ? `Menarik Reverse! Pemain A kini ${a}, Pemain B kini ${b}.`
        : `Drew Reverse! Player A now controls ${a}, Player B controls ${b}.`;
    }
    case 'card_draw_two_empty':
      return lang === 'id'
        ? 'Menarik Tarik Dua (+2), tidak ada bidak yang dapat dibangkitkan — dibuang.'
        : 'Drew Draw Two (+2) with no eligible revivals — discarded.';
    case 'card_draw_two_revive': {
      const list = formatRevivals(lang, event.revivals);
      return lang === 'id'
        ? `Tarik Dua (+2) membangkitkan ${list}.`
        : `Draw Two (+2) revived ${list}.`;
    }
    case 'card_wild_empty':
      return lang === 'id'
        ? 'Menarik Wild, tidak ada target kebangkitan yang sah — dibuang.'
        : 'Drew Wild with no valid revival targets — discarded.';
    case 'card_wild_prompt':
      return lang === 'id'
        ? 'Menarik Wild — memilih 1 bidak untuk dibangkitkan.'
        : 'Drew Wild — selecting 1 captured piece to revive.';
    case 'card_wild_revive': {
      const pName = getPieceName(lang, event.pieceType);
      return lang === 'id'
        ? `Wild membangkitkan ${pName} ke petak ${event.square}.`
        : `Wild revived ${pName} at ${event.square}.`;
    }
    case 'move': {
      const capText = event.capturedType
        ? lang === 'id'
          ? ` (menangkap ${getPieceName(lang, event.capturedType)})`
          : ` (captured ${getPieceName(lang, event.capturedType)})`
        : '';
      const checkText = event.gaveCheck
        ? lang === 'id'
          ? ' — Skak!'
          : ' — Check!'
        : '';
      return `${event.san}${capText}${checkText}`;
    }
    case 'end_early':
      return lang === 'id'
        ? `Mengakhiri giliran lebih awal (${event.used}/${event.max} gerakan).`
        : `Ended turn early (${event.used}/${event.max} moves used).`;
  }
}

export function formatNoticeEvent(
  lang: Language,
  event: NoticeEvent
): { title: string; detail: string } {
  switch (event.kind) {
    case 'match_started':
      return lang === 'id'
        ? {
            title: 'Pertandingan Dimulai',
            detail:
              'Pemain A (Putih) menarik kartu pertama. Pembatasan pembuka aktif (maks. 1 langkah).',
          }
        : {
            title: 'Match Started',
            detail:
              'Player A (White) draws the first card. Opening restriction active (max 1 move).',
          };

    case 'deck_empty':
      return lang === 'id'
        ? {
            title: 'Tumpukan Kartu Kosong',
            detail: 'Tidak ada kartu tersisa untuk ditarik.',
          }
        : {
            title: 'Deck Empty',
            detail: 'No cards remain to draw.',
          };

    case 'checkmate_no_escape': {
      const armyName = getArmyName(lang, event.army);
      return lang === 'id'
        ? {
            title: 'Skakmat!',
            detail: `Pasukan ${armyName} tidak memiliki langkah sah untuk keluar dari skak.`,
          }
        : {
            title: 'Checkmate!',
            detail: `${armyName} has no legal moves to escape check.`,
          };
    }

    case 'checkmate_move': {
      const winnerName = getPlayerName(lang, event.winner);
      return lang === 'id'
        ? {
            title: 'Skakmat!',
            detail: `${event.san} mengakhiri pertandingan. ${winnerName} menang!`,
          }
        : {
            title: 'Checkmate!',
            detail: `${event.san} ends the match. ${winnerName} wins!`,
          };
    }

    case 'stalemate':
      return lang === 'id'
        ? {
            title: 'Permainan Seri (Stalemate)',
            detail: 'Tidak ada langkah sah maupun aksi kebangkitan bidak yang tersedia.',
          }
        : {
            title: 'Draw by Stalemate',
            detail: 'No legal chess moves or revival actions are available.',
          };

    case 'no_legal_moves_turn_pass': {
      const pName = getPlayerName(lang, event.player);
      return lang === 'id'
        ? {
            title: `${pName} tidak memiliki langkah sah`,
            detail: `Kartu Angka ${event.value} tidak dapat dimainkan. Giliran berpindah.`,
          }
        : {
            title: `${pName} has no legal moves`,
            detail: `Number ${event.value} cannot be used. Turn passes.`,
          };
    }

    case 'number_drawn': {
      const pName = getPlayerName(lang, event.player);
      const parts: string[] = [];
      if (lang === 'id') {
        if (event.restricted) {
          parts.push(
            `Pembatasan pembuka: hanya 1 langkah diizinkan meski kartu bernilai ${event.value}.`
          );
        } else {
          parts.push(`Anda dapat menggerakkan hingga ${event.allowedMoves} bidak berbeda.`);
        }
        if (event.inCheck) {
          parts.push('Raja dalam skak — langkah pertama wajib menghilangkan skak.');
        }
        if (event.discardedCount > 0) {
          parts.push(`${event.discardedCount} kartu aksi dilewati karena kondisi skak.`);
        }
        if (event.recycled) {
          parts.push('Kartu terbuang dikocok ulang ke tumpukan.');
        }
        return {
          title: event.inCheck
            ? `Skak! Angka ${event.value}`
            : `${pName} menarik Angka ${event.value}`,
          detail: parts.join(' '),
        };
      }

      if (event.restricted) {
        parts.push(
          `Opening restriction: only 1 move allowed despite drawing Number ${event.value}.`
        );
      } else {
        parts.push(`Move up to ${event.allowedMoves} different pieces this turn.`);
      }
      if (event.inCheck) {
        parts.push('King is in check — your first move must resolve check.');
      }
      if (event.discardedCount > 0) {
        parts.push(`${event.discardedCount} action card(s) skipped while in check.`);
      }
      if (event.recycled) {
        parts.push('Discard pile shuffled back into the deck.');
      }
      return {
        title: event.inCheck
          ? `Check! Number ${event.value}`
          : `${pName} drew Number ${event.value}`,
        detail: parts.join(' '),
      };
    }

    case 'skip': {
      const pName = getPlayerName(lang, event.player);
      return lang === 'id'
        ? {
            title: `${pName} terkena Skip!`,
            detail: 'Tidak ada bidak yang boleh bergerak. Giliran langsung berpindah ke lawan.',
          }
        : {
            title: `${pName} drew Skip!`,
            detail: 'No pieces may move this turn. Control passes to the opponent.',
          };
    }

    case 'reverse': {
      const a = getArmyName(lang, event.armyA);
      const b = getArmyName(lang, event.armyB);
      return lang === 'id'
        ? {
            title: 'Tukar Pasukan (Reverse)!',
            detail: `Kepemilikan bertukar: Pemain A (${a}) · Pemain B (${b}). Papan menyesuaikan orientasi.`,
          }
        : {
            title: 'Armies Reversed!',
            detail: `Ownership swapped: Player A (${a}) · Player B (${b}). Board reorients to active player.`,
          };
    }

    case 'draw_two': {
      const list = formatRevivals(lang, event.revivals);
      const checkSuffix = event.oppInCheckArmy
        ? lang === 'id'
          ? ` Raja ${getArmyName(lang, event.oppInCheckArmy)} terkena Skak!`
          : ` ${getArmyName(lang, event.oppInCheckArmy)} King is now in Check!`
        : '';
      return lang === 'id'
        ? {
            title: `Tarik Dua (+2): ${event.revivals.length} Bidak Bangkit`,
            detail: `${list} kembali ke papan.${checkSuffix}`,
          }
        : {
            title: `Draw Two (+2): ${event.revivals.length} Revived`,
            detail: `${list} returned to the board.${checkSuffix}`,
          };
    }

    case 'wild_prompt': {
      const armyName = getArmyName(lang, event.army);
      return lang === 'id'
        ? {
            title: 'Kartu Bebas (Wild)',
            detail: `Pilih satu bidak ${armyName} yang tertangkap untuk dibangkitkan ke petak asalnya.`,
          }
        : {
            title: 'Wild Revival',
            detail: `Choose one captured ${armyName} piece to return to its home square.`,
          };
    }

    case 'wild_done': {
      const pName = getPieceName(lang, event.pieceType);
      const checkSuffix = event.oppInCheckArmy
        ? lang === 'id'
          ? ` Raja ${getArmyName(lang, event.oppInCheckArmy)} terkena Skak!`
          : ` ${getArmyName(lang, event.oppInCheckArmy)} King is now in Check!`
        : '';
      return lang === 'id'
        ? {
            title: `${pName} Bangkit di ${event.square}`,
            detail: `Efek Kartu Bebas selesai. Giliran berpindah ke lawan.${checkSuffix}`,
          }
        : {
            title: `${pName} Revived on ${event.square}`,
            detail: `Wild effect resolved. Turn passes to the opponent.${checkSuffix}`,
          };
    }

    case 'invalid_piece_army': {
      const armyName = getArmyName(lang, event.army);
      return lang === 'id'
        ? {
            title: 'Bidak Tidak Sah',
            detail: `Pilih bidak ${armyName} milik Anda.`,
          }
        : {
            title: 'Invalid Piece',
            detail: `Select one of your ${armyName} pieces.`,
          };
    }

    case 'piece_already_moved':
      return lang === 'id'
        ? {
            title: 'Bidak Sudah Bergerak',
            detail: 'Setiap bidak fisik hanya boleh bergerak satu kali dalam satu giliran.',
          }
        : {
            title: 'Piece Already Moved',
            detail: 'Each physical piece can only move once during a turn.',
          };

    case 'illegal_move':
      return lang === 'id'
        ? {
            title: 'Langkah Tidak Sah',
            detail: event.mustResolveCheck
              ? 'Raja sedang skak — langkah pertama wajib menyelamatkan Raja.'
              : 'Petak tujuan bukan langkah catur yang sah.',
          }
        : {
            title: 'Illegal Move',
            detail: event.mustResolveCheck
              ? 'King is in check — your move must escape check.'
              : 'Destination square is not a legal chess move.',
          };

    case 'stop_check': {
      const oppName = getArmyName(lang, event.oppArmy);
      return lang === 'id'
        ? {
            title: 'Skak! Giliran Berakhir',
            detail: `${event.san} menempatkan Raja ${oppName} dalam skak. Sisa gerakan hangus.`,
          }
        : {
            title: 'Check! Turn Ended',
            detail: `${event.san} puts the ${oppName} King in check. Remaining moves are forfeited.`,
          };
    }

    case 'turn_finished': {
      const pName = getPlayerName(lang, event.player);
      const nextName = getPlayerName(lang, event.nextPlayer);
      return lang === 'id'
        ? {
            title: `Giliran ${pName} Selesai`,
            detail: `Giliran berpindah ke ${nextName}.`,
          }
        : {
            title: `${pName} Turn Complete`,
            detail: `Turn passes to ${nextName}.`,
          };
    }

    case 'no_further_moves':
      return lang === 'id'
        ? {
            title: 'Tidak Ada Gerakan Lanjutan',
            detail: 'Semua bidak lain tidak memiliki langkah sah. Giliran berpindah.',
          }
        : {
            title: 'No Further Legal Moves',
            detail: 'No remaining unmoved pieces have legal moves. Turn passes.',
          };

    case 'move_success':
      return lang === 'id'
        ? {
            title: `Langkah ${event.san} Berhasil`,
            detail: `Tersisa ${event.remaining} gerakan lagi. Pilih bidak lain atau akhiri giliran lebih awal.`,
          }
        : {
            title: `Moved ${event.san}`,
            detail: `${event.remaining} move(s) remaining. Select another piece or end turn early.`,
          };

    case 'cannot_end_in_check':
      return lang === 'id'
        ? {
            title: 'Tidak Bisa Mengakhiri Giliran',
            detail: 'Raja sedang dalam skak — Anda wajib melangkah untuk menyelamatkan Raja.',
          }
        : {
            title: 'Cannot End Turn',
            detail: 'Your King is in check — you must make a move that resolves check.',
          };

    case 'ended_early': {
      const pName = getPlayerName(lang, event.player);
      return lang === 'id'
        ? {
            title: 'Giliran Diakhiri',
            detail: `${pName} memilih tidak memakai sisa ${event.remaining} gerakan.`,
          }
        : {
            title: 'Turn Ended Early',
            detail: `${pName} ended the turn with ${event.remaining} unused move(s).`,
          };
    }
  }
}

export function formatOutcomeText(
  lang: Language,
  outcome: GameOutcome
): { headline: string; detail: string } | null {
  if (outcome.status === 'ongoing') return null;

  if (outcome.status === 'checkmate') {
    const winnerName = getPlayerName(lang, outcome.winner);
    const armyName = getArmyName(lang, outcome.winningArmy);
    return lang === 'id'
      ? {
          headline: `${winnerName} Menang!`,
          detail: `Skakmat dengan pasukan ${armyName}.`,
        }
      : {
          headline: `${winnerName} Wins!`,
          detail: `Victory by Checkmate commanding ${armyName}.`,
        };
  }

  return lang === 'id'
    ? {
        headline: 'Permainan Seri (Stalemate)',
        detail: 'Tidak ada langkah catur maupun aksi kebangkitan bidak yang sah.',
      }
    : {
        headline: 'Draw by Stalemate',
        detail: 'No legal chess moves or revival actions can change the position.',
      };
}

export const UI_COPY = {
  en: {
    pageTitle: 'SHUFFLEMATE — Chess × UNO Strategy',
    subtitleTag: 'Chess × UNO Hybrid Strategy',
    titleHeadline: 'Classic Chess Meets Tactical Action Cards',
    titleBody:
      'Draw one card each turn to command multiple pieces at once, swap armies mid-battle, or revive fallen pieces onto the board.',
    playGame: 'Play Game',
    howToPlay: 'How to Play',
    settings: 'Settings',
    languageLabel: 'Language',
    titleHint: 'Click a piece to select · Click destination to move · Space to draw card · Esc pause',
    turnPrefix: 'Turn',
    activeTurnBadge: 'Active Turn',
    turnTag: 'Turn',
    armyLabel: 'Army',
    checkTag: 'Check!',
    openingTag: 'Opening 1×',
    cardTable: 'Card Table',
    deckCountLabel: 'Deck',
    discardCountLabel: 'Discard',
    drawPileLabel: 'Draw Pile',
    activeCardLabel: 'Active Card',
    discardPileLabel: 'Discard',
    tapToDraw: 'Draw Card',
    waitingLabel: 'Waiting',
    notDrawnYet: 'Ready to draw',
    emptyLabel: 'Empty',
    drawCardCta: 'Draw Card',
    skippedInCheckPrefix: 'Auto-skipped:',
    remainingMovesLabel: 'Remaining Moves This Turn',
    maxLabel: 'max',
    endTurnEarly: 'End Turn',
    endTurnInCheckHint: 'Resolve check before ending your turn',
    endTurnNormalHint: 'End turn without using remaining moves',
    capturedLabel: 'Captured',
    noneYet: 'None yet',
    moveHistoryLabel: 'Move History',
    historyEmptyPrompt: 'Draw the first card to begin the match.',
    restartShort: 'Restart',
    restartAria: 'Restart match',
    settingsAria: 'Open settings and rules',
    muteAria: 'Mute sound',
    unmuteAria: 'Unmute sound',
    promotionTitle: 'Pawn Promotion',
    promotionDesc:
      'Choose a new piece for your promoted pawn. It cannot move again during this turn.',
    cancelLabel: 'Cancel',
    wildTitle: 'Wild — Revive One Piece',
    wildDesc: 'Choose one captured piece from your army to return to its empty home square.',
    toSquarePrefix: 'to',
    settingsTitle: 'Settings & Rules',
    closeSettingsAria: 'Close settings',
    soundLabel: 'Tabletop Sound Effects',
    soundDesc: 'Subtle wood taps, card flips, revivals, and check chimes',
    volumeLabel: 'Sound Volume',
    moveHintsLabel: 'Show Legal Move Hints',
    moveHintsDesc: 'Display destination dots and capture rings on the board',
    rulesHeader: 'SHUFFLEMATE Rules Summary',
    rulesBullets: [
      'Number Cards (1–4): Move up to that many different pieces in one turn. Each physical piece moves at most once per turn.',
      'Opening Restriction: Each player’s first Number Card allows at most 1 move.',
      'Stop-Check Rule: Giving check immediately ends your turn and forfeits remaining moves. While in check, Action Cards are discarded and redrawn until a Number Card is drawn.',
      'Skip: You forfeit your entire turn with no chess moves.',
      'Reverse: Swaps White and Black army ownership between Player A and Player B and consumes the turn.',
      'Draw Two (+2) & Wild: Revive captured pieces onto open home squares (Draw Two auto-picks up to 2 by Pawn → Knight → Bishop → Rook → Queen priority; Wild lets you pick 1).',
    ],
    backToTitle: 'Title Screen',
    replayTutorial: 'Interactive Tutorial',
    resumeLabel: 'Resume',
    closeLabel: 'Close',
    totalTurns: 'Total Turns',
    whiteCaptured: 'White Fallen',
    blackCaptured: 'Black Fallen',
    playAgain: 'Play Again',
    squarePrefix: 'Square',
    emptySquare: 'Empty',
    hintSelected: 'selected',
    hintCapture: 'capture target',
    hintLegal: 'legal move',
    hintMoved: 'already moved',
    hintCheck: 'in check',
    alreadyMovedTooltip: 'Already moved this turn',
    tutorialHeader: 'How to Play SHUFFLEMATE',
    tutorialSkip: 'Skip Tutorial',
    tutorialPrev: 'Back',
    tutorialNext: 'Next',
    tutorialStart: 'Start Playing',
    tutorialStepLabel: 'Step',
    tutorialSteps: [
      {
        title: '1. Draw One Card Every Turn',
        subtitle: 'No saved hand · Instant resolution',
        description:
          'At the start of your turn, draw one card from the shared 40-card deck. Every card resolves immediately and goes straight to the discard pile.',
        tip: 'Tip: Press Space or click the Draw Pile to draw your card.',
      },
      {
        title: '2. Number Cards Grant Multi-Moves',
        subtitle: '1, 2, 3, or 4 chess moves',
        description:
          'Number Cards set the maximum number of chess moves you may make this turn. Your very first Number Card is capped at 1 move (opening restriction).',
        tip: 'You can always end your turn early with fewer moves.',
      },
      {
        title: '3. One Move Per Physical Piece',
        subtitle: 'Coordinate multiple pieces together',
        description:
          'You cannot move the same physical piece twice in one turn. Moving a Pawn, then a Knight, then another Pawn is valid—moving the same Knight twice is blocked.',
        tip: 'Pieces with a ✓ marker have already acted this turn.',
      },
      {
        title: '4. Action Cards Shake Up the Board',
        subtitle: 'Skip · Reverse · Draw Two (+2) · Wild',
        description:
          'Skip forfeits your turn. Reverse swaps White and Black ownership between players. Draw Two revives up to 2 captured pieces automatically; Wild lets you pick 1.',
        tip: 'The board automatically rotates so the active player’s army is at the bottom.',
      },
      {
        title: '5. Giving Check Stops Your Turn',
        subtitle: 'King safety comes first',
        description:
          'Whenever your move puts the opponent’s King in check, your turn ends immediately and unused moves are lost. When starting in check, Action Cards are skipped until you draw a Number Card.',
        tip: 'Your first move while in check must save your King.',
      },
      {
        title: '6. Checkmate Wins the Match',
        subtitle: 'Classic victory condition',
        description:
          'Deliver checkmate when the opposing King has no legal escape. Stalemate ends in a draw only when no legal move and no valid revival can change the position.',
        tip: 'Ready to play? Your match begins with White on Turn 1.',
      },
    ] as TutorialStepCopy[],
  },
  id: {
    pageTitle: 'SHUFFLEMATE — Strategi Catur × UNO',
    subtitleTag: 'Strategi Hibrida Catur × UNO',
    titleHeadline: 'Catur Klasik Bertemu Kartu Strategi Taktis',
    titleBody:
      'Tarik satu kartu setiap giliran untuk menggerakkan beberapa bidak sekaligus, bertukar pasukan di tengah laga, atau membangkitkan bidak yang gugur.',
    playGame: 'Mulai Permainan',
    howToPlay: 'Cara Bermain',
    settings: 'Pengaturan',
    languageLabel: 'Bahasa',
    titleHint: 'Klik bidak untuk memilih · Klik tujuan untuk melangkah · Spasi tarik kartu · Esc jeda',
    turnPrefix: 'Giliran',
    activeTurnBadge: 'Giliran Aktif',
    turnTag: 'Giliran',
    armyLabel: 'Pasukan',
    checkTag: 'Skak!',
    openingTag: 'Pembuka 1×',
    cardTable: 'Meja Kartu',
    deckCountLabel: 'Tumpukan',
    discardCountLabel: 'Terbuang',
    drawPileLabel: 'Tumpukan',
    activeCardLabel: 'Kartu Aktif',
    discardPileLabel: 'Terbuang',
    tapToDraw: 'Tarik Kartu',
    waitingLabel: 'Menunggu',
    notDrawnYet: 'Siap ditarik',
    emptyLabel: 'Kosong',
    drawCardCta: 'Tarik Kartu',
    skippedInCheckPrefix: 'Dilewati otomatis:',
    remainingMovesLabel: 'Sisa Gerakan Giliran Ini',
    maxLabel: 'maks.',
    endTurnEarly: 'Akhiri Giliran',
    endTurnInCheckHint: 'Selesaikan kondisi skak terlebih dahulu',
    endTurnNormalHint: 'Akhiri giliran tanpa memakai sisa gerakan',
    capturedLabel: 'Tertangkap',
    noneYet: 'Belum ada',
    moveHistoryLabel: 'Riwayat Langkah',
    historyEmptyPrompt: 'Tarik kartu pertama untuk memulai pertandingan.',
    restartShort: 'Ulang',
    restartAria: 'Mulai ulang pertandingan',
    settingsAria: 'Buka pengaturan dan aturan',
    muteAria: 'Matikan suara',
    unmuteAria: 'Nyalakan suara',
    promotionTitle: 'Promosi Pion',
    promotionDesc:
      'Pilih bidak baru untuk menggantikan pion Anda. Bidak hasil promosi tidak dapat bergerak lagi pada giliran ini.',
    cancelLabel: 'Batal',
    wildTitle: 'Kartu Bebas (Wild) — Bangkitkan Bidak',
    wildDesc:
      'Pilih satu bidak tertangkap dari pasukan Anda untuk kembali ke petak asalnya yang kosong.',
    toSquarePrefix: '→ petak',
    settingsTitle: 'Pengaturan & Aturan Main',
    closeSettingsAria: 'Tutup pengaturan',
    soundLabel: 'Efek Suara Meja',
    soundDesc: 'Suara bidak kayu, kartu, kebangkitan, dan tanda skak',
    volumeLabel: 'Volume Suara',
    moveHintsLabel: 'Tampilkan Petunjuk Langkah Sah',
    moveHintsDesc: 'Tampilkan titik tujuan dan lingkaran tangkap di papan',
    rulesHeader: 'Ringkasan Aturan SHUFFLEMATE',
    rulesBullets: [
      'Kartu Angka (1–4): Gerakkan hingga sejumlah bidak berbeda dalam satu giliran. Satu bidak fisik hanya bisa bergerak 1× per giliran.',
      'Pembatasan Pembuka: Kartu Angka pertama masing-masing pemain dibatasi maksimal 1 gerakan.',
      'Aturan Berhenti Skak: Menyerang Raja lawan langsung mengakhiri giliran dan menghanguskan sisa gerakan. Saat skak, kartu aksi dibuang otomatis hingga Kartu Angka ditarik.',
      'Lewati (Skip): Kehilangan seluruh giliran tanpa menggerakkan bidak.',
      'Tukar Pasukan (Reverse): Menukar kendali Putih dan Hitam antara Pemain A dan Pemain B serta mengakhiri giliran.',
      'Tarik Dua (+2) & Bebas (Wild): Membangkitkan bidak tertangkap ke petak asal kosong (Tarik Dua otomatis maks. 2 bidak prioritas Pion → Kuda → Gajah → Benteng → Menteri; Wild pilih 1 secara manual).',
    ],
    backToTitle: 'Layar Judul',
    replayTutorial: 'Tutorial Interaktif',
    resumeLabel: 'Lanjutkan',
    closeLabel: 'Tutup',
    totalTurns: 'Total Giliran',
    whiteCaptured: 'Putih Gugur',
    blackCaptured: 'Hitam Gugur',
    playAgain: 'Main Lagi',
    squarePrefix: 'Petak',
    emptySquare: 'Kosong',
    hintSelected: 'terpilih',
    hintCapture: 'dapat ditangkap',
    hintLegal: 'tujuan sah',
    hintMoved: 'sudah bergerak',
    hintCheck: 'skak',
    alreadyMovedTooltip: 'Sudah bergerak pada giliran ini',
    tutorialHeader: 'Cara Bermain SHUFFLEMATE',
    tutorialSkip: 'Lewati Tutorial',
    tutorialPrev: 'Kembali',
    tutorialNext: 'Lanjut',
    tutorialStart: 'Mulai Bermain',
    tutorialStepLabel: 'Langkah',
    tutorialSteps: [
      {
        title: '1. Tarik Satu Kartu Tiap Giliran',
        subtitle: 'Tanpa kartu simpanan · Efek langsung aktif',
        description:
          'Di awal giliran, tarik satu kartu dari tumpukan 40 kartu bersama. Setiap kartu langsung dijalankan efeknya lalu masuk ke tumpukan buangan.',
        tip: 'Tips: Tekan Spasi atau klik Tumpukan Kartu untuk menarik kartu.',
      },
      {
        title: '2. Kartu Angka Memberi Banyak Langkah',
        subtitle: '1, 2, 3, atau 4 gerakan catur',
        description:
          'Kartu Angka menentukan jumlah maksimal langkah catur pada giliran itu. Kartu Angka pertama tiap pemain dibatasi maksimal 1 langkah (aturan pembuka).',
        tip: 'Anda selalu dapat mengakhiri giliran lebih awal.',
      },
      {
        title: '3. Satu Gerakan per Bidak Fisik',
        subtitle: 'Koordinasikan beberapa bidak sekaligus',
        description:
          'Bidak yang sama tidak dapat bergerak dua kali dalam satu giliran. Menggerakkan Pion lalu Kuda sah dilakukan—menggerakkan Kuda yang sama dua kali tidak diizinkan.',
        tip: 'Bidak bertanda ✓ sudah bergerak pada giliran ini.',
      },
      {
        title: '4. Kartu Aksi Mengubah Jalannya Laga',
        subtitle: 'Skip · Reverse · Tarik Dua (+2) · Wild',
        description:
          'Skip melewati giliran. Reverse menukar kendali Putih dan Hitam antar pemain. Tarik Dua membangkitkan hingga 2 bidak otomatis; Wild memilih 1 bidak secara manual.',
        tip: 'Papan otomatis berputar agar pasukan pemain aktif selalu berada di bawah.',
      },
      {
        title: '5. Memberi Skak Menghentikan Giliran',
        subtitle: 'Keselamatan Raja adalah prioritas utama',
        description:
          'Jika langkah Anda membuat Raja lawan skak, giliran langsung berakhir dan sisa gerakan hangus. Saat memulai giliran dalam skak, kartu aksi dilewati hingga Kartu Angka didapat.',
        tip: 'Langkah pertama saat skak wajib menyelamatkan Raja Anda.',
      },
      {
        title: '6. Skakmat Memenangkan Pertandingan',
        subtitle: 'Kondisi kemenangan catur klasik',
        description:
          'Raih kemenangan dengan Skakmat saat Raja lawan tidak memiliki jalan keluar. Permainan berakhir seri (Stalemate) bila tidak ada langkah sah maupun aksi kebangkitan.',
        tip: 'Siap bertanding? Giliran pertama dimulai oleh Pemain A (Putih).',
      },
    ] as TutorialStepCopy[],
  },
} as const;
