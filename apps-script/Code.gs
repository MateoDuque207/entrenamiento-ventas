// Los nombres de los planes, equipos y precios son ficticios para el Sheet de prueba.
const TABLAS_INICIALES = {
  Config: [
    ['clave', 'valor'],
    ['titulo', 'Entrenamiento de ventas'],
    ['codigo_semana', 'DEMO'],
    ['nota_minima', 80],
    ['mostrar_respuestas', 'SI'],
    ['moneda', 'COP'],
  ],
  Contenido: [
    ['orden', 'seccion', 'titulo', 'texto'],
    [1, 'Conocer al cliente', 'Primer contacto', 'Preséntate y pregunta qué servicio usa hoy.'],
    [2, 'Conocer al cliente', 'Necesidades', 'Pregunta dónde usa más internet y qué le gustaría mejorar.'],
    [3, 'Conocer al cliente', 'Presupuesto', 'Confirma cuánto quiere pagar al mes antes de ofrecer un plan.'],
    [4, 'Explicar la oferta', 'Comparar planes', 'Compara el precio mensual y el beneficio que necesita el cliente.'],
    [5, 'Explicar la oferta', 'Presentar un equipo', 'Distingue entre el precio de contado y el precio con el plan requerido.'],
    [6, 'Explicar la oferta', 'Confirmar condiciones', 'Antes de cerrar, repasa:\n- El precio mensual\n- La duración del contrato, si aplica'],
  ],
  Planes: [
    ['orden', 'tipo', 'nombre', 'precio', 'periodo', 'datos', 'minutos', 'velocidad', 'contrato', 'duracion_contrato', 'incluye', 'destacado'],
    [1, 'Móvil', 'Brisa 12', 31000, 'mes', '12 GB', '200', '', 'NO', '', 'Mensajes de texto', 'NO'],
    [2, 'Móvil', 'Brisa 28', 47000, 'mes', '28 GB', 'Ilimitados', '', 'NO', '', 'Mensajes de texto', 'SI'],
    [3, 'Internet', 'Faro 80', 52000, 'mes', '', '', '80 Mbps', 'NO', '', 'Router en préstamo', 'NO'],
    [4, 'Internet', 'Faro 160', 68000, 'mes', '', '', '160 Mbps', 'SI', '12 meses', 'Router en préstamo', 'NO'],
  ],
  Equipos: [
    ['orden', 'modelo', 'precio_contado', 'precio_con_plan', 'plan_requerido', 'notas'],
    [1, 'Nube Mini', 440000, 350000, 'Brisa 12', '64 GB de almacenamiento'],
    [2, 'Nube Plus', 670000, 540000, 'Brisa 28', '128 GB de almacenamiento'],
  ],
  Preguntas: [
    ['id', 'activa', 'tema', 'pregunta', 'a', 'b', 'c', 'd', 'correcta', 'explicacion'],
    ['P01', 'SI', 'Atención', '¿Qué conviene averiguar antes de ofrecer un plan?', 'El color del router', 'El presupuesto mensual', '', '', 'B', 'Conocer el presupuesto ayuda a ofrecer un plan adecuado.'],
    ['P02', 'SI', 'Planes', '¿Cuántos datos incluye Brisa 12?', '12 GB', '28 GB', '80 GB', '', 'A', 'Brisa 12 incluye 12 GB al mes.'],
    ['P03', 'SI', 'Planes', '¿Qué plan móvil tiene minutos ilimitados?', 'Brisa 12', 'Faro 80', 'Brisa 28', '', 'C', 'Brisa 28 incluye minutos ilimitados.'],
    ['P04', 'SI', 'Planes', '¿Cuál es el precio mensual de Faro 80?', '$47.000', '$68.000', '$31.000', '$52.000', 'D', 'La mensualidad de Faro 80 es de $52.000.'],
    ['P05', 'SI', 'Condiciones', '¿Cuánto dura el contrato de Faro 160?', '6 meses', '12 meses', '24 meses', '', 'B', 'Faro 160 tiene un contrato de 12 meses.'],
    ['P06', 'SI', 'Equipos', '¿Qué plan permite comprar Nube Plus por $540.000?', 'Brisa 28', 'Faro 160', 'Brisa 12', '', 'A', 'El precio con plan de Nube Plus requiere Brisa 28.'],
    ['P07', 'SI', 'Equipos', '¿Cuánto cuesta Nube Mini de contado?', '$350.000', '$540.000', '$440.000', '', 'C', 'El precio de contado de Nube Mini es de $440.000.'],
    ['P08', 'SI', 'Atención', '¿Qué se repasa con el cliente antes de cerrar?', 'Solo el modelo del router', 'El precio mensual y la duración del contrato', '', '', 'B', 'El cliente debe conocer el precio y las condiciones que aplican.'],
  ],
  Resultados: [
    ['fecha', 'codigo', 'nombre', 'intento', 'nota', 'correctas', 'total', 'aprobado', 'duracion_seg', 'falladas'],
  ],
  Detalle: [
    ['fecha', 'codigo', 'nombre', 'intento', 'id_pregunta', 'tema', 'respuesta', 'correcta', 'acierto'],
  ],
};

function setup() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    for (const [nombre, filas] of Object.entries(TABLAS_INICIALES)) {
      crearSiFalta_(libro, nombre, hoja => {
        hoja.getRange(1, 1, filas.length, filas[0].length).setValues(filas);
      });
    }
    crearSiFalta_(libro, 'Resumen', escribirResumen_);
  } finally {
    lock.releaseLock();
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

  function formula(consulta, encabezados, sep) {
    const titulos = encabezados.map(nombre => '"' + nombre + '"').join(sep);
    const query = `QUERY(Detalle!A:I${sep}"${consulta}"${sep}1)`;
    return `=IF(COUNT(Detalle!I2:I)${sep}${query}${sep}HSTACK(${titulos}))`;
  }

  hoja.getRange('D2:D').setNumberFormat('0%');
  hoja.getRange('H2:H').setNumberFormat('0%');
  // Sheets usa distintos separadores según la configuración regional del libro.
  for (const sep of [',', ';']) {
    hoja.getRange('A1').setFormula(formula(porPregunta, ['id_pregunta', 'tema', 'Respuestas', 'Acierto'], sep));
    hoja.getRange('F1').setFormula(formula(porTema, ['tema', 'Respuestas', 'Acierto'], sep));
    SpreadsheetApp.flush();
    const encabezados = hoja.getRange('A1:H1').getDisplayValues()[0];
    if (encabezados[3] === 'Acierto' && encabezados[7] === 'Acierto') return;
  }
  throw new Error('Revisa las columnas de Detalle: no se pudieron calcular las consultas de Resumen.');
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
