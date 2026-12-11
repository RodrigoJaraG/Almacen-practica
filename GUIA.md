# Guía de instalación: Almacén de práctica con IA y voz propias

Al terminar tendrás:

- **El juego** en una dirección propia, por ejemplo `https://tu-usuario.github.io/almacen-practica/`.
- **Don Luis con IA y la misma voz chilena** para cualquier persona que tenga el código de acceso.
- **Micrófono y grabación de audio** en Chrome (Android y computador).

Tiempo estimado: 45 a 60 minutos la primera vez.

```
Celular ──► Juego (GitHub Pages) ──► Intermediario (Cloudflare Worker) ──┬──► IA de Claude (Anthropic)
                                                                         └──► Voz chilena (Azure)
```

Las claves secretas **solo** se guardan en Cloudflare. Nunca las pegues en el juego, en GitHub ni en un chat.

---

## Paso 1. Clave de la IA (Anthropic)

1. Entra a **console.anthropic.com** y crea una cuenta. Es distinta de la de claude.ai.
2. Ve a **Billing**, agrega un medio de pago y carga un monto pequeño de crédito.
3. **Pon un límite de gasto mensual** (en *Limits* o *Billing*), para que nunca se gaste más de lo que decidas.
4. Ve a **API Keys**, toca **Create Key** y ponle de nombre `almacen-practica`.
5. Copia la clave (empieza con `sk-ant-`) y guárdala en un lugar seguro: **se muestra una sola vez**.

> El intermediario usa el modelo `claude-opus-5-5`. Si quieres que sea más barato y responda más rápido, en el paso 3 agrega la variable `MODEL` con el valor `claude-haiku-5-5`.

## Paso 2. Clave de la voz (Azure)

1. Entra a **portal.azure.com** y crea una cuenta. Pide tarjeta, pero el servicio de voz tiene un nivel gratuito mensual; revisa las condiciones vigentes.
2. Arriba, busca **"Speech services"** (Servicios de voz) y toca **Crear**.
3. Completa:
   - **Grupo de recursos:** crea uno llamado `almacen`.
   - **Región:** `East US`, o la más cercana que ofrezca.
   - **Nombre:** `almacen-voz`.
   - **Plan de tarifa:** **Free F0**, si aparece.
4. Cuando termine, abre el recurso y ve a **Claves y punto de conexión**.
5. Copia la **Clave 1** y anota la **Ubicación/Región**, por ejemplo `eastus`.

> **Voces chilenas:** el juego usa `es-CL-LorenzoNeural` (hombre). También existe `es-CL-CatalinaNeural` (mujer). Puedes escucharlas en **Speech Studio, galería de voces**, filtrando por "Español (Chile)". El juego usa la voz de hombre o de mujer según lo que se elija en la ficha (quien atiende). Para cambiarlas, usa las variables opcionales `VOICE` (hombre) y `VOICE_F` (mujer) en el paso 3.

## Paso 3. El intermediario (Cloudflare Worker)

1. Entra a **dash.cloudflare.com** y crea una cuenta gratuita.
2. Ve a **Workers & Pages**, toca **Create**, luego **Create Worker**. Ponle de nombre `almacen-practica` y toca **Deploy**.
3. Toca **Edit code**, borra todo el contenido y pega el archivo **`worker/worker.js`** completo. Toca **Deploy**.
4. Vuelve al Worker y entra en **Settings**, luego **Variables and Secrets**, luego **Add**. Agrega estas variables:

| Nombre | Tipo | Valor |
|---|---|---|
| `ANTHROPIC_API_KEY` | **Secret** | la clave del paso 1 |
| `AZURE_SPEECH_KEY` | **Secret** | la Clave 1 del paso 2 |
| `ACCESS_CODE` | **Secret** | un código que inventes, por ejemplo `almacen-luis-2026` |
| `AZURE_SPEECH_REGION` | Text | la región del paso 2, por ejemplo `eastus` |
| `ALLOWED_ORIGIN` | Text | `https://TU-USUARIO.github.io` (sin barra al final; lo confirmas en el paso 4) |

5. Toca **Deploy** o **Save** para aplicar los cambios.
6. Copia la dirección del Worker. Aparece arriba y se ve así: `https://almacen-practica.TU-CUENTA.workers.dev`.

## Paso 4. El juego (GitHub Pages)

1. Entra a **github.com** y crea una cuenta gratuita. Tu nombre de usuario será parte de la dirección del juego.
2. Toca **New repository**:
   - **Nombre:** `almacen-practica`
   - **Público:** GitHub Pages gratuito lo requiere. El juego no tiene datos privados ni claves.
   - Toca **Create repository**.
3. Toca **uploading an existing file** y sube **`index.html`** y **`config.js`**. Luego toca **Commit changes**.
4. Abre **`config.js`** en GitHub, toca el lápiz para editar y pega la dirección del Worker del paso 3:
   ```js
   window.ALMACEN = { servidor: 'https://almacen-practica.TU-CUENTA.workers.dev' };
   ```
   Luego toca **Commit changes**.
5. Ve a **Settings**, luego **Pages**. En *Source* elige **Deploy from a branch**, en *Branch* elige **main** con la carpeta **/(root)**, y toca **Save**.
6. Espera 1 o 2 minutos. La dirección aparece arriba en la misma página: `https://TU-USUARIO.github.io/almacen-practica/`.
7. Revisa que `ALLOWED_ORIGIN` en Cloudflare sea exactamente `https://TU-USUARIO.github.io`.

## Paso 5. Primera prueba

1. Abre la dirección del juego en **Chrome**.
2. Entra como **Adulto o terapeuta** → **Abrir la ficha** (o mantén presionado el engranaje 2 segundos).
3. En **7. IA, voz y grabación**, escribe el **código de acceso** (el `ACCESS_CODE` del paso 3) y toca **Probar conexión**. Debe decir: *Conectado. IA: sí. Voz: sí.*
4. Toca **Guardar y cerrar**, entra al almacén y conversa con Don Luis.
5. Para la grabación de audio, activa en la ficha **Grabar audio de la práctica** (funciona desde el nivel 3).

**Para instalarlo en el celular como app:** abre el juego en Chrome, toca el menú ⋮ y elige **Agregar a pantalla de inicio**.

## Paso 6. Compartir

Envía a la familia o al terapeuta **la dirección del juego y el código de acceso**. Cada persona escribe el código una vez en su panel para adultos y queda guardado en su celular.

- **Si el código se filtra**, cámbialo en Cloudflare (`ACCESS_CODE`) y avisa a quienes deban seguir usándolo.
- **Cada celular guarda su propio registro de prácticas.** Para revisarlo en terapia, usa **Copiar registro** en la ficha, o pide a la familia que comparta la ficha con el registro incluido.

## Paso 7. Adaptar el juego a cada niño o niña (fichas)

Cada niño o niña tiene una **ficha**. En un mismo celular puede haber varias (por ejemplo, una por paciente). La ficha se abre como **Adulto o terapeuta** → **Abrir la ficha**, y tiene estas secciones:

1. **Niño o niña y nivel:** nombre de la ficha (iniciales o apodo), niño o niña, edad y nivel.
2. **El negocio real:** nombre del negocio, quien atiende (hombre o mujer, con su voz), cómo le dice al niño ("mijo", "vecino"…), su primera frase y fotos de la fachada, del interior y de quien atiende (solo con permiso).
3. **Productos y precios:** los que de verdad vende ese negocio, con su forma de pedirlos, otras palabras para reconocerlos, dibujo, emoji o foto.
4. **Frases del niño o niña:** con sus propias palabras. `{p}` se cambia por el producto.
5. **Cómo es la visita:** quién saluda primero (para practicar iniciar), encargo fijo o al azar, cuánto espera el vendedor antes de ofrecer ayuda, si se practica el pago y cuánta plata lleva.
6. **Imprevistos:** desde qué nivel, preguntas como "¿Quieres bolsita?" con sus respuestas, y que a veces se haya acabado lo que pide.
7. **IA, voz y grabación.**
8. **Registro de prácticas.**
9. **Compartir la ficha:** genera un archivo que se envía por WhatsApp o correo. La familia lo abre con **Importar ficha** y practica en casa con la misma configuración. El código de acceso no va en el archivo.

La IA nunca recibe el nombre de la ficha ni las fotos; solo sabe si es niño o niña, su edad, el negocio y los productos.

---

## Costos y seguridad

- **GitHub Pages y Cloudflare Workers:** gratis para este uso.
- **IA y voz:** se pagan por uso. Una llamada de práctica tiene unas 4 respuestas cortas de IA y unas 6 frases de voz. Revisa los precios vigentes de Anthropic y Azure, y mantén el **límite de gasto** del paso 1.
- **Protección de las claves:** quedan solo en Cloudflare. El intermediario responde únicamente a tu juego (`ALLOWED_ORIGIN`) y a quien tenga el código (`ACCESS_CODE`).
- **Reglas fijas de Don Luis:** el intermediario solo acepta conversaciones del almacén, y sus reglas (no presionar, no corregir, no pedir datos personales) están en el servidor. Nadie puede cambiarlas desde la página.

## Privacidad

- Lo que el niño dice o escribe se envía al intermediario y desde ahí a Anthropic (respuesta de Don Luis). Las frases de Don Luis se envían a Azure para convertirlas en voz.
- El intermediario **no guarda nada**.
- El registro de prácticas y las grabaciones de audio quedan **solo en el celular**. Las grabaciones se borran al cerrar el repaso.
- Conviene informar esto a la familia y al terapeuta.

## Si algo falla

| Síntoma | Causa probable | Solución |
|---|---|---|
| "Código incorrecto" | El código no coincide | Revisa `ACCESS_CODE` en Cloudflare y en el panel |
| "Origen no permitido" | `ALLOWED_ORIGIN` mal escrito | Debe ser `https://TU-USUARIO.github.io`, sin `/almacen-practica` y sin barra final |
| "IA: falta clave" o error "IA 401" | Clave de Anthropic mala o sin crédito | Revisa el secreto `ANTHROPIC_API_KEY` y el saldo en Billing |
| "Voz: falta clave" o Don Luis suena con otra voz | Clave o región de Azure | Revisa `AZURE_SPEECH_KEY` y `AZURE_SPEECH_REGION`. Mientras no funcione, el juego usa la voz del celular |
| No aparece el botón del micrófono | El navegador no tiene reconocimiento de voz | Usa Chrome en Android o computador; mientras, sirven las frases y el teclado |
| Los cambios no se ven | Caché del navegador | Recarga la página. GitHub Pages tarda 1 o 2 minutos en actualizarse |
