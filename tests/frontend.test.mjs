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
