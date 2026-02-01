import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  CreditCard, 
  FileText, 
  ChevronDown, 
  Check,
  Calculator,
  Percent,
  Building2
} from "lucide-react";

interface PriceRange {
  id: string;
  treatment: string;
  category: string;
  priceFrom: number;
  priceTo: number;
  includes: string[];
  note?: string;
}

const priceRanges: PriceRange[] = [
  {
    id: "eval",
    treatment: "Evaluación Inicial + Diagnóstico IA",
    category: "Diagnóstico",
    priceFrom: 49000,
    priceTo: 49000,
    includes: [
      "Radiografía panorámica digital",
      "Análisis IA de tu caso",
      "Plan de tratamiento personalizado",
      "Presupuesto detallado"
    ],
  },
  {
    id: "implant-single",
    treatment: "Implante Unitario",
    category: "Implantes",
    priceFrom: 890000,
    priceTo: 1200000,
    includes: [
      "Implante premium (Straumann/Neodent)",
      "Cirugía + anestesia",
      "Corona definitiva",
      "Controles post-operatorios"
    ],
    note: "Precio varía según complejidad y tipo de corona"
  },
  {
    id: "implant-full",
    treatment: "Rehabilitación Completa (All-on-4/6)",
    category: "Implantes",
    priceFrom: 6500000,
    priceTo: 12000000,
    includes: [
      "4-6 implantes según caso",
      "Prótesis provisional inmediata",
      "Prótesis definitiva",
      "Seguimiento 1 año"
    ],
    note: "Incluye opción Implant One (carga inmediata)"
  },
  {
    id: "ortho",
    treatment: "Ortodoncia / Alineadores",
    category: "Ortodoncia",
    priceFrom: 2500000,
    priceTo: 4500000,
    includes: [
      "Diagnóstico cefalométrico",
      "Tratamiento completo",
      "Contenciones",
      "Controles mensuales"
    ],
    note: "Precio según complejidad y sistema elegido"
  },
  {
    id: "aesthetic",
    treatment: "Carillas/Coronas Estéticas",
    category: "Estética",
    priceFrom: 350000,
    priceTo: 550000,
    includes: [
      "Diseño digital de sonrisa",
      "Mock-up de prueba",
      "Carilla/Corona e.max o Zirconia",
      "Cementación adhesiva"
    ],
    note: "Precio por unidad"
  },
];

const financingOptions = [
  {
    icon: CreditCard,
    title: "Tarjetas de Crédito",
    description: "Hasta 12 cuotas sin interés con tarjetas participantes",
    highlight: "Sin interés",
  },
  {
    icon: Calculator,
    title: "Financiamiento Directo",
    description: "Plan de pagos personalizado según tu presupuesto",
    highlight: "Pie desde 30%",
  },
  {
    icon: Percent,
    title: "Descuento Contado",
    description: "10% de descuento pagando al contado o transferencia",
    highlight: "10% OFF",
  },
  {
    icon: Building2,
    title: "Convenios Empresas",
    description: "Condiciones especiales para empresas y grupos",
    highlight: "Consultar",
  },
];

const features = [
  {
    icon: Shield,
    title: "Sin sorpresas",
    description: "Presupuestos claros y detallados antes de cada tratamiento.",
  },
  {
    icon: CreditCard,
    title: "Facilidades de pago",
    description: "Opciones flexibles adaptadas a tus necesidades.",
  },
  {
    icon: FileText,
    title: "Todo documentado",
    description: "Acceso digital a tu historial y documentos.",
  },
];

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(price);
};

const PriceCard = ({ item, index }: { item: PriceRange; index: number }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="rounded-xl overflow-hidden"
      style={{
        background: "rgba(242, 237, 228, 0.9)",
        border: "1px solid rgba(196, 162, 101, 0.25)",
        boxShadow: "0 4px 24px rgba(155, 138, 165, 0.08)",
      }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-5 flex items-center justify-between text-left hover:bg-white/30 transition-colors"
      >
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wider text-gold font-medium mb-1">
            {item.category}
          </p>
          <h4 className="font-serif text-lg text-charcoal">{item.treatment}</h4>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            {item.priceFrom === item.priceTo ? (
              <p className="font-medium text-charcoal">
                {formatPrice(item.priceFrom)}
              </p>
            ) : (
              <p className="font-medium text-charcoal">
                {formatPrice(item.priceFrom)} - {formatPrice(item.priceTo)}
              </p>
            )}
          </div>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-gold" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-2 border-t border-gold/20">
              <p className="text-sm font-medium text-charcoal/80 mb-3">
                Incluye:
              </p>
              <ul className="space-y-2 mb-3">
                {item.includes.map((inc, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-charcoal/70">
                    <Check className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
              {item.note && (
                <p className="text-xs text-charcoal/50 italic">{item.note}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const TransparenciaSection = () => {
  const [activeTab, setActiveTab] = useState<"aranceles" | "financiamiento">("aranceles");

  return (
    <section className="relative py-24 md:py-32 overflow-hidden" id="transparencia">
      {/* Subtle lilac ambient glow */}
      <div
        className="absolute top-[10%] right-[20%] w-[400px] h-[400px] rounded-full opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(155, 138, 165, 0.10) 0%, transparent 60%)",
          filter: "blur(60px)",
        }}
      />

      {/* Gold accent line */}
      <div
        className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[30%] h-[1px]"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(196, 162, 101, 0.35) 50%, transparent 100%)",
        }}
      />

      <div className="container max-w-5xl mx-auto px-4 relative z-10 pt-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <p
            className="uppercase tracking-[0.25em] text-xs font-sans font-medium mb-4"
            style={{ color: "rgba(196, 162, 101, 0.85)" }}
          >
            Nuestro Compromiso
          </p>
          <h2
            className="font-serif text-3xl md:text-4xl mb-4"
            style={{ color: "#111111" }}
          >
            Transparencia{" "}
            <span style={{ fontStyle: "italic", color: "rgba(196, 162, 101, 1)" }}>
              Total
            </span>
          </h2>
          <p
            className="text-base md:text-lg max-w-md mx-auto"
            style={{ color: "rgba(17, 17, 17, 0.60)" }}
          >
            Conoce nuestros aranceles antes de agendar
          </p>
        </motion.div>

        {/* Feature Cards - Top */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="text-center p-6 md:p-8 rounded-xl"
              style={{
                background: "rgba(242, 237, 228, 0.85)",
                border: "1px solid rgba(196, 162, 101, 0.25)",
                boxShadow:
                  "0 4px 24px rgba(155, 138, 165, 0.08), 0 1px 3px rgba(0,0,0,0.04)",
                backdropFilter: "blur(8px)",
              }}
            >
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-5"
                style={{
                  background: "rgba(196, 162, 101, 1)",
                  boxShadow: "0 4px 12px rgba(196, 162, 101, 0.25)",
                }}
              >
                <feature.icon className="w-5 h-5" style={{ color: "#111111" }} />
              </div>
              <h3
                className="font-serif text-lg md:text-xl mb-3"
                style={{ color: "#111111" }}
              >
                {feature.title}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(17, 17, 17, 0.60)" }}
              >
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex justify-center gap-2 mb-8"
        >
          <button
            onClick={() => setActiveTab("aranceles")}
            className={`px-6 py-3 rounded-lg font-medium text-sm transition-all ${
              activeTab === "aranceles"
                ? "bg-gold text-charcoal shadow-lg"
                : "bg-white/50 text-charcoal/70 hover:bg-white/70"
            }`}
          >
            Aranceles Referenciales
          </button>
          <button
            onClick={() => setActiveTab("financiamiento")}
            className={`px-6 py-3 rounded-lg font-medium text-sm transition-all ${
              activeTab === "financiamiento"
                ? "bg-gold text-charcoal shadow-lg"
                : "bg-white/50 text-charcoal/70 hover:bg-white/70"
            }`}
          >
            Financiamiento
          </button>
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "aranceles" && (
            <motion.div
              key="aranceles"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              {priceRanges.map((item, index) => (
                <PriceCard key={item.id} item={item} index={index} />
              ))}
              
              <p className="text-center text-xs text-charcoal/50 mt-6 italic">
                * Precios referenciales en pesos chilenos. El valor final depende de la evaluación clínica.
                <br />
                Vigencia: Enero 2025. Sujeto a modificaciones sin previo aviso.
              </p>
            </motion.div>
          )}

          {activeTab === "financiamiento" && (
            <motion.div
              key="financiamiento"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid md:grid-cols-2 gap-4"
            >
              {financingOptions.map((option, index) => (
                <motion.div
                  key={option.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="p-6 rounded-xl flex items-start gap-4"
                  style={{
                    background: "rgba(242, 237, 228, 0.9)",
                    border: "1px solid rgba(196, 162, 101, 0.25)",
                  }}
                >
                  <div
                    className="p-3 rounded-lg flex-shrink-0"
                    style={{ background: "rgba(196, 162, 101, 0.15)" }}
                  >
                    <option.icon className="w-6 h-6 text-gold" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-serif text-lg text-charcoal">
                        {option.title}
                      </h4>
                      <span className="px-2 py-0.5 bg-gold/20 text-gold text-xs font-medium rounded">
                        {option.highlight}
                      </span>
                    </div>
                    <p className="text-sm text-charcoal/60">{option.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default TransparenciaSection;
