---
name: jlez-product-review
description: Evalúa una propuesta, pedido del cliente o issue del proyecto JLez antes de implementarlo. Solo se usa cuando Mateo la invoca por nombre.
disable-model-invocation: true
argument-hint: "[propuesta, issue o mensaje del cliente]"
---

# Revisión de producto

Decide si una propuesta vale la pena, qué es lo mínimo que la resuelve y cómo se divide en issues. No escribe código.

## Fuentes de verdad (léelas, no las copies)

- `AGENTS.md`: stack, forma de trabajo y reglas de seguridad.
- `docs/SPEC.md`: qué hace el producto, el Sheet y la API. Su sección de decisiones pendientes.
- `DESIGN.md`: solo si la propuesta cambia algo visible.
- `docs/ISSUES.md` y `git log --oneline -20`: qué ya existe o se intentó.

Si la propuesta contradice `AGENTS.md` o la spec, dilo primero y no sigas hasta que Mateo decida.

## Pasos

1. Reescribe la propuesta en dos líneas: qué problema tiene el vendedor, JLez o Mateo, y cómo sabremos que quedó resuelto.
2. Busca en el repo si ya existe algo que lo resuelva. Cita archivo y línea.
3. Propón la solución más pequeña que cumpla. Nombra una alternativa más grande solo si la pequeña no alcanza, con su costo.
4. Marca lo que tocaría: frontend, `apps-script/Code.gs`, pestañas del Sheet, tests, docs. Si toca el Sheet o el backend, nombra la migración y la vuelta atrás.
5. Revisa riesgos: datos del cliente en un repo público, cambios que rompen libros existentes, plazos del piloto.
6. Si quedan decisiones que no te tocan, haz una ronda de preguntas numeradas, cada una con tu respuesta recomendada, y espera. No preguntes datos que puedes buscar en el repo.

## Salida

- **Veredicto**: hacer, hacer reducido, posponer o no hacer, con una razón concreta.
- **Alcance**: lista de lo que entra y lo que queda fuera.
- **Issues**: uno por rama, con archivos que toca y criterios de aceptación comprobables.
- **Preguntas para JLez o Mateo**, si las hay.
