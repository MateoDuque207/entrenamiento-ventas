import { API_URL } from "./config.js";

async function solicitar(url, opciones) {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 15000);
  try {
    const respuesta = await fetch(url, { ...opciones, signal: control.signal });
    if (!respuesta.ok) throw new Error("conexion");
    return await respuesta.json();
  } finally {
    clearTimeout(temporizador);
  }
}

async function cargarDemo() {
  const [demo] = await Promise.all([
    import("./demo-data.js"),
    new Promise(resolver => setTimeout(resolver, 500))
  ]);
  return demo;
}

export async function getContenido(codigo) {
  if (!API_URL) return (await cargarDemo()).contenidoDemo(codigo);
  const url = new URL(API_URL);
  url.searchParams.set("codigo", codigo);
  return solicitar(url, { cache: "no-store" });
}

export async function enviarExamen(payload) {
  if (!API_URL) return (await cargarDemo()).calificarDemo(payload);
  return solicitar(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
}
