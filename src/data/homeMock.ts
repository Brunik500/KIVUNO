import type { KivunoLevel } from '@/types/domain';

export type HomeLearningItem = { id: string; title: string; eyebrow: string; progress: number };

export const homeDashboardMock = {
  currentStreak: 7,
  xpPerLevel: 100,
  dailyChallenge: {
    title: 'Pausa antes de comprar',
    text: 'Antes de comprar algo hoy, pregúntate: ¿lo necesito o solo lo quiero?',
    rewardXp: 20,
  },
} as const;

export const stageByLevel: Record<KivunoLevel, { label: string; ageRange: string }> = {
  explorador: { label: 'Etapa 1 · Descubre', ageRange: '6–8 años' },
  estratega: { label: 'Etapa 2 · Administra', ageRange: '9–12 años' },
  creador: { label: 'Etapa 3 · Crea', ageRange: '13–15 años' },
};

export const learningByLevel: Record<KivunoLevel, readonly HomeLearningItem[]> = {
  explorador: [
    { id: 'money-value', eyebrow: 'LECCIÓN', title: 'El valor del ahorro', progress: 60 },
    { id: 'want-or-need', eyebrow: 'PRÁCTICA', title: 'Querer vs. necesitar', progress: 30 },
  ],
  estratega: [
    { id: 'budget', eyebrow: 'LECCIÓN', title: 'Mi primer presupuesto', progress: 60 },
    { id: 'compare', eyebrow: 'PRÁCTICA', title: 'Comparar antes de elegir', progress: 30 },
  ],
  creador: [
    { id: 'project', eyebrow: 'LECCIÓN', title: 'Mi primer proyecto', progress: 60 },
    { id: 'risk', eyebrow: 'PRÁCTICA', title: 'Riesgo y decisiones', progress: 30 },
  ],
};
