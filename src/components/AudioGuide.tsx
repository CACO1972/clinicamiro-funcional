import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Play, Pause, X } from "lucide-react";

interface AudioGuideProps {
  audioSrc: string;
  title?: string;
  subtitle?: string;
  autoPlay?: boolean;
  showOnMount?: boolean;
  position?: "bottom-right" | "bottom-left" | "top-right";
  variant?: "minimal" | "full" | "floating";
}

const AudioGuide = ({
  audioSrc,
  title = "Dr. Carlos Montoya",
  subtitle = "Te da la bienvenida",
  autoPlay = false,
  showOnMount = true,
  position = "bottom-right",
  variant = "floating",
}: AudioGuideProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isVisible, setIsVisible] = useState(showOnMount);
  const [hasInteracted, setHasInteracted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const positionClasses = {
    "bottom-right": "bottom-6 right-6",
    "bottom-left": "bottom-6 left-6",
    "top-right": "top-24 right-6",
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setProgress((audio.currentTime / audio.duration) * 100);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  useEffect(() => {
    if (autoPlay && hasInteracted && audioRef.current) {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [autoPlay, hasInteracted]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    setHasInteracted(true);

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = clickPosition * duration;
  };

  if (!isVisible) return null;

  return (
    <>
      <audio ref={audioRef} src={audioSrc} preload="metadata" />

      <AnimatePresence>
        {variant === "floating" && (
          <motion.div
            className={`fixed ${positionClasses[position]} z-50`}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{
                background: "rgba(10, 10, 14, 0.95)",
                border: "1px solid rgba(196, 162, 101, 0.3)",
                backdropFilter: "blur(20px)",
                boxShadow:
                  "0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(196, 162, 101, 0.1)",
              }}
            >
              {/* Close button */}
              <button
                onClick={() => setIsVisible(false)}
                className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/10 transition-colors z-10"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>

              <div className="p-4 pr-8">
                {/* Avatar + Info */}
                <div className="flex items-center gap-3 mb-3">
                  {/* Animated avatar */}
                  <div className="relative">
                    <motion.div
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-gold to-gold-dim flex items-center justify-center"
                      animate={isPlaying ? { scale: [1, 1.05, 1] } : {}}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <span className="text-charcoal font-serif font-bold text-lg">
                        CM
                      </span>
                    </motion.div>
                    {/* Sound waves */}
                    {isPlaying && (
                      <motion.div
                        className="absolute -inset-1 rounded-full border-2 border-gold/30"
                        animate={{ scale: [1, 1.3], opacity: [0.5, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">
                      {title}
                    </p>
                    <p className="text-white/60 text-xs truncate">{subtitle}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div
                  className="h-1 bg-white/10 rounded-full mb-3 cursor-pointer overflow-hidden"
                  onClick={handleProgressClick}
                >
                  <motion.div
                    className="h-full bg-gradient-to-r from-gold to-gold-glow rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* Controls */}
                <div className="flex items-center justify-between">
                  <span className="text-white/40 text-xs font-mono">
                    {formatTime((progress / 100) * duration)} /{" "}
                    {formatTime(duration)}
                  </span>

                  <div className="flex items-center gap-2">
                    <motion.button
                      onClick={toggleMute}
                      className="p-2 rounded-full hover:bg-white/10 transition-colors"
                      whileTap={{ scale: 0.9 }}
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-white/60" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-white/60" />
                      )}
                    </motion.button>

                    <motion.button
                      onClick={togglePlay}
                      className="p-3 rounded-full bg-gold text-charcoal"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      style={{
                        boxShadow: "0 4px 20px rgba(196, 162, 101, 0.4)",
                      }}
                    >
                      {isPlaying ? (
                        <Pause className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5 ml-0.5" />
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Decorative gradient */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at bottom right, rgba(196, 162, 101, 0.1) 0%, transparent 60%)",
                }}
              />
            </div>
          </motion.div>
        )}

        {variant === "minimal" && (
          <motion.button
            className={`fixed ${positionClasses[position]} z-50 p-4 rounded-full`}
            style={{
              background: isPlaying
                ? "rgba(196, 162, 101, 1)"
                : "rgba(10, 10, 14, 0.9)",
              border: "1px solid rgba(196, 162, 101, 0.4)",
              boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4)",
            }}
            onClick={togglePlay}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
          >
            {isPlaying ? (
              <Pause
                className={`w-6 h-6 ${isPlaying ? "text-charcoal" : "text-gold"}`}
              />
            ) : (
              <Volume2
                className={`w-6 h-6 ${isPlaying ? "text-charcoal" : "text-gold"}`}
              />
            )}
            {isPlaying && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-gold/50"
                animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default AudioGuide;
