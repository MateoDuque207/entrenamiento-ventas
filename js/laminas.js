// Láminas: una ilustración por sección, dibujada con SVG a partir del contenido de esa sección.
// Se elige con la columna `icono` del Sheet. Los textos salen del Sheet y van con textContent.
// Reaccionan a los bloques de práctica por el evento "practica" del documento.
import { icono } from "./iconos.js";

const NS = "http://www.w3.org/2000/svg";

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

function lienzo(ancho, alto, descripcion) {
  const dibujo = svg("svg", { viewBox: `0 0 ${ancho} ${alto}`, role: "img", class: "dibujo-lamina" });
  svg("title", {}, dibujo).textContent = descripcion;
  return dibujo;
}

const lineasDe = fila => (fila?.texto || "").split(/\r\n?|\n/).map(linea => linea.trim()).filter(Boolean);
const bloque = (filas, tipo) => filas.find(fila => fila.tipo === tipo);
const campos = linea => linea.split(" | ").map(campo => campo.trim());

// Escucha los bloques de práctica mientras la lámina esté en pantalla.
function escuchar(raiz, alCambiar) {
  const manejar = evento => {
    if (!raiz.isConnected) {
      document.removeEventListener("practica", manejar);
      return;
    }
    alCambiar(evento.detail || {});
  };
  document.addEventListener("practica", manejar);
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

function minutos(hora) {
  const partes = /^(\d{1,2}):(\d{2})\s*([AP]M)$/i.exec(hora || "");
  if (!partes) return null;
  let horas = Number(partes[1]) % 12;
  if (partes[3].toUpperCase() === "PM") horas += 12;
  return horas * 60 + Number(partes[2]);
}

function hora(total) {
  const horas = Math.floor(total / 60);
  return `${(horas % 12) || 12}:${String(total % 60).padStart(2, "0")} ${horas >= 12 ? "PM" : "AM"}`;
}

// Reloj con el turno de hoy en arco y la hora de llegada.
function reloj(filas) {
  const dias = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const hoy = dias[new Date().getDay()];
  const turno = lineasDe(bloque(filas, "semana")).map(campos).find(([dia]) => dia === hoy) || [];
  const entrada = minutos(turno[1]);
  const salida = minutos(turno[2]);
  const trabaja = entrada !== null && salida !== null;
  const dibujo = lienzo(280, 280, trabaja ? `Today's shift on a clock: ${turno[1]} to ${turno[2]}` : "Clock: today is a day off");
  const c = 140;
  svg("circle", { cx: c, cy: c, r: 118, class: "trazo" }, dibujo);
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = punto(c, c, 108, i * 30);
    const [x2, y2] = punto(c, c, i % 3 ? 100 : 94, i * 30);
    svg("line", { x1, y1, x2, y2, class: "trazo" }, dibujo);
  }
  const grados = total => (total % 720) / 2;
  if (trabaja) {
    svg("path", { d: arco(c, c, 128, grados(entrada), grados(salida)), class: "arco-marca" }, dibujo);
    const llegada = entrada - 15;
    const [lx, ly] = punto(c, c, 128, grados(llegada));
    svg("circle", { cx: lx, cy: ly, r: 9, class: "relleno-oferta" }, dibujo);
    // Agujas en la hora de llegada.
    const [hx, hy] = punto(c, c, 58, grados(llegada));
    const [mx, my] = punto(c, c, 86, (llegada % 60) * 6);
    svg("line", { x1: c, y1: c, x2: hx, y2: hy, class: "aguja gruesa" }, dibujo);
    svg("line", { x1: c, y1: c, x2: mx, y2: my, class: "aguja" }, dibujo);
  }
  svg("circle", { cx: c, cy: c, r: 6, class: "relleno-tinta" }, dibujo);
  const pie = crear("div", "", "pie-lamina");
  if (trabaja) {
    pie.append(crear("strong", `Arrive by ${hora(entrada - 15)}`), crear("span", `Today: ${turno[1]} – ${turno[2]}`));
  } else {
    pie.append(crear("strong", turno[0] ? "Today is your day off" : "Your shift"), crear("span", "Check the week on the left."));
  }
  return [dibujo, pie];
}

// Cara: sonrisa, ojos y chispas. Cada tarjeta volteada enciende su parte.
function cara() {
  const dibujo = lienzo(280, 260, "A face: smile, eye contact and enthusiasm");
  const c = 140;
  svg("circle", { cx: c, cy: 135, r: 92, class: "trazo grueso" }, dibujo);
  const sonrisa = svg("path", { d: "M 92 150 Q 140 205 188 150", class: "parte trazo grueso" }, dibujo);
  const ojos = svg("g", { class: "parte" }, dibujo);
  svg("ellipse", { cx: 108, cy: 112, rx: 9, ry: 12, class: "relleno-tinta" }, ojos);
  svg("ellipse", { cx: 172, cy: 112, rx: 9, ry: 12, class: "relleno-tinta" }, ojos);
  const chispas = svg("g", { class: "parte trazo grueso" }, dibujo);
  for (const [x1, y1, x2, y2] of [[40, 40, 58, 58], [240, 40, 222, 58], [20, 135, 40, 135], [260, 135, 240, 135], [44, 228, 60, 212], [236, 228, 220, 212]]) {
    svg("line", { x1, y1, x2, y2 }, chispas);
  }
  const partes = [sonrisa, ojos, chispas];
  return [dibujo, null, raiz => escuchar(raiz, ({ tipo, indice, volteada }) => {
    if (tipo === "tarjetas" && partes[indice]) partes[indice].classList.toggle("encendida", Boolean(volteada));
  })];
}

// Ciclo: cuatro pasos en círculo que vuelven a empezar.
function bucle(filas) {
  const pasos = lineasDe(bloque(filas, "ciclo")).slice(0, 6);
  const nota = lineasDe(bloque(filas, "nota"))[0] || "";
  const dibujo = lienzo(320, 280, "The loop: " + pasos.join(", "));
  const c = 160;
  const r = 92;
  svg("circle", { cx: c, cy: c, r, class: "trazo tenue" }, dibujo);
  pasos.forEach((paso, i) => {
    const grados = i * 360 / pasos.length;
    const siguiente = (i + 1) * 360 / pasos.length;
    svg("path", { d: arco(c, c, r, grados + 18, siguiente - 18), class: "trazo grueso flecha", "marker-end": "url(#punta-bucle)" }, dibujo);
    const [x, y] = punto(c, c, r, grados);
    svg("circle", { cx: x, cy: y, r: 13, class: i === 0 ? "relleno-marca" : "relleno-tinta" }, dibujo);
    const [tx, ty] = punto(c - 20, c, r + 26, grados);
    const lado = Math.abs(tx - (c - 20)) < 4 ? "middle" : tx > c - 20 ? "start" : "end";
    texto(paso, { x: lado === "middle" ? c : tx + (lado === "start" ? 22 : 18), y: ty + (lado === "middle" ? (ty < c ? -2 : 14) : 5), class: "rotulo-dibujo", "text-anchor": lado }, dibujo);
  });
  const defs = svg("defs", {}, dibujo);
  const marcador = svg("marker", { id: "punta-bucle", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, defs);
  svg("path", { d: "M 0 0 L 10 5 L 0 10 z", class: "relleno-tinta" }, marcador);
  if (nota && nota.length <= 18) texto(nota, { x: c, y: c + 8, class: "cifra-dibujo", "text-anchor": "middle" }, dibujo);
  return [dibujo, null];
}

// Señales: lo que dicen y lo que hacen, con su cuenta de sí y no.
function senales(filas) {
  const cuenta = tipo => filas.filter(fila => fila.tipo === tipo).reduce((total, fila) => total + lineasDe(fila).length, 0);
  const lista = crear("div", "", "senales-lamina");
  for (const [simbolo, titulo] of [["message-circle", "What they say"], ["eye", "What they do"]]) {
    const tarjeta = crear("div", "", "senal-lamina");
    tarjeta.append(icono(simbolo), crear("strong", titulo));
    lista.append(tarjeta);
  }
  const pie = crear("div", "", "pie-lamina");
  pie.append(crear("strong", `${cuenta("positivo")} buying signs, ${cuenta("negativo")} red flags`), crear("span", "Read both before you close."));
  return [lista, pie];
}

// Escalera: un peldaño por paso y uno más, punteado, para el paso 9.
function escalera(filas) {
  const pasos = lineasDe(bloque(filas, "pasos")).length || 8;
  const dibujo = lienzo(300, 260, `${pasos} steps to success`);
  const ancho = 240 / (pasos + 1);
  for (let i = 0; i <= pasos; i++) {
    const alto = 22 + i * (190 / (pasos + 1));
    const x = 30 + i * ancho;
    const extra = i === pasos;
    svg("rect", { x, y: 240 - alto, width: ancho - 4, height: alto, rx: 3, class: extra ? "trazo punteado" : i === pasos - 1 ? "relleno-marca" : "relleno-tinta" }, dibujo);
    texto(extra ? "9?" : String(i + 1), { x: x + (ancho - 4) / 2, y: 232, class: extra ? "rotulo-dibujo" : "rotulo-dibujo claro", "text-anchor": "middle" }, dibujo);
  }
  return [dibujo, null];
}

// Puertas: de cada 100 puertas, cuántas hablan, ven la presentación, cierran y compran.
function puertas(filas) {
  const etapas = lineasDe(bloque(filas, "embudo")).map(campos)
    .map(([valor, etiqueta]) => ({ valor: Number(String(valor).replace(/[^\d.]/g, "")), etiqueta }))
    .filter(etapa => etapa.valor > 0);
  const base = etapas[0]?.valor || 100;
  const por100 = etapas.map(etapa => Math.round(etapa.valor * 100 / base));
  const dibujo = lienzo(300, 300, "Out of every 100 doors: " + etapas.map((etapa, i) => `${por100[i]} ${etapa.etiqueta}`).join(", "));
  const clases = ["puerta", "puerta habla", "puerta presenta", "puerta cierra", "puerta vende"];
  for (let i = 0; i < 100; i++) {
    let nivel = 0;
    por100.forEach((cantidad, etapa) => { if (i < cantidad) nivel = etapa; });
    const x = 10 + (i % 10) * 28;
    const y = 10 + Math.floor(i / 10) * 28;
    svg("rect", { x, y, width: 22, height: 22, rx: 3, class: clases[Math.min(nivel, clases.length - 1)] }, dibujo);
  }
  const leyenda = crear("ul", "", "leyenda-lamina");
  etapas.forEach((etapa, i) => {
    if (i === 0) return;
    const item = crear("li");
    const muestra = crear("span", "", "muestra " + (clases[Math.min(i, clases.length - 1)].split(" ")[1] || ""));
    item.append(muestra, crear("strong", String(por100[i])), crear("span", etapa.etiqueta));
    leyenda.append(item);
  });
  const pie = crear("div", "", "pie-lamina");
  pie.append(crear("strong", "Out of every 100 doors"), leyenda);
  return [dibujo, pie];
}

// Tablero 2×2: cada respuesta del ejercicio enciende su letra.
function tablero(filas) {
  const acronimo = lineasDe(bloque(filas, "acronimo")).map(campos).slice(0, 4);
  const tabla = crear("div", "", "tablero-lamina");
  const celdas = new Map();
  for (const [letra, palabra] of acronimo) {
    const celda = crear("div", "", "celda-tablero");
    const cuenta = crear("span", "", "cuenta-tablero");
    celda.append(crear("strong", letra), crear("span", palabra), cuenta);
    celdas.set(palabra.toLowerCase(), { celda, cuenta, total: 0 });
    tabla.append(celda);
  }
  return [tabla, null, raiz => escuchar(raiz, ({ tipo, categoria, acierto }) => {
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
  const preguntas = lineasDe(bloque(filas, "impulso")).filter(linea => !linea.startsWith("= ")).length || 3;
  const dibujo = lienzo(300, 240, `The impulse curve: ${preguntas} yes's, then close`);
  svg("line", { x1: 30, y1: 210, x2: 285, y2: 210, class: "trazo tenue" }, dibujo);
  svg("line", { x1: 30, y1: 210, x2: 30, y2: 20, class: "trazo tenue" }, dibujo);
  svg("path", { d: "M 30 205 C 120 200, 170 150, 200 105 S 250 30, 280 25", class: "trazo grueso" }, dibujo);
  const lugares = [[95, 192], [150, 160], [195, 112]].slice(0, preguntas);
  const puntos = lugares.map(([x, y], i) => {
    const p = svg("circle", { cx: x, cy: y, r: 11, class: "punto-curva" }, dibujo);
    texto(`Yes ${i + 1}`, { x: x + 16, y: y + 22, class: "rotulo-dibujo", "text-anchor": "start" }, dibujo);
    return p;
  });
  const cierre = svg("circle", { cx: 278, cy: 25, r: 14, class: "punto-curva meta" }, dibujo);
  texto("Close", { x: 258, y: 30, class: "rotulo-dibujo", "text-anchor": "end" }, dibujo);
  return [dibujo, null, raiz => escuchar(raiz, ({ tipo, respondidas = 0, total = 0 }) => {
    if (tipo !== "impulso") return;
    puntos.forEach((p, i) => p.classList.toggle("lleno", i < respondidas));
    cierre.classList.toggle("lleno", total > 0 && respondidas >= total);
  })];
}

// Semana de trabajo: los primeros días cubren los gastos y los últimos son ahorro.
function semanaDinero(filas) {
  const cifras = lineasDe(bloque(filas, "cifras")).map(campos);
  const [primeros = 4, ultimos = 2] = cifras.map(([valor]) => Number(valor) || 0);
  const dibujo = lienzo(300, 220, `${primeros} days to break even, then ${ultimos} days for savings and fun money`);
  const total = primeros + ultimos;
  const ancho = 260 / total;
  for (let i = 0; i < total; i++) {
    const x = 20 + i * ancho;
    const alto = 60 + i * 18;
    svg("rect", { x, y: 180 - alto, width: ancho - 8, height: alto, rx: 4, class: i < primeros ? "relleno-tinta" : "relleno-oferta" }, dibujo);
  }
  svg("line", { x1: 16, y1: 186, x2: 284, y2: 186, class: "trazo tenue" }, dibujo);
  texto("Break even", { x: 20 + primeros * ancho / 2 - 4, y: 208, class: "rotulo-dibujo", "text-anchor": "middle" }, dibujo);
  texto("Yours", { x: 20 + primeros * ancho + ultimos * ancho / 2 - 4, y: 208, class: "rotulo-dibujo", "text-anchor": "middle" }, dibujo);
  return [dibujo, null];
}

// Para las secciones sin dibujo propio: el ícono grande y su frase clave.
function simbolo(nombre, filas) {
  const marco = crear("div", "", "simbolo-lamina");
  marco.append(icono(nombre));
  const frase = lineasDe(bloque(filas, "nota") || bloque(filas, "guion"))[0];
  const pie = frase ? crear("div", "", "pie-lamina") : null;
  if (pie) pie.append(crear("strong", frase.length > 110 ? frase.slice(0, 107).trimEnd() + "…" : frase));
  return [marco, pie];
}

const DIBUJOS = {
  clock: reloj,
  smile: cara,
  repeat: bucle,
  eye: senales,
  trophy: escalera,
  "door-open": puertas,
  zap: tablero,
  "trending-up": curva,
  calculator: semanaDinero,
};

export function lamina(nombre, filas) {
  if (!nombre) return null;
  const dibujar = DIBUJOS[nombre] || (lista => simbolo(nombre, lista));
  const [dibujo, pie, conectar] = dibujar(filas);
  const raiz = crear("aside", "", "lamina");
  raiz.setAttribute("aria-label", "Illustration");
  raiz.append(dibujo);
  if (pie) raiz.append(pie);
  conectar?.(raiz);
  return raiz;
}
