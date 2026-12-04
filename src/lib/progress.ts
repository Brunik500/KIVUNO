import {
  KivunoChildState,
  loadChildState,
  saveChildState,
} from '@/lib/storage';
import { challengeCatalog, ChallengeId } from '@/lib/challenges';
import { lessonCatalog } from '@/lib/lessons';
import { registerActivity } from '@/lib/streak';

export const XP_PER_LEVEL = 100;

export type CompletionResult = {
  state: KivunoChildState;
  isNew: boolean;
};

let progressQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(operation: () => Promise<T>): Promise<T> {
  const result = progressQueue.then(operation, operation);
  progressQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

async function complete(
  kind: 'lesson' | 'challenge',
  id: string,
  reward: number
): Promise<CompletionResult> {
  return enqueue(async () => {
    const state = await loadChildState();

    if (!state || !state.onboardingCompleted) {
      throw new Error('No existe un perfil KIVUNO activo.');
    }

    const key =
      kind === 'lesson'
        ? 'completedLessons'
        : 'completedChallenges';
    const completed = state[key];
    const isNew = !completed.includes(id);

    if (!isNew) {
      return { state, isNew: false };
    }

    const streakUpdate = registerActivity(state);

    const updated: KivunoChildState = {
      ...state,
      ...streakUpdate,
      xp: state.xp + Math.max(0, reward),
      [key]: [...completed, id],
    };

    await saveChildState(updated);
    return { state: updated, isNew: true };
  });
}

export function completeLesson(id: string) {
  const lesson = lessonCatalog.find((item) => item.id === id);
  if (!lesson) throw new Error(`Aventura KIVUNO desconocida: ${id}`);
  return complete('lesson', id, lesson.xp);
}

export function completeChallenge(id: ChallengeId) {
  const challenge = challengeCatalog.find((item) => item.id === id);

  if (!challenge) {
    throw new Error(`Reto KIVUNO desconocido: ${id}`);
  }

  return complete('challenge', id, challenge.xp);
}
