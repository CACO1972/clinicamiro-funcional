import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  ArrowRight,
  Scale, 
  FileX, 
  Upload,
  Check,
  Loader2,
  MessageCircle,
  FileText,
  Image as ImageIcon,
  X
} from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import AnimatedBackground from "@/components/AnimatedBackground";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { processSegundaOpinion, whatsappAPI } from "@/lib/api";

type TipoOpinion = "presupuesto" | "clinica" | null;
type Step = "choice" | "form" | "success";

interface FormData {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  descripcion: string;
}

const SegundaOpinion = () => {
  const [step, setStep] = useState<Step>("choice");
  const [tipo, setTipo] = useState<TipoOpinion>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ code: string; whatsappUrl: string } | null>(null);
  
  const [formData, setFormData] = useState<FormData>({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    descripcion: "",
  });
  
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const { toast } = useToast();

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles].slice(0, 5)); // Max 5 files
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const selectTipo = (t: TipoOpinion) => {
    setTipo(t);
    setStep("form");
  };

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.nombre.trim()) newErrors.nombre = "Requerido";
    if (!formData.apellido.trim()) newErrors.apellido = "Requerido";
    if (!formData.email.trim()) {
      newErrors.email = "Requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    if (!formData.telefono.trim()) {
      newErrors.telefono = "Requerido";
    }

    // Validar archivos según tipo
    if (tipo === "clinica" && files.length === 0) {
      toast({ 
        title: "Radiografía requerida", 
        description: "Para una segunda opinión clínica necesitamos al menos una radiografía.",
        variant: "destructive" 
      });
      return false;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const response = await processSegundaOpinion({
        tipo: tipo!,
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        telefono: formData.telefono,
        descripcion: formData.descripcion,
        tieneRx: files.some(f => f.type.includes("image") || f.name.toLowerCase().includes("rx")),
        tienePdf: files.some(f => f.type === "application/pdf"),
      });

      if (response.success && response.code) {
        setResult({
          code: response.code,
          whatsappUrl: response.whatsappUrl || "",
        });
        setStep("success");

        // GA4 event
        if (typeof window !== "undefined" && (window as any).gtag) {
          (window as any).gtag("event", "segunda_opinion_submit", {
            event_category: "conversion",
            tipo: tipo,
            has_files: files.length > 0,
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

  // Success Screen
  if (step === "success" && result) {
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
                ¡Solicitud Recibida!
              </h1>
              
              <p className="text-muted-foreground mb-4">
                {tipo === "presupuesto" 
                  ? "Revisaremos tu presupuesto y te contactaremos."
                  : "Analizaremos tu caso y te enviaremos nuestra opinión."
                }
              </p>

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
                    Nuestro equipo revisará tu documentación (24-48 hrs hábiles)
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">2.</span>
                    Te contactaremos por email o WhatsApp con nuestra evaluación
                  </li>
                  <li className="flex gap-3">
                    <span className="text-gold font-bold">3.</span>
                    Si deseas, puedes agendar una videollamada para conversar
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
                  Enviar documentos por WhatsApp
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
      
      <main className="min-h-screen flex flex-col px-4 py-12 md:py-20">
        <div className="container max-w-3xl mx-auto flex-1 flex flex-col">
          {/* Back Link */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link
              to={step === "form" ? "#" : "/"}
              onClick={(e) => {
                if (step === "form") {
                  e.preventDefault();
                  setStep("choice");
                }
              }}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-gold transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{step === "form" ? "Cambiar opción" : "Volver"}</span>
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-semibold text-gradient-gold mb-4">
              Segunda Opinión
            </h1>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              {step === "choice" 
                ? "Elige cómo podemos ayudarte" 
                : tipo === "presupuesto"
                  ? "Compara tu presupuesto con nosotros"
                  : "Evaluación clínica independiente"
              }
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {/* Choice Step */}
            {step === "choice" && (
              <motion.div
                key="choice"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col justify-center"
              >
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Option: Comparar Presupuesto */}
                  <motion.button
                    onClick={() => selectTipo("presupuesto")}
                    className="card-premium p-8 text-left group"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="p-3 rounded-xl bg-gold/10 border border-gold/20 inline-flex mb-4 group-hover:bg-gold/20 transition-colors">
                      <Scale className="w-8 h-8 text-gold" />
                    </div>
                    
                    <h3 className="font-serif text-2xl text-foreground group-hover:text-gold transition-colors mb-3">
                      Comparar Presupuesto
                    </h3>
                    
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      ¿Tienes un presupuesto de otra clínica? Te damos una valoración 
                      detallada con alternativas de tratamiento.
                    </p>

                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-gold" />
                        Sube tu presupuesto en PDF
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-gold" />
                        Análisis comparativo gratuito
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-gold" />
                        Respuesta en 24-48 hrs
                      </li>
                    </ul>

                    <div className="mt-6 flex items-center gap-2 text-gold font-medium">
                      <span>Comenzar</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </motion.button>

                  {/* Option: Segunda Opinión Clínica */}
                  <motion.button
                    onClick={() => selectTipo("clinica")}
                    className="card-premium p-8 text-left group"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="p-3 rounded-xl bg-gold/10 border border-gold/20 inline-flex mb-4 group-hover:bg-gold/20 transition-colors">
                      <FileX className="w-8 h-8 text-gold" />
                    </div>
                    
                    <h3 className="font-serif text-2xl text-foreground group-hover:text-gold transition-colors mb-3">
                      Segunda Opinión Clínica
                    </h3>
                    
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      Evaluamos tu caso con radiografías existentes para darte una 
                      opinión profesional independiente.
                    </p>

                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-gold" />
                        Sube tus radiografías (obligatorio)
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-gold" />
                        Análisis por especialista
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-gold" />
                        Opción de videollamada
                      </li>
                    </ul>

                    <div className="mt-6 flex items-center gap-2 text-gold font-medium">
                      <span>Comenzar</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </motion.button>
                </div>

                <p className="text-center text-muted-foreground/60 text-sm mt-10">
                  Tu información es tratada con total confidencialidad
                </p>
              </motion.div>
            )}

            {/* Form Step */}
            {step === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1"
              >
                <div
                  className="card-premium p-8"
                  style={{ background: "rgba(12, 12, 15, 0.85)", backdropFilter: "blur(16px)" }}
                >
                  <div className="space-y-6">
                    {/* Datos personales */}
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

                    <div className="grid md:grid-cols-2 gap-4">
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

                    {/* Descripción */}
                    <div className="space-y-2">
                      <Label className="text-lilac-glow">
                        {tipo === "presupuesto" 
                          ? "¿Qué tratamiento te presupuestaron?" 
                          : "Describe tu caso (opcional)"
                        }
                      </Label>
                      <Textarea
                        value={formData.descripcion}
                        onChange={(e) => updateField("descripcion", e.target.value)}
                        placeholder={
                          tipo === "presupuesto"
                            ? "Ej: Me presupuestaron 4 implantes y una prótesis fija..."
                            : "Ej: Me dijeron que necesito extraer una muela, pero quiero otra opinión..."
                        }
                        className="bg-charcoal/50 border-border/40 text-white min-h-[100px]"
                      />
                    </div>

                    {/* Upload de archivos */}
                    <div className="space-y-3">
                      <Label className="text-lilac-glow">
                        {tipo === "presupuesto" 
                          ? "Sube tu presupuesto (PDF)" 
                          : "Sube tus radiografías *"
                        }
                      </Label>
                      
                      <div
                        className="border-2 border-dashed border-border/40 rounded-xl p-6 text-center hover:border-gold/50 transition-colors cursor-pointer"
                        onClick={() => document.getElementById("file-input")?.click()}
                      >
                        <input
                          id="file-input"
                          type="file"
                          multiple
                          accept={tipo === "presupuesto" ? ".pdf" : ".jpg,.jpeg,.png,.pdf"}
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          {tipo === "presupuesto" 
                            ? "Arrastra tu PDF o haz clic para seleccionar"
                            : "Arrastra tus radiografías o haz clic para seleccionar"
                          }
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-1">
                          Máximo 5 archivos • PDF, JPG, PNG
                        </p>
                      </div>

                      {/* Lista de archivos */}
                      {files.length > 0 && (
                        <div className="space-y-2">
                          {files.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-border/30"
                            >
                              {file.type === "application/pdf" ? (
                                <FileText className="w-5 h-5 text-gold" />
                              ) : (
                                <ImageIcon className="w-5 h-5 text-gold" />
                              )}
                              <span className="text-sm text-white flex-1 truncate">
                                {file.name}
                              </span>
                              <button
                                onClick={() => removeFile(index)}
                                className="p-1 hover:bg-white/10 rounded"
                              >
                                <X className="w-4 h-4 text-muted-foreground" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Submit */}
                    <motion.button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-charcoal font-medium hover:bg-gold-glow disabled:opacity-50"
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

                    <p className="text-xs text-muted-foreground text-center">
                      {tipo === "clinica" && files.length === 0 && (
                        <span className="text-amber-500">⚠️ Debes subir al menos una radiografía</span>
                      )}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
};

export default SegundaOpinion;
