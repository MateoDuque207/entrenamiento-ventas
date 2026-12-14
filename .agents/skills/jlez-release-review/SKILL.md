---
name: jlez-release-review
description: Verificación final de un PR del proyecto JLez antes de que Mateo haga merge. Solo se usa cuando Mateo la invoca por nombre.
disable-model-invocation: true
argument-hint: "[número de PR o rama]"
---

# Revisión antes del merge

Decide si el PR está listo para merge. No hace merge, no despliega y no cambia la configuración.

## Fuentes de verdad

- `AGENTS.md`: "Cómo se trabaja", "Cómo probar" y "Para el agente revisor".
- El issue o el pedido que originó el PR y sus criterios de aceptación.
- `README.md`: pasos de despliegue.

## Comprobaciones

1. Alcance: `gh pr view <n> --json title,body,files` o `git diff --stat main...HEAD`. Los archivos coinciden con el issue; nada fuera de alcance.
2. Pruebas: `node --test` pasa. Si el cambio es de backend, hay test nuevo o el PR dice por qué no.
3. `js/config.js`: la URL de Verizon sigue igual y nadie dejó `API_URL` vacío por haber probado en modo demo.
4. Sin dependencias, CDNs ni archivos generados nuevos. `componentes.html` sigue o se borra según lo acordado.
5. Docs al día: si cambia comportamiento, Sheet o API, `docs/SPEC.md` lo dice; si cambia algo visible, `DESIGN.md` lo dice.
6. Visual: capturas a 360 px en el PR si el cambio se ve. Si toca CSS, pide `jlez-design-review`.
7. Seguridad: si toca `Code.gs`, `js/api.js`, datos o `config.js`, pide `jlez-security-review`.
8. Despliegue: si cambia `Code.gs`, el PR dice cómo probarlo en una copia del Sheet, el orden (script primero, frontend después) y cómo volver atrás.
9. Commits en español y en presente.

## Salida

- **Listo para merge** o **No listo**, en la primera línea.
- Lo que falta, como lista corta con archivo y línea.
- Los pasos que Mateo debe hacer después del merge (Apps Script, Sheet, prueba en el sitio publicado), si los hay.
