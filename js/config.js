// Una URL de Apps Script por marca. att/index.html marca la página con data-marca="att".
// Deja una URL vacía para usar el modo demo con esa marca.
const URLS = {
  verizon: "https://script.google.com/macros/s/AKfycbw0Czr-eqPpfMw1folaCIZrGcUwnBfXZ8b1TTeuoA2BEaC74SUyZxAGuH_jyZsZ6-YkKg/exec",
  att: "",
};

export const API_URL = URLS[document.documentElement.dataset.marca] ?? URLS.verizon;
