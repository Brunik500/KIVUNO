import {
  KivunoChildState,
  loadChildState,
  saveChildState,
} from '@/lib/storage';
import { challengeCatalog, ChallengeId, getDailyChallenge } from '@/lib/challenges';
import { lessonCatalog } from '@/lib/lessons';
import { getLocalDateString, registerActivity } from '@/lib/streak';

export const XP_PER_LEVEL = 100;

export type CompletionResult = {
  state: KivunoChildState;
  isNew: boolean;
  awardedXp: number;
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
      return { state, isNew: false, awardedXp: 0 };
    }

    const streakUpdate = registerActivity(state);

    const updated: KivunoChildState = {
      ...state,
      ...streakUpdate,
      xp: state.xp + Math.max(0, reward),
      [key]: [...completed, id],
    };

    await saveChildState(updated);
    return { state: updated, isNew: true, awardedXp: Math.max(0, reward) };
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

export function completeDailyChallenge(id: ChallengeId, date = new Date()) {
  return enqueue(async () => {
    const state = await loadChildState();

    if (!state || !state.onboardingCompleted) {
      throw new Error('No existe un perfil KIVUNO activo.');
    }

    const challenge = getDailyChallenge(state.level, date);
    if (challenge.id !== id) {
      throw new Error('El reto no corresponde al desafío diario actual.');
    }

    const dateString = getLocalDateString(date);
    const dailyCompletions = state.dailyChallengeCompletions ?? [];
    if (dailyCompletions.some((completion) => completion.date === dateString)) {
      return { state, isNew: false, awardedXp: 0 };
    }

    const streakUpdate = registerActivity(state, date);
    const completedChallenges = state.completedChallenges.includes(id)
      ? state.completedChallenges
      : [...state.completedChallenges, id];
    const updated: KivunoChildState = {
      ...state,
      ...streakUpdate,
      xp: state.xp + Math.max(0, challenge.xp),
      completedChallenges,
      dailyChallengeCompletions: [
        ...dailyCompletions,
        { date: dateString, challengeId: id },
      ],
    };

    await saveChildState(updated);
    return { state: updated, isNew: true, awardedXp: Math.max(0, challenge.xp) };
  });
}
