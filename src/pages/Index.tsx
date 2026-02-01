import { useState, useEffect } from "react";
import { UserPlus, FileSearch, User } from "lucide-react";
import { Helmet } from "react-helmet-async";
import ScrollBackground from "@/components/ScrollBackground";
import SplashScan from "@/components/SplashScan";
import RouteCard from "@/components/RouteCard";
import DualCTA from "@/components/DualCTA";
import ExclusivoMiro from "@/components/ExclusivoMiro";
import SimulacionDemo from "@/components/SimulacionDemo";
import TransparenciaSection from "@/components/TransparenciaSection";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroVideo from "@/components/HeroVideo";
import AudioGuide from "@/components/AudioGuide";

const routes = [
  {
    to: "/empezar",
    icon: UserPlus,
    title: "Nuevo Paciente",
    description: "Comienza tu experiencia con nosotros. Te guiaremos paso a paso para encontrar el tratamiento que necesitas.",
  },
  {
    to: "/segunda-opinion",
    icon: FileSearch,
    title: "Segunda Opinión",
    description: "Compara un presupuesto de otra clínica o solicita una segunda opinión profesional sobre un diagnóstico que ya tengas.",
  },
  {
    to: "/portal",
    icon: User,
    title: "Portal Paciente",
    description: "Espacio exclusivo para pacientes actuales o anteriores. Accede a tu historial, citas y documentos.",
  },
];

const Index = () => {
  const hasSeenSplash = sessionStorage.getItem("hasSeenSplash") === "true";
  const [showSplash, setShowSplash] = useState(!hasSeenSplash);
  const [contentVisible, setContentVisible] = useState(hasSeenSplash);
  const [showAudioGuide, setShowAudioGuide] = useState(false);

  useEffect(() => {
    if (hasSeenSplash) return;
    
    // Fallback timeout in case animation doesn't complete
    const timeout = setTimeout(() => {
      setShowSplash(false);
      setContentVisible(true);
      sessionStorage.setItem("hasSeenSplash", "true");
    }, 4000);

    return () => clearTimeout(timeout);
  }, [hasSeenSplash]);

  const handleSplashComplete = () => {
    setShowSplash(false);
    sessionStorage.setItem("hasSeenSplash", "true");
    setTimeout(() => {
      setContentVisible(true);
      // Show audio guide 1.5 seconds after content is visible
      setTimeout(() => setShowAudioGuide(true), 1500);
    }, 100);
  };

  // If user already saw splash, show audio guide after a delay
  useEffect(() => {
    if (hasSeenSplash) {
      const timer = setTimeout(() => setShowAudioGuide(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [hasSeenSplash]);

  return (
    <>
      <Helmet>
        <title>Clínica Miró | Odontología de Lujo y Excelencia en Santiago</title>
        <meta 
          name="description" 
          content="Donde la ciencia se encuentra con la belleza de tu sonrisa. Especialistas en implantes y estética dental en Santiago, Chile. Diagnóstico con IA." 
        />
        <link rel="canonical" href="https://clinicamiro.cl" />
        
        {/* Open Graph */}
        <meta property="og:title" content="Clínica Miró | Odontología de Excelencia" />
        <meta property="og:description" content="Donde la ciencia se encuentra con la belleza de tu sonrisa. Diagnóstico con IA y 27 años de experiencia." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://clinicamiro.cl" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Clínica Miró | Odontología de Excelencia" />
        <meta name="twitter:description" content="Donde la ciencia se encuentra con la belleza de tu sonrisa." />
      </Helmet>

      <ScrollBackground />
      
      {showSplash && <SplashScan onComplete={handleSplashComplete} />}

      {contentVisible && (
        <>
          <Header />
          
          <main className="min-h-screen flex flex-col">
            {/* HERO SECTION - Video Background */}
            <section 
              className="relative"
              aria-label="Bienvenida a Clínica Miró"
            >
              <h1 className="sr-only">Clínica Miró - Odontología de Excelencia en Santiago</h1>
              <HeroVideo />
            </section>

            {/* DARK SECTION - Route Cards & Treatments */}
            <section className="px-4 py-16 md:py-24" aria-label="Servicios principales">
              <div className="container max-w-4xl mx-auto">
                {/* Route Cards */}
                <nav className="grid gap-6 md:gap-8" aria-label="Opciones de navegación">
                  {routes.map((route, index) => (
                    <RouteCard
                      key={route.to}
                      {...route}
                      delay={0.2 + index * 0.15}
                      variant="dark"
                    />
                  ))}
                </nav>

                {/* Exclusivo Miró Section */}
                <ExclusivoMiro />

                {/* Simulación Demo */}
                <SimulacionDemo />

                {/* Dual CTA */}
                <DualCTA context="home" />
              </div>
            </section>

            {/* Transparencia Section - Light transition */}
            <TransparenciaSection />
          </main>

          <Footer />

          {/* Audio Guide - Floating player */}
          {showAudioGuide && (
            <AudioGuide
              audioSrc="/audio/bienvenida-dr-montoya.mp3"
              title="Dr. Carlos Montoya"
              subtitle="Te da la bienvenida"
              position="bottom-right"
              variant="floating"
            />
          )}
        </>
      )}
    </>
  );
};

export default Index;
