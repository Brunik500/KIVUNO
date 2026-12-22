import type { CompletionResult } from './progress-core';

export type CompletionPresentation = {
  title: string;
  message: string;
  kind: 'reward' | 'review' | 'completed-without-xp';
};

export function getCompletionPresentation(
  result: CompletionResult,
  reviewMessage = 'Los XP de esta actividad ya fueron obtenidos.'
): CompletionPresentation {
  if (result.awardedXp > 0) {
    return {
      title: `¡Ganaste ${result.awardedXp} XP!`,
      message: 'Tu progreso quedó guardado.',
      kind: 'reward',
    };
  }
  if (!result.isNew) {
    return { title: '¡Buen repaso!', message: reviewMessage, kind: 'review' };
  }
  return {
    title: '¡Actividad completada!',
    message: 'Tu progreso quedó guardado. Esta actividad no entrega XP.',
    kind: 'completed-without-xp',
  };
}
