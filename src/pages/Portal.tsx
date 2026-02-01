import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  User, 
  Search,
  Calendar,
  FileText,
  MessageCircle,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import AnimatedBackground from "@/components/AnimatedBackground";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DualCTA from "@/components/DualCTA";
import { dentalinkAPI, CONFIG } from "@/lib/api";

type PortalStep = "search" | "patient" | "notfound";

interface PatientInfo {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  rut?: string;
}

const Portal = () => {
  const [step, setStep] = useState<PortalStep>("search");
  const [searchType, setSearchType] = useState<"rut" | "email">("email");
  const [searchValue, setSearchValue] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!searchValue.trim()) {
      toast({ title: "Ingresa un valor para buscar", variant: "destructive" });
      return;
    }

    setIsSearching(true);

    try {
      let result = null;
      
      if (searchType === "email") {
        result = await dentalinkAPI.findPatientByEmail(searchValue.trim());
      } else {
        result = await dentalinkAPI.findPatientByRut(searchValue.trim());
      }

      if (result) {
        setPatient({
          id: result.id,
          nombre: result.nombre,
          apellido: result.apellido_paterno,
          email: result.email,
          telefono: result.celular,
          rut: result.rut,
        });
        setStep("patient");
      } else {
        setStep("notfound");
      }
    } catch (error) {
      toast({
        title: "Error de búsqueda",
        description: "No pudimos conectar con el sistema. Intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const resetSearch = () => {
    setStep("search");
    setSearchValue("");
    setPatient(null);
  };

  return (
    <>
      <AnimatedBackground />
      
      <main className="min-h-screen flex flex-col px-4 py-12 md:py-20">
        <div className="container max-w-2xl mx-auto flex-1 flex flex-col">
          {/* Back Link */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link
              to={step === "search" ? "/" : "#"}
              onClick={(e) => {
                if (step !== "search") {
                  e.preventDefault();
                  resetSearch();
                }
              }}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-gold transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{step === "search" ? "Volver" : "Nueva búsqueda"}</span>
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex p-4 rounded-2xl bg-gold/10 border border-gold/20 mb-6">
              <User className="w-10 h-10 text-gold" />
            </div>
            
            <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-semibold text-gradient-gold mb-4">
              Portal Paciente
            </h1>
            
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              {step === "search" && "Accede a tu información y gestiona tus citas"}
              {step === "patient" && `Bienvenido/a, ${patient?.nombre}`}
              {step === "notfound" && "No encontramos tu registro"}
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {/* Search Step */}
            {step === "search" && (
              <motion.div
                key="search"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1"
              >
                <div
                  className="card-premium p-8"
                  style={{ background: "rgba(12, 12, 15, 0.85)", backdropFilter: "blur(16px)" }}
                >
                  <h2 className="font-serif text-xl text-white mb-6 text-center">
                    Busca tu ficha de paciente
                  </h2>

                  {/* Search Type Tabs */}
                  <div className="flex gap-2 mb-6">
                    <button
                      onClick={() => setSearchType("email")}
                      className={`flex-1 p-3 rounded-lg border text-sm transition-all ${
                        searchType === "email"
                          ? "border-gold bg-gold/10 text-white"
                          : "border-border/40 text-muted-foreground hover:border-gold/50"
                      }`}
                    >
                      <Mail className="w-4 h-4 mx-auto mb-1" />
                      Por Email
                    </button>
                    <button
                      onClick={() => setSearchType("rut")}
                      className={`flex-1 p-3 rounded-lg border text-sm transition-all ${
                        searchType === "rut"
                          ? "border-gold bg-gold/10 text-white"
                          : "border-border/40 text-muted-foreground hover:border-gold/50"
                      }`}
                    >
                      <FileText className="w-4 h-4 mx-auto mb-1" />
                      Por RUT
                    </button>
                  </div>

                  {/* Search Input */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-lilac-glow">
                        {searchType === "email" ? "Tu email registrado" : "Tu RUT"}
                      </Label>
                      <Input
                        type={searchType === "email" ? "email" : "text"}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        placeholder={searchType === "email" ? "tu@email.com" : "12.345.678-9"}
                        className="bg-charcoal/50 border-border/40 text-white"
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      />
                    </div>

                    <motion.button
                      onClick={handleSearch}
                      disabled={isSearching}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-charcoal font-medium hover:bg-gold-glow disabled:opacity-50"
                      whileHover={!isSearching ? { scale: 1.02 } : {}}
                      whileTap={!isSearching ? { scale: 0.98 } : {}}
                    >
                      {isSearching ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Buscando...
                        </>
                      ) : (
                        <>
                          <Search className="w-5 h-5" />
                          Buscar mi ficha
                        </>
                      )}
                    </motion.button>
                  </div>

                  <p className="text-xs text-muted-foreground text-center mt-6">
                    Usa el email o RUT con el que te registraste en la clínica
                  </p>
                </div>

                {/* Help Section */}
                <motion.div
                  className="mt-8 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <p className="text-muted-foreground mb-4">
                    ¿Primera vez en Clínica Miró?
                  </p>
                  <Link
                    to="/empezar"
                    className="text-gold hover:text-gold-glow transition-colors underline"
                  >
                    Regístrate como nuevo paciente →
                  </Link>
                </motion.div>
              </motion.div>
            )}

            {/* Patient Found Step */}
            {step === "patient" && patient && (
              <motion.div
                key="patient"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1"
              >
                {/* Patient Info Card */}
                <div
                  className="card-premium p-6 mb-6"
                  style={{ background: "rgba(12, 12, 15, 0.85)", backdropFilter: "blur(16px)" }}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
                      <span className="text-2xl font-serif text-gold">
                        {patient.nombre.charAt(0)}{patient.apellido.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif text-xl text-white">
                        {patient.nombre} {patient.apellido}
                      </h3>
                      <p className="text-muted-foreground text-sm flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        Paciente verificado
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 text-sm">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{patient.email}</span>
                    </div>
                    {patient.telefono && (
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{patient.telefono}</span>
                      </div>
                    )}
                    {patient.rut && (
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <FileText className="w-4 h-4" />
                        <span>RUT: {patient.rut}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid gap-4 mb-8">
                  <h3 className="font-medium text-white text-center">¿Qué necesitas hacer?</h3>
                  
                  <a
                    href={CONFIG.DENTALINK_BOOKING}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-premium p-5 flex items-center gap-4 hover:border-gold/40 transition-colors"
                  >
                    <div className="p-3 rounded-lg bg-gold/10">
                      <Calendar className="w-6 h-6 text-gold" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white">Agendar Nueva Cita</p>
                      <p className="text-sm text-muted-foreground">Reserva online en segundos</p>
                    </div>
                  </a>

                  <button
                    onClick={() => window.open(`https://wa.me/${CONFIG.WHATSAPP.NUMBER}?text=${encodeURIComponent(`Hola, soy ${patient.nombre} ${patient.apellido}. Necesito consultar sobre mi tratamiento.`)}`, "_blank")}
                    className="card-premium p-5 flex items-center gap-4 hover:border-gold/40 transition-colors text-left"
                  >
                    <div className="p-3 rounded-lg bg-green-500/10">
                      <MessageCircle className="w-6 h-6 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white">Contactar por WhatsApp</p>
                      <p className="text-sm text-muted-foreground">Respuesta en minutos</p>
                    </div>
                  </button>

                  <button
                    onClick={() => window.open(`tel:${CONFIG.WHATSAPP.NUMBER}`, "_self")}
                    className="card-premium p-5 flex items-center gap-4 hover:border-gold/40 transition-colors text-left"
                  >
                    <div className="p-3 rounded-lg bg-lilac/10">
                      <Phone className="w-6 h-6 text-lilac" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white">Llamar a la Clínica</p>
                      <p className="text-sm text-muted-foreground">Lun-Vie 9:00 - 19:00</p>
                    </div>
                  </button>
                </div>

                {/* Info Notice */}
                <div className="p-4 rounded-xl bg-lilac/10 border border-lilac/20">
                  <div className="flex gap-3">
                    <Clock className="w-5 h-5 text-lilac flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-white font-medium mb-1">
                        Historial clínico completo
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Para acceder a tu historial detallado, radiografías y documentos, 
                        solicítalo directamente en tu próxima visita o por WhatsApp.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Not Found Step */}
            {step === "notfound" && (
              <motion.div
                key="notfound"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1"
              >
                <div
                  className="card-premium p-8 text-center"
                  style={{ background: "rgba(12, 12, 15, 0.85)", backdropFilter: "blur(16px)" }}
                >
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                    <AlertCircle className="w-8 h-8 text-amber-500" />
                  </div>

                  <h2 className="font-serif text-2xl text-white mb-4">
                    No encontramos tu registro
                  </h2>

                  <p className="text-muted-foreground mb-6">
                    No hay ningún paciente registrado con {searchType === "email" ? "el email" : "el RUT"}: 
                    <span className="text-white font-medium block mt-1">{searchValue}</span>
                  </p>

                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Esto puede deberse a:
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-2 text-left max-w-xs mx-auto">
                      <li className="flex items-start gap-2">
                        <span className="text-gold">•</span>
                        Te registraste con otro email o RUT
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-gold">•</span>
                        Aún no tienes ficha en nuestro sistema
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-gold">•</span>
                        Error de escritura en los datos
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-col gap-3 mt-8">
                    <motion.button
                      onClick={resetSearch}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-charcoal font-medium hover:bg-gold-glow"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Search className="w-5 h-5" />
                      Intentar otra búsqueda
                    </motion.button>

                    <Link
                      to="/empezar"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-gold/40 px-6 py-4 text-white font-medium hover:bg-gold/10"
                    >
                      Registrarme como nuevo paciente
                    </Link>
                  </div>
                </div>

                <DualCTA className="mt-8" context="portal" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
};

export default Portal;
