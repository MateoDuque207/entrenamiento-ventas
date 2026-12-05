# Spec v1: entrenamiento de ventas

## Objetivo

Que un vendedor nuevo aprenda los planes, equipos y condiciones que va a vender, y que el líder (JLez) sepa quién presentó el examen, con qué nota y en qué preguntas se equivoca la gente.

## Usuarios

- **Vendedor nuevo.** Entra desde el celular con un link. Hasta unas 30 personas por semana.
- **Admin (JLez).** No es técnico. Edita contenido y preguntas en el Google Sheet y ve los resultados ahí mismo.
- **Mantenimiento (Mateo).**

## Fuera de alcance en v1

Cuentas con contraseña, app de tienda, panfletos, panel de admin web, certificados, varios idiomas, varias compañías a la vez.

## Flujo

1. **Entrada.** Nombre y código de la semana. Botón "Entrar", que llama al GET. Si el código es inválido, se muestra el error y no se avanza.
2. **Información.** Una sección por pantalla, en el orden de abajo. Botones "Siguiente sección" y "Sección anterior". En la última sección el botón principal dice "Empezar examen".
3. **Examen.** Una pregunta por pantalla, en orden aleatorio. Las opciones no se barajan. Barra de progreso y texto "Pregunta 4 de 15". "Siguiente pregunta" se habilita al elegir una opción. Se puede volver a la anterior y cambiar la respuesta. En la última pregunta el botón dice "Enviar examen".
4. **Resultado.** Nota, si aprobó, cuántas correctas y la lista de preguntas falladas. Si `mostrar_respuestas = SI`, cada fallada muestra la respuesta correcta y la explicación. Botón "Volver a la información".

El estado vive en variables de JS: si recarga la página, empieza de nuevo. El nombre se recuerda en `localStorage` solo como comodidad, envuelto en try/catch. Si falla, no pasa nada.

### Orden de las secciones de información

1. Las secciones de la pestaña Contenido, según la columna `orden`.
2. Una sección por cada `tipo` de la pestaña Planes ("Planes móviles", "Planes de internet"...).
3. "Equipos", con todas las filas de Equipos.

Si Planes o Equipos están vacías, esa sección no aparece.

## Google Sheet

El Sheet de producción vive en la cuenta de Google de JLez. Mateo tiene acceso de editor y despliega el script. Para desarrollar se usa un Sheet de prueba en la cuenta de Mateo.

La fila 1 de cada pestaña es el encabezado. El script busca las columnas **por nombre, no por posición**, así JLez puede moverlas sin romper nada.

### Config

Dos columnas: `clave` y `valor`.

| clave | ejemplo | para qué |
|---|---|---|
| titulo | Entrenamiento de ventas | Título de la entrada |
| codigo_semana | ABRIL1 | Código para entrar. JLez lo cambia cada semana |
| nota_minima | 80 | Porcentaje para aprobar |
| mostrar_respuestas | SI | Si el vendedor ve las correctas al final |
| moneda | COP | Código ISO para formatear precios |

### Contenido

| columna | ejemplo |
|---|---|
| orden | 1 |
| seccion | Cómo vender |
| titulo | El primer contacto |
| texto | Saluda, preséntate y pregunta qué plan tiene hoy. |

Cada fila es un bloque. Las filas con la misma `seccion` van en la misma pantalla. En `texto` se respetan los saltos de línea, y las líneas que empiezan con `- ` se muestran como lista.

### Planes

| columna | ejemplo | nota |
|---|---|---|
| orden | 1 | |
| tipo | Móvil | Agrupa las secciones: Móvil, Internet, Hogar... |
| nombre | Plan 20 GB | |
| precio | 45900 | Solo el número, sin `$` ni puntos |
| periodo | mes | Se muestra como "al mes" |
| datos | 20 GB | Vacío = no se muestra |
| minutos | Ilimitados | Vacío = no se muestra |
| velocidad | | Para internet. Vacío = no se muestra |
| contrato | NO | SI o NO |
| duracion_contrato | | "12 meses". Solo si contrato = SI |
| incluye | Redes sociales ilimitadas | Texto libre |
| destacado | SI | Se muestra como etiqueta de oferta |

### Equipos

| columna | ejemplo |
|---|---|
| orden | 1 |
| modelo | Teléfono X 128 GB |
| precio_contado | 899000 |
| precio_con_plan | 499000 |
| plan_requerido | Plan 20 GB |
| notas | Hasta agotar existencias |

### Preguntas

| columna | ejemplo | nota |
|---|---|---|
| id | P01 | Único. Nunca reutilizar un id para otra pregunta |
| activa | SI | NO = no sale en el examen |
| tema | Planes | Para el resumen de errores |
| pregunta | ¿Cuánto cuesta el Plan 20 GB al mes? | |
| a | $39.900 | Obligatoria |
| b | $45.900 | Obligatoria |
| c | $52.900 | Opcional |
| d | $59.900 | Opcional |
| correcta | B | Letra de la opción correcta |
| explicacion | El Plan 20 GB cuesta $45.900 al mes. | Solo se muestra si `mostrar_respuestas = SI` |

### Resultados (la escribe el script)

Columnas: `fecha`, `codigo`, `nombre`, `intento`, `nota`, `correctas`, `total`, `aprobado`, `duracion_seg`, `falladas` (ids separados por coma).

`intento` es cuántas veces esa persona ha enviado el examen con ese código, contando este. El nombre se compara sin mayúsculas, sin tildes y sin espacios de más.

### Detalle (la escribe el script)

Una fila por pregunta respondida. Columnas, en este orden:

| col | nombre |
|---|---|
| A | fecha |
| B | codigo |
| C | nombre |
| D | intento |
| E | id_pregunta |
| F | tema |
| G | respuesta (letra) |
| H | correcta (letra) |
| I | acierto (1 o 0) |

### Resumen (fórmulas)

Tasa de acierto por pregunta y por tema, con las peores arriba. La columna de acierto va con formato de porcentaje.

Por pregunta:

```
=QUERY(Detalle!A:I, "select E, F, count(I), avg(I) where E <> '' group by E, F order by avg(I) label count(I) 'Respuestas', avg(I) 'Acierto'", 1)
```

Por tema:

```
=QUERY(Detalle!A:I, "select F, count(I), avg(I) where F <> '' group by F order by avg(I) label count(I) 'Respuestas', avg(I) 'Acierto'", 1)
```

Si el Sheet usa configuración regional con coma decimal, Sheets cambia las comas por `;`. Hay que verificar que las fórmulas funcionen después de correr `setup()`.

## API

Una sola URL de aplicación web de Apps Script. Apps Script siempre responde 200, así que el éxito o el error van en el campo `ok` del JSON.

### GET `?codigo=ABRIL1`

Respuesta OK:

```json
{
  "ok": true,
  "titulo": "Entrenamiento de ventas",
  "nota_minima": 80,
  "moneda": "COP",
  "contenido": [
    { "seccion": "Cómo vender", "titulo": "El primer contacto", "texto": "..." }
  ],
  "planes": [
    {
      "tipo": "Móvil", "nombre": "Plan 20 GB", "precio": 45900, "periodo": "mes",
      "datos": "20 GB", "minutos": "Ilimitados", "velocidad": "",
      "contrato": false, "duracion_contrato": "", "incluye": "...", "destacado": true
    }
  ],
  "equipos": [
    { "modelo": "...", "precio_contado": 899000, "precio_con_plan": 499000, "plan_requerido": "...", "notas": "..." }
  ],
  "preguntas": [
    { "id": "P01", "tema": "Planes", "pregunta": "...", "opciones": { "A": "...", "B": "...", "C": "...", "D": "..." } }
  ]
}
```

Error: `{ "ok": false, "error": "codigo_invalido" }`

Reglas:

- El código se compara sin espacios a los lados y sin importar mayúsculas.
- Ignora filas vacías y preguntas con `activa = NO`.
- Ordena por `orden`.
- SI/NO sin importar mayúsculas. Quita espacios sobrantes de todo.
- Nunca incluye `correcta` ni `explicacion`.
- Las opciones vacías (c, d) no se envían.

### POST

Se envía con `Content-Type: text/plain` para evitar el preflight de CORS, que Apps Script no responde:

```js
fetch(API_URL, {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify({ nombre, codigo, respuestas, duracion_seg })
});
```

En el script se lee con `JSON.parse(e.postData.contents)`.

Cuerpo:

```json
{ "nombre": "Ana Gómez", "codigo": "ABRIL1", "respuestas": { "P01": "B", "P02": "A" }, "duracion_seg": 412 }
```

Respuesta OK:

```json
{
  "ok": true,
  "nota": 87,
  "correctas": 13,
  "total": 15,
  "aprobado": true,
  "intento": 1,
  "falladas": [
    { "id": "P07", "pregunta": "...", "tu_respuesta": "...", "correcta": "...", "explicacion": "..." }
  ]
}
```

`tu_respuesta` y `correcta` van como texto de la opción, no como letra. `correcta` y `explicacion` son `null` si `mostrar_respuestas = NO`.

Errores: `codigo_invalido`, `nombre_invalido`, `respuestas_invalidas`, `error_interno`.

Reglas:

- Se califican las preguntas activas en el momento del envío. `total` es cuántas hay.
- Si falta la respuesta de una pregunta activa, o una letra no corresponde a una opción existente, responde `respuestas_invalidas`. Los ids que no existen o están inactivos se ignoran.
- `nota = Math.round(correctas / total * 100)` y `aprobado = nota >= nota_minima`.
- Escribe 1 fila en Resultados y 1 fila por pregunta en Detalle, todo dentro de `LockService.getScriptLock()` con `waitLock(10000)`. Si no consigue el lock, responde `error_interno`.
- Sanitiza `nombre` antes de escribirlo (ver AGENTS.md).

### Desplegar

1. En el Sheet: Extensiones > Apps Script. Pega `Code.gs`, corre `setup()` una vez y acepta los permisos.
2. Implementar > Nueva implementación > Aplicación web. Ejecutar como: yo. Quién tiene acceso: cualquier usuario.
3. Copia la URL que termina en `/exec` y pégala en `js/config.js`.
4. **Cada vez que cambies `Code.gs`:** Implementar > Administrar implementaciones > editar (lápiz) > Versión: nueva versión. Así la URL no cambia. Si creas una implementación nueva, la URL cambia y hay que actualizar `js/config.js`.

## Textos de error

| caso | texto en pantalla |
|---|---|
| `codigo_invalido` | Ese código no es válido. Pídele a tu líder el código de esta semana. |
| `nombre_invalido` | Escribe tu nombre y apellido (entre 2 y 40 caracteres). |
| Sin conexión o más de 15 s sin respuesta | No se pudo conectar. Revisa tu internet e intenta otra vez. (+ botón "Intentar otra vez") |
| `error_interno` | No se pudo guardar tu examen. Intenta otra vez en un momento. (+ botón "Intentar otra vez") |

Si falla el envío del examen, las respuestas se quedan en memoria y "Intentar otra vez" reenvía sin repetir el examen. "Enviar examen" se desactiva mientras se envía, para evitar el doble envío.

## Criterios de aceptación de v1

- Funciona en Chrome Android y Safari iOS recientes, desde 360 px de ancho.
- Lighthouse en móvil: accesibilidad 90 o más.
- JLez cambia un precio en el Sheet, recarga la página y ve el precio nuevo.
- JLez cambia `codigo_semana` y el código viejo deja de funcionar.
- Un examen enviado aparece en Resultados y Detalle, y el Resumen se actualiza solo.

## Decisiones pendientes con JLez

- Nota mínima y número de preguntas.
- Si los vendedores ven las respuestas correctas (`mostrar_respuestas`).
- Si pueden repetir el examen. En v1 sí, y queda registrado el intento.
- Moneda, logo y colores de la marca, con permiso para usarlos.
- Si el contenido va solo en español.
