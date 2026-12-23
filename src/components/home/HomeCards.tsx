import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';

export type HomeLearningItem = {
  id: string;
  title: string;
  eyebrow: string;
  progress: number;
};

const ProgressBar = ({ value, color = colors.actionBlue }: { value: number; color?: string }) => (
  <View style={styles.track}><View style={[styles.fill, { width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }]} /></View>
);

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function ProgressCard({ level, xp, xpInLevel, xpPerLevel, nextLevelMessage, streak, kivunos }: { level: number; xp: number; xpInLevel: number; xpPerLevel: number; nextLevelMessage: string; streak: number; kivunos: number }) {
  const percentage = Math.round((xpInLevel / xpPerLevel) * 100);
  const streakLabel = streak === 0 ? 'Empieza hoy' : streak === 1 ? '1 día' : `${streak} días`;
  return <View style={styles.progressCard} accessibilityLabel={`Nivel ${level}, ${xpInLevel} de ${xpPerLevel} XP, racha ${streak} días, ${kivunos} Kivunos`}>
    <View style={styles.between}><View><Text style={styles.goldEyebrow}>TU PROGRESO</Text><Text style={styles.level}>Nivel {level}</Text></View><View style={styles.xpPill}><Text style={styles.xpPillText}>{xp} XP total</Text></View></View>
    <Text style={styles.progressText}>{xpInLevel} / {xpPerLevel} XP para el siguiente nivel</Text>
    <ProgressBar value={percentage} color={colors.yellow} />
    <Text style={styles.progressText}>{nextLevelMessage}</Text>
    <View style={styles.metrics}><Metric icon="🔥" label="Racha" value={streakLabel} /><View style={styles.divider} /><Metric icon="🪙" label="Kivunos" value={`${kivunos}`} /></View>
  </View>;
}

function Metric({ icon, label, value }: { icon: string; label: string; value: string }) {
  return <View style={styles.metric}><Text style={styles.metricIcon}>{icon}</Text><View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View></View>;
}

export function getGoalProgress(current: number, target: number, completed: boolean) {
  if (completed) return 100;
  if (target <= 0) return 0;
  return Math.min(100, Math.round((Math.max(0, current) / target) * 100));
}

export function GoalCard({ name, current, target, completed, onPress }: { name: string; current: number; target: number; completed: boolean; onPress: () => void }) {
  const hasGoal = Boolean(name.trim() && target > 0);
  const percentage = hasGoal ? getGoalProgress(current, target, completed) : 0;
  const isComplete = hasGoal && (completed || current >= target);
  return <Pressable accessibilityRole="button" accessibilityLabel={hasGoal ? `Ver meta ${name}. Progreso ${percentage}%${isComplete ? '. Meta completada' : ''}` : 'Crear una meta'} onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={styles.between}><Text style={styles.blueEyebrow}>{completed ? 'META COMPLETADA' : 'MI META'}</Text><Text style={styles.link}>{hasGoal ? 'Ver meta →' : 'Crear una meta →'}</Text></View>
    {hasGoal ? <><Text style={styles.goalName}>{name}</Text>{isComplete && <Text style={styles.completed}>¡Meta completada!</Text>}<View style={styles.goalNumbers}><Text style={styles.goalCurrent}>{isComplete ? target : Math.min(current, target)} K</Text><Text style={styles.goalTarget}>de {target} K</Text><Text style={styles.goalPercent}>{percentage}%</Text></View><ProgressBar value={percentage} color={colors.green} /></> : <Text style={styles.empty}>Todavía no tienes una meta activa.</Text>}
  </Pressable>;
}

export type QuickAction = { icon: string; title: string; description: string; onPress: () => void };
export function QuickActions({ actions }: { actions: readonly QuickAction[] }) {
  return <View style={styles.grid}>{actions.map((action) => <Pressable key={action.title} accessibilityRole="button" accessibilityLabel={`${action.title}. ${action.description}`} onPress={action.onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}><View style={styles.actionIcon}><Text style={styles.actionEmoji}>{action.icon}</Text></View><Text style={styles.actionTitle}>{action.title}</Text><Text style={styles.actionText}>{action.description}</Text></Pressable>)}</View>;
}

export function DailyChallengeCard({ title, text, rewardXp, completed, onPress }: { title: string; text: string; rewardXp: number; completed: boolean; onPress: () => void }) {
  return <View style={styles.challenge}><Text style={styles.orangeEyebrow}>DESAFÍO DEL DÍA</Text><Text style={styles.challengeTitle}>{title}</Text><Text style={styles.challengeText}>{text}</Text><View style={styles.challengeFooter}>{completed ? <View style={styles.completedPill}><Text style={styles.completedPillText}>✓ Completado hoy</Text></View> : <View style={styles.reward}><Text style={styles.rewardText}>+{rewardXp} XP</Text></View>}<Pressable accessibilityRole="button" accessibilityLabel={completed ? 'Ver de nuevo el desafío del día' : 'Ver desafío del día'} onPress={onPress} style={({ pressed }) => [styles.touchTarget, pressed && styles.pressed]}><Text style={styles.challengeLink}>{completed ? 'Ver de nuevo →' : 'Ver desafío →'}</Text></Pressable></View></View>;
}

export function LearningCard({ item, onPress }: { item: HomeLearningItem; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Continuar ${item.title}. Progreso ${item.progress}%`} onPress={onPress} style={({ pressed }) => [styles.learning, pressed && styles.pressed]}><View style={styles.learningTop}><View style={styles.learningIcon}><Text style={styles.learningArrow}>↗</Text></View><View style={styles.learningCopy}><Text style={styles.blueEyebrow}>{item.eyebrow}</Text><Text style={styles.learningTitle}>{item.title}</Text></View><Text style={styles.learningPercent}>{item.progress}%</Text></View><ProgressBar value={item.progress} /><Text style={styles.continue}>Continuar →</Text></Pressable>;
}

const styles = StyleSheet.create({
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: spacing.lg, marginBottom: spacing.sm }, between: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  progressCard: { backgroundColor: colors.navy, borderRadius: 28, padding: spacing.md }, goldEyebrow: { color: colors.yellow, fontSize: 11, fontWeight: '900', letterSpacing: 1.2 }, blueEyebrow: { color: colors.actionBlue, fontSize: 11, fontWeight: '900', letterSpacing: 1.1 }, orangeEyebrow: { color: colors.orange, fontSize: 11, fontWeight: '900', letterSpacing: 1.1 },
  level: { color: '#FFF', fontSize: 28, fontWeight: '900', marginTop: 5 }, xpPill: { backgroundColor: 'rgba(255,255,255,.12)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }, xpPillText: { color: '#FFF', fontSize: 12, fontWeight: '800' }, progressText: { color: '#D8E5FF', fontSize: 13, marginTop: spacing.sm },
  track: { height: 9, backgroundColor: '#E8EDF5', borderRadius: radius.pill, overflow: 'hidden', marginTop: 9 }, fill: { height: '100%', borderRadius: radius.pill }, metrics: { flexDirection: 'row', marginTop: spacing.md, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,.12)' }, metric: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }, metricIcon: { fontSize: 23 }, metricLabel: { color: '#AFC4E7', fontSize: 11, fontWeight: '700' }, metricValue: { color: '#FFF', fontSize: 17, fontWeight: '900', marginTop: 2 }, divider: { width: 1, backgroundColor: 'rgba(255,255,255,.12)', marginHorizontal: 14 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.cardLarge, padding: spacing.md }, link: { color: colors.actionBlue, fontSize: 13, fontWeight: '800' }, goalName: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 12 }, completed: { color: colors.green, fontSize: 14, fontWeight: '900', marginTop: 5 }, goalNumbers: { flexDirection: 'row', alignItems: 'baseline', marginTop: 10 }, goalCurrent: { color: colors.navy, fontSize: 20, fontWeight: '900' }, goalTarget: { color: colors.textMuted, fontSize: 13, marginLeft: 5 }, goalPercent: { color: colors.green, fontSize: 16, fontWeight: '900', marginLeft: 'auto' }, empty: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, action: { width: '48%', flexGrow: 1, minHeight: 142, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 22, padding: spacing.sm }, actionIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFF4D6', alignItems: 'center', justifyContent: 'center' }, actionEmoji: { fontSize: 21 }, actionTitle: { color: colors.navy, fontSize: 15, fontWeight: '900', marginTop: 12 }, actionText: { color: colors.textMuted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  challenge: { backgroundColor: '#FFF5D8', borderRadius: 26, padding: spacing.md, borderWidth: 1, borderColor: '#F8DEA0' }, challengeTitle: { color: colors.text, fontSize: 21, fontWeight: '900', marginTop: 8 }, challengeText: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 7 }, challengeFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm }, reward: { backgroundColor: colors.yellow, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }, rewardText: { color: colors.navy, fontSize: 12, fontWeight: '900' }, touchTarget: { minHeight: 44, justifyContent: 'center' }, challengeLink: { color: colors.navy, fontSize: 14, fontWeight: '900' },
  completedPill: { backgroundColor: colors.green, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }, completedPillText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  learning: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 22, padding: spacing.sm, marginBottom: 12 }, learningTop: { flexDirection: 'row', alignItems: 'center' }, learningIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#EDF5FF', alignItems: 'center', justifyContent: 'center' }, learningArrow: { color: colors.actionBlue, fontSize: 20, fontWeight: '900' }, learningCopy: { flex: 1, marginLeft: 12 }, learningTitle: { color: colors.text, fontSize: 16, fontWeight: '900', marginTop: 3 }, learningPercent: { color: colors.navy, fontSize: 14, fontWeight: '900' }, continue: { color: colors.actionBlue, fontSize: 13, fontWeight: '900', marginTop: 10, textAlign: 'right' }, pressed: { opacity: .82, transform: [{ scale: .99 }] },
});
