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
    contenido: [{ seccion: 'Welcome', titulo: 'First call', texto: 'Review:\n- Budget\n- Data' }],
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

test('doGet responde JSON y convierte fechas del Sheet antes de aplicar la vigencia del proyecto', () => {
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
  const limite = new FechaFija('2032-02-28T23:00:00Z');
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
  assert.deepEqual(zonas, ['America/New_York', 'Europe/Madrid', 'Europe/Madrid']);
});
