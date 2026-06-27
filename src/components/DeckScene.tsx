import { motion } from "framer-motion";
import { CardVisual } from "./PlayingCard";
import type { Card } from "../types";

export interface CardLayout {
  x: number;
  y: number;
  rotateZ: number;
  z: number; // used as CSS z-index for stacking order
  rotateY: number; // 0 = back visible, 180 = face visible
  scale: number;
  opacity: number;
}

interface Props {
  cards: Card[];
  layouts: Record<string, CardLayout>;
  onCardClick?: (card: Card) => void;
  dealtCount: number;
}

export function DeckScene({ cards, layouts, onCardClick, dealtCount }: Props) {
  return (
    <div className="relative w-full h-full" style={{ perspective: 1400 }}>
      {/* Floor shadow under deck */}
      <div
        className="absolute left-1/2 top-1/2 pointer-events-none"
        style={{
          width: 180,
          height: 50,
          background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)",
          filter: "blur(10px)",
          transform: "translate(-50%, 70px)",
        }}
      />

      {/* Dealt hand slots */}
      {dealtCount > 0 && (
        <div className="absolute left-1/2 top-1/2 pointer-events-none">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-[8px]"
              style={{
                width: 80,
                height: 112,
                left: -40,
                top: -56,
                transform: `translate(${(i - 2) * 105}px, 140px)`,
                background:
                  "linear-gradient(180deg, rgba(231,192,106,0.04), rgba(231,192,106,0.02))",
                border: "1px dashed rgba(231,192,106,0.2)",
              }}
            />
          ))}
        </div>
      )}

      {/* Cards */}
      {cards.map((card) => {
        const layout = layouts[card.id];
        if (!layout) return null;
        return (
          <motion.div
            key={card.id}
            className="absolute left-1/2 top-1/2"
            animate={{
              x: layout.x,
              y: layout.y,
              rotate: layout.rotateZ,
              scale: layout.scale,
              opacity: layout.opacity,
            }}
            transition={{
              type: "spring",
              stiffness: 110,
              damping: 17,
              mass: 0.85,
            }}
            style={{
              marginLeft: -40,
              marginTop: -56,
              zIndex: layout.z,
              willChange: "transform",
            }}
          >
            <motion.div
              animate={{ rotateY: layout.rotateY }}
              transition={{ duration: 0.6, ease: [0.4, 0.1, 0.2, 1] }}
              style={{
                transformStyle: "preserve-3d",
                width: 80,
                height: 112,
              }}
            >
              <CardVisual
                card={card}
                faceUp={layout.rotateY !== 0}
                onClick={onCardClick ? () => onCardClick(card) : undefined}
              />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
