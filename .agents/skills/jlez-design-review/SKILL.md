---
name: jlez-design-review
description: Revisa un cambio visual del proyecto JLez contra DESIGN.md con capturas antes y después. Solo se usa cuando Mateo la invoca por nombre.
disable-model-invocation: true
argument-hint: "[rama o PR; por defecto la rama actual contra main]"
---

# Revisión visual

Comprueba que un cambio respeta el sistema visual. No rediseña la identidad: si algo merece cambiar el sistema, lo propone aparte.

## Fuentes de verdad

- `DESIGN.md`: tokens, componentes, responsive, patrones prohibidos y criterios de aceptación visual (secciones 15 y 16).
- `AGENTS.md`, sección "Diseño": reglas obligatorias.
- `docs/SPEC.md`, sección "Textos de la interfaz": textos exactos en inglés.
- Marcas: `index.html` y `att/index.html` (`data-marca`). Revisa las dos si el cambio toca CSS compartido.

## Pasos

1. `git diff --stat main...HEAD` y lee solo los archivos visuales que cambian.
2. Prepara el modo demo sin tocar el repo: sirve la carpeta con `python3 -m http.server 8000` y sustituye `js/config.js` por `API_URL = ""` desde el script de capturas (intercepta la petición), no editando el archivo.
3. Captura el mismo estado antes (`main`) y después (rama) a 390 y 1920 px; agrega 360 si toca la portada o formularios, y 2560 si cambia la composición de escritorio. Usa reduced motion y fija `Math.random` para que el examen y el resultado salgan iguales. Si está instalada, usa la skill `webapp-testing`.
4. Compara contra `DESIGN.md`: jerarquía, alineación de bordes, escala, espaciado de 8 px, contraste, foco visible, áreas táctiles de 48 px, scroll horizontal (`scrollWidth` igual al ancho) y errores de consola.
5. Recorre el flujo afectado con teclado: entrar, navegar el material, responder, enviar y repasar.

## Salida

- Hallazgos con archivo y línea, cada uno con la captura que lo muestra y la regla de `DESIGN.md` que incumple.
- Pantallas revisadas sin problemas, en una línea.
- Las capturas usan datos inventados. Nunca contenido real del cliente.
