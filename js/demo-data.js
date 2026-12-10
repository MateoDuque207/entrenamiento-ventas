const material = {
  ok: true, titulo: "Sales training", moneda: "USD", nota_minima: 80,
  contenido: [
    { seccion: "Welcome", titulo: "Before you practice", tipo: "texto", texto: "Pair up for a short practice round.\n- Choose a rep and a customer.\n- Swap roles after each conversation." },
    { seccion: "Welcome", titulo: "One practice round", tipo: "cifras", texto: "6 | Greetings\n3 | Conversations\n1 | Agreed follow-up" },
    { seccion: "Your first conversation", titulo: "Open with ASK", tipo: "acronimo", texto: "A | Ask | Ask permission to talk.\nS | Study | Listen for one priority.\nK | Keep | Keep your pitch tied to that priority." },
    { seccion: "Your first conversation", titulo: "Build a short pitch", tipo: "pasos", texto: "Listen | Ask what takes the most effort today.\nConnect | Describe one change that would help.\nPause" },
    { seccion: "Your first conversation", titulo: "", tipo: "guion", texto: "You mentioned spending your evenings sorting requests. Would it help to see how you could group them in one place?" },
    { seccion: "Handling objections", titulo: "When timing is tight", tipo: "dialogo", texto: "Customer: I have a meeting soon.\nGive them room to answer.\nRep: Would another time suit you better?\nCustomer: Try me tomorrow afternoon." },
    { seccion: "Handling objections", titulo: "Try this", tipo: "positivo", texto: "Reflect the concern in their words.\nAsk whether a later time works." },
    { seccion: "Handling objections", titulo: "Avoid this", tipo: "negativo", texto: "Talk over the customer.\nAssume silence means agreement." },
    { seccion: "Closing", titulo: "Match the next step", tipo: "tabla", texto: "Customer signal | Suggested response\nReady to try | Agree on a small trial\nNeeds time | Offer a follow-up" },
    { seccion: "Closing", titulo: "Practice with a partner", tipo: "ciclo", texto: "Role-play\nShare one observation\nSwap roles" },
    { seccion: "Closing", titulo: "", tipo: "nota", texto: "Close by confirming who will do what and when." }
  ],
  planes: [], precios: [], promos: [], descuentos: [],
  preguntas: [
    { id: "P01", tema: "Welcome", pregunta: "When should partners swap roles?", opciones: {"A": "After each conversation", "B": "After six rounds"} },
    { id: "P02", tema: "Welcome", pregunta: "How many greetings are in the practice round?", opciones: {"A": "Three", "B": "Six"} },
    { id: "P03", tema: "Your first conversation", pregunta: "What does the S in ASK stand for?", opciones: {"A": "Study", "B": "Sell"} },
    { id: "P04", tema: "Your first conversation", pregunta: "What comes after connecting a benefit to a need?", opciones: {"A": "Add another feature", "B": "Pause"} },
    { id: "P05", tema: "Handling objections", pregunta: "The customer has a meeting soon. What could you ask?", opciones: {"A": "Could another time work?", "B": "Could you skip the meeting?"} },
    { id: "P06", tema: "Handling objections", pregunta: "A customer goes quiet. What should you avoid?", opciones: {"A": "Giving them time", "B": "Assuming agreement"} },
    { id: "P07", tema: "Closing", pregunta: "The customer is ready to try. What next step fits?", opciones: {"A": "A small trial", "B": "Another introduction"} },
    { id: "P08", tema: "Closing", pregunta: "What do you confirm at the close?", opciones: {"A": "Only the time", "B": "Who will do what and when"} }
  ]
};

const soluciones = {
  P01: { letra: "A", explicacion: "Both partners practice each side of the conversation." },
  P02: { letra: "B", explicacion: "The round starts with six greetings." },
  P03: { letra: "A", explicacion: "Study the customer’s priority by listening." },
  P04: { letra: "B", explicacion: "A pause gives the customer room to respond." },
  P05: { letra: "A", explicacion: "Offer a time that fits their schedule." },
  P06: { letra: "B", explicacion: "Silence does not confirm a decision." },
  P07: { letra: "A", explicacion: "A small trial lets the customer test the idea." },
  P08: { letra: "B", explicacion: "A clear agreement names the action, owner and time." }
};
const intentos = new Map();
const parametros = new URLSearchParams(globalThis.location?.search);
const mostrarRespuestas = parametros.get("respuestas") !== "no";
let simularFallo = parametros.get("falla") === "1";

function codigoValido(codigo) {
  return typeof codigo === "string" && codigo.trim().toUpperCase() === "DEMO";
}

export function contenidoDemo(codigo) {
  return codigoValido(codigo) ? structuredClone(material) : { ok: false, error: "codigo_invalido" };
}

export function calificarDemo({ nombre, codigo, respuestas } = {}) {
  if (simularFallo) {
    simularFallo = false;
    throw new TypeError("Fallo de red simulado");
  }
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
        correcta: mostrarRespuestas ? opciones[solucion.letra] : null,
        explicacion: mostrarRespuestas ? solucion.explicacion : null });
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
