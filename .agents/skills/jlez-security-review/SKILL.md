---
name: jlez-security-review
description: Revisión de seguridad de un cambio del proyecto JLez según su arquitectura real (repo público, GitHub Pages, Apps Script y Google Sheet). Solo se usa cuando Mateo la invoca por nombre.
disable-model-invocation: true
argument-hint: "[rama, PR o rango de commits; por defecto main...HEAD]"
---

# Revisión de seguridad

Busca problemas concretos en el diff. Solo lee: no hace checkout, no edita y no ejecuta nada contra el Sheet real.

## Fuentes de verdad

- `AGENTS.md`, sección "Seguridad (obligatorio)": cada regla es un punto a comprobar.
- `docs/SPEC.md`: API, límites, "Un examen se guarda una sola vez" y confidencialidad.
- `tests/backend.test.mjs`: qué está cubierto hoy.

## Superficie real

- Repo y sitio públicos: lo que entra al repo es público para siempre, aunque luego se borre.
- Apps Script con acceso anónimo: cualquiera puede llamar GET y POST; el código semanal es la única puerta.
- El Sheet guarda nombres de vendedores y resultados.

## Pasos

1. `git diff main...HEAD` completo. Clasifica cada archivo: backend, frontend, docs, datos.
2. Fugas en el diff y en los mensajes de commit: URLs `script.google.com` o `docs.google.com/spreadsheets` fuera de `js/config.js`, códigos de acceso, nombres reales, precios o material del cliente, logos sin autorización confirmada.
3. Backend: el GET no expone `correcta` ni `explicacion`; la nota solo se calcula en Apps Script; validación de código, nombre y respuestas; prefijos de fórmula neutralizados; toda escritura dentro de `LockService`; límites e idempotencia intactos.
4. Frontend: texto del Sheet o del usuario solo con `textContent` o `createElement` (`git grep -n innerHTML`); sin dependencias, CDNs ni `eval` nuevos; nada sensible en `localStorage` ni en la URL.
5. Regresiones: para cada validación o control que el diff quita o mueve, busca por qué existía (`git log -S "<fragmento>" --oneline`). Para cada función cambiada, cuenta quién la llama (`git grep -n "<nombre>("`) y si un test la cubre.
6. Si cambia `Code.gs`, revisa el plan de despliegue: copia de prueba del Sheet, orden (script antes que frontend) y vuelta atrás.

## Salida

Hallazgos ordenados por gravedad (alta, media, baja), con archivo y línea, cómo se explotaría o fallaría y la corrección mínima. Termina diciendo qué no pudiste comprobar (por ejemplo, el comportamiento real de Apps Script).
