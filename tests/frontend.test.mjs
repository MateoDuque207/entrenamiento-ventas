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
