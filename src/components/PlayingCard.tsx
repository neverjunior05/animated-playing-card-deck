import type { Card, Suit } from "../types";

const isRed = (s: Suit) => s === "♥" || s === "♦";

// Standard pip positions for number cards (2-10).
// Coordinates are percentages within the inner pip area.
// "up" means pip points up, "down" means inverted (bottom half of card).
type PipPos = { x: number; y: number; flip?: boolean };

const pipLayouts: Record<string, PipPos[]> = {
  "2": [
    { x: 50, y: 15 },
    { x: 50, y: 85, flip: true },
  ],
  "3": [
    { x: 50, y: 15 },
    { x: 50, y: 50 },
    { x: 50, y: 85, flip: true },
  ],
  "4": [
    { x: 30, y: 18 }, { x: 70, y: 18 },
    { x: 30, y: 82, flip: true }, { x: 70, y: 82, flip: true },
  ],
  "5": [
    { x: 30, y: 18 }, { x: 70, y: 18 },
    { x: 50, y: 50 },
    { x: 30, y: 82, flip: true }, { x: 70, y: 82, flip: true },
  ],
  "6": [
    { x: 30, y: 18 }, { x: 70, y: 18 },
    { x: 30, y: 50 }, { x: 70, y: 50 },
    { x: 30, y: 82, flip: true }, { x: 70, y: 82, flip: true },
  ],
  "7": [
    { x: 30, y: 18 }, { x: 70, y: 18 },
    { x: 50, y: 32 },
    { x: 30, y: 50 }, { x: 70, y: 50 },
    { x: 30, y: 82, flip: true }, { x: 70, y: 82, flip: true },
  ],
  "8": [
    { x: 30, y: 18 }, { x: 70, y: 18 },
    { x: 50, y: 32 },
    { x: 30, y: 50 }, { x: 70, y: 50 },
    { x: 50, y: 68, flip: true },
    { x: 30, y: 82, flip: true }, { x: 70, y: 82, flip: true },
  ],
  "9": [
    { x: 30, y: 14 }, { x: 70, y: 14 },
    { x: 30, y: 34 }, { x: 70, y: 34 },
    { x: 50, y: 50 },
    { x: 30, y: 66, flip: true }, { x: 70, y: 66, flip: true },
    { x: 30, y: 86, flip: true }, { x: 70, y: 86, flip: true },
  ],
  "10": [
    { x: 30, y: 14 }, { x: 70, y: 14 },
    { x: 50, y: 26 },
    { x: 30, y: 38 }, { x: 70, y: 38 },
    { x: 30, y: 62, flip: true }, { x: 70, y: 62, flip: true },
    { x: 50, y: 74, flip: true },
    { x: 30, y: 86, flip: true }, { x: 70, y: 86, flip: true },
  ],
};

function Pip({ suit, flip }: { suit: Suit; flip?: boolean }) {
  return (
    <div
      className={`leading-none select-none ${isRed(suit) ? "suit-red" : "suit-black"}`}
      style={{
        fontSize: 18,
        transform: flip ? "rotate(180deg)" : "none",
        filter: "drop-shadow(0 1px 0 rgba(0,0,0,0.15))",
      }}
    >
      {suit}
    </div>
  );
}

function NumberFace({ card }: { card: Card }) {
  const positions = pipLayouts[card.value];
  return (
    <div className="absolute inset-0 p-[8%] flex flex-col">
      {/* Top-left corner */}
      <div className={`absolute top-[4px] left-[5px] flex flex-col items-center leading-none ${isRed(card.suit) ? "suit-red" : "suit-black"}`}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.5 }}>{card.value}</div>
        <div style={{ fontSize: 11, marginTop: -1 }}>{card.suit}</div>
      </div>
      {/* Bottom-right corner (rotated) */}
      <div
        className={`absolute bottom-[4px] right-[5px] flex flex-col items-center leading-none ${isRed(card.suit) ? "suit-red" : "suit-black"}`}
        style={{ transform: "rotate(180deg)" }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.5 }}>{card.value}</div>
        <div style={{ fontSize: 11, marginTop: -1 }}>{card.suit}</div>
      </div>
      {/* Pips area */}
      <div className="relative flex-1 mt-[18%] mb-[18%]">
        {positions.map((p, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <Pip suit={card.suit} flip={p.flip} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AceFace({ card }: { card: Card }) {
  return (
    <div className="absolute inset-0 p-[8%] flex flex-col">
      <div className={`absolute top-[4px] left-[5px] flex flex-col items-center leading-none ${isRed(card.suit) ? "suit-red" : "suit-black"}`}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.5 }}>A</div>
        <div style={{ fontSize: 11, marginTop: -1 }}>{card.suit}</div>
      </div>
      <div
        className={`absolute bottom-[4px] right-[5px] flex flex-col items-center leading-none ${isRed(card.suit) ? "suit-red" : "suit-black"}`}
        style={{ transform: "rotate(180deg)" }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.5 }}>A</div>
        <div style={{ fontSize: 11, marginTop: -1 }}>{card.suit}</div>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div
          className={isRed(card.suit) ? "suit-red" : "suit-black"}
          style={{ fontSize: 52, lineHeight: 1, filter: "drop-shadow(0 2px 0 rgba(0,0,0,0.15))" }}
        >
          {card.suit}
        </div>
      </div>
    </div>
  );
}

function FaceCardFace({ card }: { card: Card }) {
  const label = card.value; // J, Q, K
  const red = isRed(card.suit);
  const accent = red ? "#c8242c" : "#1a1a1a";
  const bg = red ? "#fdeaea" : "#f1f1ee";

  return (
    <div className="absolute inset-0 p-[8%] flex flex-col">
      <div className={`absolute top-[4px] left-[5px] flex flex-col items-center leading-none ${red ? "suit-red" : "suit-black"}`}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.5 }}>{label}</div>
        <div style={{ fontSize: 11, marginTop: -1 }}>{card.suit}</div>
      </div>
      <div
        className={`absolute bottom-[4px] right-[5px] flex flex-col items-center leading-none ${red ? "suit-red" : "suit-black"}`}
        style={{ transform: "rotate(180deg)" }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: -0.5 }}>{label}</div>
        <div style={{ fontSize: 11, marginTop: -1 }}>{card.suit}</div>
      </div>
      {/* Face card portrait frame */}
      <div
        className="flex-1 my-[18%] rounded-[4px] flex items-center justify-center relative overflow-hidden"
        style={{
          background: bg,
          border: `1.5px solid ${accent}`,
          boxShadow: `inset 0 0 0 2px ${bg}, inset 0 0 0 3px ${accent}`,
        }}
      >
        {/* Diagonal decorative lines */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${accent} 0 1px, transparent 1px 5px)`,
          }}
        />
        <div
          style={{
            fontSize: 34,
            fontWeight: 900,
            color: accent,
            letterSpacing: -1,
            textShadow: `1px 1px 0 ${bg}, 2px 2px 0 ${accent}33`,
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          {label}
        </div>
        {/* Corner suit marks */}
        <div className="absolute top-[3px] left-[4px]" style={{ fontSize: 9, color: accent }}>{card.suit}</div>
        <div className="absolute bottom-[3px] right-[4px]" style={{ fontSize: 9, color: accent, transform: "rotate(180deg)" }}>{card.suit}</div>
      </div>
    </div>
  );
}

function CardFront({ card }: { card: Card }) {
  const isAce = card.value === "A";
  const isFace = card.value === "J" || card.value === "Q" || card.value === "K";

  return (
    <div
      className="card-face card-front"
      style={{
        background: "linear-gradient(180deg, #fefdf8 0%, #f4efe2 100%)",
        border: "1px solid #c8c3b3",
        boxShadow:
          "inset 0 0 0 1px rgba(255,255,255,0.6), 0 6px 12px -4px rgba(0,0,0,0.4), 0 2px 3px rgba(0,0,0,0.2)",
      }}
    >
      {isAce ? <AceFace card={card} /> : isFace ? <FaceCardFace card={card} /> : <NumberFace card={card} />}
    </div>
  );
}

function CardBack() {
  return (
    <div
      className="card-face card-back"
      style={{
        background: "linear-gradient(135deg, #7a0f1a 0%, #4a0810 100%)",
        border: "1px solid #2a0408",
        boxShadow:
          "inset 0 0 0 3px #e7c06a, inset 0 0 0 4px #7a0f1a, inset 0 0 0 6px #e7c06a, 0 6px 12px -4px rgba(0,0,0,0.4), 0 2px 3px rgba(0,0,0,0.2)",
      }}
    >
      {/* Inner pattern area */}
      <div
        className="absolute"
        style={{
          inset: "10px",
          borderRadius: 4,
          background:
            "repeating-linear-gradient(45deg, #9b1a26 0 4px, #6d0e17 4px 8px), repeating-linear-gradient(-45deg, rgba(231,192,106,0.12) 0 4px, transparent 4px 8px)",
          boxShadow: "inset 0 0 12px rgba(0,0,0,0.4)",
          overflow: "hidden",
        }}
      >
        {/* Center medallion */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "radial-gradient(circle, #e7c06a 0%, #a97e2a 70%, #6b4d14 100%)",
              boxShadow: "0 0 0 2px #4a0810, 0 0 0 3px #e7c06a, inset 0 0 4px rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#4a0810",
              fontSize: 14,
              fontWeight: 900,
              fontFamily: "Georgia, serif",
            }}
          >
            ✦
          </div>
        </div>
        {/* Corner flourishes */}
        {[[6, 6], [6, "auto", 6, "auto"]].map(() => null)}
        <div className="absolute" style={{ top: 4, left: 4, width: 8, height: 8, borderRadius: "50%", background: "#e7c06a", boxShadow: "0 0 0 1px #4a0810" }} />
        <div className="absolute" style={{ top: 4, right: 4, width: 8, height: 8, borderRadius: "50%", background: "#e7c06a", boxShadow: "0 0 0 1px #4a0810" }} />
        <div className="absolute" style={{ bottom: 4, left: 4, width: 8, height: 8, borderRadius: "50%", background: "#e7c06a", boxShadow: "0 0 0 1px #4a0810" }} />
        <div className="absolute" style={{ bottom: 4, right: 4, width: 8, height: 8, borderRadius: "50%", background: "#e7c06a", boxShadow: "0 0 0 1px #4a0810" }} />
      </div>
    </div>
  );
}

export function CardVisual({ card, onClick }: { card: Card; faceUp: boolean; onClick?: () => void }) {
  // Rotation is handled entirely by the parent motion.div (layout.rotateY).
  // Front is visible when parent rotateY ≈ 0°, back is visible when ≈ 180°.
  return (
    <div
      className="card-shell relative"
      style={{
        width: 80,
        height: 112,
        transformStyle: "preserve-3d",
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={onClick}
    >
      <CardFront card={card} />
      <CardBack />
    </div>
  );
}

// Blank back only (for stack depth illusion)
export function CardBackOnly() {
  return (
    <div
      style={{
        width: 80,
        height: 112,
        background: "linear-gradient(135deg, #7a0f1a 0%, #4a0810 100%)",
        border: "1px solid #2a0408",
        borderRadius: 8,
        boxShadow:
          "inset 0 0 0 3px #e7c06a, inset 0 0 0 4px #7a0f1a, inset 0 0 0 6px #e7c06a",
      }}
    >
      <div
        className="absolute"
        style={{
          inset: "10px",
          borderRadius: 4,
          background:
            "repeating-linear-gradient(45deg, #9b1a26 0 4px, #6d0e17 4px 8px)",
        }}
      />
    </div>
  );
}
