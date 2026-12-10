// Iconos Lucide, licencia ISC (https://lucide.dev/license). Las formas son estáticas.
const formas = {
  "book-open": '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
  smartphone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
  table: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18M3 9h18M3 15h18"/>',
  "badge-percent": '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76"/><path d="m15 9-6 6M9 9h.01M15 15h.01"/>',
  "list-checks": '<path d="M13 5h8M13 12h8M13 19h8m-18-2 2 2 4-4M3 7l2 2 4-4"/>',
  check: '<path d="m20 6-11 11-5-5"/>',
  x: '<path d="m18 6-12 12M6 6l12 12"/>',
  "alert-circle": '<circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>',
  "arrow-right": '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  "arrow-left": '<path d="m12 19-7-7 7-7M19 12H5"/>'
};

export function icono(nombre) {
  const svg = new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg" class="ico ico-${nombre}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${formas[nombre]}</svg>`,
    "image/svg+xml"
  );
  return document.importNode(svg.documentElement, true);
}

export function colocarIconos(raiz) {
  for (const sitio of raiz.querySelectorAll("[data-icono]")) {
    sitio.replaceWith(icono(sitio.dataset.icono));
  }
}
