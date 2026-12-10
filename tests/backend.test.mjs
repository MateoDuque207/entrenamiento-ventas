import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const codigoFuente = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const hoy = '2032-02-29';
const config = {
  titulo: '  Sales practice  ',
  nota_minima: ' 80 ',
  moneda: ' USD ',
  codigo_semana: ' F8M3-Q2Z7 ',
  mostrar_respuestas: 'SI',
};

const ejemplos = {
  Contenido: { seccion: ' Welcome ', titulo: ' First call ', texto: ' Review:\n- Budget\n- Data ' },
  Planes: { producto: ' Moonfern Mobile ', plan: ' Moonfern Reed ', incluye: ' 9 GB ', notas: ' ' },
  Precios: { producto: 'Moonfern Mobile', plan: 'Moonfern Reed', lineas: ' 2 ', precio: ' 43.50 ' },
  PromosEquipos: {
    categoria: ' Phones ', equipo: ' Sundrift K5 ', plan: ' Moonfern Reed ', trade_in: ' None ',
    descuento: ' 25 ', mensual: ' 0 ',
  },
  Descuentos: {
    nombre: ' Welcome credit ', aplica_a: ' Moonfern Mobile ', lineas: 3, descuento: ' $7 off ',
  },
  Preguntas: {
    id: ' X01 ', activa: ' SI ', tema: ' Plans ', pregunta: ' How much data is included? ',
    a: ' 9 GB ', b: ' 13 GB ', c: ' ', correcta: 'A', explicacion: 'Private answer note.',
  },
};

const clavesPublicas = {
  Contenido: 'contenido',
  Planes: 'planes',
  Precios: 'precios',
  PromosEquipos: 'promos',
  Descuentos: 'descuentos',
  Preguntas: 'preguntas',
};

function crearTablas() {
  return Object.fromEntries(Object.entries(ejemplos).map(([nombre, fila]) => [nombre, [{ ...fila }]]));
}

const { codigoValido_, construirContenidoPublico_ } = runInNewContext(
  codigoFuente + '\n({ codigoValido_, construirContenidoPublico_ });'
);

function publicar(tablas = crearTablas()) {
  return JSON.parse(JSON.stringify(construirContenidoPublico_(tablas, config, hoy)));
}

test('el código ignora mayúsculas y espacios externos, y rechaza códigos vacíos o distintos', () => {
  assert.equal(codigoValido_('  f8m3-q2z7  ', config.codigo_semana), true);
  assert.equal(codigoValido_('F8M3 -Q2Z7', config.codigo_semana), false);
  assert.equal(codigoValido_('Z9P5-B3X7', config.codigo_semana), false);
  assert.equal(codigoValido_('', config.codigo_semana), false);
  assert.equal(codigoValido_(undefined, undefined), false);
});

test('el JSON respeta el esquema público y excluye fechas, configuración privada y respuestas', () => {
  const tablas = crearTablas();
  for (const filas of Object.values(tablas)) {
    Object.assign(filas[0], {
      desde: hoy, hasta: hoy, orden: 1,
      correcta: 'CLAVE_PRIVADA', explicacion: 'COMENTARIO_PRIVADO',
    });
  }
  const respuesta = publicar(tablas);
  assert.deepEqual(respuesta, {
    ok: true, titulo: 'Sales practice', nota_minima: 80, moneda: 'USD',
    contenido: [{ tipo: 'texto', seccion: 'Welcome', titulo: 'First call', texto: 'Review:\n- Budget\n- Data' }],
    planes: [{ producto: 'Moonfern Mobile', plan: 'Moonfern Reed', incluye: '9 GB', notas: '' }],
    precios: [{ producto: 'Moonfern Mobile', plan: 'Moonfern Reed', lineas: 2, precio: 43.5, notas: '' }],
    promos: [{
      categoria: 'Phones', equipo: 'Sundrift K5', plan: 'Moonfern Reed', trade_in: 'None',
      descuento: 25, mensual: 0, condicion: '', notas: '',
    }],
    descuentos: [{
      nombre: 'Welcome credit', aplica_a: 'Moonfern Mobile', lineas: '3', descuento: '$7 off', notas: '',
    }],
    preguntas: [{
      id: 'X01', tema: 'Plans', pregunta: 'How much data is included?', opciones: { A: '9 GB', B: '13 GB' },
    }],
  });
  assert.doesNotMatch(JSON.stringify(respuesta),
    /correcta|explicacion|CLAVE_PRIVADA|COMENTARIO_PRIVADO|F8M3-Q2Z7/);
});

for (const [pestana, clave] of Object.entries(clavesPublicas)) {
  test(`${pestana}: excluye filas vencidas, futuras o con fechas inválidas y admite límites inclusivos`, () => {
    const tablas = crearTablas();
    tablas[pestana] = [
      ejemplos[pestana],
      ...[
        { desde: ' 2032-02-29 ', hasta: '2032-02-29' },
        { hasta: '2032-02-28' },
        { desde: '2032-03-01' },
        { desde: '2032-02-30' },
        { hasta: '29/02/2032' },
        { hasta: 0 },
      ].map(fechas => ({ ...ejemplos[pestana], ...fechas })),
    ];
    const esperado = publicar()[clave][0];
    assert.deepEqual(publicar(tablas)[clave], [esperado, esperado]);
  });
}

test('ordena numéricamente por orden y omite filas sin contenido público', () => {
  const camposDistintivos = {
    Contenido: 'titulo', Planes: 'plan', Precios: 'notas',
    PromosEquipos: 'equipo', Descuentos: 'nombre',
  };
  const tablas = crearTablas();
  for (const [pestana, campo] of Object.entries(camposDistintivos)) {
    tablas[pestana] = [
      { ...ejemplos[pestana], orden: '10', [campo]: 'Second' },
      { orden: 1, [campo]: '   ' },
      { ...ejemplos[pestana], orden: ' 2 ', [campo]: 'First' },
    ];
  }
  tablas.Preguntas.push({ activa: ' ' });
  const respuesta = publicar(tablas);
  for (const [pestana, campo] of Object.entries(camposDistintivos)) {
    assert.deepEqual(respuesta[clavesPublicas[pestana]].map(fila => fila[campo]), ['First', 'Second']);
  }
  assert.equal(respuesta.preguntas.length, 1);
});

test('acepta SI en distintas formas y conserva las letras de las opciones no vacías', () => {
  const tablas = crearTablas();
  tablas.Preguntas = ['si', ' Si ', 'SI', 'no', ' NO ', ''].map((activa, indice) => ({
    ...ejemplos.Preguntas, id: `X0${indice + 1}`, activa, d: ' 22 GB ',
  }));
  const { preguntas } = publicar(tablas);
  assert.deepEqual(preguntas.map(fila => fila.id), ['X01', 'X02', 'X03']);
  assert.deepEqual(preguntas[0].opciones, { A: '9 GB', B: '13 GB', D: '22 GB' });
});

test('omite precios y promociones con campos numéricos inválidos', () => {
  const tablas = crearTablas();
  tablas.Precios.push(
    { ...ejemplos.Precios, lineas: ' ' },
    { ...ejemplos.Precios, lineas: '2.5' },
    { ...ejemplos.Precios, precio: '$43.50' },
    { ...ejemplos.Precios, precio: true },
  );
  tablas.PromosEquipos.push(
    { ...ejemplos.PromosEquipos, descuento: '25 off' },
    { ...ejemplos.PromosEquipos, mensual: 'Infinity' },
    { ...ejemplos.PromosEquipos, mensual: '' },
  );
  const respuesta = publicar(tablas);
  assert.deepEqual(respuesta.precios.map(({ lineas, precio }) => [lineas, precio]), [[2, 43.5]]);
  assert.deepEqual(respuesta.promos.map(({ descuento, mensual }) => [descuento, mensual]), [[25, 0]]);
});

test('doGet aplica la vigencia con la zona horaria del Sheet', () => {
  const tablas = crearTablas();
  const lecturas = [];
  const zonas = [];
  const libro = {
    getSpreadsheetTimeZone: () => 'Europe/Madrid',
    getSheetByName(nombre) {
      lecturas.push(nombre);
      const filas = nombre === 'Config'
        ? Object.entries(config).map(([clave, valor]) => ({ clave, valor }))
        : tablas[nombre];
      const columnas = Object.keys(filas[0]).reverse();
      const valores = [columnas, ...filas.map(fila => columnas.map(columna => fila[columna]))];
      return { getDataRange: () => ({ getValues: () => valores }) };
    },
  };
  class FechaFija extends Date {
    constructor(valor = '2032-03-01T02:00:00Z') {
      super(valor);
    }
  }
  const limite = new FechaFija('2032-02-29T23:00:00Z');
  tablas.Contenido[0].desde = limite;
  tablas.Contenido[0].hasta = limite;
  const doGet = runInNewContext(codigoFuente + '\ndoGet;', {
    Date: FechaFija,
    SpreadsheetApp: { getActiveSpreadsheet: () => libro },
    Session: { getScriptTimeZone: () => 'America/New_York' },
    Utilities: {
      formatDate(fecha, zona, formato) {
        assert.ok(fecha instanceof Date);
        assert.equal(formato, 'yyyy-MM-dd');
        zonas.push(zona);
        const partes = new Intl.DateTimeFormat('en', {
          timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit',
        }).formatToParts(fecha);
        const valores = Object.fromEntries(partes.map(({ type, value }) => [type, value]));
        return `${valores.year}-${valores.month}-${valores.day}`;
      },
    },
    ContentService: {
      createTextOutput: texto => ({ setMimeType: mime => ({ texto, mime }) }),
      MimeType: { JSON: 'application/json' },
    },
  });
  const error = doGet({ parameter: { codigo: 'incorrecto' } });
  assert.equal(error.mime, 'application/json');
  assert.deepEqual(JSON.parse(error.texto), { ok: false, error: 'codigo_invalido' });
  assert.deepEqual(lecturas, ['Config']);

  const exito = doGet({ parameter: { codigo: ' f8m3-q2z7 ' } });
  assert.equal(exito.mime, 'application/json');
  assert.deepEqual(JSON.parse(exito.texto), publicar());
  assert.deepEqual(zonas, ['Europe/Madrid', 'Europe/Madrid', 'Europe/Madrid']);
});

const { gradeExam, sanitizeForSheet, normalizeName } = runInNewContext(
  codigoFuente + '\n({ gradeExam, sanitizeForSheet, normalizeName });'
);
const preguntasExamen = ['X01', 'X02', 'X03'].map(id => ({ ...ejemplos.Preguntas, id }));
const respuestasExamen = { X01: 'A', X02: 'B', X03: 'A' };

test('califica con redondeo, ignora ids ajenos y aplica la visibilidad del Sheet', () => {
  const preguntas = [...preguntasExamen, { ...ejemplos.Preguntas, id: 'X04', activa: 'NO' },
    { ...ejemplos.Preguntas, id: 'X05', hasta: '2032-02-28' }];
  for (const mostrar of [' Si ', 'NO']) {
    const resultado = gradeExam(preguntas, { ...respuestasExamen, X04: 'Z', otro: 'D' },
      { nota_minima: 67, mostrar_respuestas: mostrar, hoy });
    assert.equal(resultado.total, 3);
    assert.equal(resultado.correctas, 2);
    assert.equal(resultado.nota, 67);
    assert.equal(resultado.aprobado, true);
    const [fallada] = resultado.falladas;
    assert.equal(fallada.id, 'X02');
    assert.equal(fallada.tu_respuesta, '13 GB');
    assert.equal(fallada.correcta, mostrar === 'NO' ? null : '9 GB');
    assert.equal(fallada.explicacion, mostrar === 'NO' ? null : 'Private answer note.');
  }
});

test('rechaza respuestas faltantes, letras inexistentes y valores de otro tipo', () => {
  for (const valor of [undefined, 'C', 'Z', ['A'], '=1', {}]) {
    assert.equal(gradeExam(preguntasExamen, { ...respuestasExamen, X01: valor },
      { ...config, hoy }).error, 'respuestas_invalidas');
  }
});

test('neutraliza prefijos de fórmula y normaliza nombres para contar intentos', () => {
  for (const texto of ['=HYPERLINK(...)', '+1', '-1', '@name', '\tName', '\rName']) {
    assert.equal(sanitizeForSheet(texto), "'" + texto);
  }
  assert.equal(sanitizeForSheet('Normal'), 'Normal');
  assert.equal(normalizeName('  ÁNA   gómez '), 'ana gomez');
});

test('el POST guarda por encabezados bajo bloqueo y devuelve solo datos públicos o códigos de error', () => {
  const tablas = {
    Config: Object.entries({ ...config, mostrar_respuestas: 'NO' }).map(([clave, valor]) => ({ clave, valor })),
    Preguntas: preguntasExamen,
    Resultados: [], Detalle: [],
  };
  const cabeceras = {
    Resultados: 'intento nombre fecha codigo nota correctas total aprobado duracion_seg falladas'.split(' '),
    Detalle: 'intento nombre fecha codigo tema id_pregunta acierto respuesta correcta'.split(' '),
  };
  let ocupado = false;
  let negarBloqueo = false;
  let fallaDetalle = false;
  const libro = {
    getSpreadsheetTimeZone: () => 'America/New_York',
    getSheetByName(nombre) {
      const columnas = cabeceras[nombre];
      const filas = tablas[nombre];
      return {
        getLastColumn: () => columnas.length,
        getLastRow: () => filas.length + 1,
        getMaxRows: () => 1000,
        getRange(inicio) {
          return {
            getValues: () => [columnas],
            setValues(valores) {
              assert.equal(ocupado, true);
              assert.equal(inicio, filas.length + 2);
              if (nombre === 'Detalle' && fallaDetalle) throw Error('detalle privado');
              for (const fila of valores) filas.push(Object.fromEntries(columnas.map((c, i) => [c, fila[i]])));
            },
            clearContent() { assert.equal(ocupado, true); filas.splice(inicio - 2); },
          };
        },
      };
    },
  };
  const entorno = {
    LockService: { getScriptLock: () => ({
      waitLock(ms) {
        assert.equal(ms, 10000);
        if (negarBloqueo) throw Error('bloqueo privado');
        ocupado = true;
      },
      releaseLock() { ocupado = false; },
    }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => libro, flush: () => assert.equal(ocupado, true) },
    Utilities: { formatDate: () => hoy }, Session: { getScriptTimeZone: () => 'America/New_York' },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: texto => ({ setMimeType: () => texto }) },
  };
  const enviar = runInNewContext(codigoFuente + '\ndoPost;', entorno);
  entorno.readTable = nombre => tablas[nombre];
  const cuerpo = { nombre: '=Lúma   Vale', codigo: 'f8m3-q2z7', respuestas: respuestasExamen,
    duracion_seg: 19, nota: 100, correcta: 'B', mostrar_respuestas: 'SI' };
  const post = cambios => JSON.parse(enviar({ postData: {
    type: 'text/plain', contents: JSON.stringify({ ...cuerpo, ...cambios }),
  } }));
  assert.equal(post({}).intento, 1);
  const segundo = post({ nombre: '=luma vale' });
  assert.equal(segundo.intento, 2);
  assert.equal(segundo.nota, 67);
  assert.equal(segundo.aprobado, false);
  assert.equal(segundo.falladas[0].correcta, null);
  assert.equal(segundo.falladas[0].explicacion, null);
  assert.equal('detalle' in segundo, false);
  assert.equal(tablas.Resultados[0].nombre, "'=Lúma   Vale");
  assert.equal(tablas.Resultados[0].falladas, 'X02');
  assert.deepEqual(tablas.Detalle.map(fila => fila.acierto), [1, 0, 1, 1, 0, 1]);
  for (const [cambios, error] of [
    [{ codigo: ['F8M3-Q2Z7'] }, 'codigo_invalido'],
    [{ nombre: ' Q ' }, 'nombre_invalido'], [{ nombre: 'x'.repeat(41) }, 'nombre_invalido'],
    [{ respuestas: {} }, 'respuestas_invalidas'],
  ]) assert.deepEqual(post(cambios), { ok: false, error });
  fallaDetalle = true;
  assert.deepEqual(post({}), { ok: false, error: 'error_interno' });
  negarBloqueo = true;
  assert.deepEqual(post({}), { ok: false, error: 'error_interno' });
  assert.equal(ocupado, false);
  assert.equal(tablas.Resultados.length, 2);
  assert.equal(tablas.Detalle.length, 6);
});

test('publica todos los tipos y usa texto para tipos ausentes o desconocidos', () => {
  const tipos = ['texto', 'pasos', 'acronimo', 'dialogo', 'guion', 'positivo', 'negativo',
    'cifras', 'ciclo', 'nota', 'tabla'];
  const tablas = crearTablas();
  tablas.Contenido = [...tipos, undefined, '', 'otro'].map(tipo => ({ tipo, texto: 'Sample' }));
  tablas.Contenido.push({ tipo: 'tabla' });
  assert.deepEqual(publicar(tablas).contenido.map(fila => fila.tipo), [...tipos, 'texto', 'texto', 'texto']);
});

test('migra Contenido una sola vez aunque las columnas estén reordenadas', () => {
  const filas = [['texto', 'titulo', 'seccion'], ['First line', 'Opening', 'Welcome']];
  const hoja = {
    getLastColumn: () => filas[0].length,
    getRange: (fila, columna) => ({
      getValues: () => [filas[0]],
      setValue: valor => { filas[fila - 1][columna - 1] = valor; },
    }),
    insertColumnAfter: columna => filas.forEach(fila => fila.splice(columna, 0, '')),
  };
  const migrar = runInNewContext(codigoFuente + '\nasegurarTipoContenido_');
  migrar(hoja);
  migrar(hoja);
  assert.deepEqual(filas, [['texto', 'titulo', 'tipo', 'seccion'], ['First line', 'Opening', '', 'Welcome']]);
});
