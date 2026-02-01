// API Services para Clínica Miró
// Dentalink + Mercado Pago + WhatsApp

// ============================================
// CONFIGURACIÓN
// ============================================

const CONFIG = {
  DENTALINK: {
    TOKEN: 'q9QsnoKG1tBoOZqJnvgqZ0tFIbH3LVNznPJWQPrJ.rlTBcyKxkBNuDiEbkoAAa6UvbrwlON1iCtLSe4hj',
    API_URL: 'https://api.dentalink.healthatom.com/api/v1',
    ID_SUCURSAL: 1,
    ID_DENTISTA_DEFAULT: 28, // Dr. Montoya
  },
  MERCADOPAGO: {
    PUBLIC_KEY: 'APP_USR-2864788087279168-122905-7439a5a5f0fa43d64f817fd60f6adbb4-130000413',
  },
  WHATSAPP: {
    NUMBER: '56935572986',
    BASE_URL: 'https://wa.me/',
  },
  DENTALINK_BOOKING: 'https://ff.healthatom.io/41knMr',
  PRICES: {
    EVALUACION: 49000,
  },
};

// ============================================
// TIPOS
// ============================================

export interface PatientData {
  rut?: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  comuna?: string;
}

export interface EvaluacionData extends PatientData {
  motivo: 'implantes' | 'estetica' | 'ortodoncia' | 'general';
}

export interface SegundaOpinionData extends PatientData {
  tipo: 'presupuesto' | 'clinica';
  descripcion?: string;
  tieneRx?: boolean;
  tienePdf?: boolean;
}

export interface DentalinkPatient {
  id: number;
  nombre: string;
  apellido_paterno: string;
  email: string;
  celular: string;
  rut?: string;
}

// ============================================
// UTILIDADES
// ============================================

// Generar código único de 6 caracteres
export const generateCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Formatear RUT chileno
export const formatRut = (rut: string): string => {
  let value = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (value.length > 9) value = value.slice(0, 9);
  if (value.length > 1) {
    const dv = value.slice(-1);
    const num = value.slice(0, -1);
    const formatted = num.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${formatted}-${dv}`;
  }
  return value;
};

// Validar RUT chileno
export const validateRut = (rut: string): boolean => {
  const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (cleanRut.length < 8 || cleanRut.length > 9) return false;
  
  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);
  
  let sum = 0;
  let multiplier = 2;
  
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const expectedDv = 11 - (sum % 11);
  const dvMap: Record<number, string> = { 11: '0', 10: 'K' };
  const calculatedDv = dvMap[expectedDv] || expectedDv.toString();
  
  return dv === calculatedDv;
};

// Formatear teléfono chileno
export const formatPhone = (phone: string): string => {
  let value = phone.replace(/\D/g, '');
  if (value.startsWith('56')) value = value.slice(2);
  if (value.startsWith('9') && value.length === 9) {
    return `+56 ${value.slice(0, 1)} ${value.slice(1, 5)} ${value.slice(5)}`;
  }
  return phone;
};

// ============================================
// DENTALINK API
// ============================================

const dentalinkHeaders = {
  'Authorization': `Token ${CONFIG.DENTALINK.TOKEN}`,
  'Content-Type': 'application/json',
};

export const dentalinkAPI = {
  // Buscar paciente por RUT
  async findPatientByRut(rut: string): Promise<DentalinkPatient | null> {
    try {
      const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();
      const response = await fetch(
        `${CONFIG.DENTALINK.API_URL}/pacientes?q={"rut":{"$eq":"${cleanRut}"}}`,
        { headers: dentalinkHeaders }
      );
      
      if (!response.ok) return null;
      
      const data = await response.json();
      return data.data?.[0] || null;
    } catch (error) {
      console.error('Error buscando paciente:', error);
      return null;
    }
  },

  // Buscar paciente por email
  async findPatientByEmail(email: string): Promise<DentalinkPatient | null> {
    try {
      const response = await fetch(
        `${CONFIG.DENTALINK.API_URL}/pacientes?q={"email":{"$eq":"${email}"}}`,
        { headers: dentalinkHeaders }
      );
      
      if (!response.ok) return null;
      
      const data = await response.json();
      return data.data?.[0] || null;
    } catch (error) {
      console.error('Error buscando paciente:', error);
      return null;
    }
  },

  // Crear paciente
  async createPatient(data: PatientData): Promise<{ success: boolean; patientId?: number; error?: string }> {
    try {
      const payload = {
        nombre: data.nombre,
        apellido_paterno: data.apellido,
        email: data.email,
        celular: data.telefono.replace(/\D/g, ''),
        rut: data.rut?.replace(/[^0-9kK]/g, '').toUpperCase() || undefined,
        id_sucursal: CONFIG.DENTALINK.ID_SUCURSAL,
      };

      const response = await fetch(`${CONFIG.DENTALINK.API_URL}/pacientes`, {
        method: 'POST',
        headers: dentalinkHeaders,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.message || 'Error creando paciente' };
      }

      return { success: true, patientId: result.data?.id };
    } catch (error) {
      console.error('Error creando paciente:', error);
      return { success: false, error: 'Error de conexión' };
    }
  },

  // Crear tratamiento
  async createTreatment(
    patientId: number,
    code: string,
    tipo: string,
    descripcion?: string
  ): Promise<{ success: boolean; treatmentId?: number; error?: string }> {
    try {
      const payload = {
        id_paciente: patientId,
        nombre: `[${code}] ${tipo}`,
        descripcion: descripcion || `Solicitud web - Código: ${code}`,
        id_dentista: CONFIG.DENTALINK.ID_DENTISTA_DEFAULT,
        id_sucursal: CONFIG.DENTALINK.ID_SUCURSAL,
        estado: 'pendiente',
      };

      const response = await fetch(`${CONFIG.DENTALINK.API_URL}/tratamientos`, {
        method: 'POST',
        headers: dentalinkHeaders,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.message || 'Error creando tratamiento' };
      }

      return { success: true, treatmentId: result.data?.id };
    } catch (error) {
      console.error('Error creando tratamiento:', error);
      return { success: false, error: 'Error de conexión' };
    }
  },
};

// ============================================
// WHATSAPP
// ============================================

export const whatsappAPI = {
  // Generar URL de WhatsApp con mensaje
  getUrl(message: string): string {
    const encoded = encodeURIComponent(message);
    return `${CONFIG.WHATSAPP.BASE_URL}${CONFIG.WHATSAPP.NUMBER}?text=${encoded}`;
  },

  // Mensaje para evaluación confirmada
  getEvaluacionMessage(code: string, nombre: string): string {
    return `¡Hola! Soy ${nombre}. Acabo de reservar mi Evaluación IA en Clínica Miró. Mi código es: ${code}`;
  },

  // Mensaje para segunda opinión
  getSegundaOpinionMessage(tipo: string, nombre: string): string {
    const tipoText = tipo === 'presupuesto' ? 'comparación de presupuesto' : 'segunda opinión clínica';
    return `¡Hola! Soy ${nombre}. Solicité una ${tipoText} a través de la web de Clínica Miró.`;
  },

  // Mensaje para nuevo paciente
  getNuevoPacienteMessage(nombre: string, motivo: string): string {
    return `¡Hola! Soy ${nombre}. Completé el formulario de nuevo paciente en la web. Mi motivo de consulta es: ${motivo}`;
  },

  // Abrir WhatsApp
  open(message: string): void {
    window.open(this.getUrl(message), '_blank', 'noopener,noreferrer');
  },
};

// ============================================
// FLUJOS PRINCIPALES
// ============================================

export interface FlowResult {
  success: boolean;
  code?: string;
  patientId?: number;
  error?: string;
  whatsappUrl?: string;
}

// Flujo de Evaluación ($49.000)
export async function processEvaluacion(data: EvaluacionData): Promise<FlowResult> {
  const code = generateCode();

  // 1. Buscar si ya existe el paciente
  let patientId: number | undefined;
  
  if (data.rut) {
    const existing = await dentalinkAPI.findPatientByRut(data.rut);
    if (existing) {
      patientId = existing.id;
    }
  }
  
  if (!patientId) {
    const byEmail = await dentalinkAPI.findPatientByEmail(data.email);
    if (byEmail) {
      patientId = byEmail.id;
    }
  }

  // 2. Crear paciente si no existe
  if (!patientId) {
    const createResult = await dentalinkAPI.createPatient(data);
    if (!createResult.success) {
      return { success: false, error: createResult.error };
    }
    patientId = createResult.patientId;
  }

  // 3. Crear tratamiento
  const motivoMap: Record<string, string> = {
    implantes: 'Evaluación IA - Implantes',
    estetica: 'Evaluación IA - Estética Dental',
    ortodoncia: 'Evaluación IA - Ortodoncia',
    general: 'Evaluación IA - General',
  };

  const treatmentResult = await dentalinkAPI.createTreatment(
    patientId!,
    code,
    motivoMap[data.motivo] || 'Evaluación IA',
    `Solicitud desde web - Motivo: ${data.motivo}`
  );

  if (!treatmentResult.success) {
    return { success: false, error: treatmentResult.error };
  }

  // 4. Generar URL WhatsApp
  const whatsappUrl = whatsappAPI.getUrl(
    whatsappAPI.getEvaluacionMessage(code, data.nombre)
  );

  return {
    success: true,
    code,
    patientId,
    whatsappUrl,
  };
}

// Flujo de Segunda Opinión
export async function processSegundaOpinion(data: SegundaOpinionData): Promise<FlowResult> {
  const code = generateCode();

  // 1. Buscar/crear paciente
  let patientId: number | undefined;
  
  const byEmail = await dentalinkAPI.findPatientByEmail(data.email);
  if (byEmail) {
    patientId = byEmail.id;
  } else {
    const createResult = await dentalinkAPI.createPatient(data);
    if (createResult.success) {
      patientId = createResult.patientId;
    }
  }

  // 2. Crear tratamiento
  const tipoText = data.tipo === 'presupuesto' 
    ? 'Segunda Opinión - Comparar Presupuesto' 
    : 'Segunda Opinión - Evaluación Clínica';

  if (patientId) {
    await dentalinkAPI.createTreatment(
      patientId,
      code,
      tipoText,
      data.descripcion || `Tipo: ${data.tipo}`
    );
  }

  // 3. Generar URL WhatsApp
  const whatsappUrl = whatsappAPI.getUrl(
    whatsappAPI.getSegundaOpinionMessage(data.tipo, data.nombre)
  );

  return {
    success: true,
    code,
    patientId,
    whatsappUrl,
  };
}

// Flujo de Nuevo Paciente
export async function processNuevoPaciente(data: PatientData & { motivo: string }): Promise<FlowResult> {
  const code = generateCode();

  // 1. Buscar/crear paciente
  let patientId: number | undefined;
  
  const byEmail = await dentalinkAPI.findPatientByEmail(data.email);
  if (byEmail) {
    patientId = byEmail.id;
  } else {
    const createResult = await dentalinkAPI.createPatient(data);
    if (createResult.success) {
      patientId = createResult.patientId;
    }
  }

  // 2. Crear tratamiento
  if (patientId) {
    await dentalinkAPI.createTreatment(
      patientId,
      code,
      'Consulta Nuevo Paciente',
      data.motivo || 'Solicitud desde formulario web'
    );
  }

  // 3. Generar URL WhatsApp
  const whatsappUrl = whatsappAPI.getUrl(
    whatsappAPI.getNuevoPacienteMessage(data.nombre, data.motivo || 'Consulta general')
  );

  return {
    success: true,
    code,
    patientId,
    whatsappUrl,
  };
}

// ============================================
// EXPORTS
// ============================================

export { CONFIG };
export default {
  CONFIG,
  dentalinkAPI,
  whatsappAPI,
  processEvaluacion,
  processSegundaOpinion,
  processNuevoPaciente,
  generateCode,
  formatRut,
  validateRut,
  formatPhone,
};
