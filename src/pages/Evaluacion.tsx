import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Loader2, 
  Brain,
  Scan,
  FileCheck,
  CreditCard,
  MessageCircle,
  Sparkles
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import AnimatedBackground from "@/components/AnimatedBackground";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  processEvaluacion, 
  formatRut, 
  validateRut, 
  formatPhone,
  CONFIG,
  whatsappAPI 
} from "@/lib/api";

const PRICE = CONFIG.PRICES.EVALUACION;

const steps = [
  { number: 1, title: "¿Qué te trae?", icon: Brain },
  { number: 2, title: "Tus Datos", icon: FileCheck },
  { number: 3, title: "Confirmar", icon: CreditCard },
];

const motivos = [
  { 
    id: "implantes", 
    label: "Implantes Dentales",
    description: "Reemplazo de dientes perdidos",
    icon: "🦷"
  },
  { 
    id: "estetica", 
    label: "Estética Dental",
    description: "Carillas, blanqueamiento, sonrisa",
    icon: "✨"
  },
  { 
    id: "ortodoncia", 
    label: "Ortodoncia",
    description: "Alineadores o brackets",
    icon: "😁"
  },
  { 
    id: "general", 
    label: "Evaluación General",
    description: "Chequeo completo con IA",
    icon: "🔍"
  },
];

interface FormData {
  motivo: string;
  rut: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
}

const Evaluacion = () => {
  const [searchParams] = useSearchParams();
  const initialMotivo = searchParams.get("motivo") || "";
  
  const [currentStep, setCurrentStep] = useState(initialMotivo ? 2 : 1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ code: string; whatsappUrl: string } | null>(null);
  
  const [formData, setFormData] = useState<FormData>({
    motivo: initialMotivo,
    rut: "",
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
  });
  
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const { toast } = useToast();
  const navigate = useNavigate();

  const updateField = (field: keyof FormData, value: string) => {
    let processedValue = value;
    
    if (field === "rut") {
      processedValue = formatRut(value);
    } else if (field === "telefono") {
      processedValue = value.replace(/[^\d+\s]/g, "");
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<FormData> = {};

    if (step === 1) {
      if (!formData.motivo) {
        toast({ title: "Selecciona un motivo", variant: "destructive" });
        return false;
      }
    }
    
    if (step === 2) {
      if (!formData.nombre.trim()) newErrors.nombre = "Requerido";
      if (!formData.apellido.trim()) newErrors.apellido = "Requerido";
      if (!formData.email.trim()) {
        newErrors.email = "Requerido";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Email inválido";
      }
      if (!formData.telefono.trim()) {
        newErrors.telefono = "Requerido";
      } else if (formData.telefono.replace(/\D/g, "").length < 8) {
        newErrors.telefono = "Teléfono inválido";
      }
      if (formData.rut && !validateRut(formData.rut)) {
        newErrors.rut = "RUT inválido";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    setCurrentStep(prev => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) {
      setCurrentStep(2);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await processEvaluacion({
        motivo: formData.motivo as any,
        rut: formData.rut || undefined,
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        telefono: formData.telefono,
      });

      if (response.success && response.code) {
        setResult({
          code: response.code,
          whatsappUrl: response.whatsappUrl || "",
        });
        
        // GA4 event
        if (typeof window !== "undefined" && (window as any).gtag) {
          (window as any).gtag("event", "purchase", {
            transaction_id: response.code,
            value: PRICE,
            currency: "CLP",
            items: [{ item_name: "Evaluación IA", price: PRICE }],
          });
        }
      } else {
        toast({
          title: "Error",
          description: response.error || "No pudimos procesar tu solicitud",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error de conexión. Intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = (currentStep / steps.length) * 100;

  // Pantalla de éxito
  if (result) {
    return (
      <>
        <AnimatedBackground />
        <main className="min-h-screen flex flex-col px-4 py-12">
          <div className="container max-w-lg mx-auto flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              {/* Success Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center"
              >
                <Check className="w-10 h-10 text-green-500" />
              </motion.div>

              <h1 className="font-serif text-3xl text-gradient-gold mb-2">
                ¡Reserva Confirmada!
              </h1>
              
              <p className="text-muted-foreground mb-8">
                Tu código de reserva es:
              </p>

              {/* Código */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gold/10 border-2 border-gold rounded-xl p-6 mb-8"
              >
                <p className="text-4xl font-mono font-bold text-gold tracking-widest">
                  {result.code}
                </p>
              </motion.div>

              {/* Próximos pasos */}
              <div className="card-premium p-6 text-left mb-8">
                <h3 className="font-medium text-white mb-4">Próximos pasos:</h3>
                <ol className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">1.</span>
                    Recibirás un email con los detalles de tu cita
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">2.</span>
                    Presenta tu código al llegar a la clínica
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">3.</span>
                    Te tomamos la radiografía y analizamos con IA
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">4.</span>
                    El Dr. Montoya revisa contigo el plan personalizado
                  </li>
                </ol>
              </div>

              {/* CTAs */}
              <div className="flex flex-col gap-3">
                <motion.button
                  onClick={() => window.open(result.whatsappUrl, "_blank")}
                  className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg px-6 py-4 font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MessageCircle className="w-5 h-5" />
                  Confirmar por WhatsApp
                </motion.button>

                <Link
                  to="/"
                  className="text-muted-foreground hover:text-gold transition-colors"
                >
                  Volver al inicio
                </Link>
              </div>
            </motion.div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AnimatedBackground />
      
      <main className="min-h-screen flex flex-col px-4 py-8 md:py-12">
        <div className="container max-w-2xl mx-auto flex-1 flex flex-col">
          {/* Back Link */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-gold transition-colors mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/30 mb-4">
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="text-gold text-sm font-medium">Evaluación con IA</span>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gradient-gold mb-2">
              Diagnóstico Inteligente
            </h1>
            <p className="text-muted-foreground">
              Radiografía + Análisis IA + Plan Personalizado
            </p>
            <p className="text-2xl font-bold text-gold mt-2">
              ${PRICE.toLocaleString("es-CL")}
            </p>
          </motion.div>

          {/* Progress */}
          <motion.div className="mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Paso {currentStep} de {steps.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-lilac/30 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-gold-dim via-gold to-gold-glow"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </motion.div>

          {/* Steps Indicator */}
          <div className="flex justify-center gap-4 mb-8">
            {steps.map((step) => {
              const Icon = step.icon;
              const isActive = step.number === currentStep;
              const isComplete = step.number < currentStep;
              
              return (
                <div
                  key={step.number}
                  className={`flex flex-col items-center gap-2 ${
                    isActive ? "text-gold" : isComplete ? "text-lilac" : "text-muted-foreground"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      isActive
                        ? "border-gold bg-gold/20"
                        : isComplete
                        ? "border-lilac bg-lilac/20"
                        : "border-muted-foreground/30"
                    }`}
                  >
                    {isComplete ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs hidden sm:block">{step.title}</span>
                </div>
              );
            })}
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <div
                className="card-premium p-8 min-h-[350px]"
                style={{ background: "rgba(12, 12, 15, 0.85)", backdropFilter: "blur(16px)" }}
              >
                {/* Step 1: Motivo */}
                {currentStep === 1 && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-2xl text-white mb-6">
                      ¿Qué te gustaría evaluar?
                    </h2>
                    <div className="grid gap-3">
                      {motivos.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => updateField("motivo", m.id)}
                          className={`p-4 rounded-xl border text-left transition-all ${
                            formData.motivo === m.id
                              ? "border-gold bg-gold/10"
                              : "border-border/40 hover:border-gold/50 hover:bg-white/5"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-2xl">{m.icon}</span>
                            <div>
                              <p className="font-medium text-white">{m.label}</p>
                              <p className="text-sm text-muted-foreground">{m.description}</p>
                            </div>
                            {formData.motivo === m.id && (
                              <Check className="w-5 h-5 text-gold ml-auto" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step 2: Datos */}
                {currentStep === 2 && (
                  <div className="space-y-5">
                    <h2 className="font-serif text-2xl text-white mb-6">
                      Tus datos de contacto
                    </h2>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-lilac-glow">Nombre *</Label>
                        <Input
                          value={formData.nombre}
                          onChange={(e) => updateField("nombre", e.target.value)}
                          placeholder="Tu nombre"
                          className={`bg-charcoal/50 border-border/40 text-white ${errors.nombre ? "border-red-500" : ""}`}
                        />
                        {errors.nombre && <p className="text-red-500 text-xs">{errors.nombre}</p>}
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-lilac-glow">Apellido *</Label>
                        <Input
                          value={formData.apellido}
                          onChange={(e) => updateField("apellido", e.target.value)}
                          placeholder="Tu apellido"
                          className={`bg-charcoal/50 border-border/40 text-white ${errors.apellido ? "border-red-500" : ""}`}
                        />
                        {errors.apellido && <p className="text-red-500 text-xs">{errors.apellido}</p>}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-lilac-glow">RUT (opcional)</Label>
                      <Input
                        value={formData.rut}
                        onChange={(e) => updateField("rut", e.target.value)}
                        placeholder="12.345.678-9"
                        className={`bg-charcoal/50 border-border/40 text-white ${errors.rut ? "border-red-500" : ""}`}
                      />
                      {errors.rut && <p className="text-red-500 text-xs">{errors.rut}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-lilac-glow">Email *</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="tu@email.com"
                        className={`bg-charcoal/50 border-border/40 text-white ${errors.email ? "border-red-500" : ""}`}
                      />
                      {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-lilac-glow">Teléfono *</Label>
                      <Input
                        type="tel"
                        value={formData.telefono}
                        onChange={(e) => updateField("telefono", e.target.value)}
                        placeholder="+56 9 1234 5678"
                        className={`bg-charcoal/50 border-border/40 text-white ${errors.telefono ? "border-red-500" : ""}`}
                      />
                      {errors.telefono && <p className="text-red-500 text-xs">{errors.telefono}</p>}
                    </div>
                  </div>
                )}

                {/* Step 3: Confirmar */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl text-white mb-6">
                      Confirma tu reserva
                    </h2>

                    {/* Resumen */}
                    <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-border/30">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Evaluación:</span>
                        <span className="text-white">
                          {motivos.find(m => m.id === formData.motivo)?.label}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Paciente:</span>
                        <span className="text-white">{formData.nombre} {formData.apellido}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Email:</span>
                        <span className="text-white">{formData.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Teléfono:</span>
                        <span className="text-white">{formData.telefono}</span>
                      </div>
                      <hr className="border-border/30" />
                      <div className="flex justify-between text-lg font-bold">
                        <span className="text-gold">Total:</span>
                        <span className="text-gold">${PRICE.toLocaleString("es-CL")}</span>
                      </div>
                    </div>

                    {/* Qué incluye */}
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground font-medium">Incluye:</p>
                      <div className="grid gap-2">
                        {[
                          { icon: Scan, text: "Radiografía panorámica digital" },
                          { icon: Brain, text: "Análisis con Inteligencia Artificial" },
                          { icon: FileCheck, text: "Plan de tratamiento personalizado" },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3 text-sm">
                            <item.icon className="w-4 h-4 text-gold" />
                            <span className="text-white/80">{item.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground text-center">
                      Al confirmar, aceptas recibir comunicaciones sobre tu cita.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <motion.div
            className="flex gap-4 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {currentStep > 1 && (
              <motion.button
                onClick={handleBack}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-gold/40 px-6 py-4 text-white hover:bg-gold/10"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ArrowLeft className="w-5 h-5" />
                Anterior
              </motion.button>
            )}

            {currentStep < steps.length ? (
              <motion.button
                onClick={handleNext}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-charcoal font-medium hover:bg-gold-glow"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Siguiente
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            ) : (
              <motion.button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-charcoal font-medium hover:bg-gold-glow disabled:opacity-50"
                whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                whileTap={!isSubmitting ? { scale: 0.98 } : {}}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Confirmar Reserva
                  </>
                )}
              </motion.button>
            )}
          </motion.div>
        </div>
      </main>
    </>
  );
};

export default Evaluacion;
