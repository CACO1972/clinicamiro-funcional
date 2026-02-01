import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { encode } from "https://deno.land/std@0.168.0/encoding/hex.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const DENTALINK_API_KEY = Deno.env.get('DENTALINK_API_KEY');
const META_ACCESS_TOKEN = Deno.env.get('META_ACCESS_TOKEN');
const META_PIXEL_ID = Deno.env.get('META_PIXEL_ID');

// Normalizar origen basado en UTMs y path
function normalizarOrigen({
  utm_source,
  utm_medium,
  utm_campaign,
  landing_path,
}: {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  landing_path?: string;
}): string {
  const source = (utm_source || 'direct').toLowerCase();
  const medium = (utm_medium || '').toLowerCase();
  const campaign = utm_campaign || '';

  if (source === 'facebook' || source === 'instagram' || source === 'meta') {
    return `META_${campaign || 'GENERICA'}`;
  }
  if (source === 'google' && medium === 'cpc') {
    return `GOOGLE_ADS_${campaign || 'GENERICA'}`;
  }
  if (source === 'google' && !medium) {
    return 'GOOGLE_ORGANICO';
  }
  if (landing_path?.includes('implantes')) {
    return `WEB_IMPLANTES_${source.toUpperCase()}`;
  }
  return `DIRECTO_${source.toUpperCase()}`;
}

// Hash SHA256 para Meta CAPI
async function hashSha256(value: string): Promise<string> {
  const data = new TextEncoder().encode(value.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = new Uint8Array(hashBuffer);
  return new TextDecoder().decode(encode(hashArray));
}

// Normalizar teléfono para formato chileno
function normalizarTelefono(telefono: string): string {
  let cleaned = telefono.replace(/\D/g, '');
  if (cleaned.startsWith('56')) {
    return cleaned;
  }
  if (cleaned.startsWith('9') && cleaned.length === 9) {
    return `56${cleaned}`;
  }
  return `56${cleaned}`;
}

// Buscar paciente en Dentalink por email o teléfono
async function buscarPacienteEnDentalink(email: string, telefono: string): Promise<{ id: number } | null> {
  try {
    // Buscar por email
    const responseEmail = await fetch(
      `https://api.medilink.healthatom.com/api/v1/pacientes?q[email_cont]=${encodeURIComponent(email)}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Token ${DENTALINK_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (responseEmail.ok) {
      const data = await responseEmail.json();
      if (data.data && data.data.length > 0) {
        console.log('Paciente encontrado por email:', data.data[0].id);
        return { id: data.data[0].id };
      }
    }

    // Buscar por teléfono
    const telefonoNormalizado = normalizarTelefono(telefono);
    const responseTel = await fetch(
      `https://api.medilink.healthatom.com/api/v1/pacientes?q[celular_cont]=${telefonoNormalizado}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Token ${DENTALINK_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (responseTel.ok) {
      const data = await responseTel.json();
      if (data.data && data.data.length > 0) {
        console.log('Paciente encontrado por teléfono:', data.data[0].id);
        return { id: data.data[0].id };
      }
    }

    return null;
  } catch (error) {
    console.error('Error buscando paciente en Dentalink:', error);
    return null;
  }
}

// Crear o actualizar paciente en Dentalink
async function crearActualizarPacienteEnDentalink(params: {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  referencia: string;
}): Promise<void> {
  const { nombre, apellido, email, telefono, referencia } = params;
  const telefonoNormalizado = normalizarTelefono(telefono);

  // Buscar si existe el paciente
  const pacienteExistente = await buscarPacienteEnDentalink(email, telefono);

  if (pacienteExistente) {
    // Actualizar paciente existente
    console.log('Actualizando paciente existente:', pacienteExistente.id);
    const response = await fetch(
      `https://api.medilink.healthatom.com/api/v1/pacientes/${pacienteExistente.id}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Token ${DENTALINK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paciente: {
            referencia: referencia,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error actualizando paciente en Dentalink:', errorText);
      throw new Error(`Error actualizando paciente: ${response.status}`);
    }
    console.log('Paciente actualizado exitosamente');
  } else {
    // Crear nuevo paciente
    console.log('Creando nuevo paciente en Dentalink');
    const response = await fetch(
      'https://api.medilink.healthatom.com/api/v1/pacientes',
      {
        method: 'POST',
        headers: {
          'Authorization': `Token ${DENTALINK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paciente: {
            nombre: nombre,
            apellido_paterno: apellido,
            email: email,
            celular: telefonoNormalizado,
            referencia: referencia,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error creando paciente en Dentalink:', errorText);
      throw new Error(`Error creando paciente: ${response.status}`);
    }
    console.log('Paciente creado exitosamente');
  }
}

// Enviar evento a Meta Conversions API
async function enviarEventoMetaCAPI(params: {
  email: string;
  telefono: string;
  origen: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  landing_path?: string;
  event_source_url?: string;
  client_ip_address?: string;
  client_user_agent?: string;
  fbc?: string;
  fbp?: string;
}): Promise<void> {
  const {
    email,
    telefono,
    origen,
    utm_source,
    utm_medium,
    utm_campaign,
    landing_path,
    event_source_url,
    client_ip_address,
    client_user_agent,
    fbc,
    fbp,
  } = params;

  const telefonoNormalizado = normalizarTelefono(telefono);
  const eventTime = Math.floor(Date.now() / 1000);

  const emailHash = await hashSha256(email);
  const phoneHash = await hashSha256(telefonoNormalizado);

  const eventData = {
    data: [
      {
        event_name: 'Lead',
        event_time: eventTime,
        action_source: 'website',
        event_source_url: event_source_url || 'https://clinicamiro.cl',
        user_data: {
          em: [emailHash],
          ph: [phoneHash],
          client_ip_address: client_ip_address,
          client_user_agent: client_user_agent,
          fbc: fbc,
          fbp: fbp,
        },
        custom_data: {
          origen: origen,
          utm_source: utm_source || '',
          utm_medium: utm_medium || '',
          utm_campaign: utm_campaign || '',
          landing_path: landing_path || '',
        },
      },
    ],
  };

  console.log('Enviando evento a Meta CAPI:', JSON.stringify(eventData, null, 2));

  const response = await fetch(
    `https://graph.facebook.com/v17.0/${META_PIXEL_ID}/events?access_token=${META_ACCESS_TOKEN}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Error enviando evento a Meta CAPI:', errorText);
    throw new Error(`Error enviando evento a Meta: ${response.status}`);
  }

  const result = await response.json();
  console.log('Evento enviado a Meta CAPI exitosamente:', result);
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Health check endpoint
  const url = new URL(req.url);
  if (url.pathname.endsWith('/health') && req.method === 'GET') {
    return new Response(JSON.stringify({ ok: true, timestamp: new Date().toISOString() }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();
    const {
      nombre,
      apellido,
      email,
      telefono,
      utm_source,
      utm_medium,
      utm_campaign,
      landing_path,
      event_source_url,
      fbc,
      fbp,
    } = body;

    // Validar campos requeridos
    if (!nombre || !email || !telefono) {
      console.error('Campos requeridos faltantes:', { nombre, email, telefono });
      return new Response(JSON.stringify({ ok: false, error: 'missing_required_fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Obtener IP y User Agent del cliente
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    const userAgent = req.headers.get('user-agent') || '';

    console.log('Procesando lead:', { nombre, apellido, email, telefono, utm_source, utm_medium, utm_campaign });

    // Normalizar origen
    const origen = normalizarOrigen({ utm_source, utm_medium, utm_campaign, landing_path });
    console.log('Origen normalizado:', origen);

    // 1) Crear o actualizar paciente en Dentalink
    try {
      await crearActualizarPacienteEnDentalink({
        nombre,
        apellido: apellido || '',
        email,
        telefono,
        referencia: origen,
      });
    } catch (dentalinkError) {
      console.error('Error en Dentalink (continuando con Meta):', dentalinkError);
      // Continuar con Meta aunque falle Dentalink
    }

    // 2) Enviar evento a Meta Conversions API
    try {
      await enviarEventoMetaCAPI({
        email,
        telefono,
        origen,
        utm_source,
        utm_medium,
        utm_campaign,
        landing_path,
        event_source_url: event_source_url || `https://clinicamiro.cl${landing_path || ''}`,
        client_ip_address: clientIp,
        client_user_agent: userAgent,
        fbc,
        fbp,
      });
    } catch (metaError) {
      console.error('Error en Meta CAPI:', metaError);
      // No fallar completamente si Meta falla
    }

    return new Response(JSON.stringify({ ok: true, origen }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error en /lead:', error);
    return new Response(JSON.stringify({ ok: false, error: 'internal_error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
