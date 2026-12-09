// Todos los nombres, precios y condiciones de ejemplo son ficticios.
function tablasIniciales_() {
  const zona = Session.getScriptTimeZone();
  const hoy = Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd');
  const ayer = fechaEjemplo_(hoy, -1);
  const manana = fechaEjemplo_(hoy, 1);
  const planes = [
    ['Aster Finch', '8 GB of data', 'Hotspot unavailable', [31, 57, 79, 99]],
    ['Aster Lark', '18 GB of data', 'Includes hotspot', [47, 86, 119, 149]],
    ['Aster Heron', '32 GB of data', 'Includes hotspot and roaming', [63, 115, 159, 199]],
  ];
  const equipos = ['Pebblearc N1', 'Mossbeam Q2', 'Cloudreed V3'];

  return {
    Config: [
      ['clave', 'valor'],
      ['titulo', 'Sales training'],
      ['codigo_semana', Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase()],
      ['nota_minima', 80],
      ['mostrar_respuestas', 'SI'],
      ['moneda', 'USD'],
    ],
    Contenido: [
      ['orden', 'seccion', 'titulo', 'texto', 'desde', 'hasta'],
      [1, 'Understand the customer', 'First contact', 'Ask which service the customer uses today.', '', ''],
      [2, 'Understand the customer', 'Data needs', 'Ask how much data the customer uses and whether they need a hotspot.', '', ''],
      [3, 'Understand the customer', 'Budget', 'Confirm the monthly budget and the number of lines needed.', '', ''],
      [4, 'Explain the offer', 'Compare plans', 'Use the price for the number of lines the customer needs.', '', ''],
      [5, 'Explain the offer', 'Check trade-in eligibility', 'Tier 1 requires a working device with an intact screen.', '', ''],
      [6, 'Explain the offer', 'Review the terms', 'Before closing, confirm:\n- The monthly price\n- The trade-in requirements\n- Which discounts apply', '', ''],
    ],
    Planes: [
      ['orden', 'producto', 'plan', 'incluye', 'notas', 'desde', 'hasta'],
      ...planes.map(([plan, incluye, notas], indice) => [
        indice + 1, 'Aster Mobile', plan, incluye, notas, '', '',
      ]),
    ],
    Precios: [
      ['orden', 'producto', 'plan', 'lineas', 'precio', 'notas', 'desde', 'hasta'],
      ...planes.flatMap(([plan, , , precios], indicePlan) => precios.map((precio, indicePrecio) => [
        indicePlan * precios.length + indicePrecio + 1, 'Aster Mobile', plan,
        indicePrecio + 1, precio, '', '', '',
      ])),
    ],
    PromosEquipos: [
      ['orden', 'categoria', 'equipo', 'plan', 'trade_in', 'descuento', 'mensual', 'condicion', 'notas', 'desde', 'hasta'],
      ...equipos.flatMap((equipo, indiceEquipo) => planes.flatMap(([plan], indicePlan) => {
        const orden = (indiceEquipo * planes.length + indicePlan) * 2 + 1;
        const descuento = 24 + indicePlan * 12;
        const mensual = 15 + indiceEquipo * 4 - indicePlan;
        return [
          [orden, 'Phones', equipo, plan, 'None', descuento, mensual, '', '', '', orden === 1 ? ayer : ''],
          [orden + 1, 'Phones', equipo, plan, 'Tier 1', descuento + 96, mensual - 8,
            'Working device with an intact screen', '', orden === 1 ? manana : '', ''],
        ];
      })),
    ],
    Descuentos: [
      ['orden', 'nombre', 'aplica_a', 'lineas', 'descuento', 'notas', 'desde', 'hasta'],
      [1, 'Three-line credit', 'Aster Mobile', 3, '$7 off per month', 'New accounts only', '', ''],
      [2, 'Paperless credit', 'Aster Mobile', '', '$3 off per month', 'Paperless billing required', '', ''],
      [3, 'Referral credit', 'Aster Mobile', '', '$17 one-time credit', 'Applied after the referred line activates', '', ''],
    ],
    Preguntas: [
      ['id', 'activa', 'tema', 'pregunta', 'a', 'b', 'c', 'd', 'correcta', 'explicacion', 'desde', 'hasta'],
      ['P01', 'SI', 'Customer needs', 'What should you confirm before recommending a plan?', 'The monthly budget', 'The color of the phone', '', '', 'A', 'The budget helps you find a suitable plan.', '', ''],
      ['P02', 'SI', 'Plans and prices', 'How much data comes with Aster Finch?', '18 GB', '8 GB', '32 GB', '', 'B', 'Aster Finch includes 8 GB of data.', '', ''],
      ['P03', 'SI', 'Plans and prices', 'Which plan includes hotspot and roaming?', 'Aster Lark', 'Aster Finch', 'Aster Heron', '', 'C', 'Aster Heron includes both features.', '', ''],
      ['P04', 'SI', 'Plans and prices', 'What is the monthly price of Aster Lark for two lines?', '$47', '$119', '$149', '$86', 'D', 'Two lines on Aster Lark cost $86 per month.', '', ''],
      ['P05', 'SI', 'Phone deals', 'What qualifies a trade-in for Tier 1?', 'A working device with an intact screen', 'Any device with a cracked screen', '', '', 'A', 'Tier 1 requires a working device with an intact screen.', '', ''],
      ['P06', 'SI', 'Phone deals', 'What is the monthly payment for Mossbeam Q2 on Aster Lark with no trade-in?', '$10', '$18', '$19', '', 'B', 'Mossbeam Q2 costs $18 per month with Aster Lark and no trade-in.', '', ''],
      ['P07', 'SI', 'Discounts', 'What does the paperless credit require?', 'A trade-in', 'Three lines', 'Paperless billing', '', 'C', 'The paperless credit requires paperless billing.', '', ''],
      ['P08', 'SI', 'Discounts', 'When is the referral credit applied?', 'Before the referred line activates', 'After the referred line activates', '', '', 'B', 'The referral credit applies after the referred line activates.', '', ''],
    ],
    Resultados: [
      ['fecha', 'codigo', 'nombre', 'intento', 'nota', 'correctas', 'total', 'aprobado', 'duracion_seg', 'falladas'],
    ],
    Detalle: [
      ['fecha', 'codigo', 'nombre', 'intento', 'id_pregunta', 'tema', 'respuesta', 'correcta', 'acierto'],
    ],
  };
}

function fechaEjemplo_(hoy, dias) {
  // Desplaza la fecha del proyecto por días de calendario, incluso al cambiar el horario de verano.
  const fecha = new Date(hoy + 'T00:00:00Z');
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

function setup() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(10000);
  try {
    // La configuración regional de EE. UU. permite usar comas en las fórmulas de Resumen.
    // La zona horaria del libro sigue la definida en la especificación.
    libro.setSpreadsheetLocale('en_US');
    libro.setSpreadsheetTimeZone('America/New_York');

    const tablas = tablasIniciales_();
    const nombres = [...Object.keys(tablas), 'Resumen'];
    const hojasAdicionales = libro.getSheets().filter(hoja => !nombres.includes(hoja.getName()));
    const [hojaInicial] = hojasAdicionales;

    for (const [nombre, filas] of Object.entries(tablas)) {
      crearSiFalta_(libro, nombre, hoja => {
        hoja.getRange(1, 1, filas.length, filas[0].length).setValues(filas);
      });
    }
    crearSiFalta_(libro, 'Resumen', escribirResumen_);
    if (hojasAdicionales.length === 1 &&
        /^(Sheet1|Hoja 1)$/.test(hojaInicial.getName()) &&
        hojaInicial.getLastRow() === 0) {
      libro.deleteSheet(hojaInicial);
      SpreadsheetApp.flush();
    }
  } finally {
    bloqueo.releaseLock();
  }
}

function crearSiFalta_(libro, nombre, inicializar) {
  if (libro.getSheetByName(nombre)) return;
  const hoja = libro.insertSheet(nombre);
  try {
    inicializar(hoja);
    hoja.setFrozenRows(1);
    SpreadsheetApp.flush();
  } catch (error) {
    // Permite reintentar si falla la escritura de esta pestaña recién creada.
    libro.deleteSheet(hoja);
    SpreadsheetApp.flush();
    throw error;
  }
}

function escribirResumen_(hoja) {
  // Sin respuestas, avg(I) aún no tiene una columna numérica. Muestra solo los encabezados.
  const porPregunta = "select E, F, count(I), avg(I) where E <> '' group by E, F order by avg(I) label count(I) 'Respuestas', avg(I) 'Acierto'";
  const porTema = "select F, count(I), avg(I) where F <> '' group by F order by avg(I) label count(I) 'Respuestas', avg(I) 'Acierto'";

  function formula(consulta, encabezados) {
    const titulos = encabezados.map(nombre => '"' + nombre + '"').join(',');
    const consultaDetalle = `QUERY(Detalle!A:I,"${consulta}",1)`;
    return `=IF(COUNT(Detalle!I2:I),${consultaDetalle},HSTACK(${titulos}))`;
  }

  hoja.getRange('D2:D').setNumberFormat('0%');
  hoja.getRange('H2:H').setNumberFormat('0%');
  hoja.getRange('A1').setFormula(formula(porPregunta, ['id_pregunta', 'tema', 'Respuestas', 'Acierto']));
  hoja.getRange('F1').setFormula(formula(porTema, ['tema', 'Respuestas', 'Acierto']));
}

function readTable(nombrePestana) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nombrePestana);
  if (!hoja) throw new Error('No existe la pestaña ' + nombrePestana);

  const [encabezados, ...filas] = hoja.getDataRange().getValues();
  const columnas = encabezados.map(nombre => String(nombre).trim());
  return filas
    .filter(fila => fila.some((valor, i) => columnas[i] && valor !== ''))
    .map(fila => Object.fromEntries(
      columnas.flatMap((nombre, i) => nombre ? [[nombre, fila[i]]] : [])
    ));
}

function doGet(e) {
  const config = Object.fromEntries(readTable('Config').map(fila => [
    limpiarTexto_(fila.clave), fila.valor,
  ]));
  const codigo = e && e.parameter && e.parameter.codigo;
  if (!codigoValido_(codigo, config.codigo_semana)) {
    return responderJson_({ ok: false, error: 'codigo_invalido' });
  }

  const hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const zonaLibro = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const pestanas = ['Contenido', 'Planes', 'Precios', 'PromosEquipos', 'Descuentos', 'Preguntas'];
  const tablas = Object.fromEntries(pestanas.map(nombre => [nombre, readTable(nombre).map(fila => {
    // Conserva el día que se ve en el Sheet aunque el proyecto use otra zona horaria.
    for (const campo of ['desde', 'hasta']) {
      if (fila[campo] instanceof Date) {
        fila[campo] = Utilities.formatDate(fila[campo], zonaLibro, 'yyyy-MM-dd');
      }
    }
    return fila;
  })]));
  return responderJson_(construirContenidoPublico_(tablas, config, hoy));
}

function responderJson_(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos))
    .setMimeType(ContentService.MimeType.JSON);
}

function limpiarTexto_(valor) {
  return valor == null ? '' : String(valor).trim();
}

function codigoValido_(codigo, esperado) {
  const recibido = limpiarTexto_(codigo).toUpperCase();
  return recibido !== '' && recibido === limpiarTexto_(esperado).toUpperCase();
}

function leerNumero_(valor) {
  if (typeof valor !== 'number' && typeof valor !== 'string') return null;
  const texto = limpiarTexto_(valor);
  const numero = Number(texto);
  return texto !== '' && Number.isFinite(numero) ? numero : null;
}

function fechaValida_(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(texto + 'T00:00:00Z');
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto;
}

function filaVigente_(fila, hoy) {
  const desde = limpiarTexto_(fila.desde);
  const hasta = limpiarTexto_(fila.hasta);
  return (desde === '' || (fechaValida_(desde) && desde <= hoy)) &&
    (hasta === '' || (fechaValida_(hasta) && hasta >= hoy));
}

function publicarFilas_(filas, hoy, camposTexto, camposNumericos = []) {
  return filas
    .filter(fila => filaVigente_(fila, hoy))
    .sort((primera, segunda) =>
      (leerNumero_(primera.orden) ?? Infinity) - (leerNumero_(segunda.orden) ?? Infinity))
    .map(fila => Object.fromEntries([
      ...camposTexto.map(campo => [campo, limpiarTexto_(fila[campo])]),
      ...camposNumericos.map(campo => [campo, leerNumero_(fila[campo])]),
    ]))
    .filter(fila => camposNumericos.every(campo => fila[campo] !== null) &&
      Object.values(fila).some(valor => valor !== ''));
}

function publicarPreguntas_(filas, hoy) {
  return filas
    .filter(fila => limpiarTexto_(fila.activa).toUpperCase() === 'SI' && filaVigente_(fila, hoy))
    .map(fila => ({
      id: limpiarTexto_(fila.id),
      tema: limpiarTexto_(fila.tema),
      pregunta: limpiarTexto_(fila.pregunta),
      opciones: Object.fromEntries(
        ['a', 'b', 'c', 'd']
          .map(letra => [letra.toUpperCase(), limpiarTexto_(fila[letra])])
          .filter(([, texto]) => texto !== '')
      ),
    }))
    .filter(fila => fila.id && fila.pregunta && fila.opciones.A && fila.opciones.B);
}

function construirContenidoPublico_(tablas, config, hoy) {
  return {
    ok: true,
    titulo: limpiarTexto_(config.titulo),
    nota_minima: leerNumero_(config.nota_minima),
    moneda: limpiarTexto_(config.moneda),
    contenido: publicarFilas_(tablas.Contenido, hoy, ['seccion', 'titulo', 'texto']),
    planes: publicarFilas_(tablas.Planes, hoy, ['producto', 'plan', 'incluye', 'notas']),
    precios: publicarFilas_(tablas.Precios, hoy, ['producto', 'plan', 'notas'], ['lineas', 'precio'])
      .filter(fila => Number.isInteger(fila.lineas)),
    promos: publicarFilas_(tablas.PromosEquipos, hoy,
      ['categoria', 'equipo', 'plan', 'trade_in', 'condicion', 'notas'], ['descuento', 'mensual']),
    descuentos: publicarFilas_(tablas.Descuentos, hoy, ['nombre', 'aplica_a', 'lineas', 'descuento', 'notas']),
    preguntas: publicarPreguntas_(tablas.Preguntas, hoy),
  };
}
