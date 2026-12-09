const material = {
  ok: true, titulo: "Sales training", moneda: "USD", nota_minima: 80,
  contenido: [{ seccion: "First contact", titulo: "Ask about usage",
    texto: "Ask how many phone lines the customer needs." }],
  planes: [{ producto: "Sample line", plan: "Pebble Six", incluye: "6 GB of data", notas: "" }],
  precios: [{ producto: "Sample line", plan: "Pebble Six", lineas: 1, precio: 37, notas: "" }],
  promos: [{ categoria: "Sample phones", equipo: "Pebble Kite", plan: "Pebble Six",
    trade_in: "None", descuento: 73, mensual: 9, condicion: "", notas: "" }],
  descuentos: [{ nombre: "Pair discount", aplica_a: "Sample line", lineas: "2",
    descuento: "$4 off per month", notas: "" }],
  preguntas: [{ id: "P01", tema: "Plans", pregunta: "How much data comes with Pebble Six?",
    opciones: { A: "3 GB", B: "6 GB" } }]
};

const soluciones = { P01: { letra: "B", explicacion: "Pebble Six includes 6 GB of data." } };
const intentos = new Map();

function codigoValido(codigo) {
  return typeof codigo === "string" && codigo.trim().toUpperCase() === "DEMO";
}

export function contenidoDemo(codigo) {
  return codigoValido(codigo) ? structuredClone(material) : { ok: false, error: "codigo_invalido" };
}

export function calificarDemo({ nombre, codigo, respuestas } = {}) {
  if (!codigoValido(codigo)) return { ok: false, error: "codigo_invalido" };
  nombre = typeof nombre === "string" ? nombre.trim() : "";
  const longitud = Array.from(nombre).length;
  if (longitud < 2 || longitud > 40) return { ok: false, error: "nombre_invalido" };
  const falladas = [];
  for (const { id, pregunta, opciones } of material.preguntas) {
    const letra = respuestas?.[id];
    if (typeof letra !== "string" || !Object.hasOwn(opciones, letra)) {
      return { ok: false, error: "respuestas_invalidas" };
    }
    const solucion = soluciones[id];
    if (letra !== solucion.letra) {
      falladas.push({ id, pregunta, tu_respuesta: opciones[letra],
        correcta: opciones[solucion.letra], explicacion: solucion.explicacion });
    }
  }
  const clave = nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
  const intento = (intentos.get(clave) || 0) + 1;
  intentos.set(clave, intento);
  const total = material.preguntas.length;
  const correctas = total - falladas.length;
  const nota = Math.round(100 * correctas / total);
  return { ok: true, nota, total, correctas, aprobado: nota >= material.nota_minima, intento, falladas };
}
