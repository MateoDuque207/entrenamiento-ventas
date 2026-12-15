// Bloques de práctica. Todo el texto viene del Sheet y se pinta con textContent.
// Ninguno califica el examen: son ejercicios de repaso que se pueden saltar.
import { icono } from "./iconos.js";

function crear(tipo, texto = "", clase = "") {
  const nodo = document.createElement(tipo);
  nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

function boton(texto, clase = "secundario", simbolo = "") {
  const nodo = crear("button", "", "boton " + clase);
  nodo.type = "button";
  nodo.append(crear("span", texto));
  if (simbolo) nodo.append(icono(simbolo));
  return nodo;
}

const campos = linea => linea.split(" | ").map(campo => campo.trim());

function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Un aviso de acierto o error siempre lleva icono y palabra, nunca solo color.
function aviso(acierto, texto) {
  const nodo = crear("p", "", "aviso-practica " + (acierto ? "acierto" : "fallo"));
  nodo.append(icono(acierto ? "check" : "x"), crear("span", texto));
  return nodo;
}

// Avisa a la lámina de la sección (js/laminas.js) lo que hizo el vendedor.
function avisar(detalle) {
  document.dispatchEvent(new CustomEvent("practica", { detail: detalle }));
}

function marco(clase, ayuda = "") {
  const raiz = crear("div", "", "practica " + clase);
  if (ayuda) raiz.append(crear("p", ayuda, "ayuda-practica"));
  return raiz;
}

// "Nombre: texto" se muestra como un turno de diálogo.
function linea(texto) {
  const turno = /^([^:]{1,24}):\s*(.+)$/.exec(texto);
  if (!turno) return crear("p", texto, "acotacion");
  const nodo = crear("p", "", turno[1].trim() === "Rep" ? "turno rep" : "turno");
  nodo.append(crear("strong", turno[1].trim()), crear("span", turno[2]));
  return nodo;
}

// tarjetas: "frente | título | detalle". Se voltean al tocarlas.
export function tarjetas(lineas) {
  const raiz = marco("tarjetas", "Tap a card to see what it means.");
  const lista = crear("ul", "", "lista-tarjetas");
  for (const [indice, fila] of lineas.entries()) {
    const [frente, titulo = "", detalle = ""] = campos(fila);
    const item = crear("li");
    const tarjeta = crear("button", "", "tarjeta");
    tarjeta.type = "button";
    tarjeta.setAttribute("aria-pressed", "false");
    const cara = crear("span", frente, "cara-frente");
    const reverso = crear("span", "", "cara-reverso");
    reverso.append(crear("strong", titulo || frente));
    if (detalle) reverso.append(crear("span", detalle));
    reverso.hidden = true;
    tarjeta.append(cara, reverso);
    tarjeta.addEventListener("click", () => {
      const volteada = tarjeta.getAttribute("aria-pressed") !== "true";
      tarjeta.setAttribute("aria-pressed", String(volteada));
      cara.hidden = volteada;
      reverso.hidden = !volteada;
      tarjeta.classList.remove("girar");
      void tarjeta.offsetWidth;
      tarjeta.classList.add("girar");
      avisar({ tipo: "tarjetas", indice, volteada });
    });
    item.append(tarjeta);
    lista.append(item);
  }
  raiz.append(lista);
  return raiz;
}

let contadorClasificar = 0;
// clasificar: la primera línea nombra las categorías; las demás, "frase | categoría".
export function clasificar(lineas) {
  const [cabecera = "", ...resto] = lineas;
  const categorias = campos(cabecera);
  const frases = resto.map(campos).filter(([texto, categoria]) => {
    const valida = texto && categorias.includes(categoria);
    if (!valida) console.warn("Frase omitida en clasificar: la categoría no está en la primera línea.", texto, categoria);
    return valida;
  });
  const raiz = marco("clasificar");
  const zona = crear("div", "", "zona-clasificar");
  const estado = crear("div", "", "estado-practica");
  estado.setAttribute("aria-live", "polite");
  raiz.append(zona, estado);
  let orden = [];
  let posicion = 0;
  let aciertos = 0;

  function empezar(enfocar = false) {
    orden = barajar(frases);
    posicion = aciertos = 0;
    mostrar(enfocar);
  }

  // `enfocar`: tras "Next" o "Try again" el botón desaparece; el foco pasa a la frase nueva.
  function mostrar(enfocar = false) {
    estado.replaceChildren();
    if (posicion >= orden.length) {
      zona.replaceChildren(crear("p", `You sorted ${aciertos} of ${orden.length} correctly.`, "resumen-practica"));
      const otra = boton("Try again", "secundario");
      otra.addEventListener("click", () => empezar(true));
      zona.append(otra);
      otra.focus();
      return;
    }
    const [texto, correcta] = orden[posicion];
    const contador = crear("span", `${posicion + 1} of ${orden.length}`, "contador-practica");
    const frase = crear("p", texto, "frase-practica");
    frase.tabIndex = -1;
    contador.id = `contador-clasificar-${++contadorClasificar}`;
    frase.setAttribute("aria-describedby", contador.id);
    const opciones = crear("div", "", "botones-practica");
    for (const categoria of categorias) {
      const eleccion = boton(categoria, "secundario");
      eleccion.addEventListener("click", () => {
        const acierto = categoria === correcta;
        if (acierto) aciertos++;
        avisar({ tipo: "clasificar", categoria: correcta, acierto });
        for (const otro of opciones.children) otro.disabled = true;
        eleccion.classList.add(acierto ? "elegida-bien" : "elegida-mal");
        estado.replaceChildren(aviso(acierto, acierto ? "Right." : `Not quite. That one is “${correcta}”.`));
        const seguir = boton(posicion + 1 < orden.length ? "Next" : "See your score", "principal", "arrow-right");
        seguir.addEventListener("click", () => { posicion++; mostrar(true); });
        estado.append(seguir);
        seguir.focus();
      });
      opciones.append(eleccion);
    }
    zona.replaceChildren(contador, frase, opciones);
    if (enfocar) frase.focus();
  }

  if (frases.length) empezar();
  return raiz;
}

// Orden mezclado de n pasos, distinto del correcto cuando hay más de uno. Termina siempre:
// baraja una vez y, si quedó igual, intercambia los dos primeros.
export function mezclaDistinta(n, aleatorio = Math.random) {
  const indices = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  if (n > 1 && indices.every((valor, i) => valor === i)) [indices[0], indices[1]] = [indices[1], indices[0]];
  return indices;
}

// ordenar: las líneas vienen en el orden correcto ("título | detalle"); se muestran mezcladas.
// Cada paso se identifica por su posición, así dos pasos con el mismo texto no se confunden.
export function ordenar(lineas) {
  const pasos = lineas.map(fila => campos(fila)[0]).filter(Boolean).map((titulo, id) => ({ id, titulo }));
  const raiz = marco("ordenar", "Tap the steps in the right order.");
  const elegidos = crear("ol", "", "orden-elegido");
  const banco = crear("div", "", "banco-orden");
  const estado = crear("div", "", "estado-practica");
  estado.setAttribute("aria-live", "polite");
  raiz.append(elegidos, banco, estado);
  let orden = [];

  function empezar(enfocar = false) {
    orden = [];
    pintar(mezclaDistinta(pasos.length).map(i => pasos[i]), enfocar ? () => banco.querySelector("button") : null);
  }

  function pintar(mezcla, foco = null) {
    elegidos.replaceChildren();
    banco.replaceChildren();
    estado.replaceChildren();
    for (const [i, paso] of orden.entries()) {
      const item = crear("li");
      const quitar = crear("button", "", "paso-elegido");
      quitar.type = "button";
      quitar.append(crear("span", String(i + 1).padStart(2, "0"), "numero-paso"), crear("span", paso.titulo));
      quitar.setAttribute("aria-label", `${i + 1}. ${paso.titulo}. Tap to remove`);
      quitar.addEventListener("click", () => {
        orden.splice(i, 1);
        // El foco pasa al paso que quedó en ese lugar, o al anterior, o al banco.
        pintar(mezcla, () => elegidos.children[Math.min(i, orden.length - 1)]?.firstElementChild || banco.querySelector("button"));
      });
      item.append(quitar);
      elegidos.append(item);
    }
    for (const paso of mezcla.filter(paso => !orden.includes(paso))) {
      const poner = boton(paso.titulo, "secundario");
      poner.addEventListener("click", () => {
        orden.push(paso);
        pintar(mezcla, () => banco.querySelector("button") || estado.querySelector("button"));
      });
      banco.append(poner);
    }
    elegidos.hidden = !orden.length;
    if (orden.length === pasos.length) {
      const revisar = boton("Check my order", "principal");
      revisar.addEventListener("click", () => corregir(mezcla));
      estado.append(revisar);
    }
    foco?.()?.focus();
  }

  function corregir(mezcla) {
    let bien = 0;
    for (const [i, item] of Array.from(elegidos.children).entries()) {
      // Se compara el texto: dos pasos iguales pueden ir en cualquiera de sus lugares.
      const acierto = orden[i].titulo === pasos[i].titulo;
      if (acierto) bien++;
      const paso = item.firstElementChild;
      paso.disabled = true;
      paso.classList.add(acierto ? "elegida-bien" : "elegida-mal");
      paso.append(icono(acierto ? "check" : "x"));
    }
    const todo = bien === pasos.length;
    avisar({ tipo: "ordenar", correcto: todo });
    estado.replaceChildren(aviso(todo, todo ? "Perfect order." : `${bien} of ${pasos.length} in the right place.`));
    if (!todo) {
      const respuesta = crear("ol", "", "respuesta-orden");
      for (const paso of pasos) respuesta.append(crear("li", paso.titulo));
      estado.append(crear("p", "The right order:", "rotulo-respuesta"), respuesta);
    }
    const otra = boton("Try again", "secundario");
    otra.addEventListener("click", () => {
      avisar({ tipo: "ordenar", reinicio: true });
      empezar(true);
    });
    estado.append(otra);
    otra.focus();
    void mezcla;
  }

  if (pasos.length) empezar();
  return raiz;
}

// escenario: primera línea = situación; opciones "+ correcta | por qué" o "- incorrecta | por qué".
export function escenario(lineas) {
  const [situacion = "", ...resto] = lineas;
  const opciones = resto
    .map(fila => /^([+-])\s*(.+)$/.exec(fila))
    .filter(Boolean)
    .map(([, signo, cuerpo]) => {
      const [texto, porque = ""] = campos(cuerpo);
      return { texto, porque, correcta: signo === "+" };
    });
  const raiz = marco("escenario");
  raiz.append(linea(situacion));
  const lista = crear("div", "", "opciones-escenario");
  const estado = crear("div", "", "estado-practica");
  estado.setAttribute("aria-live", "polite");
  raiz.append(lista, estado);

  function empezar() {
    estado.replaceChildren();
    lista.replaceChildren();
    for (const opcion of opciones) {
      const eleccion = crear("button", "", "opcion-escenario");
      eleccion.type = "button";
      eleccion.append(crear("span", opcion.texto));
      eleccion.addEventListener("click", () => responder(opcion, eleccion));
      lista.append(eleccion);
    }
  }

  function responder(opcion, elegido) {
    for (const [i, nodo] of Array.from(lista.children).entries()) {
      nodo.disabled = true;
      if (opciones[i].correcta) {
        nodo.classList.add("elegida-bien");
        // La correcta se marca con palabra e icono, no solo con el color del borde.
        if (nodo !== elegido) {
          const marca = crear("span", "Best answer", "marca-correcta");
          marca.prepend(icono("check"));
          nodo.append(marca);
        }
      }
      if (nodo === elegido && !opcion.correcta) nodo.classList.add("elegida-mal");
    }
    elegido.append(icono(opcion.correcta ? "check" : "x"));
    estado.replaceChildren(aviso(opcion.correcta, opcion.correcta ? "Good call." : "Not the best move."));
    if (opcion.porque) estado.append(crear("p", opcion.porque, "porque-practica"));
    const otra = boton("Try again", "secundario");
    otra.addEventListener("click", () => { empezar(); lista.firstElementChild?.focus(); });
    estado.append(otra);
    // Las opciones quedan desactivadas: el foco pasa a "Try again" para no perderse.
    otra.focus();
  }

  if (opciones.length) empezar();
  return raiz;
}

// revelar: muestra una línea a la vez, para ensayar en voz alta.
export function revelar(lineas) {
  const raiz = marco("revelar", "Say each line out loud, then show the next one.");
  const lista = crear("div", "", "lineas-reveladas dialogo");
  const pie = crear("div", "", "pie-revelar");
  const contador = crear("span", "", "contador-practica");
  // El lector oye solo la línea nueva, no todo el diálogo otra vez.
  const anuncio = crear("span", "", "solo-lector");
  anuncio.setAttribute("aria-live", "polite");
  raiz.append(lista, pie, anuncio);
  let mostradas = 0;

  function pintar(foco) {
    const antes = lista.children.length;
    lista.replaceChildren(...lineas.slice(0, mostradas).map(linea));
    if (foco) anuncio.textContent = lineas.slice(antes, mostradas).join(" ");
    lista.lastElementChild?.classList.add("recien");
    contador.textContent = `${mostradas} of ${lineas.length}`;
    pie.replaceChildren(contador);
    if (mostradas < lineas.length) {
      const siguiente = boton("Show next line", "principal", "arrow-down");
      siguiente.addEventListener("click", () => {
        mostradas++;
        pintar(true);
      });
      const todo = boton("Show all", "secundario");
      todo.addEventListener("click", () => { mostradas = lineas.length; pintar(true); });
      pie.append(siguiente, todo);
    } else {
      const otra = boton("Start over", "secundario");
      otra.addEventListener("click", () => {
        mostradas = 1;
        pintar(false);
        anuncio.textContent = lineas[0] ?? "";
        pie.querySelector("button")?.focus();
      });
      pie.append(otra);
    }
    // El foco sigue en el primer botón del pie: "Show next line" o, al terminar, "Start over".
    if (foco) pie.querySelector("button")?.focus();
  }

  mostradas = Math.min(1, lineas.length);
  pintar();
  return raiz;
}

// buscador: como una tabla; la primera columna es lo que el vendedor elige.
let contadorGrupos = 0;
export function buscador(lineas) {
  const [cabecera = "", ...resto] = lineas;
  const columnas = campos(cabecera);
  const filas = resto.map(campos);
  const raiz = marco("buscador");
  const id = "buscador-" + ++contadorGrupos;
  const rotulo = crear("span", columnas[0] || "Choose", "rotulo");
  rotulo.id = id;
  const grupo = crear("div", "", "condiciones");
  grupo.setAttribute("role", "radiogroup");
  grupo.setAttribute("aria-labelledby", id);
  const resultado = crear("div", "", "resultado-buscador");
  resultado.setAttribute("aria-live", "polite");
  raiz.append(rotulo, grupo, resultado);
  const claves = [...new Set(filas.map(fila => fila[0]).filter(Boolean))];

  function elegir(clave) {
    for (const opcion of grupo.children) {
      const elegida = opcion.value === clave;
      opcion.setAttribute("aria-checked", String(elegida));
      opcion.tabIndex = elegida ? 0 : -1;
    }
    resultado.replaceChildren();
    for (const fila of filas.filter(fila => fila[0] === clave)) {
      const tarjeta = crear("div", "", "ficha-buscador");
      const ultimo = columnas.length - 1;
      const datos = crear("dl");
      for (let i = 1; i < ultimo; i++) {
        if (!fila[i]) continue;
        const par = crear("div");
        par.append(crear("dt", columnas[i]), crear("dd", fila[i]));
        datos.append(par);
      }
      if (datos.children.length) tarjeta.append(datos);
      if (ultimo > 0 && fila[ultimo]) {
        const valor = crear("p", "", "valor-buscador");
        valor.append(crear("span", columnas[ultimo], "rotulo"), crear("strong", fila[ultimo]));
        tarjeta.append(valor);
      }
      resultado.append(tarjeta);
    }
  }

  for (const clave of claves) {
    const opcion = crear("button", clave, "condicion");
    opcion.type = "button";
    opcion.value = clave;
    opcion.setAttribute("role", "radio");
    opcion.addEventListener("click", () => elegir(clave));
    grupo.append(opcion);
  }
  grupo.addEventListener("keydown", evento => {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    const botones = Array.from(grupo.children);
    const siguiente = botones[(botones.indexOf(evento.target) + paso + botones.length) % botones.length];
    siguiente.focus();
    siguiente.click();
  });
  if (claves.length) elegir(claves[0]);
  return raiz;
}

// embudo: "valor | etapa". La primera etapa se ajusta y las demás siguen la misma proporción.
export function embudo(lineas) {
  const etapas = lineas.map(campos)
    .map(([valor, etiqueta]) => ({ base: Number(String(valor).replace(/[^\d.]/g, "")), etiqueta }))
    .filter(etapa => etapa.base > 0 && etapa.etiqueta);
  const raiz = marco("embudo", "Move the slider to see what your day looks like.");
  if (!etapas.length) return raiz;
  const inicial = etapas[0].base;
  const control = crear("label", "", "control-embudo");
  const nombreControl = crear("span", etapas[0].etiqueta, "rotulo");
  const valor = crear("output", "", "valor-control");
  const deslizador = crear("input");
  deslizador.type = "range";
  deslizador.min = String(Math.max(10, Math.round(inicial / 5)));
  deslizador.max = String(inicial * 4);
  deslizador.step = String(inicial >= 50 ? 10 : 1);
  deslizador.value = String(inicial);
  control.append(nombreControl, valor, deslizador);
  const lista = crear("ol", "", "etapas-embudo");
  raiz.append(control, lista);

  function pintar() {
    const actual = Number(deslizador.value);
    valor.textContent = String(actual);
    lista.replaceChildren();
    for (const [i, etapa] of etapas.entries()) {
      const cantidad = i === 0 ? actual : Math.max(0, Math.round(etapa.base * actual / inicial));
      const item = crear("li", "", i === etapas.length - 1 ? "etapa final" : "etapa");
      const barra = crear("span", "", "barra-etapa");
      barra.style.setProperty("--ancho", Math.max(2, Math.round(etapa.base / inicial * 100)) + "%");
      item.append(crear("strong", String(cantidad)), crear("span", etapa.etiqueta), barra);
      lista.append(item);
    }
  }

  deslizador.addEventListener("input", pintar);
  pintar();
  return raiz;
}

// impulso: cada línea es una pregunta fácil de "sí". Una línea con "= " al inicio es el cierre.
export function impulso(lineas) {
  const preguntas = lineas.filter(fila => !fila.startsWith("= "));
  const cierre = lineas.find(fila => fila.startsWith("= "))?.slice(2) || "";
  const raiz = marco("impulso");
  const medidor = crear("ol", "", "medidor-impulso");
  medidor.setAttribute("aria-hidden", "true");
  const zona = crear("div", "", "zona-impulso");
  zona.setAttribute("aria-live", "polite");
  raiz.append(medidor, zona);
  let respondidas = 0;

  function pintar() {
    avisar({ tipo: "impulso", respondidas, total: preguntas.length });
    medidor.replaceChildren(...preguntas.map((_, i) => crear("li", "", i < respondidas ? "lleno" : "")));
    medidor.append(crear("li", "Close", respondidas >= preguntas.length ? "meta lleno" : "meta"));
    if (respondidas < preguntas.length) {
      const si = boton("Yes", "principal", "check");
      si.addEventListener("click", () => {
        respondidas++;
        pintar();
        zona.querySelector("button")?.focus();
      });
      zona.replaceChildren(crear("span", `Yes ${respondidas + 1} of ${preguntas.length}`, "contador-practica"),
        crear("p", preguntas[respondidas], "frase-practica"), si);
    } else {
      const otra = boton("Start over", "secundario");
      otra.addEventListener("click", () => { respondidas = 0; pintar(); });
      zona.replaceChildren(aviso(true, `${preguntas.length} yes's in a row.`));
      if (cierre) zona.append(crear("p", cierre, "frase-practica"));
      zona.append(otra);
    }
  }

  if (preguntas.length) pintar();
  return raiz;
}

// semana: "Día | entrada | salida | nota". Marca hoy y calcula la hora de llegada.
const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Horas del turno, compartidas con la lámina del reloj (js/laminas.js). Solo "9:00 AM" con hora
// de 1 a 12 y minutos de 00 a 59; cualquier otra cosa es null.
export function minutos(texto) {
  const partes = /^(\d{1,2}):(\d{2})\s*([AP]M)$/i.exec(String(texto || "").trim());
  if (!partes || Number(partes[1]) < 1 || Number(partes[1]) > 12 || Number(partes[2]) > 59) return null;
  let horas = Number(partes[1]) % 12;
  if (partes[3].toUpperCase() === "PM") horas += 12;
  return horas * 60 + Number(partes[2]);
}
// Hora de llegada: 15 minutos antes de la entrada. Si cae antes de medianoche, lo dice.
export function horaLlegada(entrada) {
  const total = entrada - 15;
  const dia = ((total % 1440) + 1440) % 1440;
  const horas = Math.floor(dia / 60);
  const texto = `${(horas % 12) || 12}:${String(dia % 60).padStart(2, "0")} ${horas >= 12 ? "PM" : "AM"}`;
  return total < 0 ? texto + " the day before" : texto;
}
// "turno": entrada y salida válidas. "libre": "Off" (o la fila sin horas). "otro": algo distinto
// que se muestra tal cual, sin suponer que es descanso.
export function estadoDia(entrada = "", salida = "") {
  if (minutos(entrada) !== null && minutos(salida) !== null) return "turno";
  if ((!entrada && !salida) || /^(off|day off|rest day)$/i.test(String(entrada).trim())) return "libre";
  return "otro";
}
// "10:00 AM" → "10a", "9:30 PM" → "9:30p": cabe en una columna angosta.
export function horaCorta(texto) {
  const total = minutos(texto);
  if (total === null) return String(texto || "").trim();
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return `${(horas % 12) || 12}${resto ? ":" + String(resto).padStart(2, "0") : ""}${horas >= 12 ? "p" : "a"}`;
}

// AT&T: el turno de hoy en grande arriba y la semana en resumen debajo, con las notas al pie.
function semanaGuiada(lineas, hoy) {
  const raiz = marco("semana semana-guiada");
  const nombreHoy = DIAS[hoy.getDay()];
  const dias = lineas.map(fila => {
    const [dia, entrada = "", salida = "", nota = ""] = campos(fila);
    return { dia, entrada, salida, nota, estado: estadoDia(entrada, salida), esHoy: dia === nombreHoy };
  }).filter(item => item.dia);
  const actual = dias.find(item => item.esHoy);
  if (actual) {
    const tarjeta = crear("div", "", "turno-hoy");
    tarjeta.append(crear("p", `Today · ${actual.dia}`, "rotulo-hoy"));
    const horas = actual.estado === "turno" ? `${actual.entrada} – ${actual.salida}`
      : actual.estado === "libre" ? "Day off" : [actual.entrada, actual.salida].filter(Boolean).join(" – ");
    tarjeta.append(crear("p", horas, "horas-hoy"));
    if (actual.estado === "turno") tarjeta.append(crear("p", `Arrive by ${horaLlegada(minutos(actual.entrada))}`, "llegada-hoy"));
    if (actual.nota) tarjeta.append(crear("p", actual.nota, "nota-hoy"));
    raiz.append(tarjeta);
  }
  const lista = crear("ol", "", "dias-semana");
  lista.setAttribute("aria-label", "Your week");
  const notas = [];
  for (const item of dias) {
    const nodo = crear("li", "", "dia" + (item.esHoy ? " hoy" : "") + (item.estado === "libre" ? " libre" : ""));
    const completo = item.estado === "turno" ? `${item.entrada} – ${item.salida}` : item.estado === "libre" ? "Off" : [item.entrada, item.salida].filter(Boolean).join(" – ");
    const corto = item.estado === "turno" ? `${horaCorta(item.entrada)}–${horaCorta(item.salida)}` : item.estado === "libre" ? "Off" : completo;
    // Lo visible es corto; el lector oye el día y las horas completas.
    const visible = crear("span", "", "dia-corto");
    visible.setAttribute("aria-hidden", "true");
    const horas = crear("span", "", "horas-dia");
    if (item.estado === "turno") {
      // Si no cabe en una línea, la salida baja a la siguiente en vez de pisar el día vecino.
      horas.append(document.createTextNode(`${horaCorta(item.entrada)}–`), document.createElement("wbr"),
        document.createTextNode(horaCorta(item.salida)));
    } else horas.textContent = corto;
    visible.append(crear("strong", item.dia.slice(0, 3), "nombre-dia"), horas);
    if (item.nota) visible.append(crear("span", "*", "marca-nota"));
    nodo.append(visible, crear("span", `${item.dia}${item.esHoy ? ", today" : ""}: ${completo}${item.nota ? ". " + item.nota : ""}`, "solo-lector"));
    if (item.esHoy) nodo.setAttribute("aria-current", "date");
    if (item.nota) notas.push(`${item.dia}: ${item.nota}`);
    lista.append(nodo);
  }
  raiz.append(lista);
  if (notas.length) {
    const pie = crear("div", "", "notas-semana");
    pie.setAttribute("aria-hidden", "true");
    for (const nota of notas) pie.append(crear("p", "* " + nota));
    raiz.append(pie);
  }
  return raiz;
}

export function semana(lineas, hoy = new Date()) {
  if (document.documentElement.dataset.marca === "att") return semanaGuiada(lineas, hoy);
  const raiz = marco("semana");
  const lista = crear("ol", "", "dias-semana");
  const nombreHoy = DIAS[hoy.getDay()];
  for (const fila of lineas) {
    const [dia, entrada = "", salida = "", nota = ""] = campos(fila);
    const esHoy = dia === nombreHoy;
    const estadoHoy = estadoDia(entrada, salida);
    const item = crear("li", "", "dia" + (esHoy ? " hoy" : "") + (estadoHoy === "libre" ? " libre" : ""));
    const titulo = crear("strong", dia.slice(0, 3), "nombre-dia");
    titulo.setAttribute("aria-label", dia);
    item.append(titulo);
    if (esHoy) item.append(crear("span", "Today", "marca-hoy"));
    item.append(crear("span", estadoHoy === "turno" ? `${entrada} – ${salida}` : estadoHoy === "libre" ? "Off" : [entrada, salida].filter(Boolean).join(" – "), "horas-dia"));
    if (nota) item.append(crear("span", nota, "nota-dia"));
    if (esHoy && estadoHoy === "turno") item.append(crear("span", `Arrive by ${horaLlegada(minutos(entrada))}`, "llegada-dia"));
    if (esHoy) item.setAttribute("aria-current", "date");
    lista.append(item);
  }
  raiz.append(lista);
  return raiz;
}
