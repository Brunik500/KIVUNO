import assert from 'node:assert/strict';
import test from 'node:test';

import { lessonCatalog } from '../src/lib/lessons.ts';

const PILOT_ID = 'explorer-buy-and-change';
const previousExplorerIds = [
  'explorer-money-basics',
  'explorer-save-for-later',
  'explorer-needs-and-wants',
];

test('registra E1-C05 como aventura finita exclusiva de Exploradores 1 con recompensa de 15 XP', () => {
  const pilot = lessonCatalog.find(({ id }) => id === PILOT_ID);
  assert.ok(pilot);
  assert.equal(pilot.level, 'explorador');
  assert.equal(pilot.renderer, 'finite-session');
  assert.equal(pilot.xp, 15);
  assert.deepEqual(pilot.curriculum, {
    stage: 'Descubre',
    curriculumUnitId: 'E1-C05',
    skills: ['Calcular pago menos precio'],
  });
  assert.equal(lessonCatalog.filter(({ id }) => id === PILOT_ID).length, 1);
});

test('conserva el orden previo y ubica el piloto tras las aventuras requeridas', () => {
  const explorerIds = lessonCatalog.filter(({ level }) => level === 'explorador').map(({ id }) => id);
  assert.deepEqual(explorerIds, [...previousExplorerIds, PILOT_ID]);
});
