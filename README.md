# Onboarding Alfombra Rosa — AION Media Developers

Página de onboarding (React + Vite) con un formulario de 19 preguntas que se envía por
correo a **marketing@aionmediadevelopers.com**.

El envío de correo funciona en **dos modos** (el frontend elige solo):

| Modo | Backend de correo | Cuándo se usa |
|------|-------------------|---------------|
| **Lovable / Supabase** *(principal)* | `supabase/functions/send-email` (Deno + SMTP) | Cuando hay `VITE_SUPABASE_URL` |
| **Netlify** *(alternativo)* | `netlify/functions/send-email.js` (Node + Nodemailer) | Cuando no hay Supabase |
| **Respaldo** | abre el correo del usuario (`mailto`) | Si los dos anteriores fallan |

> El navegador nunca ve las credenciales SMTP: viven como **secrets** en Supabase (o env vars en Netlify).
> El correo se envía **desde** `SMTP_USER` y llega **a** `TO_EMAIL` (ambos = marketing@aionmediadevelopers.com).

---

## Estructura

```
web-alfombra-rosa/
├── index.html · package.json · vite.config.js · netlify.toml
├── .env.example · .gitignore · README.md
├── public/  aion-color.png · aion-white.png
├── src/
│   ├── App.jsx · main.jsx · styles.css · questions.js
│   └── config.js                      # decide el endpoint (Supabase / Netlify)
├── supabase/
│   ├── config.toml                    # verify_jwt = false (función pública)
│   └── functions/send-email/index.ts  # Edge Function (Deno + SMTP)  ← LOVABLE
└── netlify/functions/send-email.js    # Function (Node + Nodemailer) ← NETLIFY (alt)
```

---

# 🚀 Subir a LOVABLE y enviar correos por Lovable (gastando ~0 créditos)

> 💡 **Clave del ahorro:** en Lovable los **créditos se gastan solo al hablarle a la IA**.
> Importar código por **GitHub** y conectar **integraciones** (Supabase, secrets, dominio)
> **no gasta créditos**. Así que NO le pidas a la IA que "construya" la página: súbela por GitHub.

### Paso 1 — Subir el código a GitHub
Sube esta carpeta `web-alfombra-rosa/` a un repositorio de GitHub (con `git push`).

### Paso 2 — Crear el proyecto en Lovable y conectarlo a tu repo
1. En Lovable crea un proyecto (un prompt mínimo o en blanco).
2. Abre **GitHub** (menú arriba a la derecha) → **Connect to GitHub**. Lovable crea/enlaza un repo
   con sincronización en ambos sentidos.
3. Lleva tu código a ese repo: clónalo, copia dentro los archivos de `web-alfombra-rosa/`
   (sobrescribe), `commit` y `push`. Lovable refleja la página **sin gastar créditos**.

### Paso 3 — Conectar Supabase (el backend de Lovable)
En Lovable: **Integrations → Supabase → Connect** (crea o enlaza un proyecto Supabase).
Esto inyecta `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el frontend automáticamente.

### Paso 4 — Cargar los SECRETS de correo en Supabase
En **Supabase → Edge Functions → Manage secrets** (o desde Lovable) agrega:

| Secret | Valor |
|--------|-------|
| `SMTP_HOST` | `smtp.gmail.com` *(si el correo es Google Workspace)* |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `marketing@aionmediadevelopers.com` |
| `SMTP_PASS` | *App Password de 16 dígitos* (ver más abajo) |
| `TO_EMAIL`  | `marketing@aionmediadevelopers.com` |

### Paso 5 — Desplegar la Edge Function
La función está en `supabase/functions/send-email/index.ts` y `supabase/config.toml` ya trae
`verify_jwt = false` (para que el formulario público pueda llamarla).
- Lovable suele desplegar las funciones del repo automáticamente al sincronizar.
- Si no, despliégala con el CLI de Supabase:
  ```bash
  npx supabase functions deploy send-email --project-ref TU_PROJECT_REF
  ```

### Paso 6 — Verificar el frontend
Si Lovable inyectó `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, no hagas nada: el formulario
ya apunta a `https://TU-PROYECTO.supabase.co/functions/v1/send-email`.
Si **no** se inyectaron, abre `src/config.js` y rellena `FALLBACK_SUPABASE_URL` y
`FALLBACK_SUPABASE_ANON` con tu Project URL y anon key (Supabase → Project Settings → API).

### Paso 7 — Probar
Abre la preview de Lovable, llena el formulario y envía. Debe salir **“✓ ¡Enviado!”** y llegar
el correo a marketing@aionmediadevelopers.com (revisa también Spam la primera vez).

### Paso 8 — URL personalizada (dominio propio)
En Lovable: **Project → Settings → Domains** → agrega tu dominio y apunta el DNS según te indique.
> El dominio personalizado en Lovable requiere **plan de pago** de Lovable.

---

## 🔑 Cómo generar el `SMTP_PASS`

**Google Workspace / Gmail** (`smtp.gmail.com`):
1. Activa la **verificación en 2 pasos** en `marketing@aionmediadevelopers.com`.
2. Crea una **Contraseña de aplicación**: https://myaccount.google.com/apppasswords
3. Usa esas 16 letras (sin espacios) como `SMTP_PASS`.
   > En Workspace, el administrador debe permitir SMTP / App Passwords.

**Si el correo NO es Google**, cambia solo `SMTP_HOST` / `SMTP_PORT`:

| Proveedor | `SMTP_HOST` | `SMTP_PORT` |
|-----------|-------------|-------------|
| Hostinger / Titan | `smtp.hostinger.com` | `465` |
| Zoho Mail | `smtp.zoho.com` | `465` |
| Microsoft 365 | `smtp.office365.com` | `587` |
| cPanel genérico | `mail.aionmediadevelopers.com` | `465` |

---

## Probar en local

```bash
cd web-alfombra-rosa
npm install
npm run dev        # solo frontend (el envío usará el respaldo mailto)
```

Para probar la función SMTP localmente conviene usar el CLI de Supabase (`supabase start`
+ `supabase functions serve send-email`) con un archivo `.env` basado en `.env.example`.

---

## Alternativa: Netlify (Nodemailer)

El proyecto también puede desplegarse en Netlify (conectando el repo). En ese caso el frontend
usa `netlify/functions/send-email.js` (porque no hay `VITE_SUPABASE_URL`). Configura las mismas
5 variables en **Netlify → Environment variables** y haz **Deploy** (no sirve “Netlify Drop”,
hay que buildear). Ver `netlify.toml`.

---

## Cómo viaja el formulario
1. El usuario llena las 19 preguntas y pulsa **Enviar respuestas a AION**.
2. React hace `POST` al endpoint resuelto en `src/config.js` (`{ name, email, fields, botcheck }`).
3. La función (Supabase o Netlify) arma el correo (texto + HTML) y lo envía por SMTP.
4. Llega a `TO_EMAIL` con `Reply-To` al correo del cliente. El usuario ve **“✓ ¡Enviado!”**.
