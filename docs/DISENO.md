# Diseño: etiqueta de góndola

## La idea

Los vendedores viven entre vitrinas, volantes y etiquetas de precio. De ahí sale el único elemento llamativo de la página: cada teléfono se ve como una etiqueta de precio colgante que muestra sus tres planes, con el pago mensual más bajo en grande, en una tipografía condensada de cartel de tienda. Todo lo demás es sobrio, claro y rápido de leer en el celular.

Una sola cosa llamativa. Si dudas entre agregar o quitar un adorno, quítalo.

## Colores

Todos como variables en `:root`. No se usa ningún otro color.

| variable | hex | uso |
|---|---|---|
| `--piso` | `#F6F6F6` | Fondo general |
| `--papel` | `#FFFFFF` | Tarjetas, etiquetas y texto sobre fondos negros o de oferta |
| `--tinta` | `#000000` | Texto principal |
| `--tinta-suave` | `#595959` | Texto secundario |
| `--linea` | `#8C8C8C` | Bordes, separadores y tramo vacío del progreso |
| `--marca` | `#000000` | Fondo del botón principal, texto del secundario, progreso, opción elegida del examen y foco |
| `--oferta` | `#EE0000` | Fondo del precio destacado y de la condición de trade-in elegida, con texto blanco |
| `--acierto` | `#1A7A43` | Aprobado y respuesta correcta |
| `--fallo` | `#B00020` | No aprobado, respuesta fallada y errores, siempre acompañados de texto |

El foco de teclado usa un contorno negro de 2 px con 3 px de separación.

## Tipografía

- **Big Shoulders Display** (700 y 800): precios, nota final y títulos de pantalla. Condensada, de cartel.
- **Atkinson Hyperlegible** (400 y 700): todo lo demás. Está hecha para leerse fácil.

Las dos salen de Google Fonts con `display=swap`.

Escala en móvil: 14, 16, 20, 28, 44 y 72 px. El texto va a 16 px con interlineado 1.5. Los títulos condensados llevan interlineado 1.05. En escritorio, el título de la entrada sube a 64 px.

Siempre en sentence case. Nada de etiquetas en mayúsculas sostenidas.

## Forma

- Radios por jerarquía: etiqueta 6 px, inputs y botones 10 px, opciones del examen 14 px.
- Una sola sombra en todo el sitio, la de la etiqueta de plan: `0 3px 0 var(--linea)`, dura, como cartón.
- Bordes de 2 px en inputs y opciones.
- Por debajo de 1024 px, contenido en una columna centrada de máximo 480 px. Texto alineado a la izquierda.
- Márgenes laterales de 20 px en móvil.

## Distribución en escritorio

La franja negra permanece fija arriba en todas las pantallas. Lleva “Sales training” a la izquierda y, tras entrar, el nombre del vendedor a la derecha. Mide 40 px de alto en móvil y tableta, y 64 px en escritorio. El pie de página dice “Questions? Ask your team lead.”

A partir de 1024 px:

- La entrada ocupa hasta 1120 px en dos columnas. La izquierda presenta el título y la frase “Learn this month's plans and phone deals, then take a short quiz.” La derecha contiene el formulario en una tarjeta blanca.
- El material comparte ese ancho. En la columna izquierda, de 240 px, el progreso y el índice permanecen visibles al desplazarse. Se puede saltar a cualquier sección; una barra negra señala la actual. En móvil se conserva el progreso sobre el contenido y se oculta el índice.
- Las tablas llenan la columna derecha. “Lines” se mantiene en una línea. Cada categoría de equipos tiene una cuadrícula de columnas de al menos 300 px. En móvil y tableta las etiquetas se apilan.
- El examen y el resultado se centran en tarjetas blancas de hasta 720 px, con 40 px de espacio interior.

La respuesta elegida conserva el fondo blanco. Un borde negro de 2 px y la letra blanca en un círculo negro indican la selección.

## La etiqueta de equipo

Una etiqueta por teléfono, con los tres planes adentro. Es lo único llamativo de la página. Los planes y precios por líneas, y los descuentos, van en tablas simples, sin etiqueta.

```
   ┌─○──────────────────┐   agujero de colgar: círculo de 10 px color --piso
   │ Orbit One           │   nombre del equipo, 20 px negrita
   │                     │
   │ $0 /mo              │   Big Shoulders 72 px sobre --oferta:
   │ with Max            │   el pago mensual más bajo, y con qué plan (14 px)
   │─────────────────────│
   │ Max       $930 off  │   una fila por plan, de la mejor promo a la peor
   │           $0/mo     │
   │ Plus      $840 off  │
   │           $2.50/mo  │
   │ Basic     $420 off  │
   │           $14.17/mo │
   │ With port-in        │   condicion y notas, si hay (14 px, --tinta-suave)
   └─────────────────────┘
```

- Esquinas superiores recortadas en diagonal con `clip-path`, para que parezca etiqueta y no tarjeta. Como `clip-path` recorta el `box-shadow`, la sombra va con `filter: drop-shadow(0 3px 0 var(--linea))` en un contenedor.
- **Selector de condición**, encima de las etiquetas: un grupo de botones con `role="radiogroup"` y las opciones que haya en los datos, en este orden: `None`, `Tier 1`, `Tier 2`. Se muestran como "No trade-in", "Trade-in Tier 1" y "Trade-in Tier 2". Al elegir una, solo se ven los equipos que tienen ofertas con esa condición. La definición de cada tier la pone JLez en una sección de Contenido.
- Si un equipo solo tiene un plan en la condición elegida, la etiqueta muestra una sola fila.
- La etiqueta se agrupa por `categoria`, con el nombre de la categoría como título de grupo (Big Shoulders 28 px).

## Pantallas (360 px)

Los textos de estos wireframes están en español solo como ilustración. El texto real va en inglés, según `docs/SPEC.md`.

Entrada

```
┌────────────────────────┐
│ [logo, si hay]         │
│                        │
│ Entrenamiento          │  Big Shoulders 44 px
│ de ventas              │
│                        │
│ Lee la información y   │  16 px
│ presenta el examen.    │
│ Te toma unos 20 min.   │
│                        │
│ Tu nombre y apellido   │
│ [____________________] │
│ Código de la semana    │
│ [____________________] │
│                        │
│ [        Entrar      ] │
└────────────────────────┘
```

Información. Las secciones sí son una secuencia, por eso lleva "2 de 5".

```
┌────────────────────────┐
│ Hola, Ana       2 de 5 │
│ ████████░░░░░░░░░░░░░░ │
│                        │
│ Planes móviles         │  Big Shoulders 28 px
│                        │
│ [etiqueta de plan]     │
│ [etiqueta de plan]     │
│                        │
│ [ Siguiente sección  ] │
│    Sección anterior    │  botón secundario, solo texto
└────────────────────────┘
```

Examen

```
┌────────────────────────┐
│ Pregunta 4 de 15       │
│ ████████░░░░░░░░░░░░░░ │
│                        │
│ ¿Cuánto dura el        │  20 px, negrita
│ contrato del plan X?   │
│                        │
│ ┌──┬─────────────────┐ │
│ │A │ 6 meses         │ │  mínimo 64 px de alto
│ └──┴─────────────────┘ │
│ ┌──┬─────────────────┐ │
│ │B │ 12 meses        │ │  elegida: fondo blanco, borde negro y letra blanca en círculo negro
│ └──┴─────────────────┘ │
│ ...                    │
│ [ Siguiente pregunta ] │  desactivado hasta elegir
│   Pregunta anterior    │
└────────────────────────┘
```

Las opciones son `<button>` dentro de un grupo con `role="radiogroup"` y `aria-checked`, para que funcionen con teclado y lector de pantalla.

Resultado

```
┌────────────────────────┐
│ Ana, tu nota es        │
│                        │
│   ┌─○──────────┐       │
│   │    87%     │       │  etiqueta: fondo --acierto y números blancos si aprobó,
│   └────────────┘       │  fondo --papel con borde --fallo si no
│                        │
│ Aprobaste.             │
│ 13 de 15 correctas.    │
│                        │
│ Repasa estas preguntas │  20 px
│ ┌────────────────────┐ │
│ │ ¿Cuánto cuesta...? │ │
│ │ Respondiste: ...   │ │  --fallo
│ │ Correcta: ...      │ │  --acierto
│ │ Por qué: ...       │ │
│ └────────────────────┘ │
│                        │
│[Volver a la información]│
└────────────────────────┘
```

## Movimiento

Hay un solo momento animado: en el resultado, la etiqueta de la nota cae desde arriba y se balancea una vez, como etiqueta colgada (unos 500 ms). Con `prefers-reduced-motion` aparece quieta.

Entre pantallas no hay animación; solo se sube al inicio de la página. Las respuestas a acciones del usuario sí son inmediatas: la opción elegida cambia de borde al tocarla.

## Textos

- Plain English, segunda persona ("you"), frases cortas, sin relleno.
- Los botones dicen lo que pasa: "Enter", "Next section", "Start exam", "Next question", "Submit exam", "Back to the material", "Try again". La lista completa está en `docs/SPEC.md`.
- Precios con `Intl.NumberFormat("en-US", { style: "currency", currency: moneda, minimumFractionDigits: 0, maximumFractionDigits: 2 })`.

## Marca

El cliente ha autorizado los colores de la marca. El logo solo se usa con el archivo oficial y permiso por escrito.

## Checklist antes de aprobar un PR visual

- [ ] Se ve bien a 360 px y a 1280 px.
- [ ] Solo usa las variables de color de este archivo.
- [ ] Ningún emoji, degradado ni sombra difusa.
- [ ] La etiqueta de plan es lo único llamativo de la pantalla.
- [ ] Foco visible al navegar con Tab.
- [ ] Cada botón dice lo que hace.
- [ ] Probado en un celular real (lo hace Mateo).
