import AsyncStorage from '@react-native-async-storage/async-storage';
import { migrateChallengeIds } from '@/lib/challenges';
import { migrateLessonIds } from '@/lib/lessons';
import { normalizeChildState } from '@/lib/storage-normalization';

export type KivunoChildState = {
  alias: string;
  age: number;

  level:
    | 'explorador'
    | 'estratega'
    | 'creador';

  avatar: string;

  goal: string;
  goalName: string;
  goalPrice: number;
  goalKivunos: number;

  /**
   * false:
   * El niño ya reunió o está reuniendo el dinero,
   * pero todavía no ha usado el ahorro para completar la meta.
   *
   * true:
   * El dinero de la meta ya fue descontado del ahorro.
   */
  goalCompleted: boolean;

  xp: number;
  currentStreak: number;
  bestStreak: number;
  lastActivityDate: string;

  completedLessons: string[];
  completedChallenges: string[];
  /** Central ledger of one-time lesson reward receipts, keyed by lesson and session attempt. */
  lessonRewardClaims?: Array<{
    lessonId: string;
    attemptId: string;
    awardedXp: number;
  }>;
  dailyChallengeCompletions?: Array<{
    date: string;
    challengeId: string;
  }>;

  /**
   * Dinero disponible, fuera del ahorro.
   */
  kivunos: number;

  /**
   * Ahorro total actual.
   */
  savings: number;

  onboardingCompleted: boolean;
};

const STORAGE_KEY =
  '@kivuno/child-state-v1';

export async function saveChildState(
  state: KivunoChildState
) {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );
}

export async function loadChildState():
  Promise<KivunoChildState | null> {
  try {
    const stored =
      await AsyncStorage.getItem(
        STORAGE_KEY
      );

    if (!stored) {
      return null;
    }

    const parsed: unknown =
      JSON.parse(stored);

    if (
      !parsed ||
      typeof parsed !== 'object'
    ) {
      return null;
    }

    return normalizeChildState(parsed, migrateLessonIds, migrateChallengeIds);
  } catch (error) {
    console.error(
      'Error cargando estado KIVUNO:',
      error
    );

    return null;
  }
}

export async function clearChildState() {
  try {
    await AsyncStorage.removeItem(
      STORAGE_KEY
    );
  } catch (error) {
    console.error(
      'Error eliminando estado KIVUNO:',
      error
    );
  }
}
