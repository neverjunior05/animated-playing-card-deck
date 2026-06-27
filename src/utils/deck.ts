import type { Card, Suit, Value } from "../types";

const SUITS: Suit[] = ["♠", "♥", "♦", "♣"];
const VALUES: Value[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export function buildDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const value of VALUES) {
      deck.push({ id: `${value}${suit}`, suit, value });
    }
  }
  return deck;
}

// Fisher-Yates shuffle
export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Perfect riffle interleave (randomized which half goes first)
export function riffleInterleave<T>(top: T[], bottom: T[]): T[] {
  const out: T[] = [];
  let i = 0, j = 0;
  let turn = Math.random() < 0.5 ? 0 : 1;
  while (i < top.length || j < bottom.length) {
    // Drop 1-3 cards from current half
    const drop = 1 + Math.floor(Math.random() * 3);
    if (turn === 0) {
      for (let k = 0; k < drop && i < top.length; k++) out.push(top[i++]);
    } else {
      for (let k = 0; k < drop && j < bottom.length; k++) out.push(bottom[j++]);
    }
    turn = 1 - turn;
  }
  return out;
}

// Overhand: take random packets from top and stack them
export function overhandShuffle<T>(deck: T[], passes = 5): T[] {
  let remaining = [...deck];
  const result: T[] = [];
  for (let p = 0; p < passes; p++) {
    while (remaining.length > 0) {
      const size = 3 + Math.floor(Math.random() * 6); // 3-8 cards
      const packet = remaining.splice(0, size);
      result.unshift(...packet);
    }
    remaining = result.splice(0, result.length);
  }
  return remaining;
}

// Cut: split deck at random point
export function cutDeck<T>(deck: T[]): { top: T[]; bottom: T[] } {
  const point = Math.floor(deck.length * 0.3) + Math.floor(Math.random() * deck.length * 0.4);
  return {
    top: deck.slice(0, point),
    bottom: deck.slice(point),
  };
}
