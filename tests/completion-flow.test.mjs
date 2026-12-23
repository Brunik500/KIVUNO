import assert from 'node:assert/strict';
import test from 'node:test';

import { createCompletionAttemptController, getCurrentCompletionResult } from '../src/lib/completion-attempt.ts';
import { getCompletionPresentation } from '../src/lib/completion-presentation.ts';

const result = (awardedXp, isNew, reason) => ({ state: { xp: 95 }, awardedXp, isNew, reason });

test('XP anunciado coincide siempre con awardedXp', () => {
  assert.equal(getCompletionPresentation(result(10, true, 'completed')).title, '¡Ganaste 10 XP!');
  assert.equal(getCompletionPresentation(result(0, false, 'repeated')).title, '¡Buen repaso!');
  assert.equal(getCompletionPresentation(result(0, true, 'completed-without-xp')).title, '¡Actividad completada!');
});

test('resultado anterior con 10 XP no contamina un nuevo intento con 0 XP', async () => {
  const controller = createCompletionAttemptController();
  const seen = [];
  await controller.run(async () => result(10, true, 'completed'), (value) => seen.push(value));
  controller.invalidate();
  await controller.run(async () => result(0, false, 'daily-repeated'), (value) => seen.push(value));
  assert.deepEqual(seen.map((value) => value.awardedXp), [10, 0]);
  assert.equal(getCompletionPresentation(seen.at(-1)).title, '¡Buen repaso!');
});

test('resultado asíncrono obsoleto se ignora sin cancelar la operación', async () => {
  const controller = createCompletionAttemptController();
  const seen = [];
  let resolveOld;
  const oldOperation = new Promise((resolve) => { resolveOld = resolve; });
  const pending = controller.run(() => oldOperation, (value) => seen.push(value));
  controller.invalidate();
  resolveOld(result(10, true, 'completed'));
  await pending;
  assert.deepEqual(seen, []);
});

test('doble ejecución accidental es rechazada por el controlador', async () => {
  const controller = createCompletionAttemptController();
  let resolveFirst;
  const pending = controller.run(() => new Promise((resolve) => { resolveFirst = resolve; }), () => {});
  const accepted = controller.run(async () => result(10, true, 'completed'), () => {});
  assert.equal(await accepted, false);
  resolveFirst(result(10, true, 'completed'));
  await pending;
});

test('un resultado solo se presenta en su actividad y generaciÃ³n de foco', () => {
  const snapshot = { activityKey: 'daily:challenge-a', focusGeneration: 4, result: result(10, true, 'completed') };
  assert.equal(getCurrentCompletionResult(snapshot, 'daily:challenge-a', 4)?.awardedXp, 10);
  assert.equal(getCurrentCompletionResult(snapshot, 'daily:challenge-a', 5), null);
  assert.equal(getCurrentCompletionResult(snapshot, 'daily:challenge-b', 4), null);
});
