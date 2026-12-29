import { challengeCatalog, ChallengeId, getDailyChallenge } from '@/lib/challenges';
import { lessonCatalog } from '@/lib/lessons';
import { createOperationQueue } from '@/lib/operation-queue';
import {
  applyProgressCompletion,
  type CompletionResult,
  type ProgressCompletionInput,
} from '@/lib/progress-core';
import { loadChildState, saveChildState, type KivunoChildState } from '@/lib/storage';
import { registerActivity } from '@/lib/streak';

export { XP_PER_LEVEL } from '@/lib/progress-core';
export type { CompletionReason, CompletionResult } from '@/lib/progress-core';

const enqueue = createOperationQueue();

async function applyAndPersist(
  input: ProgressCompletionInput,
  validateState?: (state: KivunoChildState) => boolean,
): Promise<CompletionResult> {
  const state = await loadChildState();
  if (!state || !state.onboardingCompleted) {
    throw new Error('No existe un perfil KIVUNO activo.');
  }
  if (validateState && !validateState(state)) throw new Error('El perfil activo cambiÃ³ durante la prÃ¡ctica.');
  const date = input.date ?? new Date();
  const application = applyProgressCompletion(
    state,
    { ...input, date },
    registerActivity(state, date)
  );
  if (application.shouldPersist) await saveChildState(application.state);
  return application;
}

function complete(
  kind: 'lesson' | 'challenge',
  id: string,
  rewardXp: number
): Promise<CompletionResult> {
  return enqueue(() => applyAndPersist({ kind, id, rewardXp }));
}

export function completeLesson(id: string) {
  const lesson = lessonCatalog.find((item) => item.id === id);
  if (!lesson) throw new Error(`Aventura KIVUNO desconocida: ${id}`);
  return complete('lesson', id, lesson.xp);
}

export function completeLessonWithoutRewards(id: string, validateProfile?: (state: KivunoChildState) => boolean) {
  const lesson = lessonCatalog.find((item) => item.id === id);
  if (!lesson) throw new Error(`Aventura KIVUNO desconocida: ${id}`);
  return enqueue(() => applyAndPersist({
    kind: 'lesson', id, rewardXp: 0, updateStreak: false,
  }, validateProfile));
}

export function completeLessonRewardAttempt(
  id: string,
  attemptId: string,
  validateProfile?: (state: KivunoChildState) => boolean,
) {
  const lesson = lessonCatalog.find((item) => item.id === id);
  if (!lesson) throw new Error(`Aventura KIVUNO desconocida: ${id}`);
  if (!attemptId) throw new Error('La práctica no tiene un identificador válido.');
  return enqueue(() => applyAndPersist({
    kind: 'lesson', id, rewardXp: lesson.xp, updateStreak: false,
    rewardAfterCompletion: true, attemptId,
  }, validateProfile));
}

export function completeChallenge(id: ChallengeId) {
  const challenge = challengeCatalog.find((item) => item.id === id);
  if (!challenge) throw new Error(`Desafío KIVUNO desconocido: ${id}`);
  return complete('challenge', id, challenge.xp);
}

export function completeDailyChallenge(id: ChallengeId, date = new Date()) {
  return enqueue(async () => {
    const state = await loadChildState();
    if (!state || !state.onboardingCompleted) {
      throw new Error('No existe un perfil KIVUNO activo.');
    }
    const challenge = getDailyChallenge(state.level, date);
    if (challenge.id !== id) {
      throw new Error('El desafío no corresponde al desafío diario actual.');
    }
    const application = applyProgressCompletion(
      state,
      { kind: 'daily-challenge', id, rewardXp: challenge.xp, date },
      registerActivity(state, date)
    );
    if (application.shouldPersist) await saveChildState(application.state);
    return application;
  });
}
