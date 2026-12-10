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

function mostrarMaterial(material) {
  const principal = document.querySelector("#app");
  const titulo = document.createElement("h1");
  const primera = material.contenido[0];
  titulo.textContent = primera?.seccion || material.titulo;
  titulo.tabIndex = -1;
  principal.replaceChildren(titulo);
  if (primera) {
    const subtitulo = document.createElement("h2");
    const texto = document.createElement("p");
    subtitulo.textContent = primera.titulo;
    texto.textContent = primera.texto;
    principal.append(subtitulo, texto);
  }
  titulo.focus();
  window.scrollTo(0, 0);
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
