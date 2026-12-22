import { challengeCatalog, ChallengeId, getDailyChallenge } from '@/lib/challenges';
import { lessonCatalog } from '@/lib/lessons';
import { createOperationQueue } from '@/lib/operation-queue';
import {
  applyProgressCompletion,
  type CompletionResult,
  type ProgressCompletionInput,
} from '@/lib/progress-core';
import { loadChildState, saveChildState } from '@/lib/storage';
import { registerActivity } from '@/lib/streak';

export { XP_PER_LEVEL } from '@/lib/progress-core';
export type { CompletionReason, CompletionResult } from '@/lib/progress-core';

const enqueue = createOperationQueue();

async function applyAndPersist(input: ProgressCompletionInput): Promise<CompletionResult> {
  const state = await loadChildState();
  if (!state || !state.onboardingCompleted) {
    throw new Error('No existe un perfil KIVUNO activo.');
  }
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
