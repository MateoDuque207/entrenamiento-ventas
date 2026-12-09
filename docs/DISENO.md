# Diseño: etiqueta de góndola

## La idea

Los vendedores viven entre vitrinas, volantes y etiquetas de precio. De ahí sale el único elemento llamativo de la página: cada teléfono se ve como una etiqueta de precio colgante que muestra sus tres planes, con el pago mensual más bajo en grande, en una tipografía condensada de cartel de tienda. Todo lo demás es sobrio, claro y rápido de leer en el celular.

Una sola cosa llamativa. Si dudas entre agregar o quitar un adorno, quítalo.

## Colores

Todos como variables en `:root`. No se usa ningún otro color.

| variable | hex | uso |
|---|---|---|
| `--piso` | `#E9ECEF` | Fondo general. Gris frío, como el piso de una tienda |
| `--papel` | `#FFFFFF` | Superficies, etiquetas, opciones |
| `--tinta` | `#172033` | Texto principal. Azul tinta, no negro |
| `--tinta-suave` | `#5A6478` | Texto secundario |
| `--linea` | `#C8CED8` | Bordes y parte vacía de la barra de progreso |
| `--marca` | `#2350C8` | Color de la compañía: botón principal, progreso, opción elegida. Es lo único que se cambia para otra marca |
| `--oferta` | `#FFD23F` | Amarillo de etiqueta de oferta. Solo en el pago mensual más bajo de cada etiqueta de equipo y en la nota aprobada |
| `--acierto` | `#1A7A43` | Aprobado, respuesta correcta |
| `--fallo` | `#C8324B` | No aprobado, respuesta fallada, errores |

Contraste: el texto blanco sobre `--marca`, `--acierto` y `--fallo` pasa AA, igual que `--tinta` sobre `--oferta` y `--tinta-suave` sobre `--papel` y `--piso`.

## Tipografía

- **Big Shoulders Display** (700 y 800): precios, nota final y títulos de pantalla. Condensada, de cartel.
- **Atkinson Hyperlegible** (400 y 700): todo lo demás. Está hecha para leerse fácil.

Las dos salen de Google Fonts con `display=swap`.

Escala en móvil: 14, 16, 20, 28, 44 y 72 px. El texto va a 16 px con interlineado 1.5. Los títulos condensados llevan interlineado 1.05. En escritorio, el título de la entrada sube a 64 px y nada más cambia.

Siempre en sentence case. Nada de etiquetas en mayúsculas sostenidas.

## Forma

- Radios por jerarquía: etiqueta 6 px, inputs y botones 10 px, opciones del examen 14 px.
- Una sola sombra en todo el sitio, la de la etiqueta de plan: `0 3px 0 var(--linea)`, dura, como cartón.
- Bordes de 2 px en inputs y opciones.
- Contenido en una columna de máximo 480 px de ancho, centrada en escritorio. Texto alineado a la izquierda.
- Márgenes laterales de 20 px en móvil.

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
│ │B │ 12 meses        │ │  elegida: borde y letra en --marca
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
│   │    87%     │       │  etiqueta: fondo --oferta si aprobó,
│   └────────────┘       │  --papel con borde --fallo si no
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

No se usan el logo ni los colores exactos de la operadora sin permiso por escrito. Si JLez trae material oficial, se cambia `--marca` y se pone el logo en la Entrada. Nada más cambia.

## Checklist antes de aprobar un PR visual

- [ ] Se ve bien a 360 px y a 1280 px.
- [ ] Solo usa las variables de color de este archivo.
- [ ] Ningún emoji, degradado ni sombra difusa.
- [ ] La etiqueta de plan es lo único llamativo de la pantalla.
- [ ] Foco visible al navegar con Tab.
- [ ] Cada botón dice lo que hace.
- [ ] Probado en un celular real (lo hace Mateo).
