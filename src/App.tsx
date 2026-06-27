import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DeckScene, type CardLayout } from "./components/DeckScene";
import { LoadingScreen } from "./components/LoadingScreen";
import { buildDeck, riffleInterleave } from "./utils/deck";
import type { Card } from "./types";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Base stack layout for a card at index i in the deck
// index 0 = top of deck (highest z), index 51 = bottom
// rotateY: 0 = back visible (deck is face-down), 180 = face visible
function stackLayout(i: number, total: number): CardLayout {
  return {
    x: 0,
    y: -Math.min(i, 30) * 0.6,
    rotateZ: 0,
    z: total - i,
    rotateY: 0,
    scale: 1,
    opacity: 1,
  };
}

// Hook: viewport-driven scale factor + stage size so the scene fits any screen
function useStageLayout() {
  const [size, setSize] = useState({ w: 1200, h: 800 });
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  // The stage is designed for roughly 1100×520 of usable space on desktop.
  // On smaller widths we switch to a tighter design target so cards stay legible.
  const isCompact = size.w < 720;
  const stageW = isCompact ? 700 : 1100;
  const stageH = isCompact ? 440 : 520;
  const availW = Math.max(size.w - 16, 280);
  const availH = Math.max(size.h - (isCompact ? 220 : 260), 280);
  const scale = Math.min(availW / stageW, availH / stageH, 1.2);
  return { scale, stageW, stageH };
}

export default function App() {
  const [deck, setDeck] = useState<Card[]>(() => buildDeck());
  const [layouts, setLayouts] = useState<Record<string, CardLayout>>({});
  const [busy, setBusy] = useState(false);
  const [dealtCount, setDealtCount] = useState(0);
  const [scene, setScene] = useState<"stack" | "dealt" | "fan">("stack");
  const [message, setMessage] = useState("Welcome. Pick an action.");
  const [loading, setLoading] = useState(true);
  const cancelRef = useRef(false);
  const { scale, stageW, stageH } = useStageLayout();

  // Dismiss loading screen after a brief beat
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(t);
  }, []);

  // Initial stack layout
  useEffect(() => {
    const next: Record<string, CardLayout> = {};
    deck.forEach((c, i) => {
      next[c.id] = stackLayout(i, deck.length);
    });
    setLayouts(next);
  }, []); // only on mount

  const applyLayouts = useCallback(
    (updater: (prev: Record<string, CardLayout>) => Record<string, CardLayout>) => {
      setLayouts((prev) => updater(prev));
    },
    []
  );

  const resetToStack = useCallback(
    (newDeck?: Card[]) => {
      const d = newDeck ?? deck;
      setDealtCount(0);
      setScene("stack");
      const next: Record<string, CardLayout> = {};
      d.forEach((c, i) => {
        next[c.id] = stackLayout(i, d.length);
      });
      setLayouts(next);
    },
    [deck]
  );

  // ─── RIFFLE ──────────────────────────────────────────────
  const doRiffle = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Riffle shuffle…");
    cancelRef.current = false;

    const d = [...deck];
    const half = Math.floor(d.length / 2);
    const left = d.slice(0, half);
    const right = d.slice(half);

    // Phase 1: split
    applyLayouts((prev) => {
      const next = { ...prev };
      left.forEach((c, i) => {
        next[c.id] = {
          x: -95,
          y: -i * 0.6,
          rotateZ: -4,
          z: 1000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      right.forEach((c, i) => {
        next[c.id] = {
          x: 95,
          y: -i * 0.6,
          rotateZ: 4,
          z: 1000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      return next;
    });
    await sleep(650);
    if (cancelRef.current) return setBusy(false);

    // Phase 2: merge — interleave with random offset for realism
    const merged = riffleInterleave(left, right);
    applyLayouts((prev) => {
      const next = { ...prev };
      merged.forEach((c, i) => {
        const cameFromLeft = left.includes(c);
        const arcX = cameFromLeft ? -50 : 50;
        next[c.id] = {
          // Animate from split position via spring
          x: 0,
          y: -i * 0.6 - (i % 2 === 0 ? 2 : 0),
          rotateZ: (Math.random() - 0.5) * 3,
          z: 1000 - i,
          rotateY: 180,
          scale: 1,
          opacity: 1,
        };
        // Trick: set an initial "from" offset by briefly re-rendering
        // We just rely on spring from previous state — arcX is ignored here.
        // Add subtle jitter on rotate for visual interest.
        void arcX;
      });
      return next;
    });
    await sleep(900);
    if (cancelRef.current) return setBusy(false);

    // Phase 3: square up
    setDeck(merged);
    const next: Record<string, CardLayout> = {};
    merged.forEach((c, i) => {
      next[c.id] = stackLayout(i, merged.length);
    });
    setLayouts(next);
    await sleep(500);

    setBusy(false);
    setMessage(`Riffle complete. Top card: ${merged[0].value}${merged[0].suit}`);
  }, [deck, busy, applyLayouts]);

  // ─── OVERHAND ────────────────────────────────────────────
  const doOverhand = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Overhand shuffle…");

    let d = [...deck];
    const passes = 5;

    for (let p = 0; p < passes; p++) {
      // Peel off top packet of random size and move to bottom
      const size = 4 + Math.floor(Math.random() * 5);
      const packet = d.slice(0, size);
      const rest = d.slice(size);

      // Lift packet up
      applyLayouts((prev) => {
        const next = { ...prev };
        packet.forEach((c, i) => {
          next[c.id] = {
            x: 0,
            y: -90 - i * 0.6,
            rotateZ: (Math.random() - 0.5) * 6,
            z: 2000 + i,
            rotateY: 0,
            scale: 1,
            opacity: 1,
          };
        });
        return next;
      });
      await sleep(220);

      // Arc packet to bottom
      applyLayouts((prev) => {
        const next = { ...prev };
        packet.forEach((c, i) => {
          next[c.id] = {
            x: -40,
            y: 10 + i * 0.6,
            rotateZ: -8 + (Math.random() - 0.5) * 4,
            z: 500 - i,
            rotateY: 0,
            scale: 1,
            opacity: 1,
          };
        });
        return next;
      });
      await sleep(240);

      d = [...rest, ...packet];

      // Re-stack
      applyLayouts((prev) => {
        const next = { ...prev };
        d.forEach((c, i) => {
          next[c.id] = {
            x: 0,
            y: -Math.min(i, 30) * 0.6,
            rotateZ: 0,
            z: 1000 - i,
            rotateY: 0,
            scale: 1,
            opacity: 1,
          };
        });
        return next;
      });
      await sleep(180);
    }

    setDeck(d);
    setBusy(false);
    setMessage(`Overhand complete. Top card: ${d[0].value}${d[0].suit}`);
  }, [deck, busy, applyLayouts]);

  // ─── CUT ─────────────────────────────────────────────────
  const doCut = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Cutting the deck…");

    const d = [...deck];
    const point = Math.floor(d.length * 0.35) + Math.floor(Math.random() * d.length * 0.3);
    const top = d.slice(0, point);
    const bottom = d.slice(point);

    // Phase 1: lift top half
    applyLayouts((prev) => {
      const next = { ...prev };
      top.forEach((c, i) => {
        next[c.id] = {
          x: 0,
          y: -35 - i * 0.6,
          rotateZ: 0,
          z: 2000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      return next;
    });
    await sleep(400);

    // Phase 2: split horizontally — top goes right, bottom goes left
    applyLayouts((prev) => {
      const next = { ...prev };
      top.forEach((c, i) => {
        next[c.id] = {
          x: 90,
          y: -i * 0.6,
          rotateZ: 2,
          z: 2000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      bottom.forEach((c, i) => {
        next[c.id] = {
          x: -90,
          y: -i * 0.6,
          rotateZ: -2,
          z: 1000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      return next;
    });
    await sleep(600);

    // Phase 3: swap — top half drops onto left position, bottom moves to right
    applyLayouts((prev) => {
      const next = { ...prev };
      top.forEach((c, i) => {
        next[c.id] = {
          x: -90,
          y: -i * 0.6,
          rotateZ: -2,
          z: 2000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      bottom.forEach((c, i) => {
        next[c.id] = {
          x: 90,
          y: -i * 0.6,
          rotateZ: 2,
          z: 1000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      return next;
    });
    await sleep(550);

    // Phase 4: stack — bottom half (now right) goes on top of top half (now left)
    // Final deck order: top (was original top, now on left) on bottom,
    // bottom (was original bottom, now on right) on top → new deck = bottom + top
    const newDeck = [...top, ...bottom];
    // Animate both halves to center, stacked
    applyLayouts((prev) => {
      const next = { ...prev };
      // "top" cards go to positions point..end (they're now the lower half)
      top.forEach((c, i) => {
        const finalIdx = point + i;
        next[c.id] = {
          x: 0,
          y: -Math.min(finalIdx, 24) * 0.6,
          rotateZ: 0,
          z: 1000 - finalIdx,
          rotateY: 0,
          scale: 1,
          opacity: finalIdx < 30 ? 1 : 0,
        };
      });
      bottom.forEach((c, i) => {
        const finalIdx = i;
        next[c.id] = {
          x: 0,
          y: -Math.min(finalIdx, 24) * 0.6,
          rotateZ: 0,
          z: 1000 - finalIdx,
          rotateY: 0,
          scale: 1,
          opacity: finalIdx < 30 ? 1 : 0,
        };
      });
      return next;
    });

    setDeck(newDeck);
    await sleep(500);
    setBusy(false);
    setMessage(`Cut complete. Top card: ${newDeck[0].value}${newDeck[0].suit}`);
  }, [deck, busy, applyLayouts]);

  // ─── DEAL ────────────────────────────────────────────────
  const doDeal = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Dealing five cards…");

    const count = 5;
    setScene("dealt");
    setDealtCount(count);

    // Move remaining deck cards to compact stack offset to the left
    const remaining = deck.slice(count);
    const dealing = deck.slice(0, count);

    applyLayouts((prev) => {
      const next = { ...prev };
      remaining.forEach((c, i) => {
        next[c.id] = {
          x: -260,
          y: -Math.min(i, 30) * 0.6,
          rotateZ: 0,
          z: 1000 - i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
      });
      return next;
    });
    await sleep(300);

    // Deal one at a time with stagger
    for (let i = 0; i < count; i++) {
      const card = dealing[i];
      applyLayouts((prev) => {
        const next = { ...prev };
        next[card.id] = {
          x: (i - 2) * 105,
          y: 140,
          rotateZ: (i - 2) * 2,
          z: 500 + i,
          rotateY: 0,
          scale: 1,
          opacity: 1,
        };
        return next;
      });
      await sleep(180);
    }

    await sleep(300);
    setBusy(false);
    setMessage("Click a card to flip it.");
  }, [deck, busy, applyLayouts]);

  // ─── FAN ─────────────────────────────────────────────────
  const doFan = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Fan spread…");

    setScene("fan");
    setDealtCount(0);

    // fan rotatesY to 180 to show faces
    const N = deck.length;
    const totalAngle = 120;
    const R = 300;
    const pivotY = 220;
    const next: Record<string, CardLayout> = {};

    deck.forEach((c, i) => {
      const angle = -totalAngle / 2 + (i / (N - 1)) * totalAngle;
      const rad = (angle * Math.PI) / 180;
      const x = R * Math.sin(rad);
      const y = -R * Math.cos(rad) + pivotY;
      next[c.id] = {
        x,
        y,
        rotateZ: angle,
        z: i,
        rotateY: 180, // show faces
        scale: 0.92,
        opacity: 1,
      };
    });
    setLayouts(next);
      await sleep(800);
      setBusy(false);
      setMessage("All 52 cards on display.");
  }, [deck, busy]);

  // ─── FLIP (in dealt view) ────────────────────────────────
  const handleCardClick = useCallback(
    (card: Card) => {
      if (scene !== "dealt") return;
      applyLayouts((prev) => {
        const current = prev[card.id];
        if (!current) return prev;
        return {
          ...prev,
          [card.id]: {
            ...current,
            rotateY: current.rotateY === 0 ? 180 : 0,
          },
        };
      });
    },
    [scene, applyLayouts]
  );

  // ─── GATHER (return dealt to deck) ───────────────────────
  const doGather = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Gathering…");

    // Flip all back (to back-visible)
    applyLayouts((prev) => {
      const next = { ...prev };
      deck.forEach((c) => {
        if (next[c.id]) next[c.id] = { ...next[c.id], rotateY: 0 };
      });
      return next;
    });
    await sleep(400);

    // Reset to stack
    resetToStack();
    await sleep(600);

    setBusy(false);
    setMessage("Deck reassembled.");
  }, [busy, deck, applyLayouts, resetToStack]);

  // ─── COLLECT from fan ────────────────────────────────────
  const doCollect = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Collecting…");

    // Flip to backs
    applyLayouts((prev) => {
      const next = { ...prev };
      deck.forEach((c) => {
        if (next[c.id]) next[c.id] = { ...next[c.id], rotateY: 0 };
      });
      return next;
    });
    await sleep(500);

    resetToStack();
    await sleep(600);
    setBusy(false);
    setMessage("Ready for the next trick.");
  }, [busy, deck, applyLayouts, resetToStack]);

  // ─── NEW DECK (reset) ────────────────────────────────────
  const doReset = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    const fresh = buildDeck();
    setDeck(fresh);
    setScene("stack");
    setDealtCount(0);
    const next: Record<string, CardLayout> = {};
    fresh.forEach((c, i) => {
      next[c.id] = stackLayout(i, fresh.length);
    });
    setLayouts(next);
    await sleep(300);
    setBusy(false);
    setMessage("New deck, sorted order.");
  }, [busy]);

  // Memoized for the scene
  const sceneDealtCount = useMemo(() => dealtCount, [dealtCount]);

  return (
    <div className="felt w-screen h-screen relative overflow-hidden flex flex-col">
      <LoadingScreen show={loading} />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 py-4 sm:py-5">
        <div className="min-w-0">
          <h1
            className="text-base sm:text-xl tracking-[0.25em] font-semibold whitespace-nowrap"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif", color: "#e7c06a" }}
          >
            FELT <span style={{ color: "#9cc2ae" }}>&</span> FLOURISH
          </h1>
          <p className="hidden sm:block text-[10px] sm:text-xs tracking-[0.2em] text-white/50 mt-1 uppercase">
            A playing card deck with satisfying animations
          </p>
        </div>
        <div className="text-right flex-shrink-0 ml-3">
          <div className="text-[10px] sm:text-xs tracking-[0.2em] uppercase text-white/50">Deck</div>
          <div className="text-lg sm:text-2xl font-light text-white/90 leading-none" style={{ fontFamily: "Georgia, serif" }}>
            {deck.length} <span className="text-[10px] sm:text-sm text-white/40">cards</span>
          </div>
        </div>
      </header>

      {/* Status message */}
      <div className="relative z-20 text-center pointer-events-none px-4">
        <div
          className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase"
          style={{
            background: "rgba(0,0,0,0.3)",
            color: "#e7c06a",
            border: "1px solid rgba(231,192,106,0.2)",
            backdropFilter: "blur(6px)",
          }}
        >
          {message}
        </div>
      </div>

      {/* Scene — scales to fit viewport */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center">
        <div
          style={{
            width: stageW,
            height: stageH,
            transform: `scale(${scale})`,
            transformOrigin: "center center",
            willChange: "transform",
          }}
        >
          <DeckScene
            cards={deck}
            layouts={layouts}
            onCardClick={handleCardClick}
            dealtCount={sceneDealtCount}
          />
        </div>
      </div>

      {/* Controls */}
      <footer className="relative z-20 px-3 sm:px-6 pb-3 sm:pb-6 pt-1 sm:pt-2">
        <div
          className="max-w-4xl mx-auto rounded-xl sm:rounded-2xl px-3 sm:px-5 py-3 sm:py-4 backdrop-blur-md"
          style={{
            background: "linear-gradient(180deg, rgba(10,30,22,0.75), rgba(5,20,15,0.85))",
            border: "1px solid rgba(231,192,106,0.18)",
            boxShadow: "0 20px 60px -20px rgba(0,0,0,0.8)",
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <div className="hidden sm:block text-[10px] tracking-[0.3em] uppercase text-white/40 mr-1 sm:mr-2">
              Shuffle
            </div>
            <button className="btn-felt btn-sm" disabled={busy} onClick={doRiffle}>
              <span className="hidden sm:inline">◐◑</span> Riffle
            </button>
            <button className="btn-felt btn-sm" disabled={busy} onClick={doOverhand}>
              <span className="hidden sm:inline">≋</span> Overhand
            </button>
            <button className="btn-felt btn-sm" disabled={busy} onClick={doCut}>
              <span className="hidden sm:inline">⎹⎸</span> Cut
            </button>

            <div className="hidden sm:block w-px h-6 bg-white/10 mx-2" />

            <div className="hidden sm:block text-[10px] tracking-[0.3em] uppercase text-white/40 mr-2">
              Display
            </div>
            <button className="btn-felt btn-sm" disabled={busy || scene === "dealt"} onClick={doDeal}>
              <span className="hidden sm:inline">⋯</span> Deal 5
            </button>
            <button className="btn-felt btn-sm" disabled={busy || scene !== "stack"} onClick={doFan}>
              <span className="hidden sm:inline">⌒</span> Fan
            </button>

            {scene === "dealt" && (
              <>
                <div className="hidden sm:block w-px h-6 bg-white/10 mx-2" />
                <button className="btn-felt btn-sm" disabled={busy} onClick={doGather}>
                  <span>↺</span> Gather
                </button>
              </>
            )}
            {scene === "fan" && (
              <>
                <div className="hidden sm:block w-px h-6 bg-white/10 mx-2" />
                <button className="btn-felt btn-sm" disabled={busy} onClick={doCollect}>
                  <span>↺</span> Collect
                </button>
              </>
            )}
            <div className="hidden sm:block w-px h-6 bg-white/10 mx-2" />
            <button className="btn-felt btn-sm" disabled={busy} onClick={doReset}>
              <span>↻</span> <span className="hidden sm:inline">New Deck</span><span className="sm:hidden">Reset</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
