# Almacén de práctica

Práctica para ensayar una compra en el negocio del barrio, con calma, antes de hacerla en la vida real. Pensado para niños y niñas con mutismo selectivo: el terapeuta adapta una **ficha** para cada caso (el negocio real, sus productos, sus frases, sus desafíos) y la comparte con la familia.

- **Jugar:** https://rodrigojarag.github.io/Almacen-practica/
- **Pruebas de Don Luis:** https://rodrigojarag.github.io/Almacen-practica/pruebas.html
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
