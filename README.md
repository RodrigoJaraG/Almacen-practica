# Almacén de práctica

Videollamada de práctica con Don Luis, el almacenero del barrio, para ensayar una compra con calma antes de hacerla en la vida real.

- **Jugar:** https://rodrigojarag.github.io/almacen-practica/
- **Pruebas de Don Luis:** https://rodrigojarag.github.io/almacen-practica/pruebas.html
- **Instalación (IA y voz propias):** ver [GUIA.md](GUIA.md)

## Archivos
| Archivo | Qué es |
|---|---|
| `index.html` | El juego |
| `config.js` | Dirección del intermediario (no lleva claves) |
| `worker/worker.js` | Intermediario para Cloudflare Workers: guarda las claves y da la IA y la voz |
| `pruebas.html` | Lista de casos para revisar las respuestas de Don Luis |
| `GUIA.md` | Paso a paso para configurar todo |

Las claves secretas se guardan solo en Cloudflare, nunca en este repositorio.
