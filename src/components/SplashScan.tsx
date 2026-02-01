import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import logoMiroVertical from "@/assets/logo-miro-vertical.png";

interface SplashScanProps {
  onComplete: () => void;
}

/**
 * SPLASH SCAN EFFECT
 * Concepto: "La Sonrisa que la IA Ve"
 * 
 * Secuencia:
 * 1. Pantalla negra pura
 * 2. Línea de escaneo dorada barre verticalmente
 * 3. Logo se revela progresivamente detrás del scan
 * 4. Flash dorado sutil al completar
 * 5. Logo se fragmenta en partículas que se dispersan
 * 6. Transición al contenido principal
 */

// Partícula individual para el efecto de fragmentación
const Particle = ({ delay, x, y }: { delay: number; x: number; y: number }) => (
  <motion.div
    className="absolute w-1 h-1 rounded-full"
    style={{
      background: "linear-gradient(135deg, #C9A87C 0%, #E8D5B5 100%)",
      left: "50%",
      top: "50%",
      boxShadow: "0 0 4px #C9A87C",
    }}
    initial={{ 
      x: 0, 
      y: 0, 
      opacity: 1,
      scale: 1,
    }}
    animate={{ 
      x: x * (150 + Math.random() * 100),
      y: y * (150 + Math.random() * 100),
      opacity: 0,
      scale: 0,
    }}
    transition={{ 
      duration: 0.8 + Math.random() * 0.4,
      delay: delay,
      ease: [0.25, 0.46, 0.45, 0.94],
    }}
  />
);

// Generar partículas en patrón circular
const generateParticles = (count: number) => {
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    particles.push({ 
      id: i, 
      x, 
      y, 
      delay: Math.random() * 0.2 
    });
  }
  return particles;
};

const SplashScan = ({ onComplete }: SplashScanProps) => {
  const [phase, setPhase] = useState<"scanning" | "flash" | "disperse" | "exit">("scanning");
  const [particles] = useState(() => generateParticles(40));

  useEffect(() => {
    // Timeline de la animación
    const timeline = [
      { phase: "flash" as const, delay: 2200 },      // Después del scan
      { phase: "disperse" as const, delay: 2500 },   // Flash breve, luego dispersar
      { phase: "exit" as const, delay: 3500 },       // Dispersión completa, salir
    ];

    const timeouts = timeline.map(({ phase, delay }) =>
      setTimeout(() => setPhase(phase), delay)
    );

    // Callback de completado
    const completeTimeout = setTimeout(onComplete, 3800);

    return () => {
      timeouts.forEach(clearTimeout);
      clearTimeout(completeTimeout);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "exit" && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
          style={{ background: "#000000" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Scan lines background texture - muy sutil */}
          <div 
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `repeating-linear-gradient(
                0deg,
                transparent,
                transparent 2px,
                rgba(201, 168, 124, 0.5) 2px,
                rgba(201, 168, 124, 0.5) 3px
              )`,
            }}
          />

          {/* Container del logo con efecto de revelado */}
          <div className="relative">
            {/* Logo base (se revela con el scan) */}
            <motion.div
              className="relative"
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: phase === "disperse" ? 0 : 1,
              }}
              transition={{ duration: 0.3 }}
            >
              {/* Glow detrás del logo */}
              <motion.div
                className="absolute inset-0 -m-8"
                style={{
                  background: "radial-gradient(ellipse at center, rgba(201, 168, 124, 0.15) 0%, transparent 70%)",
                  filter: "blur(20px)",
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: phase === "scanning" ? [0, 0.5, 0.8] : 0,
                  scale: phase === "scanning" ? [0.8, 1, 1.1] : 1,
                }}
                transition={{ duration: 2.2, ease: "easeOut" }}
              />

              {/* Logo con máscara de revelado */}
              <motion.div
                className="relative"
                style={{
                  clipPath: phase === "scanning" 
                    ? "inset(0 0 100% 0)" 
                    : "inset(0 0 0% 0)",
                }}
                animate={{
                  clipPath: phase === "scanning" 
                    ? ["inset(0 0 100% 0)", "inset(0 0 0% 0)"]
                    : "inset(0 0 0% 0)",
                }}
                transition={{ duration: 2, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <img
                  src={logoMiroVertical}
                  alt="Clínica Miró"
                  className="w-[200px] md:w-[280px] lg:w-[320px] h-auto"
                  style={{
                    filter: "drop-shadow(0 0 30px rgba(201, 168, 124, 0.3))",
                  }}
                />
              </motion.div>

              {/* Línea de escaneo */}
              <motion.div
                className="absolute left-0 right-0 h-[2px] pointer-events-none"
                style={{
                  background: "linear-gradient(90deg, transparent 0%, #C9A87C 20%, #E8D5B5 50%, #C9A87C 80%, transparent 100%)",
                  boxShadow: "0 0 20px 4px rgba(201, 168, 124, 0.6), 0 0 40px 8px rgba(201, 168, 124, 0.3)",
                }}
                initial={{ top: "-10%", opacity: 0 }}
                animate={phase === "scanning" ? {
                  top: ["0%", "110%"],
                  opacity: [0, 1, 1, 0],
                } : { opacity: 0 }}
                transition={{ 
                  duration: 2,
                  ease: "linear",
                  times: [0, 0.1, 0.9, 1],
                }}
              />

              {/* Efecto de "data points" durante el scan */}
              {phase === "scanning" && (
                <>
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 rounded-full bg-gold"
                      style={{
                        left: `${20 + (i % 3) * 30}%`,
                        boxShadow: "0 0 6px #C9A87C",
                      }}
                      initial={{ top: "0%", opacity: 0 }}
                      animate={{
                        top: ["0%", "100%"],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 2,
                        delay: i * 0.15,
                        ease: "linear",
                      }}
                    />
                  ))}
                </>
              )}
            </motion.div>

            {/* Flash dorado al completar scan */}
            <AnimatePresence>
              {phase === "flash" && (
                <motion.div
                  className="absolute inset-0 -m-20"
                  style={{
                    background: "radial-gradient(ellipse at center, rgba(201, 168, 124, 0.4) 0%, transparent 70%)",
                  }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              )}
            </AnimatePresence>

            {/* Partículas de dispersión */}
            <AnimatePresence>
              {phase === "disperse" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  {particles.map((p) => (
                    <Particle key={p.id} delay={p.delay} x={p.x} y={p.y} />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Texto "Analizando" durante el scan */}
          <motion.div
            className="absolute bottom-[15%] left-0 right-0 text-center"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: phase === "scanning" ? 1 : 0,
            }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <motion.p
              className="text-[10px] md:text-xs tracking-[0.4em] uppercase font-sans"
              style={{ color: "rgba(201, 168, 124, 0.6)" }}
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              Iniciando experiencia
            </motion.p>
          </motion.div>

          {/* Corner accents */}
          <div className="absolute top-8 left-8 w-8 h-8 border-l border-t border-gold/20" />
          <div className="absolute top-8 right-8 w-8 h-8 border-r border-t border-gold/20" />
          <div className="absolute bottom-8 left-8 w-8 h-8 border-l border-b border-gold/20" />
          <div className="absolute bottom-8 right-8 w-8 h-8 border-r border-b border-gold/20" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScan;
