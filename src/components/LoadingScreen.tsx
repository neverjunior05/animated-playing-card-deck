import { motion, AnimatePresence } from "framer-motion";

interface Props {
  show: boolean;
}

export function LoadingScreen({ show }: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center felt"
        >
          <div className="relative flex flex-col items-center gap-8">
            {/* Animated card */}
            <motion.div
              className="relative"
              initial={{ rotateY: 0 }}
              animate={{ rotateY: 360 }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
                ease: [0.45, 0, 0.55, 1],
              }}
              style={{
                width: 80,
                height: 112,
                transformStyle: "preserve-3d",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(135deg, #7a0f1a 0%, #4a0810 100%)",
                  borderRadius: 8,
                  border: "1px solid #2a0408",
                  boxShadow:
                    "inset 0 0 0 3px #e7c06a, inset 0 0 0 4px #7a0f1a, inset 0 0 0 6px #e7c06a, 0 20px 40px -10px rgba(0,0,0,0.6)",
                  backfaceVisibility: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 10,
                    borderRadius: 4,
                    background:
                      "repeating-linear-gradient(45deg, #9b1a26 0 4px, #6d0e17 4px 8px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: "radial-gradient(circle, #e7c06a 0%, #a97e2a 70%, #6b4d14 100%)",
                      boxShadow: "0 0 0 2px #4a0810, 0 0 0 3px #e7c06a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#4a0810",
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    ✦
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="text-center">
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-2xl tracking-[0.35em] font-semibold"
                style={{ fontFamily: "Georgia, serif", color: "#e7c06a" }}
              >
                FELT <span style={{ color: "#9cc2ae" }}>&</span> FLOURISH
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-xs tracking-[0.3em] uppercase text-white/50 mt-2"
              >
                Preparing the deck…
              </motion.p>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "#e7c06a" }}
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
