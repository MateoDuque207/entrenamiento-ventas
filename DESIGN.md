# DESIGN.md

Fuente de verdad del frontend. Todo agente lo lee antes de tocar `index.html`, `css/` o la parte visual de `js/app.js`. Reemplaza a `docs/DISENO.md`.

Los textos visibles van en inglés. Este documento y el código, en español.

## 1. Identidad y referencias

La página es una herramienta interna de capacitación para vendedores de un programa que vende planes de Verizon. Usa el lenguaje visual de la marca con autorización del cliente, pero **no es un producto oficial de Verizon** y no se presenta como tal.

Lo que tomamos de la marca (refresh de junio de 2024):

- Fondo blanco y negro como base funcional; el rojo como señal de marca, no como relleno de todo.
- Un amarillo neón muy saturado reservado para precios y ofertas.
- Tipografía grotesca, negra, apretada y grande en titulares.
- Botones en píldora: negro sobre blanco, y amarillo solo sobre campos rojos.
- Bordes finos en vez de sombras.

Lo que **no** tomamos:

- El logo, la "V" ni el brillo amarillo del logo. Tampoco formas que los imiten.
- La tipografía propietaria Verizon NHG (no tenemos licencia).
- Fotografías o ilustraciones de la marca.

**Logo.** Hay un espacio reservado en el encabezado (`.marca-logo`). Solo se llena con un archivo oficial que entregue el cliente, junto con su permiso por escrito. Mientras tanto se muestra el texto "Sales training".

Referencias consultadas: comunicado oficial del refresh (verizon.com, 26/06/2024), verizon.com y verizon.com/business. Como apoyo, sin ser documentación oficial: designmdpro.app/websites/verizon, shadcn.io/design/verizon, cyen.co/verizon-rebrand y tiffanynewman.com/verizon.

## 2. Tokens

Todo color, radio, espacio y tiempo sale de estas variables. Nada de valores sueltos en el CSS.

```css
:root {
  /* Color */
  --rojo: #EE001E;          /* marca: campo de la portada, indicador activo, chips activos */
  --rojo-hover: #C8001A;
  --neon: #F8FF3C;          /* solo precios y ofertas, siempre con texto negro */
  --tinta: #000000;         /* texto principal, botón principal, bordes de controles */
  --tinta-2: #6F7171;       /* texto secundario y letra pequeña (4,9:1 sobre blanco) */
  --papel: #FFFFFF;         /* fondo de página y tarjetas */
  --niebla: #F4F4F4;        /* bandas de fondo alternas, filas de tabla */
  --filete: #D8DADA;        /* separadores y bordes de tarjeta */
  --filete-fuerte: #A7A7A7; /* bordes deshabilitados */
  --exito: #008331;         /* aprobado y respuesta correcta */
  --error: #D0001B;         /* errores; siempre con icono y texto */

  /* Tipografía */
  --fuente-titulo: "Inter Tight", "Helvetica Neue", Arial, sans-serif;
  --fuente-texto: "Inter", "Helvetica Neue", Arial, sans-serif;

  /* Espacio (base 8) */
  --e-1: 4px; --e-2: 8px; --e-3: 12px; --e-4: 16px;
  --e-5: 24px; --e-6: 32px; --e-7: 48px; --e-8: 64px; --e-9: 96px;

  /* Radios */
  --r-control: 4px;     /* inputs */
  --r-tarjeta: 12px;    /* tarjetas, opciones de respuesta */
  --r-pildora: 999px;   /* botones, chips */

  /* Movimiento */
  --t-rapido: 150ms;
  --t-normal: 200ms;
  --curva: cubic-bezier(.2, 0, 0, 1);

  /* Layout */
  --ancho-max: 1232px;
  --ancho-lectura: 720px;
  --alto-cabecera: 64px;
}
```

## 3. Color y roles

| Rol | Token | Dónde |
|---|---|---|
| Base | `--papel`, `--tinta` | Todo el fondo y el texto. |
| Marca | `--rojo` | Campo rojo de la portada; barra de progreso; indicador de sección activa; chip activo del selector de condición. Nunca en texto de párrafo. |
| Oferta | `--neon` | Bloque del precio en la etiqueta de equipo; nota del resultado cuando aprueba. Siempre con texto negro. Nunca sobre blanco sin borde negro de 1 px. |
| Acción | `--tinta` | Botón principal (negro). Sobre el campo rojo, el botón principal es `--neon` con texto negro. |
| Estado | `--exito`, `--error` | Siempre con icono y palabra, nunca solo color. |

Contrastes medidos: blanco sobre `--rojo` 4,5:1 (justo en el límite: úsalo solo en texto de 18 px o más, o en negrita de 14 px o más); negro sobre `--neon` 19,4:1; `--tinta-2` sobre blanco 4,9:1, pero sobre `--niebla` solo 4,5:1, así que en las bandas `--niebla` la letra pequeña va en `--tinta`; `--error` sobre blanco 5,7:1; `--exito` sobre blanco 4,9:1.

Regla de proporción por pantalla: blanco y negro ocupan casi todo; el rojo aparece como un campo grande (solo en la portada) o como líneas y chips; el neón aparece como máximo en un elemento por bloque de contenido.

## 4. Tipografía

Verizon NHG no tiene licencia de uso libre. La reemplazamos con **Inter Tight** (titulares) e **Inter** (texto), las dos con licencia OFL, servidas desde Google Fonts. Se cargan solo los pesos 400, 500, 600, 700 y 800.

| Token | Uso | Tamaño móvil / PC | Peso | Interlineado | Tracking |
|---|---|---|---|---|---|
| display | Título de la portada | 48 / 88 px | 800 | 0,95 | -0,03 em |
| h1 | Título de cada pantalla | 36 / 56 px | 800 | 1,0 | -0,025 em |
| h2 | Subtítulos | 24 / 32 px | 700 | 1,1 | -0,015 em |
| h3 | Nombre de equipo, pregunta fallada | 18 / 20 px | 700 | 1,25 | -0,01 em |
| precio | Precio grande de la etiqueta | 56 / 64 px | 800 | 0,9 | -0,03 em |
| cuerpo | Párrafos | 16 / 17 px | 400 | 1,5 | 0 |
| etiqueta | Labels, botones, chips | 15 px | 700 | 1,2 | 0,01 em |
| fino | Letra pequeña y notas | 13 px | 400 | 1,4 | 0 |

Reglas: los titulares van en sentence case, sin mayúsculas sostenidas. Las cifras de precio usan `font-variant-numeric: tabular-nums`. Largo de línea máximo de 70 caracteres en párrafos.

## 5. Espaciado, grid y composición

- Base 8 px. Solo los tokens `--e-*`.
- Contenedor general: `--ancho-max` (1232 px) centrado, con márgenes laterales de 24 px (móvil) y 48 px (PC).
- Grid de 12 columnas en PC con medianil de 24 px.
- **Portada (PC, ≥ 1024 px):** dos paneles a pantalla completa. Panel de marca a la izquierda (7 columnas, fondo `--rojo`, alto completo) y panel de acceso a la derecha (5 columnas, fondo blanco). La composición es asimétrica a propósito: el peso visual está en el rojo y la acción en el blanco.
- **Portada (móvil):** el panel rojo se vuelve una banda arriba (unos 45 % del alto de pantalla) y el formulario va debajo, en blanco.
- **Material (PC):** índice lateral de 3 columnas (sticky) y contenido de 9. Phone deals usa una cuadrícula `auto-fill, minmax(280px, 1fr)` dentro del contenido.
- **Examen y resultado (PC):** una columna de `--ancho-lectura` (720 px) centrada, sin tarjeta alrededor; el aire viene del fondo blanco.

## 6. Encabezado

- Alto `--alto-cabecera`, fondo blanco, filete inferior `--filete`.
- Izquierda: `.marca-logo` (logo oficial cuando exista) o el texto "Sales training" en `--fuente-titulo` 800, 20 px.
- Derecha, después de entrar: las iniciales del vendedor en un círculo negro de 32 px con texto blanco, y su nombre al lado (solo en PC).
- En la portada, el encabezado se superpone al panel rojo con texto blanco (sin fondo).

## 7. Botones

| Tipo | Estilo | Estados |
|---|---|---|
| Principal | Fondo `--tinta`, texto blanco, `--r-pildora`, alto 48 px, padding 0 28 px, `etiqueta` | Hover: fondo `#333`. Activo: escala .98. Deshabilitado: fondo `--filete`, texto `--tinta-2`. |
| Principal sobre rojo | Fondo `--neon`, texto negro | Hover: subrayado del texto. |
| Secundario | Transparente, borde 1 px `--tinta`, texto negro | Hover: fondo `--niebla`. |
| Enlace | Texto negro subrayado 1 px, separación 3 px | Hover: subrayado 2 px. |

En el móvil los botones principales ocupan el ancho completo. En PC tienen ancho automático (mínimo 200 px) y van alineados a la izquierda.

## 8. Formularios

- Label arriba, `etiqueta` 15 px 700.
- Input: alto 52 px, fondo blanco, borde 1 px `--tinta`, `--r-control`, padding 0 16 px, texto 17 px.
- Foco: borde 2 px `--tinta` y anillo de foco global.
- Error: borde 2 px `--error`, icono de alerta de 16 px y el mensaje debajo en `--error` 14 px. El mensaje se anuncia con `role="alert"`.
- El código semanal se muestra en mayúsculas con `letter-spacing: .08em` y `font-variant-numeric: tabular-nums`.

## 9. Iconografía

- Un solo set: **Lucide** (licencia ISC), copiado como SVG en línea dentro de `js/iconos.js`. Nada de CDN ni de fuentes de iconos.
- Trazo 2 px, 20 o 24 px, `currentColor`, `aria-hidden="true"` (el texto al lado da el significado).
- Íconos permitidos y su uso: `book-open` (material), `smartphone` (Phone deals), `table` (Plans and prices), `badge-percent` (Discounts), `list-checks` (examen), `check` (correcta), `x` (incorrecta), `alert-circle` (error), `arrow-right` (avanzar), `arrow-left` (volver), `quote` (guion), `info` (nota) y `repeat` (fin del ciclo).
- Ningún emoji, en ninguna parte.

## 10. Contenedores

- La regla es **pocos contenedores**: el contenido vive sobre el blanco de la página, separado por espacio y filetes.
- Tarjeta solo para: letra de acrónimo, etiqueta de equipo, opción de respuesta y pregunta fallada. Fondo blanco, borde 1 px `--filete`, `--r-tarjeta`, sin sombra.
- Etiqueta de equipo: nombre del equipo (h3), bloque del precio en `--neon` con borde 1 px negro, la línea "with {plan}" en `fino`, y las filas de planes separadas por filetes.
- Tablas: sin bordes verticales, encabezado con filete inferior de 2 px `--tinta`, filas con filete `--filete`, cifras alineadas a la derecha en `tabular-nums`.

### Bloques del entrenamiento

El título opcional es un h2 sobre el bloque. El texto libre alterna párrafos y viñetas. Los pasos llevan números de dos dígitos en Inter Tight junto al título en negrita y el detalle debajo.

Cada tarjeta de acrónimo destaca la letra en Inter Tight, seguida por la palabra en negrita y la explicación. Por debajo de 600 px, las tarjetas se apilan. Dentro de cada tarjeta, la letra se centra verticalmente en una columna izquierda de 48 px y la palabra aparece encima de la explicación a la derecha. Desde 600 px, la letra aparece encima del texto y las tarjetas se distribuyen en fila cuando hay espacio. En el diálogo, Rep habla desde la derecha en blanco sobre `--tinta`. Los demás turnos van a la izquierda sobre `--niebla`. Las acotaciones van en cursiva y `--tinta-2`.

El guion usa Inter Tight de 20 px en móvil y 24 px desde 1024 px, con peso 600 e interlineado 1,3. Lleva icono quote y filete izquierdo de 4 px en `--rojo`. Las listas positiva y negativa usan check en `--exito` y x en `--error`. Una pareja consecutiva comparte fila desde 600 px.

Las cifras destacan en Inter Tight, con etiqueta debajo. En móvil ocupan dos columnas. Desde 600 px se leen de izquierda a derecha con flechas entre valores. El ciclo conecta los pasos con flechas y termina con repeat y el texto “Repeat” para indicar la vuelta al inicio.

La nota combina info, texto en negrita y fondo `--niebla`. La tabla usa los filetes horizontales de esta sección y permite desplazamiento dentro del bloque cuando lo necesita.

## 11. Estados interactivos

| Elemento | Hover | Foco (teclado) | Elegido / activo |
|---|---|---|---|
| Botón | Ver tabla de botones | Anillo global | — |
| Chip de condición | Borde 2 px | Anillo global | Fondo `--rojo`, texto blanco |
| Opción de respuesta | Borde `--tinta` | Anillo global | Borde 2 px `--tinta`, círculo de la letra relleno en negro con letra blanca |
| Sección del índice | Texto subrayado | Anillo global | Barra de 4 px `--rojo` a la izquierda, texto 700 |

Anillo de foco global: `outline: 2px solid var(--tinta); outline-offset: 3px`. Sobre fondo rojo: `outline-color: var(--papel)`. Los títulos enfocados por código no muestran anillo (`:focus:not(:focus-visible)`).

## 12. Transiciones

- Cambios de estado: color, borde y fondo en `--t-rapido`, con `--curva`.
- Al cambiar de pantalla: el contenido entra con opacidad de 0 a 1 y un desplazamiento de 8 px en `--t-normal`. Solo eso.
- Resultado: la nota cuenta de 0 a su valor en 600 ms, una sola vez.
- Con `prefers-reduced-motion: reduce` no hay desplazamientos ni conteos; los cambios son inmediatos.

## 13. Accesibilidad

- WCAG 2.2 AA: contraste, foco visible, objetivos táctiles de al menos 44 × 44 px.
- Todo se puede usar con teclado; los grupos de opciones usan `role="radiogroup"` con flechas.
- Todo texto que viene del Sheet se pinta con `textContent`.
- El color nunca es el único indicador: los estados llevan icono y palabra.
- `lang="en"` y títulos en orden (un solo h1 por pantalla).

## 14. Responsive

| Ancho | Comportamiento |
|---|---|
| < 600 px | Una columna. Portada: banda roja arriba (sin el texto del encabezado, que repetiría el título) y formulario abajo. Índice del material oculto: se ve solo el progreso. Botones a ancho completo. Por debajo de 440 px, los chips de condición muestran "No trade-in", "Tier 1" y "Tier 2" en una sola línea. |
| 600–1023 px | Una columna más ancha (máx. 720 px). Phone deals en 2 columnas. |
| ≥ 1024 px | Portada en dos paneles. Material con índice lateral. Phone deals en 2 o 3 columnas. |

Se prueba siempre en 360, 768 y 1280 px.

## 15. Patrones prohibidos

- Glassmorphism, desenfoques de fondo, degradados (incluido cualquier brillo que imite el del logo).
- Sombras decorativas. La profundidad sale de filetes y contraste.
- Bento grids, cuadrículas de tarjetas sin un motivo de contenido.
- Badges o etiquetas decorativas ("New", "Hot") que no vengan del Sheet.
- Emojis, ilustraciones genéricas, fotos de stock.
- Texto de marketing inventado. Toda copia es funcional y sale de la spec.
- Más de un elemento neón por bloque; rojo en texto de párrafo.
- Mayúsculas sostenidas con tracking amplio como etiqueta sobre cada título.
- Componentes de librerías sin adaptar a estos tokens.
- El logo, la V o cualquier forma que los imite.

## 16. Criterios de aceptación visual

Un PR visual se aprueba solo si:

1. Usa únicamente los tokens de este archivo.
2. Se ve bien a 360, 768 y 1280 px, sin desplazamiento horizontal de la página.
3. La portada en PC tiene dos paneles y el campo rojo es el elemento dominante; en móvil, la banda roja y el formulario caben sin scroll en 360 × 780.
4. En cada pantalla hay un solo foco visual claro (portada: el título; material: el contenido; Phone deals: los precios en neón; resultado: la nota).
5. El neón aparece solo en precios y en la nota aprobada.
6. Los íconos son del set Lucide definido y tienen el mismo trazo.
7. Pasa el checklist de accesibilidad (sección 13) y Lighthouse Accesibilidad ≥ 95 en móvil.
8. Ningún patrón de la sección 15.
9. La lógica, la API, las validaciones y los textos de la spec no cambiaron.
10. Mateo lo aprobó en su celular.
