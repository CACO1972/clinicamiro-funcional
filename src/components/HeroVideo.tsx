import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";

/**
 * HERO VIDEO COMPONENT
 * 
 * Concepto: Video de fondo con overlay premium
 * - Video loop de sonrisas/dental en slow-mo
 * - Overlay con gradiente oscuro elegante
 * - Texto con efectos shimmer
 * - Sin Three.js = mejor rendimiento
 * 
 * Videos sugeridos (Pexels, royalty-free):
 * - Smile close-ups
 * - Dental clinic ambiance
 * - Abstract light/bokeh dorado
 */

// Partículas flotantes sutiles (reemplazo ligero del canvas pesado)
const FloatingParticle = ({ index }: { index: number }) => {
  const randomX = 10 + (index * 17) % 80;
  const randomDelay = (index * 0.7) % 3;
  const randomDuration = 15 + (index % 10);
  const size = 1 + (index % 3);

  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        left: `${randomX}%`,
        background: "rgba(201, 168, 124, 0.4)",
        boxShadow: "0 0 4px rgba(201, 168, 124, 0.3)",
      }}
      initial={{ 
        top: "110%", 
        opacity: 0,
      }}
      animate={{ 
        top: "-10%",
        opacity: [0, 0.6, 0.6, 0],
      }}
      transition={{
        duration: randomDuration,
        delay: randomDelay,
        repeat: Infinity,
        ease: "linear",
      }}
    />
  );
};

const HeroVideo = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Video URLs de Pexels (royalty-free)
  // Opción 1: Abstract golden bokeh
  const videoUrl = "https://videos.pexels.com/video-files/3129671/3129671-uhd_2560_1440_30fps.mp4";
  // Opción 2: Smile/dental - descomentar si prefieres
  // const videoUrl = "https://videos.pexels.com/video-files/5215034/5215034-hd_1920_1080_25fps.mp4";
  
  // Fallback: Si el video no carga, mostrar gradiente animado
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.75; // Slow motion sutil
    }
  }, [isLoaded]);

  return (
    <div 
      className="relative w-full min-h-[100svh] overflow-hidden flex flex-col"
      style={{ background: "#0a0908" }}
    >
      {/* VIDEO BACKGROUND */}
      {!videoError ? (
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ 
            opacity: isLoaded ? 0.4 : 0,
            transition: "opacity 1.5s ease-out",
            filter: "saturate(0.3) contrast(1.1)",
          }}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={() => setIsLoaded(true)}
          onError={() => setVideoError(true)}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      ) : (
        // Fallback: Gradiente animado si el video falla
        <motion.div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 80% 50% at 50% 50%, rgba(201, 168, 124, 0.08) 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 30% 70%, rgba(201, 168, 124, 0.05) 0%, transparent 40%),
              radial-gradient(ellipse 50% 30% at 70% 30%, rgba(201, 168, 124, 0.05) 0%, transparent 40%)
            `,
          }}
          animate={{
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* OVERLAY GRADIENTS */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(180deg, 
              rgba(10, 9, 8, 0.7) 0%, 
              rgba(10, 9, 8, 0.4) 30%,
              rgba(10, 9, 8, 0.4) 70%,
              rgba(10, 9, 8, 0.9) 100%
            )
          `,
        }}
      />

      {/* Vignette effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(10, 9, 8, 0.6) 100%)",
        }}
      />

      {/* Gold accent overlay - muy sutil */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background: "radial-gradient(ellipse 100% 100% at 50% 0%, rgba(201, 168, 124, 0.1) 0%, transparent 50%)",
        }}
      />

      {/* FLOATING PARTICLES - Ligeras */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <FloatingParticle key={i} index={i} />
        ))}
      </div>

      {/* HORIZONTAL ACCENT LINES */}
      <motion.div
        className="absolute top-[20%] left-0 right-0 h-[1px] opacity-20"
        style={{
          background: "linear-gradient(90deg, transparent 10%, rgba(201, 168, 124, 0.5) 50%, transparent 90%)",
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
      />
      <motion.div
        className="absolute bottom-[25%] left-0 right-0 h-[1px] opacity-15"
        style={{
          background: "linear-gradient(90deg, transparent 20%, rgba(201, 168, 124, 0.4) 50%, transparent 80%)",
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2, delay: 0.8 }}
      />

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 relative z-10">
        
        {/* "Bienvenido a" */}
        <motion.div
          className="mb-3 sm:mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <p 
            className="text-xs sm:text-sm font-heading italic font-light tracking-[0.2em]"
            style={{ color: "rgba(201, 168, 124, 0.8)" }}
          >
            Bienvenido a
          </p>
        </motion.div>

        {/* CLÍNICA MIRÓ - Main title */}
        <motion.div
          className="relative text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.5 }}
        >
          {/* Glow behind text */}
          <div
            className="absolute inset-0 -m-10 opacity-50"
            style={{
              background: "radial-gradient(ellipse at center, rgba(201, 168, 124, 0.15) 0%, transparent 60%)",
              filter: "blur(30px)",
            }}
          />

          {/* CLÍNICA */}
          <motion.span 
            className="block text-xs sm:text-sm tracking-[0.5em] mb-2 font-heading font-light"
            style={{ color: "#C9A87C" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            CLÍNICA
          </motion.span>

          {/* MIRÓ */}
          <motion.h1 
            className="relative text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-heading font-light tracking-[0.08em]"
            style={{
              background: "linear-gradient(180deg, #F5F0E8 0%, #E8D5B5 50%, #C9A87C 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textShadow: "0 4px 30px rgba(201, 168, 124, 0.3)",
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.8 }}
          >
            MIRÓ
            
            {/* Shimmer effect */}
            <motion.span
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)",
                backgroundSize: "200% 100%",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
              animate={{
                backgroundPosition: ["200% 0", "-200% 0"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
                repeatDelay: 4,
              }}
            >
              MIRÓ
            </motion.span>
          </motion.h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          className="mt-6 sm:mt-8 text-sm sm:text-base md:text-lg font-body font-light text-center leading-relaxed max-w-md"
          style={{ color: "rgba(232, 213, 181, 0.9)" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.3 }}
        >
          Donde la ciencia se encuentra<br className="sm:hidden" />
          {" "}con la belleza de tu sonrisa
        </motion.p>

        {/* Powered by HUMANA.AI */}
        <motion.div
          className="mt-8 sm:mt-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.8 }}
        >
          <span 
            className="text-[10px] sm:text-xs tracking-[0.3em] uppercase font-sans"
            style={{ color: "rgba(201, 168, 124, 0.5)" }}
          >
            Powered by{" "}
            <span style={{ color: "rgba(201, 168, 124, 0.8)", fontWeight: 500 }}>
              HUMANA.AI
            </span>
          </span>
        </motion.div>
      </div>

      {/* SCROLL INDICATOR */}
      <motion.div
        className="absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 2.2 }}
      >
        <motion.span
          className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase font-sans"
          style={{ color: "rgba(201, 168, 124, 0.5)" }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          Descubre
        </motion.span>
        
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <div
            className="w-5 h-9 rounded-full border flex items-start justify-center p-1.5"
            style={{ borderColor: "rgba(201, 168, 124, 0.3)" }}
          >
            <motion.div
              className="w-1.5 h-2 rounded-full"
              style={{ background: "rgba(201, 168, 124, 0.7)" }}
              animate={{ 
                y: [0, 12, 0], 
                opacity: [1, 0.3, 1] 
              }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Corner accents - matching splash */}
      <div className="absolute top-6 left-6 w-6 h-6 border-l border-t border-gold/10 hidden sm:block" />
      <div className="absolute top-6 right-6 w-6 h-6 border-r border-t border-gold/10 hidden sm:block" />
    </div>
  );
};

export default HeroVideo;
