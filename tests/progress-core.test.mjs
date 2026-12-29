import assert from 'node:assert/strict';
import test from 'node:test';

import { applyProgressCompletion, getNextLevelMessage, getNextLevelProgress, getNumericLevel } from '../src/lib/progress-core.ts';
import { createOperationQueue } from '../src/lib/operation-queue.ts';
import { getLocalDateString, registerActivity } from '../src/lib/streak.ts';
import { completeGoalState } from '../src/lib/goals.ts';
import { normalizeChildState } from '../src/lib/storage-normalization.ts';

const baseState = (overrides = {}) => ({
  alias: 'Mateo', age: 8, level: 'explorador', avatar: 'robot',
  goal: 'bike', goalName: 'Bicicleta', goalPrice: 30000, goalKivunos: 30,
  goalCompleted: false, xp: 90, currentStreak: 1, bestStreak: 1,
  lastActivityDate: '2026-12-20', completedLessons: [], completedChallenges: [],
  dailyChallengeCompletions: [], kivunos: 100, savings: 30,
  onboardingCompleted: true, ...overrides,
});

const complete = (state, input) => applyProgressCompletion(
  state,
  input,
  registerActivity(state, input.date ?? new Date('2026-12-21T12:00:00')),
);

test('primera realización otorga exactamente el XP confirmado y cruza nivel', () => {
  const result = complete(baseState(), { kind: 'lesson', id: 'lesson-a', rewardXp: 15 });
  assert.equal(result.awardedXp, 15);
  assert.equal(result.state.xp, 105);
  assert.equal(result.reason, 'completed');
  assert.equal(result.isNew, true);
  assert.equal(getNumericLevel(result.state.xp), 2);
});

test('repetición no entrega XP', () => {
  const state = baseState({ completedLessons: ['lesson-a'] });
  const result = complete(state, { kind: 'lesson', id: 'lesson-a', rewardXp: 15 });
  assert.equal(result.awardedXp, 0);
  assert.equal(result.state, state);
  assert.equal(result.reason, 'repeated');
  assert.equal(result.isNew, false);
});

test('actividad nueva sin recompensa se distingue de repetición', () => {
  const result = complete(baseState(), { kind: 'challenge', id: 'challenge-free', rewardXp: 0 });
  assert.equal(result.awardedXp, 0);
  assert.equal(result.isNew, true);
  assert.equal(result.reason, 'completed-without-xp');
});

test('aventura piloto completa una vez sin XP ni cambios de racha, y repetir conserva el registro', () => {
  const state = baseState({ currentStreak: 4, bestStreak: 6, lastActivityDate: '2026-12-20' });
  const first = complete(state, {
    kind: 'lesson', id: 'explorer-buy-and-change', rewardXp: 0, updateStreak: false,
  });
  assert.deepEqual(first.state.completedLessons, ['explorer-buy-and-change']);
  assert.equal(first.reason, 'completed-without-xp');
  assert.equal(first.awardedXp, 0);
  assert.equal(first.state.xp, state.xp);
  assert.equal(first.state.currentStreak, state.currentStreak);
  assert.equal(first.state.bestStreak, state.bestStreak);
  assert.equal(first.state.lastActivityDate, state.lastActivityDate);

  const repeated = complete(first.state, {
    kind: 'lesson', id: 'explorer-buy-and-change', rewardXp: 0, updateStreak: false,
  });
  assert.equal(repeated.reason, 'repeated');
  assert.equal(repeated.shouldPersist, false);
  assert.deepEqual(repeated.state.completedLessons, ['explorer-buy-and-change']);
  assert.equal(repeated.state.xp, state.xp);
});

test('E1-C05 da 15 XP una vez y recuperar el mismo intento no duplica el saldo', () => {
  const state = baseState({ xp: 90 });
  const input = {
    kind: 'lesson', id: 'explorer-buy-and-change', rewardXp: 15,
    updateStreak: false, rewardAfterCompletion: true, attemptId: 'session-44',
  };
  const first = complete(state, input);
  assert.equal(first.awardedXp, 15);
  assert.equal(first.state.xp, 105);
  assert.deepEqual(first.state.completedLessons, ['explorer-buy-and-change']);
  assert.equal(first.state.currentStreak, state.currentStreak);

  const recovered = complete(first.state, input);
  assert.equal(recovered.awardedXp, 15);
  assert.equal(recovered.shouldPersist, false);
  assert.equal(recovered.state.xp, 105);
  assert.equal(recovered.state.lessonRewardClaims.length, 1);

  const repetition = complete(first.state, { ...input, attemptId: 'session-45' });
  assert.equal(repetition.awardedXp, 0);
  assert.equal(repetition.state.xp, 105);
  assert.equal(repetition.state.lessonRewardClaims.length, 1);
});

test('finalización antigua de 0 XP no abona retroactivamente; una sesión nueva elegible puede reclamar una vez', () => {
  const legacyState = baseState({ completedLessons: ['explorer-buy-and-change'] });
  const oldSessionCompletion = complete(legacyState, {
    kind: 'lesson', id: 'explorer-buy-and-change', rewardXp: 15,
    updateStreak: false, rewardAfterCompletion: false, attemptId: 'old-session',
  });
  assert.equal(oldSessionCompletion.awardedXp, 0);
  assert.equal(oldSessionCompletion.state.xp, legacyState.xp);

  const eligibleSession = complete(legacyState, {
    kind: 'lesson', id: 'explorer-buy-and-change', rewardXp: 15,
    updateStreak: false, rewardAfterCompletion: true, attemptId: 'new-session',
  });
  assert.equal(eligibleSession.awardedXp, 15);
  assert.equal(eligibleSession.state.xp, legacyState.xp + 15);
  assert.deepEqual(eligibleSession.state.completedLessons, ['explorer-buy-and-change']);
});

test('desafío diario repetido en la misma fecha no entrega XP', () => {
  const date = new Date('2026-12-21T12:00:00');
  const state = baseState({ dailyChallengeCompletions: [{ date: '2026-12-21', challengeId: 'daily-a' }] });
  const result = complete(state, { kind: 'daily-challenge', id: 'daily-a', rewardXp: 10, date });
  assert.equal(result.awardedXp, 0);
  assert.equal(result.reason, 'daily-repeated');
});

test('el mismo desafío diario en otra fecha vuelve a ser elegible', () => {
  const date = new Date('2026-12-22T12:00:00');
  const state = baseState({ dailyChallengeCompletions: [{ date: '2026-12-21', challengeId: 'daily-a' }] });
  const result = complete(state, { kind: 'daily-challenge', id: 'daily-a', rewardXp: 10, date });
  assert.equal(result.awardedXp, 10);
  assert.equal(result.state.dailyChallengeCompletions.at(-1).date, getLocalDateString(date));
});

test('la cola real serializa dos ejecuciones y solo una obtiene XP', async () => {
  const enqueue = createOperationQueue();
  let persisted = baseState();
  const run = () => enqueue(async () => {
    const snapshot = persisted;
    await Promise.resolve();
    const result = complete(snapshot, { kind: 'challenge', id: 'challenge-a', rewardXp: 10 });
    persisted = result.state;
    return result;
  });
  const [first, second] = await Promise.all([run(), run()]);
  assert.deepEqual([first.awardedXp, second.awardedXp], [10, 0]);
  assert.equal(persisted.xp, 100);
});

test('persistencia antigua se normaliza sin perder compatibilidad', () => {
  const normalized = normalizeChildState({ ...baseState(), goalCompleted: undefined, dailyChallengeCompletions: [
    { date: '2026-12-21', challengeId: 'daily-a' },
    { date: '2026-12-21', challengeId: 'duplicate' },
  ] });
  assert.equal(normalized.goalCompleted, false);
  assert.equal(normalized.dailyChallengeCompletions.length, 1);
});

test('racha conserva mismo día, suma al día siguiente y reinicia tras salto', () => {
  const state = baseState({ currentStreak: 3, bestStreak: 4, lastActivityDate: '2026-12-20' });
  assert.equal(registerActivity(state, new Date('2026-12-20T12:00:00')).currentStreak, 3);
  assert.equal(registerActivity(state, new Date('2026-12-21T12:00:00')).currentStreak, 4);
  assert.equal(registerActivity(state, new Date('2026-12-23T12:00:00')).currentStreak, 1);
});

test('completar una meta preserva XP', () => {
  const state = baseState({ xp: 95, savings: 40, goalKivunos: 30 });
  const result = completeGoalState(state);
  assert.equal(result.xp, 95);
  assert.equal(result.savings, 10);
  assert.equal(result.goalCompleted, true);
});

test('progreso al siguiente nivel en 95, 100 y 105 XP', () => {
  assert.deepEqual(getNextLevelProgress(95), { level: 1, xpInLevel: 95, xpRemaining: 5, nextLevel: 2 });
  assert.deepEqual(getNextLevelProgress(100), { level: 2, xpInLevel: 0, xpRemaining: 100, nextLevel: 3 });
  assert.deepEqual(getNextLevelProgress(105), { level: 2, xpInLevel: 5, xpRemaining: 95, nextLevel: 3 });
  assert.equal(getNextLevelMessage(95), 'Te faltan 5 XP para el nivel 2.');
  assert.equal(getNextLevelMessage(100), 'Te faltan 100 XP para el nivel 3.');
  assert.equal(getNextLevelMessage(105), 'Te faltan 95 XP para el nivel 3.');
  assert.equal(getNextLevelMessage(99), 'Te falta 1 XP para el nivel 2.');
});
