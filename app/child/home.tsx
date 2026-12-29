import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';

import { DailyChallengeCard, GoalCard, LearningCard, ProgressCard, QuickActions, SectionTitle } from '@/components/home/HomeCards';
import { stageByLevel } from '@/lib/age';
import { getDailyChallenge } from '@/lib/challenges';
import { XP_PER_LEVEL } from '@/lib/progress';
import { getNextLevelMessage, getNextLevelProgress } from '@/lib/progress-core';
import { calculateEffectiveStreak, getLocalDateString } from '@/lib/streak';
import { KivunoChildState, loadChildState } from '@/lib/storage';
import { getNextUnlockedLesson } from '@/lib/unlocks';
import { colors, spacing } from '@/theme/tokens';
import { FocusResetScrollView } from '@/components/navigation/FocusResetScrollView';

const avatarMap: Record<string, string> = {
  'boy-light': '👦🏻', 'girl-light': '👧🏻', 'boy-medium': '👦🏽', 'girl-medium': '👧🏽',
  'boy-dark': '👦🏿', 'girl-dark': '👧🏿', football: '⚽', basketball: '🏀', bike: '🚲', rocket: '🚀',
  robot: '🤖', gamepad: '🎮', headphones: '🎧', book: '📚', star: '⭐', coin: '🪙', dog: '🐶', cat: '🐱',
  planet: '🪐', lightning: '⚡',
};

export default function ChildHome() {
  const [child, setChild] = useState<KivunoChildState | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('¿Quieres salir de KIVUNO?', 'Tu progreso está guardado.', [
        { text: 'Seguir aquí', style: 'cancel' },
        { text: 'Salir', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    });
    return () => subscription.remove();
  }, []));

  useFocusEffect(useCallback(() => {
    let active = true;
    loadChildState().then((saved) => {
      if (active) {
        setChild(saved);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []));

  if (loading) {
    return <SafeAreaView style={styles.center} edges={['top', 'left', 'right']}><ActivityIndicator size="large" color={colors.actionBlue} /><Text style={styles.loadingText}>Preparando tu inicio...</Text></SafeAreaView>;
  }

  if (!child) {
    return <SafeAreaView style={styles.center} edges={['top', 'left', 'right']}><Text style={styles.emptyIcon}>🧭</Text><Text style={styles.emptyTitle}>Aún no encontramos tu perfil</Text><Text style={styles.emptyText}>Completa el onboarding para comenzar tu aventura KIVUNO.</Text></SafeAreaView>;
  }

  const stage = stageByLevel[child.level];
  const xpPerLevel = XP_PER_LEVEL;
  const { level, xpInLevel } = getNextLevelProgress(child.xp);
  const nextLevelMessage = getNextLevelMessage(child.xp);
  const streak = calculateEffectiveStreak(child.currentStreak, child.lastActivityDate);
  const dailyChallenge = getDailyChallenge(child.level);
  const dailyChallengeCompleted = (child.dailyChallengeCompletions ?? []).some(
    (completion) => completion.date === getLocalDateString()
  );
  const nextLesson = getNextUnlockedLesson(child.level, child.completedLessons);
  const nextLearningItem = nextLesson
    ? { id: nextLesson.id, eyebrow: 'LECCIÓN', title: nextLesson.title, progress: 0 }
    : null;
  const goalCurrent = child.goalCompleted ? child.goalKivunos : Math.min(child.savings, child.goalKivunos);
  const quickActions = [
    { icon: '📘', title: 'APRENDER', description: 'Continúa una lección.', onPress: () => router.push('/child/learn') },
    { icon: '⚡', title: 'DESAFÍOS', description: 'Pon a prueba tus decisiones.', onPress: () => router.push('/child/challenges') },
    { icon: '🎯', title: 'META', description: 'Mira cuánto has avanzado.', onPress: () => router.push('/child/goals') },
    { icon: '👤', title: 'MI PERFIL', description: 'Revisa tu camino KIVUNO.', onPress: () => router.push('/child/profile') },
  ] as const;

  return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
    <FocusResetScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerCopy}><Text style={styles.hello}>Hola, {child.alias}</Text><Text style={styles.subtitle}>Sigamos aprendiendo y avanzando.</Text><View style={styles.stagePill}><Text style={styles.stageText}>{stage.label} · {stage.ageRange}</Text></View></View>
        <View style={styles.avatar} accessibilityLabel="Avatar del perfil"><Text style={styles.avatarText}>{avatarMap[child.avatar] ?? '🧭'}</Text></View>
      </View>

      <ProgressCard level={level} xp={child.xp} xpInLevel={xpInLevel} xpPerLevel={xpPerLevel} nextLevelMessage={nextLevelMessage} streak={streak} kivunos={child.kivunos} />

      <SectionTitle>{child.goalCompleted ? 'Última meta' : 'Tu meta'}</SectionTitle>
      <GoalCard name={child.goalName} current={goalCurrent} target={child.goalKivunos} completed={child.goalCompleted} onPress={() => router.push('/child/goals')} />

      <SectionTitle>¿Qué quieres hacer?</SectionTitle>
      <QuickActions actions={quickActions} />

      <SectionTitle>Para hoy</SectionTitle>
      <DailyChallengeCard title={dailyChallenge.title} text={dailyChallenge.text} rewardXp={dailyChallenge.xp} completed={dailyChallengeCompleted} onPress={() => router.push({ pathname: '/child/challenge/[challenge]', params: { challenge: dailyChallenge.id, daily: 'true' } })} />

      <SectionTitle>Continuar aprendiendo</SectionTitle>
      {nextLearningItem && <LearningCard item={nextLearningItem} onPress={() => router.push({ pathname: '/child/lesson/[lesson]', params: { lesson: nextLearningItem.id } })} />}

      <View style={styles.streakMessage}><Text style={styles.streakIcon}>🔥</Text><View style={styles.streakCopy}><Text style={styles.streakTitle}>¡Sigue así!</Text><Text style={styles.streakText}>Cada decisión que practicas fortalece tu criterio.</Text></View></View>
    </FocusResetScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF7F0' }, scroll: { flex: 1 }, content: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: 110 },
  center: { flex: 1, backgroundColor: '#FAF7F0', alignItems: 'center', justifyContent: 'center', padding: spacing.lg }, loadingText: { color: colors.textMuted, fontSize: 15, fontWeight: '700', marginTop: 14 }, emptyIcon: { fontSize: 48 }, emptyTitle: { color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center', marginTop: spacing.md }, emptyText: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md }, headerCopy: { flex: 1, paddingRight: 14 }, hello: { color: colors.navy, fontSize: 29, fontWeight: '900', letterSpacing: -0.5 }, subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 21, marginTop: 3 },
  stagePill: { alignSelf: 'flex-start', backgroundColor: '#FFF0C2', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7, marginTop: 11 }, stageText: { color: colors.navy, fontSize: 12, fontWeight: '900' }, avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.yellow, alignItems: 'center', justifyContent: 'center' }, avatarText: { fontSize: 31 },
  streakMessage: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1ECFF', borderRadius: 20, padding: spacing.sm, marginTop: spacing.sm }, streakIcon: { fontSize: 27 }, streakCopy: { flex: 1, marginLeft: 11 }, streakTitle: { color: colors.text, fontSize: 15, fontWeight: '900' }, streakText: { color: colors.textMuted, fontSize: 13, lineHeight: 18, marginTop: 2 },
});
