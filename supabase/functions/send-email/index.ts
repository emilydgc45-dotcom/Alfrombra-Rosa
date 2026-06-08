// Supabase Edge Function (Deno) — envía el formulario de Alfombra Rosa por SMTP.
// Reutiliza las mismas credenciales que usabas en Netlify:
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, TO_EMAIL
// (se configuran como "secrets" del proyecto Supabase / en Lovable).
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts"

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  })

Deno.serve(async (req) => {
  // Preflight CORS
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors })
  if (req.method !== "POST") return json(405, { success: false, message: "Método no permitido" })

  // Defensa: rechaza cuerpos exageradamente grandes
  const raw = await req.text()
  if (raw.length > 200000) return json(413, { success: false, message: "Payload demasiado grande." })

  let data: any
  try {
    data = JSON.parse(raw || "{}")
  } catch {
    return json(400, { success: false, message: "JSON inválido" })
  }

  // Honeypot anti-spam
  if (data.botcheck) return json(200, { success: true })

  // Acota la entrada (la lista real de preguntas es pequeña y fija)
  const MAX_FIELDS = 100
  const MAX_A = 5000
  const rawFields = Array.isArray(data.fields) ? data.fields : []
  const fields = rawFields.slice(0, MAX_FIELDS).map((f: any) => ({
    q: String((f && f.q) || "").slice(0, 500),
    a: String((f && f.a) || "").slice(0, MAX_A),
  }))
  const name = String(data.name || "").trim().slice(0, 200)
  const fromEmail = String(data.email || "").trim().slice(0, 254)

  if (fields.length === 0) return json(400, { success: false, message: "No se recibieron respuestas." })

  // Config SMTP desde secrets
  const SMTP_HOST = Deno.env.get("SMTP_HOST")
  const SMTP_PORT = Number(Deno.env.get("SMTP_PORT")) || 465
  const SMTP_USER = Deno.env.get("SMTP_USER")
  const SMTP_PASS = Deno.env.get("SMTP_PASS")
  const TO_EMAIL = Deno.env.get("TO_EMAIL") || "marketing@aionmediadevelopers.com"
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return json(500, {
      success: false,
      message: "El servidor de correo no está configurado (faltan variables SMTP).",
    })
  }

  // Cuerpo del correo
  const text = [
    "BRIEFING ALFOMBRA ROSA — Respuestas",
    "",
    name ? `Nombre: ${name}` : null,
    fromEmail ? `Correo: ${fromEmail}` : null,
    "",
    ...fields.map((f) => `${f.q}\n→ ${f.a || "(sin responder)"}`),
  ]
    .filter((l) => l !== null)
    .join("\n")

  const rows = fields
    .map(
      (f) => `
      <tr>
        <td style="padding:10px 12px;border:1px solid #e4eee6;font-weight:600;color:#14591a;width:48%;vertical-align:top">${esc(f.q)}</td>
        <td style="padding:10px 12px;border:1px solid #e4eee6;color:#333;white-space:pre-wrap">${esc(f.a || "(sin responder)")}</td>
      </tr>`
    )
    .join("")

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#14181a;max-width:680px;margin:0 auto">
    <div style="background:#0a0f0b;color:#fff;padding:20px 22px;border-radius:12px 12px 0 0">
      <div style="font-weight:800;letter-spacing:1px;color:#62d84e">AION MEDIA DEVELOPERS</div>
      <h2 style="margin:6px 0 0">Briefing respondido — Alfombra Rosa</h2>
    </div>
    <div style="border:1px solid #e4eee6;border-top:none;border-radius:0 0 12px 12px;padding:20px 22px">
      ${name ? `<p style="margin:0 0 4px"><b>Nombre:</b> ${esc(name)}</p>` : ""}
      ${fromEmail ? `<p style="margin:0 0 14px"><b>Correo:</b> ${esc(fromEmail)}</p>` : ""}
      <table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table>
    </div>
  </div>`

  try {
    const client = new SMTPClient({
      connection: {
        hostname: SMTP_HOST,
        port: SMTP_PORT,
        tls: SMTP_PORT === 465, // 465 = TLS implícito; 587 = STARTTLS
        auth: { username: SMTP_USER, password: SMTP_PASS },
      },
    })

    await client.send({
      from: `Onboarding Alfombra Rosa <${SMTP_USER}>`,
      to: TO_EMAIL,
      replyTo: fromEmail || undefined,
      subject: `Briefing respondido — Alfombra Rosa${name ? " (" + name + ")" : ""}`,
      content: text,
      html,
    })
    await client.close()

    return json(200, { success: true })
  } catch (err) {
    console.error("Error enviando correo:", err)
    return json(502, { success: false, message: "No se pudo enviar el correo. Revisa la configuración SMTP." })
  }
})
