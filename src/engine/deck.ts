import type { ActionCardKind, Card, CardColor, NumberCardValue } from '../types/game';

const DECORATIVE_COLORS: Exclude<CardColor, 'obsidian'>[] = [
  'crimson',
  'cobalt',
  'emerald',
  'amber',
];

/**
 * Creates the exact 40-card experimental deck:
 * Number Cards (28): 1×9, 2×8, 3×7, 4×4
 * Action Cards (12): Skip×3, Reverse×2, Draw Two×4, Wild×3
 */
export function createOrderedDeck(): Card[] {
  const cards: Card[] = [];
  let seq = 1;

  const numberSpecs: Array<{ value: NumberCardValue; count: number }> = [
    { value: 1, count: 9 },
    { value: 2, count: 8 },
    { value: 3, count: 7 },
    { value: 4, count: 4 },
  ];

  for (const spec of numberSpecs) {
    for (let i = 0; i < spec.count; i++) {
      cards.push({
        id: `card-${seq++}`,
        category: 'number',
        value: spec.value,
        color: DECORATIVE_COLORS[(seq + i) % DECORATIVE_COLORS.length],
      });
    }
  }

  const actionSpecs: Array<{ kind: ActionCardKind; count: number }> = [
    { kind: 'skip', count: 3 },
    { kind: 'reverse', count: 2 },
    { kind: 'draw_two', count: 4 },
    { kind: 'wild', count: 3 },
  ];

  for (const spec of actionSpecs) {
    for (let i = 0; i < spec.count; i++) {
      const color: CardColor =
        spec.kind === 'wild'
          ? 'obsidian'
          : DECORATIVE_COLORS[(seq + i) % DECORATIVE_COLORS.length];
      cards.push({
        id: `card-${seq++}`,
        category: 'action',
        kind: spec.kind,
        color,
      });
    }
  }

  return cards;
}

export function shuffleCards<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createShuffledDeck(rng: () => number = Math.random): Card[] {
  return shuffleCards(createOrderedDeck(), rng);
}

/**
 * Draws the top card from drawPile.
 * If drawPile is empty, recycles discardPile by shuffling it into a new drawPile.
 */
export function drawFromPiles(
  drawPile: readonly Card[],
  discardPile: readonly Card[],
  rng: () => number = Math.random
): { card: Card | null; drawPile: Card[]; discardPile: Card[]; recycled: boolean } {
  let nextDraw = [...drawPile];
  let nextDiscard = [...discardPile];
  let recycled = false;

  if (nextDraw.length === 0 && nextDiscard.length > 0) {
    nextDraw = shuffleCards(nextDiscard, rng);
    nextDiscard = [];
    recycled = true;
  }

  if (nextDraw.length === 0) {
    return { card: null, drawPile: nextDraw, discardPile: nextDiscard, recycled };
  }

  const [card, ...rest] = nextDraw;
  return {
    card,
    drawPile: rest,
    discardPile: nextDiscard,
    recycled,
  };
}
