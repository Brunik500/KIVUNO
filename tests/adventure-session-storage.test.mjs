import assert from 'node:assert/strict';
import test from 'node:test';

import { createAdventureSession, continueAdventureSession, deserializeAdventureSession, serializeAdventureSession, submitAdventureAnswer } from '../src/lib/adventures/finite-session.ts';
import { createAdventureProfileKey, createAdventureSessionStore } from '../src/lib/adventures/session-storage-core.ts';
import { applyProgressCompletion } from '../src/lib/progress-core.ts';

function makeStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) { values.set(key, value); },
  };
}

function makeStore(storage) {
  let queue = Promise.resolve();
  const enqueue = (operation) => {
    const result = queue.then(operation, operation);
    queue = result.then(() => undefined, () => undefined);
    return result;
  };
  return createAdventureSessionStore(
    storage,
    { serialize: serializeAdventureSession, deserialize: deserializeAdventureSession },
    enqueue,
  );
}

function answer(session) {
  const exercise = session.exercises[session.currentIndex];
  return submitAdventureAnswer(session, exercise.payment - exercise.price).session;
}

const profile = (alias) => ({ alias, age: 8, level: 'explorador', avatar: 'robot' });

test('recupera exactamente una sesión interrumpida con semilla, variante y feedback', async () => {
  const storage = makeStorage();
  const store = makeStore(storage);
  const profileKey = createAdventureProfileKey(profile('Mateo'));
  let session = createAdventureSession(842);
  session = answer(session);
  session = continueAdventureSession(session);
  session = submitAdventureAnswer(session, session.exercises[session.currentIndex].payment - session.exercises[session.currentIndex].price + 1).session;

  await store.save(profileKey, session);
  assert.deepEqual(await store.load(profileKey), session);

  let completed = createAdventureSession(913);
  for (let index = 0; index < 5; index += 1) {
    const exercise = completed.exercises[completed.currentIndex];
    completed = submitAdventureAnswer(completed, exercise.payment - exercise.price).session;
    if (completed.status !== 'completed') completed = continueAdventureSession(completed);
  }
  await store.save(profileKey, completed);
  assert.deepEqual(await store.load(profileKey), completed);
});

test('aísla sesiones entre perfiles y serializa escrituras en orden', async () => {
  const storage = makeStorage();
  const store = makeStore(storage);
  const firstKey = createAdventureProfileKey(profile('Mateo'));
  const secondKey = createAdventureProfileKey(profile('Lucía'));
  const firstSession = createAdventureSession(1);
  const secondSession = createAdventureSession(2);
  const laterSession = answer(firstSession);

  await Promise.all([
    store.save(firstKey, firstSession),
    store.save(secondKey, secondSession),
    store.save(firstKey, laterSession),
  ]);
  assert.deepEqual(await store.load(firstKey), laterSession);
  assert.deepEqual(await store.load(secondKey), secondSession);
});

test('usa un sobre versionado y no modifica el estado infantil existente', async () => {
  const legacyState = JSON.stringify({ alias: 'Mateo', xp: 12, completedLessons: ['lesson-a'] });
  const storage = makeStorage({ '@kivuno/child-state-v1': legacyState });
  const store = makeStore(storage);
  const profileKey = createAdventureProfileKey(profile('Mateo'));
  await store.save(profileKey, createAdventureSession(5));

  const sessionEntry = [...storage.values.entries()].find(([key]) => key.includes('finite-session-v1'));
  assert.ok(sessionEntry);
  assert.equal(JSON.parse(sessionEntry[1]).storageVersion, 1);
  assert.equal(storage.values.get('@kivuno/child-state-v1'), legacyState);

  storage.values.set(sessionEntry[0], JSON.stringify({ storageVersion: 0, profileKey, activityId: 'E1-C05', session: '{}' }));
  assert.equal(await store.load(profileKey), null);
});

test('una sesión final recuperada puede finalizar una sola vez en el progreso central', async () => {
  const storage = makeStorage();
  const store = makeStore(storage);
  const profileKey = createAdventureProfileKey(profile('Mateo'));
  let session = createAdventureSession(4821);
  for (let index = 0; index < 5; index += 1) {
    session = answer(session);
    if (session.status !== 'completed') session = continueAdventureSession(session);
  }
  await store.save(profileKey, session);
  const recovered = await store.load(profileKey);
  assert.equal(recovered?.status, 'completed');
  assert.equal(recovered?.responses.length, 5);
  assert.equal(recovered?.rewardEligible, true);

  const state = {
    alias: 'Mateo', age: 8, level: 'explorador', avatar: 'robot', goal: '', goalName: '',
    goalPrice: 0, goalKivunos: 0, goalCompleted: false, xp: 25, currentStreak: 2,
    bestStreak: 4, lastActivityDate: '2026-12-20', completedLessons: [], completedChallenges: [],
    dailyChallengeCompletions: [], kivunos: 10, savings: 0, onboardingCompleted: true,
  };
  const noStreakChange = {
    currentStreak: state.currentStreak, bestStreak: state.bestStreak, lastActivityDate: state.lastActivityDate,
  };
  const finalize = (current) => applyProgressCompletion(current, {
    kind: 'lesson', id: 'explorer-buy-and-change', rewardXp: 15, updateStreak: false,
    rewardAfterCompletion: true, attemptId: String(recovered.seed),
  }, noStreakChange);
  const first = finalize(state);
  const retryAfterRecovery = finalize(first.state);
  assert.deepEqual(first.state.completedLessons, ['explorer-buy-and-change']);
  assert.equal(first.awardedXp, 15);
  assert.equal(first.state.xp, 40);
  assert.equal(retryAfterRecovery.awardedXp, 15);
  assert.equal(retryAfterRecovery.shouldPersist, false);
  assert.equal(retryAfterRecovery.state.xp, 40);
  assert.deepEqual(retryAfterRecovery.state.completedLessons, ['explorer-buy-and-change']);
});

test('sesiones version 2 completadas se recuperan como no elegibles para recompensa retroactiva', () => {
  const legacy = createAdventureSession(218);
  const legacySerialized = JSON.stringify({ ...legacy, version: 2, rewardEligible: undefined });
  const restored = deserializeAdventureSession(legacySerialized);
  assert.equal(restored.version, 3);
  assert.equal(restored.rewardEligible, false);
  assert.deepEqual(restored.exercises, legacy.exercises);
  assert.equal(createAdventureSession(219).rewardEligible, true);
  assert.equal(createAdventureSession(220, false).rewardEligible, false);
});
