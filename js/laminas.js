// Láminas: una escena ilustrada por sección, dibujada con SVG a partir del contenido de esa sección.
// Se elige con la columna `icono` del Sheet. Los textos salen del Sheet y van con textContent.
// Reaccionan a los bloques de práctica por el evento "practica" del documento.
// Todas las escenas comparten lienzo (320 × 240), fondo de marca y paleta (ver DESIGN.md, Láminas).
import { icono } from "./iconos.js";
import { minutos, horaLlegada, estadoDia } from "./practica.js";

const NS = "http://www.w3.org/2000/svg";
const ANCHO = 320;
const ALTO = 240;

function svg(tipo, atributos = {}, padre = null) {
  const nodo = document.createElementNS(NS, tipo);
  for (const [nombre, valor] of Object.entries(atributos)) nodo.setAttribute(nombre, String(valor));
  if (padre) padre.append(nodo);
  return nodo;
}

function texto(contenido, atributos, padre) {
  const nodo = svg("text", atributos, padre);
  nodo.textContent = contenido;
  return nodo;
}

function crear(tipo, contenido = "", clase = "") {
  const nodo = document.createElement(tipo);
  nodo.textContent = contenido;
  if (clase) nodo.className = clase;
  return nodo;
}

function escena(descripcion, alto = ALTO) {
  const dibujo = svg("svg", { viewBox: `0 0 ${ANCHO} ${alto}`, role: "img", class: "dibujo-lamina" });
  svg("title", {}, dibujo).textContent = descripcion;
  return dibujo;
}

const lineasDe = fila => (fila?.texto || "").split(/\r\n?|\n/).map(linea => linea.trim()).filter(Boolean);
const bloque = (filas, tipo) => filas.find(fila => fila.tipo === tipo);
const bloques = (filas, tipo) => filas.filter(fila => fila.tipo === tipo);
const campos = linea => linea.split(" | ").map(campo => campo.trim());
const recortar = (frase, maximo) => frase.length > maximo ? frase.slice(0, maximo - 1).trimEnd() + "…" : frase;
const primeraFrase = frase => (/^.+?[.!?](?=\s|$)/.exec(frase || "")?.[0] || frase || "").trim();
// Ancho aproximado de un texto en el lienzo; basta para dimensionar pastillas.
const medir = (contenido, px) => Array.from(contenido).length * px * 0.56;

// Pastilla con texto. `ancla` es el punto central, o el borde derecho si alinear = "end".
function pastilla(contenido, x, y, padre, { clase = "pastilla", px = 13, alinear = "middle" } = {}) {
  const ancho = medir(contenido, px) + 22;
  const izquierda = alinear === "end" ? x - ancho : x - ancho / 2;
  const grupo = svg("g", { class: clase }, padre);
  svg("rect", { x: izquierda, y: y - 14, width: ancho, height: 28, rx: 14 }, grupo);
  texto(contenido, { x: izquierda + ancho / 2, y: y + 4.5, "text-anchor": "middle", style: `font-size:${px}px` }, grupo);
  return { grupo, izquierda, ancho };
}

// Copia un ícono de Lucide (24 × 24) dentro del dibujo, escalado.
function iconoEn(nombre, x, y, lado, padre, clase = "trazo-icono") {
  const grupo = svg("g", { transform: `translate(${x} ${y}) scale(${lado / 24})`, class: clase }, padre);
  grupo.append(...icono(nombre).childNodes);
  return grupo;
}

function persona(cx, cy, escala, padre, clase = "relleno-blanco") {
  const grupo = svg("g", { class: clase }, padre);
  svg("circle", { cx, cy: cy - 7 * escala, r: 6.5 * escala }, grupo);
  svg("path", { d: `M ${cx - 12 * escala} ${cy + 13 * escala} a ${12 * escala} ${12 * escala} 0 0 1 ${24 * escala} 0 z` }, grupo);
  return grupo;
}

function chispas(padre, puntos) {
  const grupo = svg("g", { class: "chispas" }, padre);
  for (const [x, y, forma, giro = 0] of puntos) {
    if (forma === "o") svg("circle", { cx: x, cy: y, r: 4, class: "relleno-claro" }, grupo);
    else if (forma === "+") svg("path", { d: `M ${x - 5} ${y} h 10 M ${x} ${y - 5} v 10`, class: "trazo-blanco" }, grupo);
    else svg("rect", { x: x - 5, y: y - 2.5, width: 10, height: 5, rx: 1.5, transform: `rotate(${giro} ${x} ${y})`, class: forma === "oro" ? "relleno-oro" : "relleno-palido" }, grupo);
  }
  return grupo;
}

// Escucha los bloques de práctica mientras la lámina esté en pantalla.
// Una sola escena escucha a la vez: al montar otra, la anterior se suelta y su SVG se libera.
let soltarAnterior = null;
function escuchar(raiz, alCambiar) {
  soltarAnterior?.();
  const manejar = evento => {
    if (!raiz.isConnected) {
      soltar();
      return;
    }
    alCambiar(evento.detail || {});
  };
  const soltar = () => {
    document.removeEventListener("practica", manejar);
    if (soltarAnterior === soltar) soltarAnterior = null;
  };
  document.addEventListener("practica", manejar);
  soltarAnterior = soltar;
}

function punto(cx, cy, radio, grados) {
  const angulo = (grados - 90) * Math.PI / 180;
  return [cx + radio * Math.cos(angulo), cy + radio * Math.sin(angulo)];
}

function arco(cx, cy, radio, desde, hasta) {
  const [x1, y1] = punto(cx, cy, radio, desde);
  const [x2, y2] = punto(cx, cy, radio, hasta);
  const barrido = ((hasta - desde) % 360 + 360) % 360;
  return `M ${x1} ${y1} A ${radio} ${radio} 0 ${barrido > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}


function pie(titulo, detalle = "") {
  const nodo = crear("div", "", "pie-lamina");
  if (titulo) nodo.append(crear("strong", titulo));
  if (detalle) nodo.append(crear("span", detalle));
  return nodo;
}

// Bienvenida: puerta abierta con luz, tapete y un saludo.
function bienvenida(filas) {
  const dibujo = escena("An open door with a welcome mat");
  svg("rect", { x: 0, y: 206, width: ANCHO, height: 34, class: "relleno-oscuro suave" }, dibujo);
  svg("polygon", { points: "118,206 214,206 262,240 70,240", class: "relleno-palido luz" }, dibujo);
  svg("rect", { x: 112, y: 46, width: 108, height: 160, rx: 4, class: "relleno-blanco" }, dibujo);
  svg("rect", { x: 120, y: 54, width: 92, height: 152, class: "relleno-palido" }, dibujo);
  svg("polygon", { points: "120,54 84,42 84,222 120,206", class: "relleno-blanco sombra" }, dibujo);
  svg("circle", { cx: 93, cy: 132, r: 4.5, class: "relleno-oscuro" }, dibujo);
  svg("rect", { x: 132, y: 212, width: 76, height: 16, rx: 4, class: "relleno-oscuro" }, dibujo);
  texto("Welcome", { x: 170, y: 224, class: "rotulo-escena pequeno", "text-anchor": "middle" }, dibujo);
  svg("circle", { cx: 258, cy: 78, r: 34, class: "relleno-oro sombra" }, dibujo);
  iconoEn("hand", 240, 60, 36, svg("g", { class: "saludo" }, dibujo), "trazo-icono oscuro");
  chispas(dibujo, [[40, 60, "oro", 20], [58, 150, "o"], [286, 150, "+"], [214, 28, "palido", -30], [26, 112, "+"], [296, 26, "o"]]);
  const frase = primeraFrase(lineasDe(bloque(filas, "texto"))[0]);
  return [dibujo, frase ? pie(recortar(frase, 70)) : null];
}

// Reloj con el turno de hoy en arco, la hora de llegada y la semana debajo.
function reloj(filas) {
  const dias = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const hoy = dias[new Date().getDay()];
  const semana = lineasDe(bloque(filas, "semana")).map(campos);
  const turno = semana.find(([dia]) => dia === hoy) || [];
  // Tres casos distintos: turno con horas, descanso escrito y hoy sin datos (o con otra cosa).
  const estadoHoy = turno[0] ? estadoDia(turno[1], turno[2]) : "sin-datos";
  const entrada = minutos(turno[1]);
  const salida = minutos(turno[2]);
  const trabaja = estadoHoy === "turno";
  const descripcion = trabaja ? `Today's shift on a clock: ${turno[1]} to ${turno[2]}`
    : estadoHoy === "libre" ? "Clock: today is a day off" : "Clock: check your week for today's shift";
  const dibujo = escena(descripcion, 260);
  const cx = 160;
  const cy = 104;
  svg("circle", { cx, cy, r: 84, class: "relleno-oscuro suave" }, dibujo);
  svg("circle", { cx, cy, r: 70, class: "relleno-blanco sombra" }, dibujo);
  for (let i = 0; i < 60; i++) {
    const [x1, y1] = punto(cx, cy, 63, i * 6);
    const [x2, y2] = punto(cx, cy, i % 5 ? 59 : 53, i * 6);
    svg("line", { x1, y1, x2, y2, class: i % 5 ? "trazo-oscuro fino" : "trazo-oscuro" }, dibujo);
  }
  const grados = total => (total % 720) / 2;
  if (trabaja) {
    svg("path", { d: arco(cx, cy, 78, grados(entrada), grados(salida)), class: "arco-claro anim-trazo", pathLength: 1 }, dibujo);
    const llegada = entrada - 15;
    const [lx, ly] = punto(cx, cy, 78, grados(llegada));
    svg("circle", { cx: lx, cy: ly, r: 9, class: "relleno-oro borde-oscuro" }, dibujo);
    const [hx, hy] = punto(cx, cy, 34, grados(llegada));
    const [mx, my] = punto(cx, cy, 50, (llegada % 60) * 6);
    const agujas = svg("g", { class: "anim-agujas", style: `transform-origin:${cx}px ${cy}px` }, dibujo);
    svg("line", { x1: cx, y1: cy, x2: hx, y2: hy, class: "aguja gruesa" }, agujas);
    svg("line", { x1: cx, y1: cy, x2: mx, y2: my, class: "aguja" }, agujas);
  }
  svg("circle", { cx, cy, r: 5, class: "relleno-oro borde-oscuro" }, dibujo);
  // La semana: días de trabajo, hoy y días libres.
  if (semana.length) {
    const paso = 280 / semana.length;
    semana.forEach(([dia, inicio], i) => {
      const x = 20 + paso * i + paso / 2;
      const libre = estadoDia(inicio, semana[i][2]) === "libre";
      const esHoy = dia === hoy;
      svg("circle", { cx: x, cy: 226, r: 15, class: esHoy ? "relleno-oro" : libre ? "contorno-palido" : "relleno-blanco" }, dibujo);
      texto(dia.slice(0, 1), { x, y: 231, class: libre && !esHoy ? "rotulo-escena pequeno" : "rotulo-escena pequeno oscuro", "text-anchor": "middle" }, dibujo);
    });
  }
  return [dibujo, trabaja ? pie(`Arrive by ${horaLlegada(entrada)}`, `Today: ${turno[1]} – ${turno[2]}`)
    : estadoHoy === "libre" ? pie("Today is your day off", "Check your week.") : pie("Your shift", "Check your week.")];
}

// Cara: sonrisa, ojos y chispas. Cada tarjeta volteada enciende su parte y su pastilla.
function cara(filas) {
  const palabras = lineasDe(bloque(filas, "tarjetas")).map(campos).map(([, palabra]) => palabra).filter(Boolean).slice(0, 3);
  const dibujo = escena("A face: " + (palabras.join(", ") || "smile, eye contact and enthusiasm"));
  const cx = 160;
  const cy = 98;
  svg("circle", { cx, cy, r: 70, class: "relleno-oscuro suave" }, dibujo);
  svg("circle", { cx, cy, r: 60, class: "relleno-blanco sombra" }, dibujo);
  const sonrisa = svg("path", { d: `M ${cx - 32} ${cy + 12} Q ${cx} ${cy + 50} ${cx + 32} ${cy + 12}`, class: "parte trazo-oscuro grueso" }, dibujo);
  const ojos = svg("g", { class: "parte relleno-oscuro" }, dibujo);
  svg("ellipse", { cx: cx - 22, cy: cy - 14, rx: 7, ry: 10 }, ojos);
  svg("ellipse", { cx: cx + 22, cy: cy - 14, rx: 7, ry: 10 }, ojos);
  const brillo = svg("g", { class: "parte trazo-blanco grueso" }, dibujo);
  for (const grados of [-60, -30, 30, 60, 210, 150]) {
    const [x1, y1] = punto(cx, cy, 80, grados);
    const [x2, y2] = punto(cx, cy, 96, grados);
    svg("line", { x1, y1, x2, y2 }, brillo);
  }
  const partes = [sonrisa, ojos, brillo];
  const anchos = palabras.map(palabra => medir(palabra, 13) + 22);
  const total = anchos.reduce((suma, ancho) => suma + ancho, 0) + 8 * Math.max(0, anchos.length - 1);
  let x = (ANCHO - total) / 2;
  const pastillas = palabras.map((palabra, i) => {
    const { grupo } = pastilla(palabra, x + anchos[i] / 2, 212, dibujo, { clase: "pastilla oscura" });
    x += anchos[i] + 8;
    return grupo;
  });
  return [dibujo, null, raiz => escuchar(raiz, ({ tipo, indice, volteada }) => {
    if (tipo !== "tarjetas") return;
    partes[indice]?.classList.toggle("encendida", Boolean(volteada));
    pastillas[indice]?.classList.toggle("encendida", Boolean(volteada));
  })];
}

// Teléfonos: el equipo viejo se cambia por uno nuevo con su precio más bajo.
function telefonos(filas) {
  const ofertas = lineasDe(bloque(filas, "buscador")).slice(1).map(campos).filter(campo => campo.length >= 2);
  const precios = ofertas.map(campo => campo.at(-1)).filter(Boolean);
  // "Free" vale 0; "$7/mo" vale 7. Si algún precio no se puede leer, no se anuncia un mínimo.
  const valor = precio => {
    if (/free/i.test(precio)) return 0;
    const numero = /(\d[\d,]*(?:\.\d+)?)/.exec(String(precio));
    const leido = numero ? Number(numero[1].replace(/,/g, "")) : NaN;
    return Number.isFinite(leido) ? leido : null;
  };
  const comparables = precios.length > 0 && precios.every(precio => valor(precio) !== null);
  const mejor = comparables ? precios.slice().sort((a, b) => valor(a) - valor(b))[0] : null;
  const dibujo = escena("Trade in an old phone for a new one" + (mejor ? `, from ${mejor}` : ""));
  // Viejo
  const viejo = svg("g", { transform: "rotate(-10 78 128)" }, dibujo);
  svg("rect", { x: 46, y: 70, width: 64, height: 116, rx: 12, class: "relleno-oscuro" }, viejo);
  svg("rect", { x: 52, y: 80, width: 52, height: 90, rx: 4, class: "relleno-palido apagado" }, viejo);
  svg("path", { d: "M 62 90 L 78 112 L 70 124 L 92 152", class: "trazo-oscuro fino" }, viejo);
  // Flecha de cambio
  svg("path", { d: "M 116 92 C 140 62, 168 62, 186 84", class: "trazo-blanco grueso punteado" }, dibujo);
  svg("path", { d: "M 178 72 L 188 86 L 172 90", class: "trazo-blanco grueso" }, dibujo);
  // Nuevo
  svg("rect", { x: 186, y: 44, width: 84, height: 160, rx: 16, class: "relleno-blanco sombra" }, dibujo);
  svg("rect", { x: 193, y: 56, width: 70, height: 132, rx: 6, class: "relleno-claro" }, dibujo);
  svg("rect", { x: 216, y: 49, width: 24, height: 5, rx: 2.5, class: "relleno-oscuro" }, dibujo);
  svg("circle", { cx: 228, cy: 104, r: 22, class: "relleno-blanco translucido" }, dibujo);
  iconoEn("check", 216, 92, 24, dibujo, "trazo-icono");
  if (mejor) {
    const etiqueta = svg("g", { transform: "rotate(-8 250 186)", class: "etiqueta-precio" }, dibujo);
    const ancho = Math.max(62, medir(mejor, 18) + 30);
    svg("path", { d: `M 222 168 h ${ancho} v 36 h -${ancho} l -14 -18 z`, class: "relleno-oro borde-oscuro" }, etiqueta);
    svg("circle", { cx: 220, cy: 186, r: 3.5, class: "relleno-oscuro" }, etiqueta);
    texto(mejor, { x: 222 + ancho / 2 - 2, y: 193, class: "cifra-escena oscuro", "text-anchor": "middle" }, etiqueta);
  }
  chispas(dibujo, [[30, 40, "+"], [150, 200, "o"], [296, 60, "palido", 25], [140, 30, "oro", -15]]);
  const titulo = bloque(filas, "buscador")?.titulo;
  return [dibujo, pie(titulo || "", ofertas.length ? `${ofertas.length} offers to match` : "")];
}

// Conversación: un chat en la puerta. Cada pregunta del vendedor (derecha) y la respuesta del cliente debajo (izquierda).
function conversacion(filas) {
  const fila = bloque(filas, "pasos");
  const preguntas = lineasDe(fila).map(campos).map(([titulo]) => titulo).filter(Boolean).slice(0, 4);
  const dibujo = escena("A conversation at the door: " + preguntas.join(", "));
  const paso = Math.min(54, 216 / Math.max(1, preguntas.length));
  preguntas.forEach((pregunta, i) => {
    const y = 14 + i * paso;
    // Vendedor, a la derecha, con la cola hacia su lado.
    const ancho = medir(pregunta, 14) + 54;
    const x = 268 - ancho;
    svg("circle", { cx: 292, cy: y + 14, r: 13, class: "relleno-oro" }, dibujo);
    persona(292, y + 16, .62, dibujo, "relleno-oscuro");
    svg("path", { d: `M ${x + 13} ${y} h ${ancho - 26} a 13 13 0 0 1 13 13 a 13 13 0 0 1 -9 12.4 l 5 7 l -13 -6.4 h ${-(ancho - 30)} a 13 13 0 0 1 0 -26 z`, class: "relleno-blanco sombra" }, dibujo);
    svg("circle", { cx: x + 20, cy: y + 13, r: 9.5, class: "relleno-claro" }, dibujo);
    texto(String(i + 1), { x: x + 20, y: y + 17.5, class: "rotulo-escena pequeno", "text-anchor": "middle" }, dibujo);
    texto(pregunta, { x: x + 36, y: y + 18, class: "rotulo-escena oscuro" }, dibujo);
    // Cliente, debajo y a la izquierda: escribe su respuesta.
    const yc = y + 26;
    svg("circle", { cx: 28, cy: yc + 12, r: 13, class: "relleno-palido" }, dibujo);
    persona(28, yc + 14, .62, dibujo, "relleno-oscuro");
    const xc = 62;
    svg("path", { d: `M ${xc} ${yc} h 34 a 11 11 0 0 1 0 22 h -34 l -12 5 l 4 -7 a 11 11 0 0 1 8 -20 z`, class: "relleno-oscuro" }, dibujo);
    for (const dx of [6, 17, 28]) svg("circle", { cx: xc + dx, cy: yc + 11, r: 2.8, class: "relleno-palido" }, dibujo);
  });
  return [dibujo, pie(fila?.titulo || "", "Ask, listen, then pitch.")];
}

// AIR: tres pasos para que la objeción pase de largo.
function aire(filas) {
  const fila = bloque(filas, "acronimo");
  const letras = lineasDe(fila).map(campos).slice(0, 3);
  const dibujo = escena(`${fila?.titulo || "Method"}: ` + letras.map(([, palabra]) => palabra).join(", "));
  for (const [d, clase] of [["M 10 46 C 80 20, 130 70, 210 40 S 300 30, 312 44", "trazo-palido"], ["M 30 70 C 100 50, 150 90, 230 62", "trazo-palido fino"]]) {
    svg("path", { d, class: clase }, dibujo);
  }
  const xs = [60, 160, 260];
  svg("path", { d: "M 60 136 C 100 176, 120 176, 160 136 S 220 96, 260 136", class: "trazo-claro grueso punteado" }, dibujo);
  letras.forEach(([letra, palabra], i) => {
    const x = xs[i];
    svg("circle", { cx: x, cy: 136, r: 36, class: i === letras.length - 1 ? "relleno-oro sombra" : "relleno-blanco sombra" }, dibujo);
    texto(letra, { x, y: 150, class: "letra-escena", "text-anchor": "middle" }, dibujo);
    texto(recortar(palabra, 14), { x, y: 200, class: "rotulo-escena", "text-anchor": "middle" }, dibujo);
  });
  const objecion = pastilla("No thanks", 52, 64, dibujo, { clase: "pastilla oscura" });
  objecion.grupo.classList.add("objecion");
  const frase = lineasDe(bloque(filas, "texto"))[0];
  return [dibujo, pie(fila?.titulo || "", frase ? recortar(frase, 80) : "")];
}

// Ciclo: los pasos en un anillo que vuelve a empezar, con la nota clave en el centro.
function bucle(filas) {
  const pasos = lineasDe(bloque(filas, "ciclo")).slice(0, 6);
  const nota = lineasDe(bloque(filas, "nota"))[0] || "";
  const dibujo = escena("The loop: " + pasos.join(", "));
  const cx = 160;
  const cy = 122;
  const r = 82;
  svg("circle", { cx, cy, r, class: "anillo-palido" }, dibujo);
  const defs = svg("defs", {}, dibujo);
  const id = "punta-bucle-" + Math.random().toString(36).slice(2, 8);
  const marcador = svg("marker", { id, viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto" }, defs);
  svg("path", { d: "M 0 0 L 10 5 L 0 10 z", class: "relleno-oro" }, marcador);
  pasos.forEach((paso, i) => {
    const grados = i * 360 / pasos.length;
    const siguiente = (i + 1) * 360 / pasos.length;
    svg("path", { d: arco(cx, cy, r, grados + 22, siguiente - 24), class: "trazo-oro grueso anim-trazo", pathLength: 1, style: `--i:${i}`, "marker-end": `url(#${id})` }, dibujo);
  });
  pasos.forEach((paso, i) => {
    const [x, y] = punto(cx, cy, r, i * 360 / pasos.length);
    pastilla(recortar(paso, 12), Math.min(Math.max(x, 52), 268), y, dibujo, { clase: i === 0 ? "pastilla oro" : "pastilla" });
  });
  svg("circle", { cx, cy, r: 48, class: "relleno-blanco sombra" }, dibujo);
  if (nota && nota.length <= 16) {
    const [antes, despues] = nota.includes("=") ? nota.split("=").map(parte => parte.trim()) : [nota, ""];
    texto(antes, { x: cx, y: despues ? cy - 2 : cy + 6, class: "rotulo-escena oscuro", "text-anchor": "middle" }, dibujo);
    if (despues) texto(despues, { x: cx, y: cy + 22, class: "cifra-escena oscuro", "text-anchor": "middle" }, dibujo);
  } else {
    iconoEn("repeat", cx - 18, cy - 18, 36, dibujo, "trazo-icono oscuro");
  }
  return [dibujo, null];
}

// Señales: la persona en la puerta; lo que dice y lo que hace, con sus señales a favor y en contra.
function senales(filas) {
  const cuenta = fila => lineasDe(fila).length;
  const [dicePos, hacePos] = bloques(filas, "positivo").map(cuenta);
  const [diceNeg, haceNeg] = bloques(filas, "negativo").map(cuenta);
  const total = (dicePos || 0) + (hacePos || 0);
  const totalNeg = (diceNeg || 0) + (haceNeg || 0);
  const dibujo = escena(`Reading the prospect: ${total} buying signs and ${totalNeg} red flags`);
  svg("rect", { x: 0, y: 214, width: ANCHO, height: 26, class: "relleno-oscuro suave" }, dibujo);
  svg("rect", { x: 118, y: 74, width: 84, height: 140, rx: 4, class: "relleno-blanco" }, dibujo);
  svg("rect", { x: 125, y: 81, width: 70, height: 133, class: "relleno-oscuro" }, dibujo);
  persona(160, 168, 2.1, dibujo, "relleno-claro");
  const tarjeta = (x, y, simbolo, rotulo, pos, neg, cola) => {
    const grupo = svg("g", { class: "sombra" }, dibujo);
    svg("rect", { x, y, width: 96, height: 76, rx: 12, class: "relleno-blanco" }, grupo);
    const punta = cola > 0 ? x + 74 : x + 22;
    svg("path", { d: `M ${punta - 8} ${y + 74} L ${punta + cola * 14} ${y + 92} L ${punta + 8} ${y + 74} Z`, class: "relleno-blanco" }, grupo);
    iconoEn(simbolo, x + 10, y + 11, 18, dibujo, "trazo-icono azul");
    texto(rotulo, { x: x + 34, y: y + 25, class: "rotulo-escena oscuro pequeno" }, dibujo);
    if (pos != null) {
      texto(`+${pos}`, { x: x + 12, y: y + 60, class: "cifra-escena bien" }, dibujo);
      texto(`−${neg ?? 0}`, { x: x + 54, y: y + 60, class: "cifra-escena mal" }, dibujo);
    }
  };
  tarjeta(12, 22, "message-circle", "They say", dicePos, diceNeg, 1);
  tarjeta(212, 22, "eye", "They do", hacePos, haceNeg, -1);
  return [dibujo, pie(`${total} buying signs, ${totalNeg} red flags`, "Read both before you close.")];
}

// Escalera: un peldaño por paso, el trofeo arriba y un peldaño punteado para el paso que falta.
function escalera(filas) {
  const pasos = Math.min(lineasDe(bloque(filas, "pasos")).length || 8, 10);
  const extra = bloque(filas, "tarjetas") ? 1 : 0;
  const dibujo = escena(`${pasos} steps to success`);
  const total = pasos + extra;
  const ancho = 272 / total;
  const base = 222;
  for (let i = 0; i < total; i++) {
    const alto = 26 + i * (130 / total);
    const x = 24 + i * ancho;
    const ultimo = i === pasos;
    if (ultimo) {
      svg("rect", { x, y: base - alto, width: ancho - 3, height: alto, rx: 3, class: "contorno-palido punteado" }, dibujo);
      texto(String(i + 1) + "?", { x: x + (ancho - 3) / 2, y: base - 10, class: "rotulo-escena pequeno", "text-anchor": "middle" }, dibujo);
      continue;
    }
    svg("rect", { x, y: base - alto, width: ancho - 3, height: alto, rx: 3, class: (i === pasos - 1 ? "relleno-oro" : i % 2 ? "relleno-palido" : "relleno-blanco") + " anim-barra", style: `--i:${i}` }, dibujo);
    svg("rect", { x, y: base - alto, width: ancho - 3, height: 6, rx: 2, class: "relleno-oscuro suave" }, dibujo);
    texto(String(i + 1), { x: x + (ancho - 3) / 2, y: base - 10, class: "rotulo-escena pequeno oscuro", "text-anchor": "middle" }, dibujo);
  }
  // Trofeo sobre el último peldaño real.
  const xt = 24 + (pasos - 1) * ancho + (ancho - 3) / 2;
  const yt = base - (26 + (pasos - 1) * (130 / total)) - 34;
  svg("circle", { cx: xt, cy: yt, r: 30, class: "relleno-blanco sombra" }, dibujo);
  iconoEn("trophy", xt - 17, yt - 17, 34, dibujo, "trazo-icono oscuro");
  persona(24 + ancho * 0.5, base - 26 - 22, 1, dibujo, "relleno-oro");
  chispas(dibujo, [[xt - 52, yt - 20, "+"], [xt + 10, yt - 46, "oro", 30], [xt - 30, yt + 30, "o"], [60, 60, "palido", 20], [120, 40, "+"]]);
  const pista = lineasDe(bloque(filas, "tarjetas")).map(campos)[0];
  return [dibujo, pie(filas[0]?.seccion || "", pista?.[2] ? recortar(pista[2], 90) : "")];
}

// Puertas: una calle de 100 puertas; cada color es hasta dónde llegó esa puerta.
function puertas(filas) {
  const etapas = lineasDe(bloque(filas, "embudo")).map(campos)
    .map(([valor, etiqueta]) => ({ valor: Number(String(valor).replace(/[^\d.]/g, "")), etiqueta }))
    .filter(etapa => etapa.valor > 0);
  const base = etapas[0]?.valor || 100;
  const por100 = etapas.map(etapa => Math.round(etapa.valor * 100 / base));
  const dibujo = escena("Out of every 100 doors: " + etapas.map((etapa, i) => `${por100[i]} ${etapa.etiqueta}`).join(", "), 176);
  const clases = ["puerta", "puerta habla", "puerta presenta", "puerta cierra", "puerta vende"];
  for (let i = 0; i < 100; i++) {
    let nivel = 0;
    por100.forEach((cantidad, etapa) => { if (i < cantidad) nivel = etapa; });
    const x = 14 + (i % 20) * 14.8;
    const y = 16 + Math.floor(i / 20) * 31;
    svg("path", { d: `M ${x} ${y + 24} v -18 a 5.5 5.5 0 0 1 11 0 v 18 z`, class: clases[Math.min(nivel, clases.length - 1)], style: `--i:${i}` }, dibujo);
  }
  svg("rect", { x: 0, y: 168, width: ANCHO, height: 8, class: "relleno-oscuro suave" }, dibujo);
  const leyenda = crear("ul", "", "leyenda-lamina");
  etapas.forEach((etapa, i) => {
    if (i === 0) return;
    const item = crear("li");
    item.append(crear("span", "", "muestra " + (clases[Math.min(i, clases.length - 1)].split(" ")[1] || "")), crear("strong", String(por100[i])), crear("span", etapa.etiqueta));
    leyenda.append(item);
  });
  const nodo = pie("Out of every 100 doors");
  nodo.append(leyenda);
  return [dibujo, nodo];
}

// Tablero 2×2: cada respuesta del ejercicio enciende su letra.
function tablero(filas) {
  // Solo las líneas con letra y palabra: una fila incompleta no rompe el tablero.
  const acronimo = lineasDe(bloque(filas, "acronimo")).map(campos).filter(([letra, palabra]) => letra && palabra).slice(0, 4);
  if (!acronimo.length) return [null, null];
  const tabla = crear("div", "", "tablero-lamina");
  const celdas = new Map();
  for (const [letra, palabra] of acronimo) {
    const celda = crear("div", "", "celda-tablero");
    const cuenta = crear("span", "", "cuenta-tablero");
    celda.append(crear("strong", letra), crear("span", palabra), cuenta);
    celdas.set(palabra.toLowerCase(), { celda, cuenta, total: 0 });
    tabla.append(celda);
  }
  return [tabla, pie(bloque(filas, "acronimo")?.titulo || "", "Sort the lines below to light them up."), raiz => escuchar(raiz, ({ tipo, categoria, acierto }) => {
    const destino = tipo === "clasificar" && celdas.get(String(categoria).toLowerCase());
    if (!destino) return;
    if (acierto) destino.cuenta.textContent = `${++destino.total} sorted`;
    destino.celda.classList.remove("activa");
    void destino.celda.offsetWidth;
    destino.celda.classList.add("activa");
  })];
}

// Curva: cada "Yes" del tren sube un punto hasta el cierre.
function curva(filas) {
  const preguntas = Math.min(lineasDe(bloque(filas, "impulso")).filter(linea => !linea.startsWith("= ")).length || 3, 3);
  const dibujo = escena(`The impulse curve: ${preguntas} yes's, then close`);
  const defs = svg("defs", {}, dibujo);
  const id = "area-curva-" + Math.random().toString(36).slice(2, 8);
  const degradado = svg("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  svg("stop", { offset: "0", class: "parada-alta" }, degradado);
  svg("stop", { offset: "1", class: "parada-baja" }, degradado);
  for (const y of [70, 120, 170]) svg("line", { x1: 26, y1: y, x2: 300, y2: y, class: "trazo-palido fino punteado" }, dibujo);
  const trazo = "M 26 206 C 110 204, 150 170, 186 124 S 250 42, 290 34";
  svg("path", { d: trazo + " L 290 214 L 26 214 Z", fill: `url(#${id})`, class: "anim-area" }, dibujo);
  svg("path", { d: trazo, class: "trazo-blanco muy-grueso anim-trazo", pathLength: 1 }, dibujo);
  svg("line", { x1: 26, y1: 214, x2: 304, y2: 214, class: "trazo-palido" }, dibujo);
  const lugares = [[96, 196], [152, 162], [200, 104]].slice(0, preguntas);
  const puntos = lugares.map(([x, y], i) => {
    const p = svg("circle", { cx: x, cy: y, r: 11, class: "punto-curva" }, dibujo);
    texto(`Yes ${i + 1}`, { x: x + 14, y: y + 24, class: "rotulo-escena pequeno", "text-anchor": "start" }, dibujo);
    return p;
  });
  svg("line", { x1: 290, y1: 34, x2: 290, y2: 2, class: "trazo-blanco" }, dibujo);
  svg("path", { d: "M 290 3 h 24 l -6 7 l 6 7 h -24 z", class: "relleno-oro" }, dibujo);
  const cierre = svg("circle", { cx: 290, cy: 34, r: 14, class: "punto-curva meta" }, dibujo);
  texto("Close", { x: 270, y: 40, class: "rotulo-escena", "text-anchor": "end" }, dibujo);
  return [dibujo, pie(bloque(filas, "impulso")?.titulo || "", "Each yes builds momentum."), raiz => escuchar(raiz, ({ tipo, respondidas = 0, total = 0 }) => {
    if (tipo !== "impulso") return;
    puntos.forEach((p, i) => p.classList.toggle("lleno", i < respondidas));
    cierre.classList.toggle("lleno", total > 0 && respondidas >= total);
  })];
}

// Diana: la fórmula, de afuera hacia adentro, y la flecha en el centro. Si la sección tiene el
// ejercicio de ordenar, los pasos se ven como "?" hasta resolverlo, para no regalar la respuesta.
function diana(filas) {
  const pasos = lineasDe(bloque(filas, "ordenar")).map(linea => campos(linea)[0]).filter(Boolean).slice(0, 4);
  const conEjercicio = pasos.length > 0;
  const dibujo = escena(conEjercicio ? "Target: put the steps below in order to reveal them on the target" : "Target");
  const cx = 92;
  const cy = 124;
  const radios = [80, 59, 38, 17];
  const clases = ["relleno-blanco sombra", "relleno-palido", "relleno-claro", "relleno-oro"];
  radios.forEach((r, i) => svg("circle", { cx, cy, r, class: clases[i] }, dibujo));
  const reveladas = [];
  const ocultas = [];
  pasos.forEach((paso, i) => {
    const y = 48 + i * 50;
    const r = radios[i] - 10;
    const [px, py] = [cx + r * 0.82, cy - r * 0.58 + i * 12 - 6];
    const clase = i === pasos.length - 1 ? "pastilla oro" : "pastilla";
    const real = pastilla(recortar(paso, 20), 310, y, dibujo, { clase, px: 12.5, alinear: "end" });
    const pista = pastilla(String(i + 1) + "  ?", 310, y, dibujo, { clase, px: 12.5, alinear: "end" });
    real.grupo.classList.add("oculta");
    reveladas.push(real.grupo);
    ocultas.push(pista.grupo);
    const linea = svg("path", { d: `M ${pista.izquierda} ${y} L ${px} ${py}`, class: "trazo-blanco fino" }, dibujo);
    linea.dataset.real = real.izquierda;
    linea.dataset.pista = pista.izquierda;
    reveladas.push(linea);
    svg("circle", { cx: px, cy: py, r: 3.5, class: "relleno-oscuro" }, dibujo);
  });
  // Flecha clavada en el centro.
  const flecha = svg("g", { class: "anim-flecha" }, dibujo);
  svg("line", { x1: cx, y1: cy, x2: cx - 62, y2: cy - 92, class: "flecha-diana" }, flecha);
  svg("path", { d: `M ${cx - 62} ${cy - 92} l -4 -14 l 10 6 z M ${cx - 62} ${cy - 92} l -14 -4 l 6 10 z`, class: "relleno-oscuro" }, flecha);
  const mostrar = visible => {
    for (const grupo of ocultas) grupo.classList.toggle("oculta", visible);
    for (const nodo of reveladas) {
      // La línea guía arranca en el borde de la pastilla que esté a la vista.
      if (nodo.tagName === "path") {
        nodo.setAttribute("d", nodo.getAttribute("d").replace(/^M [\d.]+ /, `M ${visible ? nodo.dataset.real : nodo.dataset.pista} `));
      } else nodo.classList.toggle("oculta", !visible);
    }
  };
  const recordatorio = lineasDe(bloque(filas, "pasos")).map(campos).find(([titulo]) => /timing/i.test(titulo));
  const nota = pie(conEjercicio ? "Put the steps in order to reveal them" : "", recordatorio?.[1] ? recortar(recordatorio[1], 90) : "");
  return [dibujo, nota, raiz => escuchar(raiz, ({ tipo, correcto, reinicio }) => {
    if (tipo !== "ordenar") return;
    if (correcto) {
      mostrar(true);
      nota.querySelector("strong").textContent = "That's the formula";
    } else if (reinicio) {
      mostrar(false);
      nota.querySelector("strong").textContent = "Put the steps in order to reveal them";
    }
  })];
}

// Semana de trabajo: los primeros días cubren los gastos y los últimos son ahorro.
function semanaDinero(filas) {
  const cifras = lineasDe(bloque(filas, "cifras")).map(campos);
  const [primeros = 4, ultimos = 2] = cifras.map(([valor]) => Number(valor) || 0);
  const dibujo = escena(`${primeros} days to break even, then ${ultimos} days for savings and fun money`);
  const total = Math.min(primeros + ultimos, 7);
  const ancho = 264 / total;
  const letras = ["M", "T", "W", "T", "F", "S", "S"];
  for (let i = 0; i < total; i++) {
    const x = 28 + i * ancho;
    const alto = 54 + i * 18;
    const tuyo = i >= primeros;
    svg("rect", { x, y: 190 - alto, width: ancho - 10, height: alto, rx: 6, class: (tuyo ? "relleno-oro sombra" : "relleno-blanco sombra") + " anim-barra", style: `--i:${i}` }, dibujo);
    // Monedas sobre los días que ya son ahorro.
    if (tuyo) {
      for (let m = 0; m < 3; m++) svg("ellipse", { cx: x + (ancho - 10) / 2, cy: 190 - alto - 8 - m * 7, rx: 14, ry: 5, class: "relleno-oro borde-oscuro" }, dibujo);
    }
    texto(letras[i], { x: x + (ancho - 10) / 2, y: 182, class: tuyo ? "rotulo-escena oscuro" : "rotulo-escena azul", "text-anchor": "middle" }, dibujo);
  }
  const corte = 28 + primeros * ancho - 5;
  svg("line", { x1: corte, y1: 20, x2: corte, y2: 196, class: "trazo-blanco punteado" }, dibujo);
  svg("path", { d: `M 28 210 h ${corte - 34}`, class: "trazo-palido grueso" }, dibujo);
  svg("path", { d: `M ${corte + 6} 210 h ${292 - corte - 16}`, class: "trazo-oro grueso" }, dibujo);
  texto("Break even", { x: (28 + corte) / 2, y: 232, class: "rotulo-escena pequeno", "text-anchor": "middle" }, dibujo);
  texto("Yours", { x: (corte + 292) / 2, y: 232, class: "rotulo-escena pequeno", "text-anchor": "middle" }, dibujo);
  return [dibujo, pie(`${primeros} days to break even`, `${ultimos} days of savings and fun money`)];
}

// Contactos: tú en el centro y tu red de apoyo alrededor.
function contactos(filas) {
  const nombres = lineasDe(bloque(filas, "pasos")).map(campos).map(([titulo]) => titulo).filter(Boolean).slice(0, 3);
  const dibujo = escena("Your support network: " + nombres.join(", "));
  const cx = 160;
  const cy = 122;
  const lugares = [[160, 52], [70, 168], [250, 168]];
  lugares.slice(0, nombres.length).forEach(([x, y]) => svg("line", { x1: cx, y1: cy, x2: x, y2: y, class: "trazo-palido grueso punteado" }, dibujo));
  nombres.forEach((nombre, i) => {
    const [x, y] = lugares[i];
    svg("circle", { cx: x, cy: y, r: 26, class: "relleno-blanco sombra" }, dibujo);
    persona(x, y + 3, 1.15, dibujo, "relleno-claro");
    texto(recortar(nombre, 22), { x, y: i === 0 ? y - 36 : y + 46, class: "rotulo-escena", "text-anchor": "middle" }, dibujo);
  });
  svg("circle", { cx, cy, r: 34, class: "relleno-oro sombra" }, dibujo);
  texto("You", { x: cx, y: cy + 7, class: "cifra-escena oscuro", "text-anchor": "middle" }, dibujo);
  const frase = primeraFrase(lineasDe(bloque(filas, "texto"))[0]);
  return [dibujo, frase ? pie(recortar(frase, 80)) : null];
}

// Fiesta: medalla con confeti y los compromisos del equipo.
function fiesta(filas) {
  const compromisos = lineasDe(bloque(filas, "pasos")).map(campos).map(([titulo]) => titulo).filter(Boolean).slice(0, 3);
  const dibujo = escena("A medal with confetti");
  svg("path", { d: "M 138 146 L 120 226 L 140 212 L 152 232 L 164 156 Z", class: "relleno-claro" }, dibujo);
  svg("path", { d: "M 182 146 L 200 226 L 180 212 L 168 232 L 156 156 Z", class: "relleno-palido" }, dibujo);
  const medalla = svg("g", { class: "anim-pop" }, dibujo);
  svg("circle", { cx: 160, cy: 108, r: 62, class: "relleno-oro sombra" }, medalla);
  svg("circle", { cx: 160, cy: 108, r: 48, class: "contorno-oscuro" }, medalla);
  iconoEn("check", 134, 82, 52, medalla, "trazo-icono oscuro grueso");
  chispas(dibujo, [[40, 40, "oro", 30], [70, 96, "palido", -20], [36, 160, "o"], [92, 30, "+"], [262, 34, "palido", 40], [286, 100, "oro", -35], [250, 168, "+"], [292, 196, "o"], [60, 210, "palido", 10], [230, 222, "oro", 70], [24, 100, "+"]]);
  const frase = primeraFrase(lineasDe(bloque(filas, "texto"))[0]);
  const nodo = pie(frase ? recortar(frase, 70) : "");
  if (compromisos.length) {
    const lista = crear("ul", "", "pastillas-lamina");
    for (const compromiso of compromisos) lista.append(crear("li", compromiso));
    nodo.append(lista);
  }
  return [dibujo, nodo];
}

// Para las secciones sin dibujo propio: el ícono grande en un círculo y su frase clave.
function simbolo(nombre, filas) {
  const dibujo = escena("Section symbol", 200);
  for (const [r, clase] of [[92, "contorno-palido tenue"], [72, "contorno-palido"], [54, "relleno-blanco sombra"]]) {
    svg("circle", { cx: 160, cy: 100, r, class: clase }, dibujo);
  }
  iconoEn(nombre, 130, 70, 60, dibujo, "trazo-icono azul");
  const frase = lineasDe(bloque(filas, "nota") || bloque(filas, "guion") || bloque(filas, "texto"))[0];
  return [dibujo, frase ? pie(recortar(frase, 110)) : null];
}

const DIBUJOS = {
  hand: bienvenida,
  clock: reloj,
  smile: cara,
  smartphone: telefonos,
  "message-circle": conversacion,
  wind: aire,
  repeat: bucle,
  eye: senales,
  trophy: escalera,
  "door-open": puertas,
  zap: tablero,
  "trending-up": curva,
  target: diana,
  calculator: semanaDinero,
  users: contactos,
  "party-popper": fiesta,
};

// La lámina es opcional: si el contenido de la sección no alcanza para dibujarla, no se muestra.
// Nunca debe impedir leer la sección.
export function lamina(nombre, filas) {
  if (!nombre) return null;
  const dibujar = DIBUJOS[nombre] || (lista => simbolo(nombre, lista));
  let dibujo, nota, conectar;
  try {
    [dibujo, nota, conectar] = dibujar(filas);
  } catch (error) {
    console.warn("Lámina omitida:", nombre, error);
    return null;
  }
  if (!dibujo) return null;
  const raiz = crear("aside", "", "lamina");
  raiz.setAttribute("aria-label", "Illustration");
  const marco = crear("div", "", "escena");
  marco.append(dibujo);
  raiz.append(marco);
  if (nota && nota.childNodes.length) raiz.append(nota);
  conectar?.(raiz);
  return raiz;
}
