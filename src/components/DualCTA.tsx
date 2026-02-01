import { Calendar, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

interface DualCTAProps {
  className?: string;
  variant?: "dark" | "light";
  context?: string;
}

const DENTALINK_URL = "https://ff.healthatom.io/41knMr";
const WHATSAPP_NUMBER = "56935572986";
const WHATSAPP_BASE = "https://wa.me/";

const DualCTA = ({ className = "", variant = "dark", context = "home" }: DualCTAProps) => {
  const getWhatsAppUrl = () => {
    const messages: Record<string, string> = {
      home: "Hola, visité la web de Clínica Miró y me gustaría más información.",
      empezar: "Hola, quiero agendar mi primera cita en Clínica Miró.",
      "segunda-opinion": "Hola, me gustaría solicitar una segunda opinión sobre mi caso dental.",
      portal: "Hola, soy paciente de Clínica Miró y necesito ayuda con mi portal.",
      implantes: "Hola, me interesa información sobre implantes dentales.",
      ortodoncia: "Hola, me interesa información sobre ortodoncia.",
      estetica: "Hola, me interesa información sobre estética dental.",
    };
    const message = encodeURIComponent(messages[context] || messages.home);
    return `${WHATSAPP_BASE}${WHATSAPP_NUMBER}?text=${message}`;
  };

  const handleDentalink = () => {
    // GA4 event
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "begin_schedule", {
        event_category: "conversion",
        event_label: context,
      });
    }
    window.open(DENTALINK_URL, "_blank", "noopener,noreferrer");
  };

  const handleWhatsApp = () => {
    // GA4 event
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "begin_whatsapp", {
        event_category: "conversion",
        event_label: context,
      });
    }
    window.open(getWhatsAppUrl(), "_blank", "noopener,noreferrer");
  };

  const isDark = variant === "dark";

  return (
    <motion.div
      className={`flex flex-col sm:flex-row gap-3 justify-center mt-10 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
    >
      {/* Primary CTA - Agendar */}
      <motion.button
        onClick={handleDentalink}
        className={`inline-flex items-center justify-center gap-2.5 rounded-lg px-7 py-3.5 font-sans font-medium min-w-[180px] ${
          isDark
            ? "bg-gold text-charcoal hover:bg-gold-glow"
            : "bg-charcoal text-white hover:bg-charcoal-light"
        }`}
        style={{
          fontSize: "0.875rem",
          letterSpacing: "0.02em",
          textTransform: "uppercase" as const,
          transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
          boxShadow: isDark
            ? "0 4px 20px hsla(40, 45%, 58%, 0.25)"
            : "0 4px 20px rgba(0, 0, 0, 0.2)",
        }}
        whileHover={{
          scale: 1.02,
          y: -2,
          boxShadow: isDark
            ? "0 8px 30px hsla(40, 45%, 58%, 0.35)"
            : "0 8px 30px rgba(0, 0, 0, 0.3)",
        }}
        whileTap={{ scale: 0.98 }}
      >
        <Calendar className="w-4 h-4" />
        <span>Agenda tu Consulta</span>
      </motion.button>

      {/* Secondary CTA - WhatsApp */}
      <motion.button
        onClick={handleWhatsApp}
        className={`inline-flex items-center justify-center gap-2.5 rounded-lg border px-7 py-3.5 font-sans font-medium min-w-[160px] ${
          isDark
            ? "border-gold/40 text-white bg-transparent hover:bg-gold/10 hover:border-gold/60"
            : "border-charcoal/30 text-charcoal bg-transparent hover:bg-charcoal/5 hover:border-charcoal/50"
        }`}
        style={{
          fontSize: "0.875rem",
          letterSpacing: "0.02em",
          textTransform: "uppercase" as const,
          transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </motion.button>
    </motion.div>
  );
};

export default DualCTA;
