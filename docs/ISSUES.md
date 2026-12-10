# Issues v2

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
| 5 | Base visual | Codex | Gemini | `index.html`, `componentes.html`, `css/`, `js/config.js` | 1 |
| 6 | API, modo demo y Entrada | Codex | Gemini | `js/api.js`, `js/demo-data.js`, `js/app.js` | 5 |
| 7 | Pantalla de Información | Codex | Gemini | `js/app.js`, `css/` | 6 |
| 8 | Pantalla de Examen | Codex | Gemini | `js/app.js`, `css/` | 7 |
| 9 | Pantalla de Resultado | Codex | Gemini | `js/app.js`, `css/` | 8 |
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

- `setup()` crea las pestañas que falten (Config, Contenido, Planes, Precios, PromosEquipos, Descuentos, Preguntas, Resultados, Detalle, Resumen) con los encabezados exactos de la spec (incluidas `desde` y `hasta`), y congela la fila 1. Si queda sola la hoja por defecto vacía, la elimina al final.
- Si una pestaña ya existe, no la toca. Se puede correr dos veces sin duplicar nada.
- En las pestañas nuevas pone datos de ejemplo **en inglés e inventados**, sin nombres reales de planes ni de equipos: Config completa (con un código aleatorio de 8 caracteres o más), 6 bloques de contenido en 2 secciones, 3 planes, precios de 1 a 4 líneas para cada plan, 3 equipos con los 3 planes y 2 condiciones de trade-in (`None` y `Tier 1`), 3 descuentos y 8 preguntas. Una fila de PromosEquipos lleva un `hasta` ya vencido y otra un `desde` futuro, para probar el filtro.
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
- [ ] Las filas con `hasta` anterior a hoy o `desde` posterior a hoy no salen en ninguna pestaña. Una fecha ilegible oculta la fila.
- [ ] En Precios, `lineas` y `precio` salen como números. En PromosEquipos, `descuento` y `mensual` salen como números. Los campos de Descuentos salen como texto.
- [ ] `correcta` y `explicacion` no aparecen en ninguna parte de la respuesta (hay un test que lo comprueba).
- [ ] Contenido, Planes, Precios, PromosEquipos y Descuentos se ordenan por `orden`. En Preguntas se conserva el orden de la pestaña porque carece de esa columna.
- [ ] Se ignoran filas vacías y "si"/"Si"/"SI" valen igual.
- [ ] `node --test` pasa.

## 4. POST: calificar y guardar (Codex)

- `doPost(e)` según la sección POST de la spec.
- Funciones puras: `gradeExam(preguntas, respuestas, config)`, `sanitizeForSheet(texto)` y `normalizeName(texto)`.
- Escritura en Resultados y Detalle dentro del lock.

**Listo cuando:**

- [ ] Tests de: nota y redondeo, respuesta faltante → `respuestas_invalidas`, letra inválida, ids desconocidos ignorados, `correcta` y `explicacion` en `null` con `mostrar_respuestas = NO`.
- [ ] `sanitizeForSheet("=HYPERLINK(...)")` empieza con `'`. Lo mismo con `+`, `-` y `@`.
- [ ] `normalizeName("  ÁNA   gómez ")` devuelve `"ana gomez"`.
- [ ] El `intento` sube al mandar dos veces con el mismo nombre y código.
- [ ] `node --test` pasa.

## 5. Base visual (Codex)

- `index.html` con `lang="en"`, meta viewport, `theme-color`, las dos fuentes y `<main id="app">`.
- `css/estilos.css` con todas las variables de `docs/DISENO.md` y los componentes: botón principal, botón secundario, input con label, mensaje de error, barra de progreso, opción de respuesta (normal, enfocada y elegida), etiqueta de equipo con tres planes, selector de condición (radiogroup) y tabla simple.
- `componentes.html` muestra todos los componentes con datos inventados, para revisarlos. Se borra en el issue 13.
- `js/config.js` exporta `API_URL = ""`.

**Listo cuando:**

- [ ] `componentes.html` se ve bien a 360 px y a 1280 px.
- [ ] Pasa el checklist de `docs/DISENO.md`.

## 6. API, modo demo y Entrada (Codex)

- `js/api.js` exporta `getContenido(codigo)` y `enviarExamen(payload)`. Usan `fetch` como dice la spec, con un timeout de 15 s usando `AbortController`.
- Si `API_URL` está vacío, usa `js/demo-data.js`: espera 500 ms y responde con la misma forma que el backend. En modo demo califica en el navegador con las respuestas del archivo demo (datos inventados). El código demo es `DEMO`.
- Pantalla de Entrada según el wireframe, con validación del nombre y los textos de error de la spec.

**Listo cuando:**

- [ ] Con el código `DEMO` entra. Con otro código muestra el error de la spec.
- [ ] Con nombre de 1 letra muestra el error de nombre.
- [ ] El botón "Enter" se desactiva mientras carga.
- [ ] El nombre se recuerda al recargar, y si `localStorage` falla no se rompe nada.

## 7. Pantalla de Información (Codex)

- Secciones en el orden de la spec, una por pantalla, con progreso "Section 2 of 5".
- Bloques de Contenido con saltos de línea y listas (`- `).
- Tablas simples para Planes, Precios y Descuentos.
- Etiquetas de equipo agrupadas por categoría, con el selector de condición que describe `docs/DISENO.md`.
- En la última sección, "Start exam".

**Listo cuando:**

- [ ] Todo el texto del Sheet se pinta con `textContent` (nada de `innerHTML`).
- [ ] El selector de condición filtra los equipos, y se maneja con teclado.
- [ ] La etiqueta muestra en grande el pago mensual más bajo y con qué plan.
- [ ] Las secciones sin filas no aparecen.
- [ ] Los precios salen con formato de moneda.
- [ ] Al cambiar de sección, la página sube al inicio.

## 8. Pantalla de Examen (Codex)

- Preguntas en orden aleatorio (Fisher-Yates); las opciones no se barajan.
- Una por pantalla, con progreso, opciones accesibles (`radiogroup`), "Next question" desactivado hasta elegir y "Previous question".
- En la última, "Submit exam". Mide `duracion_seg` desde que empieza el examen.

**Listo cuando:**

- [ ] Se puede responder todo solo con teclado.
- [ ] Volver atrás conserva la respuesta elegida.
- [ ] "Submit exam" se desactiva mientras envía; doble clic no envía dos veces.

## 9. Pantalla de Resultado (Codex)

- Nota en la etiqueta (amarilla si aprobó, con borde de fallo si no), "13 of 15 correct" y la lista de falladas.
- Si el envío falla: mensaje de la spec y "Try again", que reenvía las mismas respuestas.
- La animación de la etiqueta que describe `docs/DISENO.md`, desactivada con `prefers-reduced-motion`.

**Listo cuando:**

- [ ] Con `mostrar_respuestas = NO` (en demo) no se muestran las correctas.
- [ ] Simulando un error de red, "Try again" funciona sin repetir el examen.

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

Antes de pegar nada en Gemini, confirma con JLez que su empresa permite usar herramientas de IA con ese material (la autorización que dio es para el entrenamiento, no necesariamente para eso). Si no, carga las filas a mano.

Prompt para Gemini, adjuntando lo que mande JLez:

```
Convierte esta información al formato de estas pestañas de Google Sheets. Todo el texto en inglés, tal cual está en el original.
Planes: orden, producto, plan, incluye, notas, desde, hasta
Precios: orden, producto, plan, lineas, precio, notas, desde, hasta
PromosEquipos: orden, categoria, equipo, plan, trade_in, descuento, mensual, condicion, notas, desde, hasta
Descuentos: orden, nombre, aplica_a, lineas, descuento, notas, desde, hasta
Contenido: orden, seccion, titulo, texto
trade_in solo puede ser None, Tier 1 o Tier 2. Los números van sin $ ni comas.
Las fechas "In-Market" del original van en desde y hasta, como AAAA-MM-DD. Si no hay fecha, deja la celda vacía.
No inventes ningún dato. Si algo no está, deja la celda vacía y al final haz una lista de lo que falta.
Devuelve cada pestaña como tabla lista para pegar.
```

Después, en otro mensaje: "Con esa información, escribe 15 preguntas en inglés con el formato id, activa, tema, pregunta, a, b, c, d, correcta, explicacion. Que las opciones incorrectas sean creíbles".

**Listo cuando:** Mateo comparó cada precio con la fuente original y JLez aprobó las preguntas.

## 13. Entrega a JLez (Mateo)

- Crear el Sheet de producción en la cuenta de JLez, con Mateo como editor, y desplegar ahí el script.
- Actualizar la URL en `js/config.js` y borrar `componentes.html`.
- En el `README.md`, la sección "Para JLez": cómo cambiar promos y preguntas, cómo cambiar el código de la semana y dónde ver los resultados.
- Demo con JLez y 2 rondas de ajustes.

## Issue 14. Bloques de contenido

- `setup()` crea o migra la columna `tipo` después de `titulo` bajo bloqueo y conserva datos al repetirse.
- El GET entrega el tipo y aplica `texto` a valores vacíos o desconocidos. Las pruebas cubren ambas rutas.
- Cada fila genera un bloque con h2 opcional. Los once tipos siguen la sintaxis de la spec y el diseño responsive, incluidos los pares positivo/negativo.
- La vitrina muestra los bloques. Los iconos quote, info y repeat conservan la licencia Lucide.
- El demo inventado cubre todos los tipos y ocho preguntas en cuatro o cinco secciones. Las cuatro pestañas comerciales vacías ocultan sus secciones.
- Verificar DEMO a 360, 768 y 1280 px, adjuntar capturas móviles y ejecutar `node --test`.
