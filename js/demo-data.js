const planesDemo = [
  { plan: "Pebble Six", incluye: "6 GB of data", precios: [37, 68, 93, 116] },
  { plan: "Pebble Grove", incluye: "18 GB of data and hotspot access", precios: [49, 91, 126, 156] },
  { plan: "Pebble Summit", incluye: "40 GB of data and hotspot access", precios: [63, 118, 165, 208] }
];

function ofertas(categoria, equipo, condicion, importes) {
  return importes.map(([plan, descuento, mensual]) => ({
    categoria, equipo, plan, trade_in: condicion, descuento, mensual,
    condicion: "With a new line", notas: ""
  }));
}

const material = {
  ok: true, titulo: "Sales training", moneda: "USD", nota_minima: 80,
  contenido: [
    { seccion: "First contact", titulo: "Ask about usage",
      texto: "Ask how many phone lines the customer needs.\nFind out how each person uses their phone." },
    { seccion: "First contact", titulo: "Compare the plans",
      texto: "Ask about these needs:\n- Monthly data\n- Hotspot access\nUse the answers to narrow down the plans." },
    { seccion: "Trade-in checks", titulo: "Check the device",
      texto: "Tier 1 devices power on and have an intact screen.\nTier 2 devices power on but have screen damage." }
  ],
  planes: planesDemo.map(({ plan, incluye }) => ({ producto: "Sample line", plan, incluye, notas: "" })),
  precios: planesDemo.flatMap(({ plan, precios }) => precios.map((precio, indice) => ({
    producto: "Sample line", plan, lineas: indice + 1, precio, notas: ""
  }))),
  promos: [
    ...ofertas("Field phones", "Pebble Kite", "None", [
      ["Pebble Six", 73, 9], ["Pebble Grove", 121, 5], ["Pebble Summit", 151, 2.5]
    ]),
    ...ofertas("Field phones", "Pebble Kite", "Tier 1", [["Pebble Summit", 181, 0]]),
    ...ofertas("Field phones", "Pebble Lark", "None", [["Pebble Six", 61, 12]]),
    ...ofertas("Pocket phones", "Pebble Wren", "None", [["Pebble Grove", 97, 8]]),
    ...ofertas("Pocket phones", "Pebble Wren", "Tier 2", [["Pebble Grove", 145, 4]])
  ],
  descuentos: [
    { nombre: "Pair discount", aplica_a: "Sample line", lineas: "2", descuento: "$4 off per month", notas: "" },
    { nombre: "Trio discount", aplica_a: "Pebble Grove", lineas: "3", descuento: "$7 off per month", notas: "New lines only" },
    { nombre: "Group discount", aplica_a: "Pebble Summit", lineas: "4", descuento: "$11 off per month", notas: "" }
  ],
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
