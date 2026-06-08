import nodemailer from 'nodemailer'

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const reply = (statusCode, body) => ({ statusCode, headers: JSON_HEADERS, body: JSON.stringify(body) })

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const handler = async (event) => {
  // Preflight CORS
  if (event.httpMethod === 'OPTIONS') return reply(204, {})
  if (event.httpMethod !== 'POST') return reply(405, { success: false, message: 'Método no permitido' })

  // Rechaza cuerpos exageradamente grandes antes de parsear (defensa anti-abuso)
  if ((event.body || '').length > 200000) {
    return reply(413, { success: false, message: 'Payload demasiado grande.' })
  }

  // Parse
  let data
  try {
    data = JSON.parse(event.body || '{}')
  } catch {
    return reply(400, { success: false, message: 'JSON inválido' })
  }

  // Honeypot anti-spam: si viene relleno, fingimos éxito y no enviamos nada.
  if (data.botcheck) return reply(200, { success: true })

  // Acota la entrada. La lista real de preguntas es pequeña y fija; estos topes
  // solo frenan abuso al ser el endpoint público (no afectan a usuarios legítimos).
  const MAX_FIELDS = 100
  const MAX_A = 5000
  const rawFields = Array.isArray(data.fields) ? data.fields : []
  const fields = rawFields.slice(0, MAX_FIELDS).map((f) => ({
    q: String((f && f.q) || '').slice(0, 500),
    a: String((f && f.a) || '').slice(0, MAX_A),
  }))
  const name = (data.name || '').toString().trim().slice(0, 200)
  const fromEmail = (data.email || '').toString().trim().slice(0, 254)

  if (fields.length === 0) {
    return reply(400, { success: false, message: 'No se recibieron respuestas.' })
  }

  // Config SMTP desde variables de entorno
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env
  const TO_EMAIL = process.env.TO_EMAIL || 'Marketing@aionmediadevelopers.com'
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return reply(500, {
      success: false,
      message: 'El servidor de correo no está configurado (faltan variables SMTP).',
    })
  }

  const port = Number(SMTP_PORT) || 465
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 465 = SSL; 587 = STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  })

  // Cuerpo del correo
  const textLines = [
    'BRIEFING ALFOMBRA ROSA — Respuestas',
    '',
    name ? `Nombre: ${name}` : null,
    fromEmail ? `Correo: ${fromEmail}` : null,
    '',
    ...fields.map((f) => `${f.q}\n→ ${f.a || '(sin responder)'}`),
  ].filter((l) => l !== null)
  const text = textLines.join('\n')

  const rows = fields
    .map(
      (f) => `
      <tr>
        <td style="padding:10px 12px;border:1px solid #e4eee6;font-weight:600;color:#14591a;width:48%;vertical-align:top">${esc(f.q)}</td>
        <td style="padding:10px 12px;border:1px solid #e4eee6;color:#333;white-space:pre-wrap">${esc(f.a || '(sin responder)')}</td>
      </tr>`
    )
    .join('')

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#14181a;max-width:680px;margin:0 auto">
    <div style="background:#0a0f0b;color:#fff;padding:20px 22px;border-radius:12px 12px 0 0">
      <div style="font-weight:800;letter-spacing:1px;color:#62d84e">AION MEDIA DEVELOPERS</div>
      <h2 style="margin:6px 0 0">Briefing respondido — Alfombra Rosa</h2>
    </div>
    <div style="border:1px solid #e4eee6;border-top:none;border-radius:0 0 12px 12px;padding:20px 22px">
      ${name ? `<p style="margin:0 0 4px"><b>Nombre:</b> ${esc(name)}</p>` : ''}
      ${fromEmail ? `<p style="margin:0 0 14px"><b>Correo:</b> ${esc(fromEmail)}</p>` : ''}
      <table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table>
    </div>
  </div>`

  try {
    await transporter.sendMail({
      from: `"Onboarding Alfombra Rosa" <${SMTP_USER}>`,
      to: TO_EMAIL,
      replyTo: fromEmail || undefined,
      subject: `Briefing respondido — Alfombra Rosa${name ? ' (' + name + ')' : ''}`,
      text,
      html,
    })
    return reply(200, { success: true })
  } catch (err) {
    console.error('Error enviando correo:', err)
    return reply(502, { success: false, message: 'No se pudo enviar el correo. Revisa la configuración SMTP.' })
  }
}
