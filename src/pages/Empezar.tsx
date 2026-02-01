import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Loader2,
  User,
  Stethoscope,
  Calendar,
  MessageCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import AnimatedBackground from "@/components/AnimatedBackground";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { processNuevoPaciente, CONFIG } from "@/lib/api";

const steps = [
  { number: 1, title: "Datos Personales", icon: User },
  { number: 2, title: "Motivo de Consulta", icon: Stethoscope },
  { number: 3, title: "Confirmación", icon: Calendar },
];

const motivosConsulta = [
  { id: "dolor", label: "Dolor o molestia", emoji: "😣" },
  { id: "estetica", label: "Mejorar mi sonrisa", emoji: "✨" },
  { id: "implantes", label: "Reemplazar dientes", emoji: "🦷" },
  { id: "ortodoncia", label: "Alinear mis dientes", emoji: "😁" },
  { id: "limpieza", label: "Limpieza y prevención", emoji: "🪥" },
  { id: "otro", label: "Otro motivo", emoji: "💬" },
];

interface FormData {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  motivoId: string;
  motivoDetalle: string;
  urgencia: "urgente" | "pronto" | "flexible";
}

const Empezar = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ code: string; whatsappUrl: string } | null>(null);
  
  const [formData, setFormData] = useState<FormData>({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    motivoId: "",
    motivoDetalle: "",
    urgencia: "pronto",
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const { toast } = useToast();

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (step === 1) {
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
    }

    if (step === 2) {
      if (!formData.motivoId) {
        toast({ title: "Selecciona un motivo", variant: "destructive" });
        return false;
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
    if (!validateStep(1) || !validateStep(2)) {
      if (!validateStep(1)) setCurrentStep(1);
      else if (!validateStep(2)) setCurrentStep(2);
      return;
    }

    setIsSubmitting(true);

    try {
      const motivoLabel = motivosConsulta.find(m => m.id === formData.motivoId)?.label || formData.motivoId;
      const motivoCompleto = formData.motivoDetalle 
        ? `${motivoLabel}: ${formData.motivoDetalle}` 
        : motivoLabel;

      const response = await processNuevoPaciente({
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        telefono: formData.telefono,
        motivo: motivoCompleto,
      });

      if (response.success && response.code) {
        setResult({
          code: response.code,
          whatsappUrl: response.whatsappUrl || "",
        });

        if (typeof window !== "undefined" && (window as any).gtag) {
          (window as any).gtag("event", "nuevo_paciente_submit", {
            event_category: "conversion",
            motivo: formData.motivoId,
            urgencia: formData.urgencia,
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

  // Success Screen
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
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center"
              >
                <Check className="w-10 h-10 text-green-500" />
              </motion.div>

              <h1 className="font-serif text-3xl text-gradient-gold mb-2">
                ¡Solicitud Enviada!
              </h1>
              
              <p className="text-muted-foreground mb-8">
                Tu código de seguimiento:
              </p>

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

              <div className="card-premium p-6 text-left mb-8">
                <h3 className="font-medium text-white mb-4">¿Qué sigue?</h3>
                <ol className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">1.</span>
                    Te contactaremos en menos de 24 horas
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">2.</span>
                    Agendaremos tu primera cita según tu disponibilidad
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">3.</span>
                    Recibirás un recordatorio antes de tu visita
                  </li>
                </ol>
              </div>

              <div className="flex flex-col gap-3">
                <motion.button
                  onClick={() => window.open(result.whatsappUrl, "_blank")}
                  className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg px-6 py-4 font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MessageCircle className="w-5 h-5" />
                  Agendar por WhatsApp
                </motion.button>

                <a
                  href={CONFIG.DENTALINK_BOOKING}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-gold/40 text-white rounded-lg px-6 py-4 font-medium hover:bg-gold/10 transition-colors"
                >
                  <Calendar className="w-5 h-5" />
                  Agendar Online Ahora
                </a>

                <Link
                  to="/"
                  className="text-muted-foreground hover:text-gold transition-colors mt-2"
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
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gradient-gold mb-2">
              Nuevo Paciente
            </h1>
            <p className="text-muted-foreground">
              Completa el formulario para comenzar tu experiencia
            </p>
          </motion.div>

          {/* Progress Bar */}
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
          <div className="flex justify-center gap-8 mb-8">
            {steps.map((step) => {
              const Icon = step.icon;
              const isActive = step.number === currentStep;
              const isComplete = step.number < currentStep;
              
              return (
                <button
                  key={step.number}
                  onClick={() => step.number < currentStep && setCurrentStep(step.number)}
                  disabled={step.number > currentStep}
                  className={`flex flex-col items-center gap-2 transition-all ${
                    step.number <= currentStep ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      isActive
                        ? "border-gold bg-gold/20 text-gold"
                        : isComplete
                        ? "border-lilac bg-lilac/20 text-lilac"
                        : "border-muted-foreground/30 text-muted-foreground"
                    }`}
                  >
                    {isComplete ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs ${isActive ? "text-gold" : "text-muted-foreground"}`}>
                    {step.title}
                  </span>
                </button>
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
                className="card-premium p-8 min-h-[400px]"
                style={{ background: "rgba(12, 12, 15, 0.85)", backdropFilter: "blur(16px)" }}
              >
                {/* Step 1: Datos Personales */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl text-white mb-6">
                      Cuéntanos sobre ti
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

                {/* Step 2: Motivo de Consulta */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl text-white mb-2">
                      ¿Cuál es tu motivo de consulta?
                    </h2>
                    <p className="text-muted-foreground text-sm mb-6">
                      Selecciona la opción que mejor describa tu situación
                    </p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {motivosConsulta.map((motivo) => (
                        <button
                          key={motivo.id}
                          onClick={() => updateField("motivoId", motivo.id)}
                          className={`p-4 rounded-xl border text-center transition-all ${
                            formData.motivoId === motivo.id
                              ? "border-gold bg-gold/10"
                              : "border-border/40 hover:border-gold/50 hover:bg-white/5"
                          }`}
                        >
                          <span className="text-2xl mb-2 block">{motivo.emoji}</span>
                          <span className="text-sm text-white">{motivo.label}</span>
                        </button>
                      ))}
                    </div>

                    {formData.motivoId && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="space-y-2"
                      >
                        <Label className="text-lilac-glow">
                          Cuéntanos más (opcional)
                        </Label>
                        <Textarea
                          value={formData.motivoDetalle}
                          onChange={(e) => updateField("motivoDetalle", e.target.value)}
                          placeholder="Describe brevemente tu situación..."
                          className="bg-charcoal/50 border-border/40 text-white min-h-[80px]"
                        />
                      </motion.div>
                    )}

                    <div className="space-y-3">
                      <Label className="text-lilac-glow">¿Qué tan pronto necesitas atención?</Label>
                      <div className="flex gap-3">
                        {[
                          { id: "urgente", label: "Urgente" },
                          { id: "pronto", label: "Esta semana" },
                          { id: "flexible", label: "Flexible" },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => updateField("urgencia", opt.id as any)}
                            className={`flex-1 p-3 rounded-lg border text-sm transition-all ${
                              formData.urgencia === opt.id
                                ? "border-gold bg-gold/10 text-white"
                                : "border-border/40 text-muted-foreground hover:border-gold/50"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Confirmación */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl text-white mb-6">
                      Confirma tus datos
                    </h2>

                    <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-border/30">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Nombre:</span>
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
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Motivo:</span>
                        <span className="text-white">
                          {motivosConsulta.find(m => m.id === formData.motivoId)?.label}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Urgencia:</span>
                        <span className="text-white capitalize">{formData.urgencia}</span>
                      </div>
                    </div>

                    {formData.motivoDetalle && (
                      <div className="p-4 rounded-xl bg-white/5 border border-border/30">
                        <p className="text-muted-foreground text-sm mb-2">Detalles adicionales:</p>
                        <p className="text-white text-sm">{formData.motivoDetalle}</p>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground text-center">
                      Al enviar, aceptas que te contactemos para agendar tu cita.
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
                className={`inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-charcoal font-medium hover:bg-gold-glow ${currentStep === 1 ? "w-full" : "flex-1"}`}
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
                    Enviando...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Enviar Solicitud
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

export default Empezar;
