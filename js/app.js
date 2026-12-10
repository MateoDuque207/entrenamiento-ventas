import { getContenido } from "./api.js";

const entrada = document.querySelector("#entrada");
const nombre = document.querySelector("#nombre");
const codigo = document.querySelector("#codigo");
const error = document.querySelector("#error");
const boton = entrada.querySelector("button");
const estado = {};

try {
  nombre.value = localStorage.getItem("nombre") || "";
} catch { /* El almacenamiento es opcional. */ }
codigo.value = new URLSearchParams(location.search).get("codigo") || "";

function marcarError(campo, mensaje) {
  error.textContent = mensaje;
  campo.setAttribute("aria-invalid", "true");
  campo.setAttribute("aria-describedby", "error");
  campo.focus();
}

function elemento(tipo, texto = "", clase = "") {
  const nodo = document.createElement(tipo);
  nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

function agrupar(filas, campo) {
  const grupos = new Map();
  for (const fila of filas) {
    if (!grupos.has(fila[campo])) grupos.set(fila[campo], []);
    grupos.get(fila[campo]).push(fila);
  }
  return grupos;
}

function bloquesContenido(filas) {
  const bloques = document.createDocumentFragment();
  for (const { titulo, texto } of filas) {
    if (titulo) bloques.append(elemento("h2", titulo));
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
  }
  return bloques;
}

function tabla(titulo, columnas, filas) {
  const tabla = elemento("table");
  tabla.append(elemento("caption", titulo));
  const cabecera = tabla.createTHead().insertRow();
  for (const columna of columnas) {
    const celda = elemento("th", columna);
    celda.scope = "col";
    cabecera.append(celda);
  }
  const cuerpo = tabla.createTBody();
  for (const valores of filas) {
    const fila = cuerpo.insertRow();
    const nombre = elemento("th", valores[0]);
    nombre.scope = "row";
    fila.append(nombre);
    for (const valor of valores.slice(1)) fila.append(elemento("td", valor));
  }
  return tabla;
}

function conNotas(texto, notas) {
  return [texto, notas].filter(Boolean).join(" · ");
}

function tablasPlanes(material, moneda) {
  const tablas = document.createDocumentFragment();
  for (const [producto, filas] of agrupar(material.planes, "producto")) {
    tablas.append(tabla(producto, ["Plan", "Includes"],
      filas.map(fila => [fila.plan, conNotas(fila.incluye, fila.notas)])));
  }
  for (const [producto, precios] of agrupar(material.precios, "producto")) {
    for (const [plan, filas] of agrupar(precios, "plan")) {
      tablas.append(tabla(conNotas(producto, plan), ["Lines", "Monthly price"],
        filas.map(fila => [fila.lineas, conNotas(moneda.format(fila.precio), fila.notas)])));
    }
  }
  return tablas;
}

function tablaDescuentos(filas) {
  return tabla("Discounts", ["Offer", "Applies to", "Lines", "Discount"],
    filas.map(fila => [fila.nombre, fila.aplica_a, fila.lineas, conNotas(fila.descuento, fila.notas)]));
}

function etiquetaEquipo(equipo, ofertas, moneda) {
  ofertas.sort((a, b) => a.mensual - b.mensual || b.descuento - a.descuento);
  const mejor = ofertas[0];
  const tarjeta = elemento("article", "", "etiqueta");
  const precio = elemento("p", moneda.format(mejor.mensual), "precio");
  precio.append(elemento("small", " /mo"));
  tarjeta.append(elemento("h3", equipo, "equipo"), precio, elemento("p", "with " + mejor.plan, "rotulo"));
  const planes = elemento("dl", "", "planes");
  for (const oferta of ofertas) {
    const fila = elemento("div", "", "fila-plan");
    const nombre = elemento("dt", oferta.plan);
    for (const texto of [oferta.condicion, oferta.notas]) {
      if (texto) nombre.append(elemento("span", texto, "rotulo"));
    }
    const detalle = elemento("dd", moneda.format(oferta.descuento) + " off");
    detalle.append(elemento("br"), elemento("span", moneda.format(oferta.mensual) + "/mo", "importe"));
    fila.append(nombre, detalle);
    planes.append(fila);
  }
  tarjeta.append(planes);
  const soporte = elemento("div", "", "soporte");
  soporte.append(tarjeta);
  return soporte;
}

function ofertasEquipos(promos, moneda) {
  const seccion = document.createDocumentFragment();
  const rotulo = elemento("span", "Trade-in condition", "rotulo");
  rotulo.id = "rotulo-condicion";
  const grupo = elemento("div", "", "condiciones");
  grupo.setAttribute("role", "radiogroup");
  grupo.setAttribute("aria-labelledby", rotulo.id);
  const etiquetas = elemento("div");
  seccion.append(rotulo, grupo, etiquetas);
  const porCondicion = agrupar(promos, "trade_in");
  const condiciones = ["None", "Tier 1", "Tier 2"].filter(valor => porCondicion.has(valor));

  function elegir(condicion) {
    for (const boton of grupo.children) {
      const elegido = boton.value === condicion;
      boton.setAttribute("aria-checked", String(elegido));
      boton.tabIndex = elegido ? 0 : -1;
    }
    etiquetas.replaceChildren();
    for (const [categoria, filas] of agrupar(porCondicion.get(condicion), "categoria")) {
      etiquetas.append(elemento("h2", categoria));
      for (const [equipo, ofertas] of agrupar(filas, "equipo")) {
        etiquetas.append(etiquetaEquipo(equipo, ofertas, moneda));
      }
    }
  }

  for (const [indice, condicion] of condiciones.entries()) {
    const boton = elemento("button", "No trade-in", "condicion");
    boton.value = condicion;
    boton.setAttribute("role", "radio");
    if (condicion !== "None") {
      boton.replaceChildren(elemento("span", "Trade-in ", "prefijo-condicion"), elemento("span", condicion));
      boton.setAttribute("aria-label", "Trade-in " + condicion);
    }
    boton.addEventListener("click", () => elegir(condicion));
    boton.addEventListener("keydown", evento => {
      const pasos = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      const paso = pasos[evento.key];
      if (!paso) return;
      evento.preventDefault();
      const siguiente = (indice + paso + condiciones.length) % condiciones.length;
      elegir(condiciones[siguiente]);
      grupo.children[siguiente].focus();
    });
    grupo.append(boton);
  }
  if (condiciones.length) elegir(condiciones[0]);
  return seccion;
}

function mostrarMaterial(material) {
  const moneda = new Intl.NumberFormat("en-US", {
    style: "currency", currency: material.moneda, minimumFractionDigits: 0, maximumFractionDigits: 2
  });
  const secciones = [];
  for (const [titulo, filas] of agrupar(material.contenido, "seccion")) {
    secciones.push({ titulo, mostrar: () => bloquesContenido(filas) });
  }
  if (material.planes.length || material.precios.length) {
    secciones.push({ titulo: "Plans and prices", mostrar: () => tablasPlanes(material, moneda) });
  }
  if (material.promos.length) {
    secciones.push({ titulo: "Phone deals", mostrar: () => ofertasEquipos(material.promos, moneda) });
  }
  if (material.descuentos.length) {
    secciones.push({ titulo: "Discounts", mostrar: () => tablaDescuentos(material.descuentos) });
  }

  function mostrar(indice) {
    const principal = document.querySelector("#app");
    principal.replaceChildren();
    const seccion = secciones[indice];
    const titulo = elemento("h1", seccion?.titulo || material.titulo);
    titulo.tabIndex = -1;
    principal.append(elemento("p", "Hi, " + estado.nombre));
    if (seccion) {
      const rotulo = elemento("label", `Section ${indice + 1} of ${secciones.length}`, "rotulo");
      rotulo.htmlFor = "avance";
      const avance = elemento("progress", "", "progreso");
      avance.id = "avance";
      avance.max = secciones.length;
      avance.value = indice + 1;
      principal.append(rotulo, avance, titulo, seccion.mostrar());
    } else {
      principal.append(titulo);
    }
    const ultima = indice + 1 >= secciones.length;
    const siguiente = elemento("button", ultima ? "Start exam" : "Next section", "boton principal");
    if (ultima) siguiente.disabled = true; // El issue 8 conecta el examen.
    else siguiente.addEventListener("click", () => mostrar(indice + 1));
    principal.append(siguiente);
    if (indice > 0) {
      const anterior = elemento("button", "Previous section", "boton secundario");
      anterior.addEventListener("click", () => mostrar(indice - 1));
      principal.append(anterior);
    }
    titulo.focus();
    window.scrollTo(0, 0);
  }
  mostrar(0);
}

entrada.addEventListener("submit", async evento => {
  evento.preventDefault();
  if (boton.disabled) return;
  for (const campo of [nombre, codigo]) {
    campo.removeAttribute("aria-invalid");
    campo.removeAttribute("aria-describedby");
  }
  error.textContent = "";
  boton.textContent = "Enter";
  const vendedor = nombre.value.trim();
  const clave = codigo.value.trim();
  const longitud = Array.from(vendedor).length;
  if (longitud < 2 || longitud > 40) {
    marcarError(nombre, "Enter your first and last name (2 to 40 characters).");
    return;
  }
  boton.disabled = true;
  nombre.readOnly = codigo.readOnly = true;
  try {
    const material = await getContenido(clave);
    if (material.error === "codigo_invalido") {
      marcarError(codigo, "That code isn't valid. Ask your team lead for this week's code.");
      return;
    }
    if (!material.ok) {
      error.textContent = "Couldn't load the training. Try again in a moment.";
      boton.textContent = "Try again";
      return;
    }
    Object.assign(estado, { nombre: vendedor, codigo: clave, material });
    try {
      localStorage.setItem("nombre", vendedor);
    } catch { /* La sesión sigue en memoria. */ }
    mostrarMaterial(material);
  } catch {
    error.textContent = "Couldn't connect. Check your internet and try again.";
    boton.textContent = "Try again";
  } finally {
    boton.disabled = false;
    nombre.readOnly = codigo.readOnly = false;
  }
});
