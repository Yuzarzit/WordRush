# WORDRUSH // HYPERLEX 1.0 — Documentación completa

Archivo pensado para dos usos: **(1)** pegárselo a otra IA en otro chat para seguir mejorando el juego, **(2)** consultarlo tú mismo para modificar el código.

## 1. Qué es
Arena de palabras para navegador. Escribes palabras válidas (3+ letras) contra el reloj, las largas puntúan muchísimo, encadenas combos y compites contra rivales simulados. Es la evolución de la **0.4 Alpha «Lexicon Overdrive»** (juego de terminal en Python con servidor TCP).

- Funciona en **Windows, Mac, Linux, Android, iPhone y ChromeOS** desde el navegador, instalable como app (PWA) y **sin conexión**.
- **Coste de servidores: 0.** No hay servidor ni base de datos; todo corre en el dispositivo del jugador. Se publica como web estática gratuita.
- Idiomas de palabras: EN / ES / MIX. Interfaz: español o inglés (automático, se cambia en el menú).
- Diccionarios (los mismos de la 0.4): 157.217 palabras inglesas y 3.001 españolas.

## 2. Reglas y puntuación
- 10 rondas × 20 s, pausa de 5 s entre rondas. Tú + 3 rivales (bots).
- Puntos de una palabra = **letras²**. Combo: +5 por cada palabra válida seguida (máx. +25). Un error, una palabra repetida o una nueva ronda reinicia el combo.
- Cada palabra puntúa **una sola vez por partida**, también frente a los rivales (ellos escriben a la vez y pueden «robártela»). Las palabras de los rivales se ven al acabar la ronda.
- Acentos no importan («canción» = «cancion»); la ñ sí.
- **Giros por ronda** (la ronda 1 siempre es normal): *Letra bonus* (las palabras con esa letra ×2), *Largas* (7+ letras ×1,5), *Frenesí* (el combo da el doble).
- **Reto diario**: misma semilla para todo el mundo (por idioma y fecha UTC): mismos giros y mismos rivales. Cuenta para la racha 🔥 solo la primera vez cada día. Se comparte el resultado con emojis.
- **Progreso (guardado en el propio dispositivo)**: XP y nivel, rating tipo Elo contra los rivales, récords, 7 logros, top 10 de partidas, nombre editable.
- **Práctica**: sin rivales, sin rating ni XP.

## 3. Mapa de archivos
| Archivo | Para qué sirve |
|---|---|
| `index.html` | Página base: carga los scripts en orden. |
| `css/style.css` | Todo el aspecto (colores en `:root` arriba del todo). |
| `js/config.js` | **Ajustes y textos**: nº de rondas, segundos, combos, rivales, textos ES/EN, frases HYPE. |
| `js/words.js` | Normalización, validación y elección de palabras de los rivales. |
| `js/game.js` | **Reglas del juego**: rondas, giros, puntuación, rivales, rating. No toca la pantalla. |
| `js/store.js` | Guardado en el dispositivo, XP/niveles, logros, racha diaria. |
| `js/audio.js` | Sonidos sintetizados y vibración. |
| `js/ui.js` | Pantallas (menú, partida, resumen, perfil), efectos y botones. |
| `js/main.js` | Arranque y modo instalable. |
| `sw.js`, `manifest.webmanifest` | Modo sin conexión e instalación como app. |
| `data/dict-en.js`, `data/dict-es.js` | **Generados** por `tools/build.py`. No editar a mano. |
| `tools/build.py` | Regenera diccionarios, iconos y `dist/WordRush-archivo-unico.html`. |
| `tools/dictionaries/*.txt` | Listas de palabras originales (una por línea). |
| `licenses/` | Licencias de los diccionarios (SCOWL y CMUdict). **Deben acompañar al juego.** |
| `dist/WordRush-archivo-unico.html` | Todo el juego en un solo archivo: se abre con doble clic y se puede mandar por WhatsApp. |

Los scripts son clásicos (sin módulos) a propósito: así el juego también abre con doble clic desde el disco.

## 4. Cómo cambiar cosas (recetas)
- **Duración/rondas/rivales/combos**: `js/config.js`, bloque `CFG`.
- **Textos y frases**: `js/config.js`, bloques `T` y `HYPE`.
- **Nuevo giro de ronda**: añade su id en `MUTATORS` (`config.js`), sus textos en `T.es.mut` y `T.en.mut`, y su efecto en `M.award` (`game.js`).
- **Más o menos listos los rivales**: `skill` y `gap` en `M.startRound` / `create` (`game.js`).
- **Colores**: variables `--cy`, `--pk`, etc. en `css/style.css`.
- **Más palabras**: pon un `.txt` en `tools/dictionaries/`, añádelo a `SOURCES` en `tools/build.py` y ejecuta `python tools/build.py`.
- Tras cambiar archivos del juego y volver a publicar, abre la web dos veces (la primera recibe la actualización en segundo plano).

## 5. Publicar gratis (GitHub Pages, sin comandos)
1. Descomprime el ZIP. Crea una cuenta gratuita en github.com.
2. Arriba a la derecha: **+ → New repository**. Nombre, por ejemplo, `wordrush`. Márcalo **Public** → **Create repository**.
3. Pulsa **uploading an existing file**. Abre la carpeta descomprimida, **selecciona todo su contenido** (Ctrl+A; que `index.html` quede en la raíz, no dentro de otra carpeta) y arrástralo a la página. Espera a que suba y pulsa **Commit changes**.
4. **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/(root)** → **Save**.
5. En 1–2 minutos la web queda en `https://TU-USUARIO.github.io/wordrush/`. Ese enlace es el que compartes.
6. Para actualizar: en el repositorio, **Add file → Upload files** con los archivos nuevos (sustituyen a los viejos).

Límites de GitHub Pages (consultados en su documentación): gratis en repositorios públicos con cuenta Free, sitio de hasta 1 GB y límite blando de 100 GB de transferencia al mes. El juego pesa ~1,6 MB la primera vez y después queda guardado en el dispositivo, así que caben decenas de miles de visitas nuevas al mes. No uses la página para cobrar ni vender nada. Alternativas gratuitas equivalentes: Cloudflare Pages o Netlify (revisa sus condiciones actuales).

## 6. Contexto del chat y decisiones
- El usuario subió `WORDRUSH_HYPERLEX_0_4_ALPHA_LEXICON_OVERDRIVE.zip` (Python: `server.py` TCP + `client.py` de terminal, SQLite, 157.217 palabras EN y 3.001 ES) y pidió: **versión definitiva, multiplataforma, publicable sin pagar servidores, 1000 veces mejor y adictiva**.
- El usuario **no sabe programar**: necesita pasos de copiar y pegar / clics, sin jerga. Su PC es Windows 10 modesto.
- **Decisión clave**: pasar de terminal+servidor a **web estática (PWA)**, porque un servidor para humanos online cuesta dinero o mantenimiento. El multijugador en línea se sustituye por **rivales simulados en tiempo real** (que roban palabras como en el original) + **reto diario compartible**, que da la sensación social sin servidor.
- Se conserva de la 0.4: formato 10×20 s, puntuación letras² + combo, palabra única por partida, EN/ES/MIX, diccionarios y licencias.
- Se añade: rivales con nivel adaptado al rating, giros por ronda, reto diario y racha, XP/niveles/rating/logros, efectos HYPE (partículas, destellos, sonido, vibración), instalación como app, modo sin conexión, versión de un solo archivo, interfaz táctil, textos ES/EN.
- Probado: simulación de 10 rondas del motor y recorrido completo de la interfaz en un navegador sin pantalla (menú → partida → resumen → final → práctica) sin errores. **No** se probó en móviles reales: conviene hacerlo tras publicar.

## 7. Pendiente / siguientes mejoras
1. **Diccionario español grande** (ahora solo 3.001 palabras; es la mayor debilidad). Opción: RLA-ES expandiendo las reglas `.aff` de Hunspell; revisar su licencia múltiple antes de redistribuir.
2. Multijugador humano gratis (WebRTC entre jugadores, sin servidor propio) y salas por código.
3. Más giros, logros, temporadas, modo supervivencia, estadísticas por letra, tabla global (requeriría un servicio externo gratuito).
4. Animaciones/arte propio, más sonidos, tema claro, accesibilidad (alto contraste).
5. Ajuste fino de la dificultad de los rivales con datos de partidas reales.

## 8. Prompt para continuar en otro chat de IA
> Te paso la documentación y el código de mi juego WORDRUSH HYPERLEX 1.0 (web estática, JavaScript sin módulos, PWA, sin servidor). No sé programar: dame los cambios completos archivo por archivo y los pasos como clics o comandos para copiar y pegar, sin jerga. Mantén el código ordenado y comentado en español, y entrégame al final la documentación actualizada. Quiero mejorar: [escribe aquí lo que quieres].
