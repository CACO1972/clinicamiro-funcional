import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Empezar from "./pages/Empezar";
import Evaluacion from "./pages/Evaluacion";
import SegundaOpinion from "./pages/SegundaOpinion";
import Portal from "./pages/Portal";
import Gracias from "./pages/Gracias";
import Implantes from "./pages/servicios/Implantes";
import Ortodoncia from "./pages/servicios/Ortodoncia";
import EsteticaDental from "./pages/servicios/EsteticaDental";
import Prevencion from "./pages/servicios/Prevencion";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/empezar" element={<Empezar />} />
          <Route path="/evaluacion" element={<Evaluacion />} />
          <Route path="/segunda-opinion" element={<SegundaOpinion />} />
          <Route path="/portal" element={<Portal />} />
          <Route path="/gracias" element={<Gracias />} />
          <Route path="/servicios/implantes" element={<Implantes />} />
          <Route path="/servicios/ortodoncia" element={<Ortodoncia />} />
          <Route path="/servicios/estetica-dental" element={<EsteticaDental />} />
          <Route path="/servicios/prevencion" element={<Prevencion />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
