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

// Montos: acepta "1,200", "$950", "80.5" o "1,200.50". Vacío es 0. Devuelve null si no es un
// monto válido ("12,50", "-10", "abc"): así nunca se calcula con un número distinto al escrito.
export function leerMonto(texto) {
  const limpio = String(texto ?? "").trim().replace(/^\$\s*/, "").replace(/^[A-Z]{3}\s+/, "");
  if (limpio === "") return 0;
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(limpio)) return null;
  return Number(limpio.replace(/,/g, ""));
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

// Escalones de pago: "# 1-4 | 150", "# 9+ | 200". Devuelve [{ desde, hasta, pago }] ordenados.
// Las filas mal escritas, las que se cruzan con otra y las que van después de un "N+" se omiten
// (con un aviso en la consola para quien edita el Sheet); nunca se inventa una tarifa.
export function leerEscalones(lineas) {
  const leidos = lineas.filter(linea => linea.startsWith("# "))
    .map(linea => {
      const [rango = "", monto = ""] = linea.slice(2).split(" | ").map(parte => parte.trim());
      const partes = /^(\d+)\s*(?:-\s*(\d+)|(\+))?$/.exec(rango);
      const pago = leerMonto(monto);
      if (!partes || !(pago > 0)) return null;
      const desde = Number(partes[1]);
      const hasta = partes[3] ? Infinity : Number(partes[2] ?? partes[1]);
      return desde > 0 && hasta >= desde ? { desde, hasta, pago } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.desde - b.desde);
  const validos = [];
  for (const escalon of leidos) {
    const anterior = validos.at(-1);
    if (anterior && escalon.desde <= anterior.hasta) {
      console.warn("Escalón omitido: se cruza con el anterior.", escalon);
      continue;
    }
    validos.push(escalon);
  }
  return validos;
}

// Símbolo de la moneda para el prefijo de los campos: "$" con USD, "€" con EUR, o el código.
export function simboloMoneda(codigo) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: codigo })
      .formatToParts(0).find(parte => parte.type === "currency")?.value || codigo;
  } catch {
    return codigo || "";
  }
}

// Cuántos clientes por semana hacen falta para cubrir `semanal` si el pago por línea depende de
// cuántos clientes se cierran (todas las líneas de la semana cobran la tarifa de su escalón).
// Supone una línea por cliente, el caso más conservador. Devuelve null si ningún escalón alcanza.
export function clientesNecesarios(semanal, escalones) {
  if (!escalones.length) return null;
  if (!(semanal > 0)) return { clientes: 0, pago: 0, siguiente: null };
  for (const [i, escalon] of escalones.entries()) {
    const necesarios = Math.max(escalon.desde, Math.ceil(semanal / escalon.pago));
    if (necesarios <= escalon.hasta) {
      const proximo = escalones[i + 1];
      const siguiente = proximo && proximo.desde > necesarios && proximo.pago > escalon.pago
        ? { faltan: proximo.desde - necesarios, pago: proximo.pago } : null;
      return { clientes: necesarios, pago: escalon.pago, siguiente };
    }
  }
  return null;
}

// Calculadora de punto de equilibrio. Cada línea del Sheet es un gasto mensual.
// Los números se quedan en el navegador: no se guardan ni se envían.
function calculadora(lineas, moneda = "USD") {
  const id = "calculo-" + ++contadorCalculadora;
  const formato = { format: formatoMoneda(moneda, 0) };
  // Pagos con centavos se muestran con centavos: la tabla dice lo mismo que el Sheet.
  const formatoPago = valor => formatoMoneda(moneda, Number.isInteger(valor) ? 0 : 2)(valor);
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
    const aviso = elemento("span", "", "error-calculo");
    aviso.id = `${id}-aviso-${campos.length}-${clase || "gasto"}`;
    aviso.hidden = true;
    entrada.setAttribute("aria-describedby", aviso.id);
    caja.append(elemento("span", simboloMoneda(moneda), "signo"), entrada);
    etiqueta.append(elemento("span", rotulo, "rotulo-calculo"), caja, aviso);
    entrada.aviso = aviso;
    return [etiqueta, entrada];
  };
  // "~ 50 | Doors to knock weekly" agrega una cifra: activaciones × 50.
  const extras = lineas.filter(linea => linea.startsWith("~ "))
    .map(linea => linea.slice(2).split(" | "))
    .map(([factor, rotulo]) => ({ factor: Number(factor), rotulo: (rotulo || "").trim() }))
    .filter(extra => extra.factor > 0 && extra.rotulo);
  // "# rango | pago" define pagos por escalón; "= texto" es la condición que se muestra debajo.
  const escalones = leerEscalones(lineas);
  const condicion = lineas.find(linea => linea.startsWith("= "))?.slice(2).trim() || "";
  for (const linea of lineas.filter(linea => !/^[~#=] /.test(linea))) {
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
  // Un campo con un monto inválido lo dice al lado y cuenta como vacío hasta corregirlo.
  const montoDe = campo => {
    const valor = leerMonto(campo.value);
    const malo = valor === null;
    if (malo) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
    campo.aviso.hidden = !malo;
    campo.aviso.textContent = malo ? "Use a number like 1,200 or 80.50." : "";
    return malo ? 0 : valor;
  };
  function calcular() {
    const total = campos.reduce((suma, campo) => suma + montoDe(campo), 0);
    const semanal = total * 12 / 52;
    if (escalones.length) {
      calcularPorEscalon(total, semanal);
      return;
    }
    const porActivacion = montoDe(pago);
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
  function calcularPorEscalon(total, semanal) {
    const plan = clientesNecesarios(semanal, escalones);
    const cifras = [
      cifra(formato.format(total), "Monthly total"),
      cifra(formato.format(Math.ceil(semanal)), "Need to make weekly"),
    ];
    if (!total) cifras.push(cifra("—", "Customers needed weekly. Add your expenses."));
    else if (!plan) cifras.push(cifra("—", "Customers needed weekly. Your expenses are above the top level."));
    else {
      cifras.push(cifra(String(plan.clientes), `Customers needed weekly, at ${formatoPago(plan.pago)} per line`));
      cifras.push(...extras.map(extra => cifra(String(Math.ceil(plan.clientes * extra.factor)), extra.rotulo)));
    }
    salida.replaceChildren(...cifras);
    salida.children[2].classList.add("destacada");
    if (plan?.siguiente && total) {
      const { faltan, pago: mejor } = plan.siguiente;
      salida.append(elemento("p", `${faltan} more ${faltan === 1 ? "customer" : "customers"} and every line pays ${formatoPago(mejor)}.`, "siguiente-escalon"));
    }
  }

  raiz.addEventListener("input", calcular);
  calcular();
  const lado = elemento("div", "", "lado-calculo");
  if (escalones.length) {
    // Con escalones no se pregunta cuánto gana: se muestra la tabla de pagos del Sheet.
    const tabla = elemento("table", "", "tabla-escalones");
    const cuerpo = elemento("tbody");
    const cabeza = elemento("thead");
    const filaCabeza = elemento("tr");
    filaCabeza.append(elemento("th", "Customers per week"), elemento("th", "Per line"));
    cabeza.append(filaCabeza);
    for (const { desde, hasta, pago } of escalones) {
      const fila = elemento("tr");
      fila.append(elemento("td", hasta === Infinity ? `${desde} or more` : desde === hasta ? String(desde) : `${desde} to ${hasta}`), elemento("td", formatoPago(pago)));
      cuerpo.append(fila);
    }
    tabla.append(cabeza, cuerpo);
    const caja = elemento("div", "", "pago-escalones");
    caja.append(elemento("p", "Your payout", "rotulo-escalones"), tabla);
    if (condicion) caja.append(elemento("p", condicion, "condicion-escalones"));
    caja.append(elemento("p", "Resets every week. Counts one line per customer.", "ayuda-escalones"));
    lado.append(caja, salida, elemento("p", "Your numbers stay on this device. Nothing is saved or sent.", "ayuda"));
  } else {
    lado.append(etiquetaPago, salida, elemento("p", "Your numbers stay on this device. Nothing is saved or sent.", "ayuda"));
  }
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

// Un bloque mal escrito en el Sheet se omite sin tumbar la sección. Si alguno falla, la sección
// muestra un solo aviso para que el vendedor le avise a su líder.
function bloqueSeguro(fila, opciones, fallos) {
  try {
    return bloqueContenido(fila, opciones);
  } catch (fallo) {
    console.warn("Bloque omitido:", fila.tipo, fila.titulo, fallo);
    fallos.push(fila);
    return elemento("div", "", "bloque omitido");
  }
}

export function bloquesContenido(filas, opciones = {}) {
  const bloques = document.createDocumentFragment();
  const fallos = [];
  for (let i = 0; i < filas.length; i++) {
    const bloque = bloqueSeguro(filas[i], opciones, fallos);
    const tipo = filas[i].tipo;
    const siguiente = filas[i + 1]?.tipo;
    const anterior = filas[i - 1]?.tipo;
    const alMargen = ["nota", "guion"].includes(tipo) &&
      ["texto", "pasos", "tabla", "dialogo"].includes(anterior);
    if (["acronimo", "cifras", "ciclo", "tabla", "calculadora", "tarjetas", "buscador", "embudo", "semana"].includes(tipo)) bloque.classList.add("ancho");
    if ((tipo === "positivo" && siguiente === "negativo") ||
        (tipo === "negativo" && siguiente === "positivo")) {
      const pareja = elemento("div", "", "pareja");
      pareja.append(bloque, bloqueSeguro(filas[++i], opciones, fallos));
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
  for (const vacio of bloques.querySelectorAll(".omitido")) vacio.remove();
  if (fallos.length) {
    const aviso = elemento("p", "Part of this section couldn't be shown. Let your team lead know.", "error aviso-omitido");
    aviso.setAttribute("role", "status");
    bloques.append(aviso);
  }
  return bloques;
}
