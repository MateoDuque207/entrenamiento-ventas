import { icono } from "./iconos.js";
import { tarjetas, clasificar, ordenar, escenario, revelar, buscador, embudo, impulso, semana } from "./practica.js";

export function elemento(tipo, texto = "", clase = "") {
  const nodo = document.createElement(tipo);
  nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

export function tabla(titulo, columnas, filas) {
  const tabla = elemento("table");
  if (titulo) tabla.append(elemento("caption", titulo));
  const cabecera = tabla.createTHead().insertRow();
  for (const columna of columnas) {
    const celda = elemento("th", columna);
    celda.scope = "col";
    cabecera.append(celda);
  }
  const cuerpo = tabla.createTBody();
  for (const valores of filas) {
    const fila = cuerpo.insertRow();
    for (const [indice, valor] of valores.entries()) {
      const celda = elemento(indice === 0 ? "th" : "td");
      if (indice === 0) celda.scope = "row";
      if (valor instanceof Node) celda.append(valor);
      else {
        celda.textContent = valor;
        if (/^[-+]?\d+(?:[.,]\d+)?%?$/.test(celda.textContent.trim())) celda.classList.add("numerica");
      }
      fila.append(celda);
    }
  }
  for (const titulo of cabecera.cells) {
    const celdas = Array.from(cuerpo.rows, fila => fila.cells[titulo.cellIndex])
      .filter(celda => celda && celda.textContent.trim() && celda.textContent !== "—");
    if (celdas.length && celdas.every(celda => celda.classList.contains("numerica"))) {
      titulo.classList.add("numerica");
    }
  }
  return tabla;
}

function prosa(texto) {
  const bloques = document.createDocumentFragment();
  let lista;
  let parrafo;
  for (const linea of texto.split(/\r\n?|\n/)) {
    if (linea.startsWith("- ")) {
      if (!lista) {
        lista = elemento("ul");
        bloques.append(lista);
      }
      lista.append(elemento("li", linea.slice(2)));
      parrafo = null;
    } else {
      if (!parrafo) {
        parrafo = elemento("p");
        bloques.append(parrafo);
      } else {
        parrafo.append(elemento("br"));
      }
      parrafo.append(elemento("span", linea));
      lista = null;
    }
  }
  return bloques;
}

function listaBloque(tipo, lineas) {
  const numerada = ["pasos", "ciclo", "cifras"].includes(tipo);
  const lista = elemento(numerada ? "ol" : "ul", "", "lista-bloque lista-" + tipo);
  if (tipo === "acronimo" && lineas.length) lista.style.setProperty("--letras", Math.min(lineas.length, 5));
  for (const [indice, linea] of lineas.entries()) {
    const item = elemento("li");
    const [primero, segundo, tercero] = linea.split(" | ");
    switch (tipo) {
      case "pasos":
        item.append(elemento("span", String(indice + 1).padStart(2, "0"), "grande"),
          elemento("strong", primero));
        if (segundo) item.append(elemento("p", segundo));
        break;
      case "acronimo":
        item.append(elemento("span", primero, "grande"), elemento("strong", segundo),
          elemento("p", tercero));
        break;
      case "cifras":
        item.append(elemento("strong", primero, "grande"), elemento("span", segundo));
        if (indice < lineas.length - 1) item.append(icono("arrow-right"));
        break;
      case "ciclo":
        item.append(elemento("span", linea));
        if (indice < lineas.length - 1) item.append(icono("arrow-right"));
        else item.append(icono("repeat"), elemento("span", "Repeat"));
        break;
      default:
        item.append(icono(tipo === "positivo" ? "check" : "x"), elemento("span", linea.replace(/^- /, "")));
    }
    lista.append(item);
  }
  return lista;
}

function conversacion(lineas) {
  const dialogo = elemento("div", "", "dialogo");
  for (const linea of lineas) {
    const turno = /^([^:]+):\s*(.+)$/.exec(linea);
    if (turno) {
      const nombre = turno[1].trim();
      const burbuja = elemento("p", "", nombre === "Rep" ? "turno rep" : "turno");
      burbuja.append(elemento("strong", nombre), elemento("span", turno[2]));
      dialogo.append(burbuja);
    } else dialogo.append(elemento("p", linea, "acotacion"));
  }
  return dialogo;
}

// Montos escritos por el vendedor: acepta "1,200", "$950" o "80.5". Vacío o inválido cuenta como 0.
function leerMonto(texto) {
  const valor = Number(String(texto).replace(/[$,\s]/g, ""));
  return Number.isFinite(valor) && valor >= 0 ? valor : 0;
}

let contadorCalculadora = 0;

// Formatea importes con la moneda de Config. Si el código de moneda no es válido, no se cambia
// por otra: se muestra el código tal cual delante del número, y la página sigue funcionando.
export function formatoMoneda(codigo, decimales) {
  const cifras = { minimumFractionDigits: decimales, maximumFractionDigits: decimales };
  try {
    const formato = new Intl.NumberFormat("en-US", { style: "currency", currency: codigo, ...cifras });
    return valor => formato.format(valor);
  } catch {
    const numero = new Intl.NumberFormat("en-US", cifras);
    return valor => `${codigo || ""} ${numero.format(valor)}`.trim();
  }
}

// Calculadora de punto de equilibrio. Cada línea del Sheet es un gasto mensual.
// Los números se quedan en el navegador: no se guardan ni se envían.
function calculadora(lineas, moneda = "USD") {
  const id = "calculo-" + ++contadorCalculadora;
  const formato = { format: formatoMoneda(moneda, 0) };
  const raiz = elemento("div", "", "calculadora");
  const gastos = elemento("fieldset", "", "gastos");
  gastos.append(elemento("legend", "Your monthly expenses"));
  const campos = [];
  const campoDinero = (rotulo, clase = "") => {
    const etiqueta = elemento("label", "", "campo-calculo " + clase);
    const caja = elemento("span", "", "entrada-dinero");
    const entrada = elemento("input");
    entrada.inputMode = "decimal";
    entrada.autocomplete = "off";
    entrada.placeholder = "0";
    caja.append(elemento("span", "$", "signo"), entrada);
    etiqueta.append(elemento("span", rotulo, "rotulo-calculo"), caja);
    return [etiqueta, entrada];
  };
  // "~ 50 | Doors to knock weekly" agrega una cifra: activaciones × 50.
  const extras = lineas.filter(linea => linea.startsWith("~ "))
    .map(linea => linea.slice(2).split(" | "))
    .map(([factor, rotulo]) => ({ factor: Number(factor), rotulo: (rotulo || "").trim() }))
    .filter(extra => extra.factor > 0 && extra.rotulo);
  for (const linea of lineas.filter(linea => !linea.startsWith("~ "))) {
    const [etiqueta, entrada] = campoDinero(linea);
    campos.push(entrada);
    gastos.append(etiqueta);
  }
  const [etiquetaPago, pago] = campoDinero("What you earn per activation", "pago");
  const salida = elemento("div", "", "resultado-calculo");
  salida.id = id;
  salida.setAttribute("aria-live", "polite");
  const cifra = (valor, rotulo) => {
    const caja = elemento("p", "", "cifra-calculo");
    caja.append(elemento("strong", valor), elemento("span", rotulo));
    return caja;
  };
  function calcular() {
    const total = campos.reduce((suma, campo) => suma + leerMonto(campo.value), 0);
    const semanal = total * 12 / 52;
    const porActivacion = leerMonto(pago.value);
    const activaciones = porActivacion > 0 ? Math.ceil(semanal / porActivacion) : null;
    salida.replaceChildren(
      cifra(formato.format(total), "Monthly total"),
      cifra(formato.format(Math.ceil(semanal)), "Need to make weekly"),
      activaciones === null
        ? cifra("—", "Activations needed weekly. Add what you earn per activation.")
        : cifra(String(activaciones), "Activations needed weekly"),
      ...extras.map(extra => cifra(activaciones === null ? "—" : String(Math.ceil(activaciones * extra.factor)), extra.rotulo)),
    );
    salida.children[2].classList.add("destacada");
  }
  raiz.addEventListener("input", calcular);
  calcular();
  const lado = elemento("div", "", "lado-calculo");
  lado.append(etiquetaPago, salida, elemento("p", "Your numbers stay on this device. Nothing is saved or sent.", "ayuda"));
  raiz.append(gastos, lado);
  return raiz;
}

function cuerpoBloque({ tipo, titulo, texto }, opciones = {}) {
  const lineas = texto.split(/\r\n?|\n/).map(linea => linea.trim()).filter(Boolean);
  switch (tipo) {
    case "tabla": {
      const [columnas = [], ...filas] = lineas.map(linea => linea.split(" | "));
      const marco = elemento("div", "", "tabla-bloque");
      marco.tabIndex = 0;
      marco.setAttribute("role", "region");
      marco.setAttribute("aria-label", titulo || "Table");
      marco.append(tabla("", columnas, filas));
      return marco;
    }
    case "dialogo": return conversacion(lineas);
    case "calculadora": return calculadora(lineas, opciones.moneda || undefined);
    case "tarjetas": return tarjetas(lineas);
    case "clasificar": return clasificar(lineas);
    case "ordenar": return ordenar(lineas);
    case "escenario": return escenario(lineas);
    case "revelar": return revelar(lineas);
    case "buscador": return buscador(lineas);
    case "embudo": return embudo(lineas);
    case "impulso": return impulso(lineas);
    case "semana": return semana(lineas);
    case "guion":
    case "nota": {
      const cita = tipo === "guion";
      const bloque = elemento(cita ? "blockquote" : "p", "", "bloque-" + tipo);
      bloque.append(elemento("span", texto));
      return bloque;
    }
    case "pasos": case "acronimo": case "cifras": case "ciclo": case "positivo": case "negativo":
      return listaBloque(tipo, lineas);
    default: return prosa(texto);
  }
}

function bloqueContenido(fila, opciones) {
  const bloque = elemento("div", "", "bloque");
  if (fila.titulo?.trim()) bloque.append(elemento("h2", fila.titulo));
  bloque.append(cuerpoBloque(fila, opciones));
  return bloque;
}

export function bloquesContenido(filas, opciones = {}) {
  const bloques = document.createDocumentFragment();
  for (let i = 0; i < filas.length; i++) {
    const bloque = bloqueContenido(filas[i], opciones);
    const tipo = filas[i].tipo;
    const siguiente = filas[i + 1]?.tipo;
    const anterior = filas[i - 1]?.tipo;
    const alMargen = ["nota", "guion"].includes(tipo) &&
      ["texto", "pasos", "tabla", "dialogo"].includes(anterior);
    if (["acronimo", "cifras", "ciclo", "tabla", "calculadora", "tarjetas", "buscador", "embudo", "semana"].includes(tipo)) bloque.classList.add("ancho");
    if ((tipo === "positivo" && siguiente === "negativo") ||
        (tipo === "negativo" && siguiente === "positivo")) {
      const pareja = elemento("div", "", "pareja");
      pareja.append(bloque, bloqueContenido(filas[++i], opciones));
      if (anterior === "dialogo") {
        pareja.classList.add("lado");
        bloques.lastChild.append(pareja);
      } else bloques.append(pareja);
    } else if (alMargen) {
      bloque.classList.add("lado");
      bloques.lastChild.append(bloque);
    } else if (["texto", "pasos", "tabla", "dialogo"].includes(tipo)) {
      const fila = elemento("div", "", "fila-material");
      fila.append(bloque);
      bloques.append(fila);
    } else bloques.append(bloque);
  }
  return bloques;
}
