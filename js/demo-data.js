const material = {
  ok: true, titulo: "New Employee Training Packet", moneda: "USD", nota_minima: 80,
  contenido: [
    { seccion: "Welcome", titulo: "Before you practice", tipo: "texto", texto: "Pair up for a short practice round.\n- Choose a rep and a customer.\n- Swap roles after each conversation." },
    { seccion: "Welcome", titulo: "", tipo: "nota", texto: "Keep a tally on paper while your partner speaks." },
    { seccion: "Welcome", titulo: "One practice round", tipo: "cifras", texto: "6 | Greetings\n3 | Conversations\n1 | Agreed follow-up" },
    { seccion: "Welcome", titulo: "Practice log", tipo: "tabla", texto: "Activity | Minutes\nConversation | 4\nFeedback | 2" },
    { seccion: "Welcome", titulo: "Compare your notes", tipo: "texto", texto: "After the round, name one question that helped you understand your partner." },
    { seccion: "Practice method", titulo: "Work through PACE", tipo: "acronimo", texto: "P | Prepare | Choose one question.\nA | Ask | Invite a specific example.\nC | Check | Repeat what you heard.\nE | End | Agree on a next step." },
    { seccion: "Practice method", titulo: "Find a starting point", tipo: "pasos", texto: "Listen | Ask about a recent experience.\nClarify | Check which detail matters most." },
    { seccion: "Practice method", titulo: "", tipo: "guion", texto: "Could you walk me through the last time that happened?" },
    { seccion: "Practice method", titulo: "Practice exchange", tipo: "dialogo", texto: "Rep: What would you change about your current setup?\nPause for a moment.\nCustomer: I would like fewer interruptions." },
    { seccion: "Practice method", titulo: "Try this", tipo: "positivo", texto: "Ask what interrupts their day.\nGive them time to answer." },
    { seccion: "Practice method", titulo: "Avoid this", tipo: "negativo", texto: "Guess the cause.\nJump straight to a price." },
    { seccion: "Practice method", titulo: "", tipo: "nota", texto: "Switch roles and practice with a different example." },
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
  planes: ["Practice A", "Practice B"].map((plan, i) => ({
    producto: "Training lines", plan, incluye: i ? "Two practice lines" : "One practice line"
  })),
  precios: [
    { producto: "Training lines", plan: "Practice A", lineas: 1, precio: 17 },
    { producto: "Training lines", plan: "Practice B", lineas: 2, precio: 29 }
  ],
  promos: ["Sample One", "Sample Two", "Sample Three", "Sample Four"].flatMap((equipo, i) =>
    ["None", "Tier 1", "Tier 2"].flatMap((trade_in, nivel) =>
      ["Practice A", "Practice B"].map((plan, j) => ({
        categoria: "Practice phones", equipo, trade_in, plan,
        mensual: 7 + i * 3 - nivel - j, descuento: 12 + nivel * 4 + j
      })))),
  descuentos: [],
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
  P01: { letra: "A", explicacion: "Both partners practice each side of the conversation.", seccion: "Welcome" },
  P02: { letra: "B", explicacion: "The round starts with six greetings.", seccion: "Welcome" },
  P03: { letra: "A", explicacion: "Study the customer’s priority by listening.", seccion: "Your first conversation" },
  P04: { letra: "B", explicacion: "A pause gives the customer room to respond.", seccion: "Your first conversation" },
  P05: { letra: "A", explicacion: "Offer a time that fits their schedule.", seccion: "Handling objections" },
  P06: { letra: "B", explicacion: "Silence does not confirm a decision.", seccion: "Handling objections" },
  P07: { letra: "A", explicacion: "A small trial lets the customer test the idea.", seccion: "Closing" },
  P08: { letra: "B", explicacion: "A clear agreement names the action, owner and time.", seccion: "Removed section" }
};
const intentos = new Map();
const recibos = new Map();
const parametros = new URLSearchParams(globalThis.location?.search);
const mostrarRespuestas = parametros.get("respuestas") !== "no";
// ?falla=1 corta la red antes de guardar; ?falla=respuesta guarda y pierde la respuesta.
let simularFallo = parametros.get("falla") === "1";
let perderRespuesta = parametros.get("falla") === "respuesta";

function codigoValido(codigo) {
  return typeof codigo === "string" && codigo.trim().toUpperCase() === "DEMO";
}

export function contenidoDemo(codigo) {
  return codigoValido(codigo) ? structuredClone(material) : { ok: false, error: "codigo_invalido" };
}

export function calificarDemo({ nombre, codigo, respuestas, id_intento } = {}) {
  if (simularFallo) {
    simularFallo = false;
    throw new TypeError("Fallo de red simulado");
  }
  const huella = JSON.stringify([codigo, nombre, Object.entries(respuestas ?? {}).sort()]);
  const previo = recibos.get(id_intento);
  if (previo) return previo.huella === huella ? structuredClone(previo.resultado) : { ok: false, error: "conflicto_intento" };
  const resultado = calificar({ nombre, codigo, respuestas });
  if (resultado.ok && id_intento) recibos.set(id_intento, { huella, resultado: structuredClone(resultado) });
  if (resultado.ok && perderRespuesta) {
    perderRespuesta = false;
    throw new TypeError("Respuesta perdida simulada");
  }
  return resultado;
}

function calificar({ nombre, codigo, respuestas }) {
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
        explicacion: mostrarRespuestas ? solucion.explicacion : null, seccion: solucion.seccion });
    }
  }
  const clave = nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
  const intento = (intentos.get(clave) || 0) + 1;
  intentos.set(clave, intento);
  const total = material.preguntas.length;
  const correctas = total - falladas.length;
  const nota = Math.round(100 * correctas / total);
  return { ok: true, nota, total, correctas, nota_minima: material.nota_minima, aprobado: nota >= material.nota_minima, intento, falladas };
}
