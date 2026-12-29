import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ADVENTURE_SESSION_LENGTH,
  continueAdventureSession,
  createAdventureSession,
  deserializeAdventureSession,
  getAdventureSessionSummary,
  serializeAdventureSession,
  shouldShowAdventureSummary,
  submitAdventureAnswer,
} from '../src/lib/adventures/finite-session.ts';

function answerCurrent(session, answerCorrectly = true) {
  const exercise = session.exercises[session.currentIndex];
  const correctChange = exercise.payment - exercise.price;
  return submitAdventureAnswer(session, answerCorrectly ? correctChange : correctChange + 1);
}

function answerAndContinue(session, answerCorrectly = true) {
  const outcome = answerCurrent(session, answerCorrectly);
  assert.equal(outcome.accepted, true);
  return outcome.session.status === 'completed' ? outcome.session : continueAdventureSession(outcome.session);
}

test('genera variantes reproducibles con contextos y cantidades distintas', () => {
  const buildFive = (seed) => {
    let session = createAdventureSession(seed);
    for (let index = 0; index < ADVENTURE_SESSION_LENGTH; index += 1) {
      if (index > 0) session = continueAdventureSession(session);
      session = answerAndContinue(session);
    }
    return session.exercises;
  };
  const first = buildFive(42);
  const second = buildFive(42);
  assert.deepEqual(first.map(({ id }) => id), second.map(({ id }) => id));
  assert.equal(new Set(first.map(({ id }) => id)).size, 5);
  assert.equal(new Set(first.map(({ contextId }) => contextId)).size, 5);
  assert.ok(new Set(first.map(({ price }) => price)).size >= 4);
});

test('todas las cantidades son coherentes y las historias identifican cada concepto', () => {
  let foundExactPayment = false;
  for (let seed = -20; seed <= 20; seed += 1) {
    let session = createAdventureSession(seed);
    for (let index = 0; index < ADVENTURE_SESSION_LENGTH; index += 1) {
      const exercise = session.exercises[session.currentIndex];
      assert.equal(exercise.price, exercise.unitPrice * exercise.quantity);
      assert.ok(exercise.price <= exercise.payment);
      assert.ok(exercise.payment <= exercise.availableMoney);
      assert.ok(exercise.availableMoney <= 30);
      assert.match(exercise.context, new RegExp(String.raw`con ${exercise.availableMoney} K`));
      assert.match(exercise.context, new RegExp(String.raw`Cuesta ${exercise.price} K en total`));
      assert.match(exercise.context, new RegExp(String.raw`Pagas ${exercise.payment} K`));
      assert.doesNotMatch(exercise.context, /¿Cuánto vuelto debe darte\?/);
      assert.doesNotMatch(exercise.context, /[=−]/);
      foundExactPayment ||= exercise.price === exercise.payment;
      session = answerAndContinue(session);
    }
  }
  assert.equal(foundExactPayment, true);
});

test('la dificultad avanzada usa compras de varios productos con total coherente', () => {
  const initial = createAdventureSession(9);
  const answered = answerCurrent(initial).session;
  const advanced = continueAdventureSession({ ...answered, difficulty: 'advanced' });
  const exercise = advanced.exercises[advanced.currentIndex];
  assert.equal(exercise.difficulty, 'advanced');
  assert.ok(exercise.quantity >= 2);
  assert.equal(exercise.price, exercise.unitPrice * exercise.quantity);
  assert.match(exercise.context, new RegExp(`${exercise.quantity} ${exercise.product}`));
  assert.match(exercise.context, /cada uno/);
});

test('acepta respuesta numérica real y vuelto cero; muestra feedback tras responder', () => {
  const session = createAdventureSession(4);
  const exercise = session.exercises[0];
  const answer = exercise.payment - exercise.price;
  const outcome = submitAdventureAnswer(session, String(answer));
  assert.equal(outcome.accepted, true);
  assert.equal(outcome.correct, true);
  assert.match(outcome.feedback, /Correcto/);
  assert.equal(outcome.session.responses[0].answer, answer);

  const exactPayment = createAdventureSession(0);
  assert.equal(exactPayment.exercises[0].payment, exactPayment.exercises[0].price);
  const zeroOutcome = submitAdventureAnswer(exactPayment, 0);
  assert.equal(zeroOutcome.accepted, true);
  assert.equal(zeroOutcome.correct, true);
});

test('vacío e inválido no consumen ejercicio; no acepta una segunda respuesta', () => {
  const session = createAdventureSession(3);
  assert.equal(submitAdventureAnswer(session, ' ').reason, 'empty');
  assert.equal(submitAdventureAnswer(session, '2.5').reason, 'invalid');
  assert.equal(submitAdventureAnswer(session, '-1').reason, 'invalid');
  assert.equal(session.responses.length, 0);
  const accepted = answerCurrent(session);
  assert.equal(accepted.accepted, true);
  assert.equal(submitAdventureAnswer(accepted.session, 0).reason, 'already-answered');
  assert.equal(accepted.session.responses.length, 1);
});

test('tres aciertos elevan dificultad y dos errores activan refuerzo sin alargar la sesión', () => {
  let session = createAdventureSession(11);
  session = answerAndContinue(session, true);
  session = answerAndContinue(session, true);
  session = answerAndContinue(session, true);
  assert.equal(session.difficulty, 'intermediate');
  assert.equal(session.totalExercises, 5);

  session = createAdventureSession(12);
  session = answerAndContinue(session, false);
  session = answerAndContinue(session, false);
  assert.equal(session.difficulty, 'initial');
  assert.equal(session.reinforcementActive, true);
  assert.equal(session.exercises[session.currentIndex].supportHint, 'Piensa en la parte del dinero entregado que sobra después de pagar la compra.');
});

test('finaliza exactamente tras la quinta respuesta y resume aciertos, errores y resueltos', () => {
  let session = createAdventureSession(7);
  for (let index = 0; index < 4; index += 1) {
    session = answerAndContinue(session, index !== 1);
    assert.equal(session.status, 'in-progress');
  }
  const fifth = answerCurrent(session, false);
  assert.equal(fifth.accepted, true);
  assert.equal(fifth.session.status, 'completed');
  assert.equal(fifth.session.responses.length, 5);
  assert.deepEqual(getAdventureSessionSummary(fifth.session), {
    correctCount: 3,
    incorrectCount: 2,
    resolvedCount: 5,
  });
  assert.equal(submitAdventureAnswer(fifth.session, 0).reason, 'session-complete');
});

test('el quinto feedback se conserva hasta solicitar ver resultados, correcto o incorrecto', () => {
  for (const answerCorrectly of [true, false]) {
    let session = createAdventureSession(31);
    for (let index = 0; index < ADVENTURE_SESSION_LENGTH - 1; index += 1) {
      session = answerAndContinue(session, true);
    }
    const exercise = session.exercises[session.currentIndex];
    const outcome = submitAdventureAnswer(
      session,
      answerCorrectly ? exercise.payment - exercise.price : exercise.payment - exercise.price + 1,
    );
    assert.equal(outcome.accepted, true);
    assert.equal(outcome.session.status, 'completed');
    assert.equal(outcome.session.responses.length, ADVENTURE_SESSION_LENGTH);
    assert.equal(outcome.session.responses[4].correct, answerCorrectly);
    assert.match(outcome.session.responses[4].feedback, /K/);
    assert.equal(shouldShowAdventureSummary(outcome.session, false), false);
    assert.equal(shouldShowAdventureSummary(outcome.session, true), true);
    assert.equal(submitAdventureAnswer(outcome.session, 0).reason, 'session-complete');
    assert.equal(outcome.session.responses.length, ADVENTURE_SESSION_LENGTH);
  }
});

test('estado serializado conserva exactamente una sesión pendiente de feedback y una finalizada', () => {
  const initial = createAdventureSession(-2);
  const answered = answerCurrent(initial).session;
  assert.deepEqual(deserializeAdventureSession(serializeAdventureSession(answered)), answered);

  let completed = initial;
  for (let index = 0; index < 5; index += 1) completed = answerAndContinue(completed);
  assert.deepEqual(deserializeAdventureSession(serializeAdventureSession(completed)), completed);
  assert.throws(() => deserializeAdventureSession('{bad json'), /JSON/);
  assert.throws(() => deserializeAdventureSession('{}'), /compatible/);
});
