export type Suit = "♠" | "♥" | "♦" | "♣";
export type Value = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

export interface Card {
  id: string;
  suit: Suit;
  value: Value;
}

export type Scene =
  | "stack"
  | "riffle-split"
  | "riffle-merge"
  | "overhand"
  | "cut-top-lift"
  | "cut-swap"
  | "dealt"
  | "fan";
