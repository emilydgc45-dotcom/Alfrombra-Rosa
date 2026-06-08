// ====================================================================
//  Endpoint de envío del formulario.
//  - En Lovable + Supabase: usa la Edge Function `send-email`.
//    Lovable suele inyectar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
//  - Si NO se inyectan, pega manualmente tu Project URL y anon key abajo
//    (Supabase → Project Settings → API).
//  - Si no hay Supabase configurado, cae a /api/send-email (Netlify).
// ====================================================================

// (Opcional) Rellena estos dos si Lovable no inyecta las variables VITE_*.
const FALLBACK_SUPABASE_URL = '' // ej: 'https://abcdxyz.supabase.co'
const FALLBACK_SUPABASE_ANON = '' // ej: 'eyJhbGci...'

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL || ''

export const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  FALLBACK_SUPABASE_ANON ||
  ''

// Endpoint final: Supabase Edge Function si hay URL; si no, la función de Netlify.
export const SEND_ENDPOINT = SUPABASE_URL
  ? `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/send-email`
  : '/api/send-email'
