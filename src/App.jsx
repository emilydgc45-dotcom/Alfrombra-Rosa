import { useState } from 'react'
import { CATEGORIES } from './questions.js'
import { SEND_ENDPOINT, SUPABASE_ANON } from './config.js'

const EMAIL = 'Marketing@aionmediadevelopers.com'
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent('Sesión inicial Alfombra Rosa')}`

const NAV = [
  ['#bienvenida', 'Bienvenida'],
  ['#como', 'Cómo funciona'],
  ['#enfoque', 'Enfoque'],
  ['#contenido', 'Contenido'],
  ['#datos', 'Base de datos'],
  ['#roles', 'Roles'],
  ['#alcance', 'Alcance'],
  ['#formulario', 'Formulario'],
  ['#proximo', 'Próximo paso'],
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [answers, setAnswers] = useState({})
  const [botcheck, setBotcheck] = useState('')
  const [status, setStatus] = useState({ state: 'idle', msg: '' })

  const setAnswer = (id, value) => setAnswers((a) => ({ ...a, [id]: value }))
  const closeMenu = () => setMenuOpen(false)

  const buildFields = () =>
    CATEGORIES.flatMap((c) =>
      c.items.map((it) => ({ q: it.text, a: (answers[it.id] || '').trim() || '(sin responder)' }))
    )

  const fallbackMailto = (fields) => {
    const body =
      'BRIEFING ALFOMBRA ROSA — Respuestas\n\n' +
      (name ? `Nombre: ${name}\n` : '') +
      (email ? `Correo: ${email}\n` : '') +
      '\n' +
      fields.map((f) => `${f.q}\n→ ${f.a}`).join('\n\n')
    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent('Briefing respondido — Alfombra Rosa')}` +
      `&body=${encodeURIComponent(body)}`
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const fields = buildFields()
    setStatus({ state: 'sending', msg: 'Enviando…' })
    try {
      const headers = { 'Content-Type': 'application/json' }
      // Si hay anon key de Supabase (modo Lovable), la enviamos para pasar el gateway.
      if (SUPABASE_ANON) {
        headers['Authorization'] = `Bearer ${SUPABASE_ANON}`
        headers['apikey'] = SUPABASE_ANON
      }
      const res = await fetch(SEND_ENDPOINT, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, email, fields, botcheck }),
      })
      const out = await res.json().catch(() => ({}))
      if (res.ok && out.success) {
        setStatus({ state: 'ok', msg: '✓ ¡Enviado! Recibimos tus respuestas. Gracias.' })
        setName(''); setEmail(''); setAnswers({})
      } else {
        throw new Error(out.message || `Error ${res.status}`)
      }
    } catch (err) {
      setStatus({
        state: 'error',
        msg: 'No se pudo enviar automáticamente. Abriendo tu correo como respaldo… (' + err.message + ')',
      })
      fallbackMailto(fields)
    }
  }

  return (
    <>
      {/* NAV */}
      <header className="nav">
        <div className="nav-inner">
          <a href="#bienvenida" onClick={closeMenu}>
            <img className="logo-color" src="/aion-color.png" alt="AION Media Developers" />
          </a>
          <nav className={`menu${menuOpen ? ' open' : ''}`}>
            {NAV.map(([href, label]) => (
              <a key={href} href={href} onClick={closeMenu}>{label}</a>
            ))}
          </nav>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <a className="cta" href={MAILTO}>Agendar sesión inicial</a>
            <button className="nav-toggle" aria-label="Menú" onClick={() => setMenuOpen((v) => !v)}>☰</button>
          </div>
        </div>
      </header>

      {/* HERO / BIENVENIDA */}
      <section className="hero" id="bienvenida">
        <div className="wrap">
          <img className="logo-white" src="/aion-white.png" alt="AION Media Developers" />
          <div><span className="eyebrow">Onboarding Oficial</span></div>
          <h1>Plan de Contenido <span className="hl">Alfombra Rosa</span></h1>
          <p className="sub">Estrategia de redes para rejuvenecer la marca y convertir alcance en visitas a tienda.</p>
          <div className="pill">📍 Cliente: <b>Alfombra Rosa · La Grita</b></div>
          <p className="intro">
            Este no es un consultorio de negocios genérico. Es un <b>sistema estandarizado de contenido y publicidad</b> diseñado
            por AION para tiendas de alquiler de vestidos: rejuvenecemos tu audiencia, posicionamos la marca como referencia
            regional y atraemos a tu público real —quinceañeras, graduandas y novias— hacia la experiencia de tienda. Plan de{' '}
            <b>3 meses, gratuito</b> (caso de portafolio); el cliente solo asume la inversión en publicidad.
          </p>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="alt">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">1</div>
            <div><h2>Cómo funciona el sistema</h2><p>Un embudo simple en 3 etapas: alcance → conversión → cierre.</p></div>
          </div>
          <div className="grid g3">
            <div className="card">
              <div className="step-n">1</div>
              <div className="tag">Top of Funnel</div>
              <h3>Alcance</h3>
              <p>Anuncios en Instagram y TikTok con Reels de alto impacto que llegan a jóvenes y a sus padres en La Grita y la región.</p>
              <ul><li>Reels con música en tendencia</li><li>Segmentación por edad y radio geográfico</li><li>Activación anticipada a cada temporada</li></ul>
            </div>
            <div className="card">
              <div className="step-n">2</div>
              <div className="tag">Middle of Funnel</div>
              <h3>Conversión</h3>
              <p>Perfil optimizado y contenido que genera deseo y confianza, dirigiendo a WhatsApp para agendar la prueba del vestido.</p>
              <ul><li>Instagram + TikTok modernizados</li><li>WhatsApp Business + catálogo</li><li>Testimonios reales en video</li></ul>
            </div>
            <div className="card">
              <div className="step-n">3</div>
              <div className="tag">Bottom of Funnel</div>
              <h3>Cierre</h3>
              <p>La experiencia de tienda hace el cierre (conversión altísima). Capturamos los datos para volver a venderles todo el año.</p>
              <ul><li>Base de datos de clientas</li><li>Seguimiento por WhatsApp</li><li>Marketing año-redondo (anticipar los 15)</li></ul>
            </div>
          </div>
        </div>
      </section>

      {/* ENFOQUE */}
      <section id="enfoque">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">2</div>
            <div><h2>Enfoque y propuesta de valor</h2><p>Un mensaje claro: vendemos una experiencia, no solo un vestido.</p></div>
          </div>
          <div className="quote">
            <h3>“Alfombra Rosa no vende un vestido — <span className="hl">vende una experiencia</span>.”</h3>
            <p>Atención excepcional, local impecable y la ilusión de sentirse princesa o estrella. Ese es el diferencial frente a la competencia, y el corazón de cada pieza de contenido.</p>
          </div>
          <div className="grid g3" style={{ marginTop: 20 }}>
            <div className="card"><div className="tag">Segmento 1</div><h3>Quinceañeras · «Sueño y Magia»</h3><p>Emoción y tendencias. Antes/después, transiciones y pasarela mostrando el movimiento del vestido.</p></div>
            <div className="card"><div className="tag">Segmento 2</div><h3>Graduaciones · «Sofisticada y Moderna»</h3><p>El logro como recompensa. Guías de estilo, tendencias de color y “cómo posar para las fotos de grado”.</p></div>
            <div className="card"><div className="tag">Segmento 3</div><h3>Bodas · «Paz Mental y Exclusividad»</h3><p>Tranquilidad y detalle. Proceso de prueba, telas, encajes y accesorios coordinados.</p></div>
          </div>
        </div>
      </section>

      {/* CONTENIDO */}
      <section id="contenido" className="alt">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">3</div>
            <div><h2>Producción de contenido</h2><p>AION se encarga de todo: estructura, guion, grabación, edición y publicación.</p></div>
          </div>
          <p className="lead">Trabajamos un sistema “una marca, un mensaje”: contenido pensado para enganchar a tu público real sin perder el aura elegante de Alfombra Rosa, sumando música en tendencia e innovación.</p>
          <div className="grid g3">
            <div className="card"><div className="step-n">1</div><h3>Estructura y guion</h3><p>Definimos el mensaje y el guion de cada pieza a partir del briefing.</p></div>
            <div className="card"><div className="step-n">2</div><h3>Grabación en tienda</h3><p>AION graba fotos y videos y lleva los implementos (cámara, luces, equipo).</p></div>
            <div className="card"><div className="step-n">3</div><h3>Edición profesional</h3><p>Post-producción con música en tendencia y ritmo para redes.</p></div>
            <div className="card"><div className="step-n">4</div><h3>Publicación</h3><p>Calendario y publicación en Instagram y TikTok.</p></div>
            <div className="card"><div className="step-n">5</div><h3>Protagonistas</h3><p>Yamileth frente a cámara; Victoria apoya con voz en off; clientas/modelos reales.</p></div>
            <div className="card"><div className="step-n">6</div><h3>Optimización</h3><p>Medimos desempeño y amplificamos lo que mejor funciona.</p></div>
          </div>
          <div className="chips">
            <span className="chip">8 Reels al mes (2/semana)</span>
            <span className="chip">12 Stories al mes (~3/semana)</span>
            <span className="chip">Formato vertical 9:16</span>
            <span className="chip">Instagram + TikTok</span>
            <span className="chip">Música en tendencia</span>
          </div>
        </div>
      </section>

      {/* BASE DE DATOS */}
      <section id="datos">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">4</div>
            <div><h2>Base de datos y WhatsApp</h2><p>El activo que convierte una venta de temporada en ventas todo el año.</p></div>
          </div>
          <div className="grid g3">
            <div className="card"><h3>WhatsApp Business</h3><p>Catálogo, mensaje de bienvenida y captura de quienes hoy escriben por estados.</p></div>
            <div className="card"><h3>Construcción de base de datos</h3><p>Nombre, teléfono, edad, <b>fecha de cumpleaños</b> y ubicación de cada clienta y prospecto.</p></div>
            <div className="card"><h3>Marketing año-redondo</h3><p>Anticipamos los 15 de cada niña y reactivamos en temporada baja (“hackear” la estacionalidad).</p></div>
          </div>
        </div>
      </section>

      {/* ROLES */}
      <section id="roles" className="alt">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">5</div>
            <div><h2>Roles y responsabilidades</h2><p>Quién hace qué para que el sistema funcione.</p></div>
          </div>
          <div className="cols">
            <div className="card listcard">
              <h3><span className="dot r"></span> AION Media</h3>
              <ul className="check do">
                <li>Estrategia y estructura del contenido</li>
                <li>Guiones de Reels y Stories</li>
                <li>Grabación de fotos y videos en tienda</li>
                <li>Llevar implementos (cámara, luces, equipo)</li>
                <li>Edición y post-producción</li>
                <li>Calendario y publicación (IG + TikTok)</li>
                <li>Configuración y gestión de campañas de ads</li>
              </ul>
            </div>
            <div className="card listcard">
              <h3><span className="dot g"></span> Alfombra Rosa</h3>
              <ul className="check do">
                <li>Disponibilidad de tienda, agenda y clientas/modelos</li>
                <li>Yamileth frente a cámara · Victoria voz en off</li>
                <li>Aprobación del contenido (Milagros / Yamileth)</li>
                <li>Manual de marca y datos de clientes</li>
                <li>Responder el briefing al 100%</li>
                <li>Inversión en publicidad (ads)</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ALCANCE */}
      <section id="alcance">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">6</div>
            <div><h2>Alcance del plan</h2><p>Qué incluye y qué no incluye este plan de portafolio de 3 meses.</p></div>
          </div>
          <div className="cols">
            <div className="card listcard">
              <h3><span className="dot g"></span> Incluye</h3>
              <ul className="check">
                <li>8 Reels + 12 Stories al mes (IG + TikTok)</li>
                <li>Apertura y optimización de TikTok</li>
                <li>Modernización del perfil de Instagram</li>
                <li>Grabación, edición y guiones</li>
                <li>WhatsApp Business + estructura de base de datos</li>
                <li>Configuración y gestión de campañas de ads</li>
                <li>Reporte de resultados</li>
              </ul>
            </div>
            <div className="card listcard">
              <h3><span className="dot x"></span> No incluye</h3>
              <ul className="check no">
                <li>Honorarios de agencia (plan gratuito de portafolio)</li>
                <li>La inversión publicitaria (la asume el cliente)</li>
                <li>Responsabilidad total de las ventas</li>
                <li>Producción fuera de la tienda no acordada</li>
                <li>Gestión de inventario o compra de vestidos</li>
              </ul>
            </div>
          </div>
          <div className="note">
            <b>Sobre la inversión en ads:</b> es necesaria para alcanzar los objetivos regionales, construir la base de datos y demostrar el ROI que permite escalar. Se activa con la anticipación correcta a cada temporada (nunca días antes) y el monto se acuerda con el cliente, ajustándose según resultados.
          </div>
        </div>
      </section>

      {/* FORMULARIO */}
      <section id="formulario" className="alt">
        <div className="wrap">
          <div className="sec-head">
            <div className="badge">7</div>
            <div><h2>Cuestionario estratégico</h2><p>19 preguntas para cerrar el briefing y arrancar la producción. ~15 minutos.</p></div>
          </div>
          <form onSubmit={onSubmit}>
            {/* Honeypot anti-spam */}
            <input
              type="text" className="hp" tabIndex={-1} autoComplete="off"
              name="botcheck" value={botcheck} onChange={(e) => setBotcheck(e.target.value)}
              aria-hidden="true"
            />

            <div className="contact-row">
              <div className="q">
                <label htmlFor="name">Tu nombre</label>
                <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre y apellido" />
              </div>
              <div className="q">
                <label htmlFor="email">Correo de contacto</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@ejemplo.com" />
              </div>
            </div>

            {CATEGORIES.map((cat) => {
              let n = CATEGORIES.slice(0, CATEGORIES.indexOf(cat)).reduce((s, c) => s + c.items.length, 0)
              return (
                <div className="qcat" key={cat.id}>
                  <h3>{cat.title}</h3>
                  {cat.items.map((it) => {
                    n += 1
                    return (
                      <div className="q" key={it.id}>
                        <label htmlFor={it.id}><span className="num">{n}.</span>{it.text}</label>
                        <textarea
                          id={it.id} value={answers[it.id] || ''}
                          onChange={(e) => setAnswer(it.id, e.target.value)}
                        />
                      </div>
                    )
                  })}
                </div>
              )
            })}

            <div className="form-actions">
              <button type="submit" className="cta" disabled={status.state === 'sending'}>
                {status.state === 'sending' ? 'Enviando…' : 'Enviar respuestas a AION'}
              </button>
              <button
                type="button" className="ghost"
                onClick={() => { setName(''); setEmail(''); setAnswers({}); setStatus({ state: 'idle', msg: '' }) }}
              >
                Limpiar
              </button>
              <span style={{ color: 'var(--muted)', fontSize: 13 }}>Las respuestas llegan directo a AION.</span>
            </div>
            {status.msg && <div className={`form-status ${status.state}`}>{status.msg}</div>}
          </form>
        </div>
      </section>

      {/* PRÓXIMO PASO */}
      <section id="proximo" className="next">
        <div className="wrap">
          <h2>Próximo paso</h2>
          <p className="lead" style={{ margin: '0 auto 18px' }}>Completa el cuestionario y agenda la sesión inicial. La semana entrante arrancamos producción.</p>
          <div className="cols" style={{ maxWidth: 760, margin: '0 auto 22px', textAlign: 'left' }}>
            <div className="card listcard">
              <h3><span className="dot r"></span> Checklist para arrancar</h3>
              <ul className="check">
                <li>Briefing respondido al 100%</li>
                <li>Acceso a Instagram + creación de TikTok</li>
                <li>Manual de marca y base de datos compartidos</li>
                <li>Definición del monto de inversión en ads</li>
              </ul>
            </div>
            <div className="card listcard">
              <h3><span className="dot g"></span> Lo que sigue</h3>
              <ul className="check">
                <li>Sesión inicial con AION</li>
                <li>Primera grabación en tienda</li>
                <li>Calendario del primer mes</li>
                <li>Publicación de las primeras piezas</li>
              </ul>
            </div>
          </div>
          <a className="cta" href={MAILTO}>Agendar sesión inicial</a>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <img className="logo-white" src="/aion-white.png" alt="AION Media Developers" />
          <p>
            Onboarding Alfombra Rosa · <a href={`mailto:${EMAIL}`}>{EMAIL}</a><br />
            <a href="https://aionmarketing.us/">aionmarketing.us</a>
          </p>
        </div>
      </footer>
    </>
  )
}
