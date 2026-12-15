// Pruebas de funciones puras del frontend. Corren con `node --test`, sin navegador ni dependencias.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mezclaDistinta } from '../js/practica.js';

test('ordenar: la mezcla termina y es distinta del orden correcto', () => {
  // Un aleatorio que siempre deja el orden original obliga al intercambio.
  const quieto = () => 0.999999;
  for (const n of [2, 3, 5, 8]) {
    const mezcla = mezclaDistinta(n, quieto);
    assert.deepEqual([...mezcla].sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i));
    assert.notDeepEqual(mezcla, Array.from({ length: n }, (_, i) => i));
  }
  assert.deepEqual(mezclaDistinta(1), [0]);
  assert.deepEqual(mezclaDistinta(0), []);
  for (let k = 0; k < 200; k++) {
    const mezcla = mezclaDistinta(4);
    assert.equal(new Set(mezcla).size, 4);
    assert.notDeepEqual(mezcla, [0, 1, 2, 3]);
  }
});

test('moneda: formatea con el código de Config y no rompe con un código inválido', async () => {
  const { formatoMoneda } = await import('../js/bloques.js');
  assert.equal(formatoMoneda('USD', 0)(1200), '$1,200');
  assert.equal(formatoMoneda('USD', 2)(2.5), '$2.50');
  assert.equal(formatoMoneda('dólares', 0)(1200), 'dólares 1,200');
  assert.equal(formatoMoneda('', 2)(3), '3.00');
});

test('calculadora: lee escalones de pago y calcula clientes por semana', async () => {
  const { leerEscalones, clientesNecesarios } = await import('../js/bloques.js');
  const escalones = leerEscalones(['Rent', '# 1-3 | 100', '# 4-5 | $120', '# 6+ | 140', '# malo | 9', '= Only with autopay']);
  assert.deepEqual(escalones.map(({ desde, hasta, pago }) => [desde, hasta, pago]),
    [[1, 3, 100], [4, 5, 120], [6, Infinity, 140]]);
  // 250 a la semana: 3 clientes a 100 = 300.
  assert.deepEqual(clientesNecesarios(250, escalones), { clientes: 3, pago: 100, siguiente: { faltan: 1, pago: 120 } });
  // 400: con 4 a 120 = 480 alcanza (3 a 100 no).
  assert.equal(clientesNecesarios(400, escalones).clientes, 4);
  // 1000: 6 a 140 = 840 no alcanza; hacen falta 8 a 140.
  assert.deepEqual(clientesNecesarios(1000, escalones), { clientes: 8, pago: 140, siguiente: null });
  assert.equal(clientesNecesarios(0, escalones).clientes, 0);
  assert.equal(clientesNecesarios(500, leerEscalones(['# 1-2 | 100'])), null);
  assert.equal(clientesNecesarios(500, []), null);
});

test('calculadora: montos estrictos, sin negativos ni comas decimales', async () => {
  const { leerMonto } = await import('../js/bloques.js');
  for (const [texto, valor] of [['', 0], ['1,200', 1200], ['$950', 950], ['80.5', 80.5], ['1,200.50', 1200.5], ['USD 40', 40], ['0', 0]]) {
    assert.equal(leerMonto(texto), valor, texto);
  }
  for (const texto of ['12,50', '-10', 'abc', '1,20', '$-5', '1.2.3']) assert.equal(leerMonto(texto), null, texto);
});

test('calculadora: omite escalones que se cruzan o siguen a uno abierto y no recomienda negativos', async () => {
  const { leerEscalones, clientesNecesarios } = await import('../js/bloques.js');
  const cruzados = leerEscalones(['# 1-5 | 100', '# 4+ | 110']);
  assert.deepEqual(cruzados.map(({ desde, hasta }) => [desde, hasta]), [[1, 5]]);
  const plan = clientesNecesarios(2000 * 12 / 52, cruzados);
  assert.equal(plan.clientes, 5);
  assert.equal(plan.siguiente, null);
  assert.deepEqual(leerEscalones(['# 1+ | 100', '# 5-8 | 120']).length, 1);
  assert.deepEqual(leerEscalones(['# 1-4 | -10']), []);
  // Con centavos y un hueco (sin 5): el pago se conserva y el siguiente nunca es negativo.
  const conHueco = leerEscalones(['# 1-4 | 150.50', '# 6+ | 200']);
  assert.equal(conHueco[0].pago, 150.5);
  for (const semanal of [0, 100, 600, 700, 2000]) {
    const resultado = clientesNecesarios(semanal, conHueco);
    if (resultado?.siguiente) assert.ok(resultado.siguiente.faltan > 0, String(semanal));
  }
});

test('turno: horas válidas, descanso escrito y llegada antes de medianoche', async () => {
  const { minutos, horaLlegada, estadoDia } = await import('../js/practica.js');
  assert.equal(minutos('9:00 AM'), 540);
  assert.equal(minutos('12:05 AM'), 5);
  for (const texto of ['13:00 PM', '9:75 AM', '0:30 AM', '9 AM', '']) assert.equal(minutos(texto), null, texto);
  assert.equal(horaLlegada(minutos('9:00 AM')), '8:45 AM');
  assert.equal(horaLlegada(minutos('12:05 AM')), '11:50 PM the day before');
  assert.equal(estadoDia('9:00 AM', '5:00 PM'), 'turno');
  assert.equal(estadoDia('Off'), 'libre');
  assert.equal(estadoDia('', ''), 'libre');
  assert.equal(estadoDia('9:00 AM', ''), 'otro');
  assert.equal(estadoDia('Training'), 'otro');
});

test('semana: hora corta para la vista compacta', async () => {
  const { horaCorta } = await import('../js/practica.js');
  assert.equal(horaCorta('10:00 AM'), '10a');
  assert.equal(horaCorta('8:00 PM'), '8p');
  assert.equal(horaCorta('9:30 PM'), '9:30p');
  assert.equal(horaCorta('12:00 PM'), '12p');
  assert.equal(horaCorta('Training'), 'Training');
});
