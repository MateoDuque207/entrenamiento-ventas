# AGENTS.md

Reglas para cualquier agente que trabaje en este repo (Codex, Claude Code, Jules u otro). Léelas completas antes de tocar código.

## El proyecto

Web de entrenamiento para vendedores nuevos de un programa de ventas de telefonía. El vendedor entra con su nombre y el código de la semana, lee la información (planes, equipos, condiciones) y presenta un examen. Los resultados quedan en un Google Sheet, que también es donde el cliente edita el contenido y las preguntas.

- Qué hace y cómo: `docs/SPEC.md`
- Cómo se ve: `DESIGN.md`
- Tareas: `docs/ISSUES.md`

Si este archivo y la spec se contradicen, para y pregunta.

## Stack

No cambies nada de esto sin aprobación de Mateo.

- Frontend: HTML, CSS y JavaScript puro con módulos ES. Sin frameworks, sin npm, sin paso de build.
- Backend: Google Apps Script (`apps-script/Code.gs`) publicado como aplicación web.
- Datos: un Google Sheet con las pestañas que define la spec.
- Hosting: GitHub Pages.
- Tests del backend: `node --test` (runner nativo de Node, sin dependencias).

## Estructura

```
index.html
componentes.html      # vitrina temporal de componentes, se borra antes de entregar
css/estilos.css
js/config.js          # API_URL. Vacío = modo demo
js/api.js             # fetch al backend y modo demo
js/demo-data.js       # datos inventados para desarrollar sin backend
js/app.js             # estado y pantallas
apps-script/Code.gs
apps-script/Hoja.gs
tests/backend.test.mjs
docs/
.agents/skills/       # skills manuales de revisión (product, design, security, release)
.claude/skills/       # enlaces a .agents/skills para Claude Code
AGENTS.md
CLAUDE.md
README.md
```

## Cómo se trabaja

1. Un issue = una rama = un PR. Rama: `issue-<n>-<tema>`, por ejemplo `issue-4-calificar`.
2. Toca solo los archivos que nombra el issue. Si necesitas otro, dilo en el PR.
3. Dos agentes nunca trabajan al mismo tiempo sobre los mismos archivos. Backend (`apps-script/`, `tests/`) y frontend (`index.html`, `css/`, `js/`) sí pueden ir en paralelo.
4. No agregues librerías, CDNs ni dependencias. La única excepción son las dos fuentes de Google Fonts de `DESIGN.md`.
5. Si algo de la spec no está claro, pregunta en vez de inventar.
6. Commits en español y en presente: `agrega pantalla de examen`.
7. Cada PR dice qué cambió, cómo probarlo y qué criterios del issue cumple. Si es visual, trae capturas a 360 px de ancho.

## Seguridad (obligatorio)

- El GET nunca devuelve la respuesta correcta ni la explicación de una pregunta.
- La nota se calcula solo en Apps Script. El frontend nunca decide si alguien aprobó. La única excepción es el modo demo, que usa datos inventados.
- Todo texto que venga del Sheet o del usuario se pinta con `textContent` o `createElement`. Nunca con `innerHTML`.
- Antes de escribir en el Sheet, cualquier texto del usuario que empiece con `=`, `+`, `-`, `@`, tabulación o retorno de carro se guarda con `'` adelante (evita inyección de fórmulas).
- Toda escritura al Sheet va dentro de `LockService.getScriptLock()`.
- El backend valida: código correcto, nombre de 2 a 40 caracteres y una respuesta válida por cada pregunta activa.
- El repo es público. Nada de datos reales del cliente, precios reales ni la URL o el ID del Sheet en el código. El material del cliente es confidencial: vive solo en su Sheet y nunca aparece en el repo, en issues, en PRs ni en capturas. Los datos de ejemplo son inventados y no usan nombres reales de planes ni de equipos. La URL del script solo va en `js/config.js` y la pone Mateo.

## Diseño (obligatorio)

- Sigue `DESIGN.md`. Colores, fuentes y radios son variables CSS en `:root`. No inventes colores.
- Prohibido: emojis como íconos, degradados, sombras difusas, todas las tarjetas iguales, etiquetas en MAYÚSCULAS, flechas `→` en botones, frases de relleno ("Potencia tu aprendizaje").
- Móvil primero: todo funciona y se ve bien desde 360 px. Áreas táctiles de 48 px como mínimo.
- Foco visible con teclado. Respeta `prefers-reduced-motion`.
- Todo texto que ve el vendedor va en inglés (textos exactos en `docs/SPEC.md`, sección "Textos de la interfaz"). El código, los comentarios y los commits van en español. Los botones dicen lo que hacen: "Start exam", no "Continue".
- Sin `alert()`, `confirm()` ni `prompt()`.

## Cómo probar

- Frontend sin backend: deja `API_URL = ""` en `js/config.js`, sirve la carpeta con `python3 -m http.server 8000` y abre `http://localhost:8000`.
- Backend: `node --test` para la lógica pura. Para probar de verdad, pega `Code.gs` en Extensiones > Apps Script de un Sheet de prueba, corre `setup()` una vez y despliega como aplicación web (pasos en `docs/SPEC.md`).

## Para el agente revisor

Revisa en este orden y reporta solo problemas concretos, con archivo y línea:

1. Reglas de seguridad.
2. Criterios de aceptación del issue.
3. Reglas de diseño.
4. Bugs y casos borde: sin conexión, doble clic, celdas vacías en el Sheet.
5. Legibilidad.

No pidas cambios de estilo de código que no rompan ninguna regla.
