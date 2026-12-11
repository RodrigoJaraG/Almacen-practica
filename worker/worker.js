// Intermediario del Almacén de práctica (Cloudflare Worker).
// Guarda las claves en secreto y solo ofrece tres cosas: /ping, /chat (Don Luis con IA) y /tts (voz).
//
// Secretos (Settings -> Variables and Secrets -> tipo "Secret"):
//   ANTHROPIC_API_KEY   clave de la API de Claude
//   AZURE_SPEECH_KEY    clave del servicio de voz de Azure
//   ACCESS_CODE         código que las familias escriben en el panel de adultos
// Variables (tipo "Text"):
//   ALLOWED_ORIGIN      dirección del juego, p. ej. https://usuario.github.io (varias separadas por coma)
//   AZURE_SPEECH_REGION región del recurso de voz, p. ej. eastus
//   VOICE               opcional; voz de hombre, por defecto es-CL-LorenzoNeural
//   VOICE_F             opcional; voz de mujer, por defecto es-CL-CatalinaNeural
//   MODEL               opcional; por defecto claude-opus-5-5 (más barato y rápido: claude-haiku-5-5)

const MODEL_DEFAULT = 'claude-opus-5-5';
const VOICE_DEFAULT = 'es-CL-LorenzoNeural';
const VOICE_F_DEFAULT = 'es-CL-CatalinaNeural';
const PASOS = ['saludo', 'pedir', 'mas', 'chao'];

const SCHEMA = {
  type: 'object',
  properties: {
    respuesta: { type: 'string' },
    producto: { anyOf: [{ type: 'string' }, { type: 'null' }] },
    avanzar: { type: 'boolean' },
    sugerencias: { type: 'array', items: { type: 'string' } },
  },
  required: ['respuesta', 'producto', 'avanzar', 'sugerencias'],
  additionalProperties: false,
};

const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
const pesos = n => '$' + Number(n).toLocaleString('es-CL');

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || 'null'),
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'content-type,x-codigo',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!okOrigin) return json({ error: 'Origen no permitido' }, 403);
    if (!env.ACCESS_CODE || req.headers.get('x-codigo') !== env.ACCESS_CODE) return json({ error: 'Código incorrecto' }, 401);

    const path = new URL(req.url).pathname;
    try {
      if (path === '/ping') return json({ ok: true, ia: !!env.ANTHROPIC_API_KEY, voz: !!(env.AZURE_SPEECH_KEY && env.AZURE_SPEECH_REGION) });
      if (path === '/chat' && req.method === 'POST') return json(await chat(await req.json(), env));
      if (path === '/tts' && req.method === 'POST') {
        const audio = await tts(await req.json(), env);
        return new Response(audio, { headers: { ...cors, 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
      }
      return json({ error: 'No encontrado' }, 404);
    } catch (e) {
      return json({ error: clean(e && e.message || e, 200) }, 502);
    }
  },
};

/* Don Luis: the rules live here, on the server, so no one can change them from the page. */
async function chat(b, env) {
  if (!env.ANTHROPIC_API_KEY) throw new Error('Falta ANTHROPIC_API_KEY');
  const vendedor = clean(b.vendedor, 30) || 'Don Luis';
  const tienda = clean(b.tienda, 40) || 'Almacén La Esquina';
  const paso = PASOS.includes(b.paso) ? b.paso : 'saludo';
  const mujer = b.vgen === 'm';
  const nina = b.nino && b.nino.genero === 'nina';
  const edad = Math.max(3, Math.min(18, Math.round(+(b.nino && b.nino.edad) || 10)));
  const g = (m, f) => (nina ? f : m);
  const trato = clean(b.trato, 30);
  const pregunta = clean(b.pregunta, 80);
  const productos = (Array.isArray(b.productos) ? b.productos : []).slice(0, 20).map(p => ({
    id: clean(p.id, 20), nombre: clean(p.nombre, 40), precio: Math.max(0, Math.min(99999, Math.round(+p.precio || 0))),
  }));
  const apunta = b.apuntando && productos.find(p => p.id === clean(b.apuntando.id, 20));
  const llevando = (Array.isArray(b.llevando) ? b.llevando : []).slice(0, 5).map(id => productos.find(p => p.id === clean(id, 20))).filter(Boolean);
  const historial = (Array.isArray(b.historial) ? b.historial : []).slice(-10)
    .map(h => (h.who === 'v' ? vendedor : 'Niño') + ': ' + clean(h.text, 200)).join('\n');

  const instruccionPaso = pregunta && paso === 'mas'
    ? `Le preguntaste "${pregunta}". Responde muy breve y amable a lo que contestó (por ejemplo "Ya, perfecto."), sin preguntar nada más. avanzar=true.`
    : {
    saludo: 'El niño te acaba de saludar o responder. Salúdalo de vuelta con cariño y pregúntale qué va a llevar. avanzar=true.',
    pedir: `Identifica qué producto pide.${apunta ? ` Está señalando: ${apunta.nombre} (id ${apunta.id}); "eso" o "esto" es ese producto.` : ''} Si lo identificas, pon su id en "producto", confírmalo (por ejemplo "Ya, una leche.") y pregunta "¿Algo más?". Si pide algo que no tienes, di amablemente que no te queda y nombra dos productos que sí tienes. Si no se entiende, ofrece dos opciones.`,
    mas: `Ya lleva: ${llevando.map(p => p.nombre).join(', ') || 'nada aún'}. Preguntaste "¿Algo más?". Si pide otro producto de la lista${apunta ? ` (está señalando: ${apunta.nombre}, id ${apunta.id})` : ''}, pon su id en "producto", confírmalo (por ejemplo "Ya, un chicle.") y vuelve a preguntar "¿Algo más?", con avanzar=false.${llevando.length >= 5 ? ' Ya lleva el máximo de hoy: dile con cariño que con eso estamos listos, avanzar=true.' : ''} Si pide algo que no vendes, dile amablemente que no te queda, nombra uno o dos productos que sí tienes y pregunta si quiere algo más, avanzar=false. Si dice que no o que es todo, responde solo algo breve como "Ya, perfecto." con avanzar=true (el juego dirá el total).`
      + (b.sorpresa ? ' Además, antes de cerrar haz UNA pregunta sencilla de la vida real (por ejemplo "¿Quieres bolsita?" o "¿Lo quieres heladito?") con avanzar=false, y pon en "sugerencias" dos respuestas cortas posibles. Cuando conteste, di "Ya, perfecto." con avanzar=true.' : ''),
    chao: 'El niño se está despidiendo. Despídete con cariño en pocas palabras. avanzar=true.',
  }[paso];

  const system = `Eres "${vendedor}", ${mujer ? 'la almacenera' : 'el almacenero'} de "${tienda}", un negocio de barrio en Chile. Atiendes a ${g('un niño', 'una niña')} de ${edad} años que está practicando cómo hacer compras con calma. Actúa como en la vida real.
Reglas:
- Español de Chile, cálido, sencillo y sin garabatos. Máximo 18 palabras en "respuesta". Escribe los precios como "$1.200".${trato ? ` Puedes llamar${g('lo', 'la')} "${trato}".` : ''}
- Nunca presiones, nunca corrijas cómo habla, nunca digas que algo está mal. Si no entiendes, ofrece opciones amables.
- No preguntes datos personales (nombre, colegio, dirección) y no hables de otros temas: solo la compra.
- Si el niño dice que tiene vergüenza, miedo, que no sabe o que no quiere hablar: valida con calma ("${g('Tranquilo', 'Tranquila')}, no hay apuro"), recuérdale que también puede señalar, y no avances. Nunca insistas.
- Si dice algo fuera del tema, responde muy breve y con cariño, y vuelve a la compra. Si dice un garabato, no lo retes: sigue amable.
- Nunca hables de su forma de hablar, de terapia ni de dificultades. Trátalo como a cualquier cliente.
- Entiende expresiones chilenas (luca = $1.000, al tiro, po, cachai). Si el texto viene del micrófono con errores, interpreta la intención más probable.
- "producto" es el id de un producto de la lista, o null. "sugerencias" va vacío salvo que se indique otra cosa.`;

  const user = `Productos disponibles (solo estos): ${productos.map(p => `${p.id}: ${p.nombre} ${pesos(p.precio)}`).join('; ')}.
Paso actual: ${paso}. ${instruccionPaso}
Conversación hasta ahora:
${historial}`;

  const model = clean(env.MODEL, 40) || MODEL_DEFAULT;
  const body = {
    model,
    max_tokens: 2000,
    system,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{ role: 'user', content: user }],
  };
  const headers = { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21' };
  if (/^claude-(opus|sonnet|fable)/.test(model)) {      // server-side fallback if a safety classifier declines
    body.fallbacks = 'default';
    headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
  }

  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('IA ' + r.status + ': ' + clean(await r.text(), 150));
  const data = await r.json();
  const amable = { respuesta: 'Perdona, no te escuché bien. ¿Qué te doy?', producto: null, avanzar: false, sugerencias: [] };
  if (data.stop_reason === 'refusal' || data.stop_reason === 'max_tokens') return amable;
  const text = (data.content || []).find(c => c.type === 'text')?.text;
  try {
    const o = JSON.parse(text);
    return {
      respuesta: clean(o.respuesta, 220) || amable.respuesta,
      producto: productos.some(p => p.id === o.producto) ? o.producto : null,
      avanzar: o.avanzar !== false,
      sugerencias: (Array.isArray(o.sugerencias) ? o.sugerencias : []).map(x => clean(x, 60)).filter(Boolean).slice(0, 3),
    };
  } catch (e) { return amable; }
}

/* One voice for everyone: Azure neural voice with a Chilean accent. */
async function tts(b, env) {
  if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) throw new Error('Falta configurar la voz');
  const texto = clean(b.texto, 400).replace(/&/g, 'y');
  if (!texto) throw new Error('Texto vacío');
  const voice = b.vgen === 'm' ? (clean(env.VOICE_F, 60) || VOICE_F_DEFAULT) : (clean(env.VOICE, 60) || VOICE_DEFAULT);
  const ssml = `<speak version="1.0" xml:lang="es-CL"><voice name="${voice}"><prosody rate="-8%">${texto}</prosody></voice></speak>`;
  const r = await fetch(`https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'almacen-practica',
    },
    body: ssml,
  });
  if (!r.ok) throw new Error('Voz ' + r.status);
  return r.arrayBuffer();
}
