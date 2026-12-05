# Issues v1

Cada issue va en su propia rama y su propio PR. Mateo prueba y hace merge. Quien escribe un PR no lo revisa: lo de Codex lo revisa Gemini y lo de Gemini lo revisa Codex. Claude hace la revisión final el jueves.

## Prompt para darle un issue a un agente

```
Lee AGENTS.md y docs/SPEC.md. Si el issue es visual, lee también docs/DISENO.md.
Implementa el issue #N de docs/ISSUES.md.
Trabaja en la rama issue-N-<tema> y toca solo los archivos que nombra el issue.
Al terminar, abre un PR con qué cambió, cómo probarlo y qué criterios cumple.
Si es visual, agrega capturas a 360 px.
Si algo de la spec no está claro, pregúntame antes de inventar.
```

## Prompt para pedir una revisión

```
Revisa este PR siguiendo la sección "Para el agente revisor" de AGENTS.md
y los criterios del issue #N de docs/ISSUES.md.
Reporta solo problemas concretos, con archivo y línea.
```

## Resumen

| # | Tarea | Escribe | Revisa | Archivos | Depende de |
|---|---|---|---|---|---|
| 1 | Repo base | Mateo | | todo | |
| 2 | Crear el Sheet con `setup()` | Codex | Gemini | `apps-script/Code.gs` | 1 |
| 3 | GET: entregar contenido | Codex | Gemini | `Code.gs`, `tests/` | 2 |
| 4 | POST: calificar y guardar | Codex | Gemini | `Code.gs`, `tests/` | 3 |
| 5 | Base visual | Gemini | Codex | `index.html`, `componentes.html`, `css/`, `js/config.js` | 1 |
| 6 | API, modo demo y Entrada | Gemini | Codex | `js/api.js`, `js/demo-data.js`, `js/app.js` | 5 |
| 7 | Pantalla de Información | Gemini | Codex | `js/app.js`, `css/` | 6 |
| 8 | Pantalla de Examen | Gemini | Codex | `js/app.js`, `css/` | 7 |
| 9 | Pantalla de Resultado | Gemini | Codex | `js/app.js`, `css/` | 8 |
| 10 | Conectar con el backend real | Claude Code | Mateo | `js/config.js`, `README.md` | 4, 9 |
| 11 | Revisión visual y accesibilidad | Claude | Mateo | `css/`, `js/app.js` | 10 |
| 12 | Cargar el contenido real | Gemini (chat) + Mateo | JLez | el Sheet | info de JLez |
| 13 | Entrega a JLez | Mateo | | `README.md` | 10, 11, 12 |

El backend (2 a 4) y el frontend (5 a 9) van en paralelo porque no comparten archivos.

---

## 1. Repo base (Mateo)

- Crear el repo público `entrenamiento-ventas` con `AGENTS.md`, `CLAUDE.md`, `docs/` y un `README.md` de una línea.
- Activar GitHub Pages desde la rama `main`.
- Crear un Sheet de prueba vacío en tu cuenta.

**Listo cuando:** el repo existe y GitHub Pages sirve el `README`.

## 2. Crear el Sheet con `setup()` (Codex)

- `setup()` crea las pestañas que falten (Config, Contenido, Planes, Equipos, Preguntas, Resultados, Detalle, Resumen) con los encabezados exactos de la spec, y congela la fila 1.
- Si una pestaña ya existe, no la toca. Se puede correr dos veces sin duplicar nada.
- En las pestañas nuevas pone datos de ejemplo inventados: Config completa, 6 bloques de contenido en 2 secciones, 4 planes (2 móviles y 2 de internet, uno destacado), 2 equipos y 8 preguntas.
- En Resumen pone las dos fórmulas de la spec.
- Función `readTable(nombrePestana)` que lee por nombre de columna y devuelve un arreglo de objetos.

**Listo cuando:**

- [ ] Corriendo `setup()` en un Sheet vacío salen todas las pestañas con datos.
- [ ] Corriéndolo otra vez no cambia nada.
- [ ] Las fórmulas de Resumen no dan error.

## 3. GET: entregar contenido (Codex)

- `doGet(e)` según la sección GET de la spec.
- La lógica va en funciones puras, sin `SpreadsheetApp`, por ejemplo `buildPublicContent(tablas, config)`, para poder probarla en Node.
- `tests/backend.test.mjs` carga `Code.gs` con `node:vm` y prueba las funciones puras.

**Listo cuando:**

- [ ] Código malo devuelve `codigo_invalido`. El código se acepta con espacios y en minúsculas.
- [ ] Las preguntas inactivas no salen.
- [ ] `correcta` y `explicacion` no aparecen en ninguna parte de la respuesta (hay un test que lo comprueba).
- [ ] Se ordena por `orden`, se ignoran filas vacías y "si"/"Si"/"SI" valen igual.
- [ ] `node --test tests/` pasa.

## 4. POST: calificar y guardar (Codex)

- `doPost(e)` según la sección POST de la spec.
- Funciones puras: `gradeExam(preguntas, respuestas, config)`, `sanitizeForSheet(texto)` y `normalizeName(texto)`.
- Escritura en Resultados y Detalle dentro del lock.

**Listo cuando:**

- [ ] Tests de: nota y redondeo, respuesta faltante → `respuestas_invalidas`, letra inválida, ids desconocidos ignorados, `correcta` y `explicacion` en `null` con `mostrar_respuestas = NO`.
- [ ] `sanitizeForSheet("=HYPERLINK(...)")` empieza con `'`. Lo mismo con `+`, `-` y `@`.
- [ ] `normalizeName("  ÁNA   gómez ")` devuelve `"ana gomez"`.
- [ ] El `intento` sube al mandar dos veces con el mismo nombre y código.
- [ ] `node --test tests/` pasa.

## 5. Base visual (Gemini)

- `index.html` con `lang="es"`, meta viewport, `theme-color`, las dos fuentes y `<main id="app">`.
- `css/estilos.css` con todas las variables de `docs/DISENO.md` y los componentes: botón principal, botón secundario, input con label, mensaje de error, barra de progreso, opción de respuesta (normal, enfocada y elegida) y etiqueta de plan (normal, destacada y versión equipo).
- `componentes.html` muestra todos los componentes con datos inventados, para revisarlos. Se borra en el issue 13.
- `js/config.js` exporta `API_URL = ""`.

**Listo cuando:**

- [ ] `componentes.html` se ve bien a 360 px y a 1280 px.
- [ ] Pasa el checklist de `docs/DISENO.md`.

## 6. API, modo demo y Entrada (Gemini)

- `js/api.js` exporta `getContenido(codigo)` y `enviarExamen(payload)`. Usan `fetch` como dice la spec, con un timeout de 15 s usando `AbortController`.
- Si `API_URL` está vacío, usa `js/demo-data.js`: espera 500 ms y responde con la misma forma que el backend. En modo demo califica en el navegador con las respuestas del archivo demo (datos inventados). El código demo es `DEMO`.
- Pantalla de Entrada según el wireframe, con validación del nombre y los textos de error de la spec.

**Listo cuando:**

- [ ] Con el código `DEMO` entra. Con otro código muestra el error de la spec.
- [ ] Con nombre de 1 letra muestra el error de nombre.
- [ ] El botón "Entrar" se desactiva mientras carga.
- [ ] El nombre se recuerda al recargar, y si `localStorage` falla no se rompe nada.

## 7. Pantalla de Información (Gemini)

- Secciones en el orden de la spec, una por pantalla, con progreso "2 de 5".
- Bloques de Contenido con saltos de línea y listas (`- `).
- Etiquetas de plan agrupadas por tipo, y etiquetas de equipos.
- En la última sección, "Empezar examen".

**Listo cuando:**

- [ ] Todo el texto del Sheet se pinta con `textContent` (nada de `innerHTML`).
- [ ] Las filas vacías de un plan (datos, minutos, velocidad) no se muestran.
- [ ] Los precios salen con formato de moneda.
- [ ] Al cambiar de sección, la página sube al inicio.

## 8. Pantalla de Examen (Gemini)

- Preguntas en orden aleatorio (Fisher-Yates); las opciones no se barajan.
- Una por pantalla, con progreso, opciones accesibles (`radiogroup`), "Siguiente pregunta" desactivado hasta elegir y "Pregunta anterior".
- En la última, "Enviar examen". Mide `duracion_seg` desde que empieza el examen.

**Listo cuando:**

- [ ] Se puede responder todo solo con teclado.
- [ ] Volver atrás conserva la respuesta elegida.
- [ ] "Enviar examen" se desactiva mientras envía; doble clic no envía dos veces.

## 9. Pantalla de Resultado (Gemini)

- Nota en la etiqueta (amarilla si aprobó, con borde de fallo si no), "13 de 15 correctas" y la lista de falladas.
- Si el envío falla: mensaje de la spec y "Intentar otra vez", que reenvía las mismas respuestas.
- La animación de la etiqueta que describe `docs/DISENO.md`, desactivada con `prefers-reduced-motion`.

**Listo cuando:**

- [ ] Con `mostrar_respuestas = NO` (en demo) no se muestran las correctas.
- [ ] Simulando un error de red, "Intentar otra vez" funciona sin repetir el examen.

## 10. Conectar con el backend real (Claude Code, jueves)

- Desplegar `Code.gs` en el Sheet de prueba y poner la URL en `js/config.js`.
- Probar el flujo completo desde el celular, incluyendo código malo y modo avión al enviar.
- Escribir en el `README.md` la sección "Cómo desplegar".

**Listo cuando:** un examen hecho desde el celular aparece en Resultados, Detalle y Resumen.

## 11. Revisión visual y accesibilidad (Claude, jueves)

- Revisar cada pantalla contra `docs/DISENO.md` y pulir.
- Lighthouse en móvil con accesibilidad de 90 o más.

**Listo cuando:** pasa el checklist de diseño y Mateo lo aprueba en su celular.

## 12. Cargar el contenido real (Gemini en el chat + Mateo)

Prompt para Gemini, adjuntando lo que mande JLez:

```
Convierte esta información al formato de estas pestañas de Google Sheets.
Planes: orden, tipo, nombre, precio, periodo, datos, minutos, velocidad, contrato, duracion_contrato, incluye, destacado
Equipos: orden, modelo, precio_contado, precio_con_plan, plan_requerido, notas
Contenido: orden, seccion, titulo, texto
Precios solo como número, sin $ ni puntos. SI/NO en contrato y destacado.
No inventes ningún dato. Si algo no está, deja la celda vacía y al final haz una lista de lo que falta.
Devuelve cada pestaña como tabla lista para pegar.
```

Después, en otro mensaje: "Con esa información, escribe 15 preguntas con el formato id, activa, tema, pregunta, a, b, c, d, correcta, explicacion. Que las opciones incorrectas sean creíbles".

**Listo cuando:** Mateo comparó cada precio con la fuente original y JLez aprobó las preguntas.

## 13. Entrega a JLez (Mateo)

- Crear el Sheet de producción en la cuenta de JLez, con Mateo como editor, y desplegar ahí el script.
- Actualizar la URL en `js/config.js` y borrar `componentes.html`.
- En el `README.md`, la sección "Para JLez": cómo cambiar promos y preguntas, cómo cambiar el código de la semana y dónde ver los resultados.
- Demo con JLez y 2 rondas de ajustes.
