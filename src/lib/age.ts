import type {AgeBand,KivunoLevel} from '@/types/domain';
export function getAgeBand(age:number):AgeBand{if(age>=6&&age<=8)return'6_8';if(age>=9&&age<=12)return'9_12';if(age>=13&&age<=15)return'12_15';throw new Error('KIVUNO admite edades entre 6 y 15 años.')}
export function getLevelForAge(age:number):KivunoLevel{const b=getAgeBand(age);return b==='6_8'?'explorador':b==='9_12'?'estratega':'creador';}

export const stageByLevel: Record<KivunoLevel, { label: string; ageRange: string }> = {
  explorador: { label: 'Etapa 1 · Descubre', ageRange: '6–8 años' },
  estratega: { label: 'Etapa 2 · Administra', ageRange: '9–12 años' },
  creador: { label: 'Etapa 3 · Crea', ageRange: '13–15 años' },
};
