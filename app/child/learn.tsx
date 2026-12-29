import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { KivunoChildState, loadChildState } from '@/lib/storage';
import { colors, spacing } from '@/theme/tokens';
import { getLessonsForLevel } from '@/lib/lessons';
import { getLessonProgress, getLessonState } from '@/lib/unlocks';
import { getCurriculumStageForLevel } from '@/lib/curriculum';
import { createAdventureProfileKey, loadFiniteAdventureSession } from '@/lib/adventures/session-storage';
import { FocusResetScrollView } from '@/components/navigation/FocusResetScrollView';

export default function LearnScreen() {
  const [child, setChild] = useState<KivunoChildState | null>(null);
  const [pilotSessionStatus, setPilotSessionStatus] = useState<'none' | 'in-progress' | 'completed'>('none');
  useFocusEffect(useCallback(() => {
    let active = true;
    loadChildState().then(async (saved) => {
      if (!active) return;
      setChild(saved);
      if (!saved) {
        setPilotSessionStatus('none');
        return;
      }
      try {
        const session = await loadFiniteAdventureSession(createAdventureProfileKey(saved));
        if (active) setPilotSessionStatus(session?.status ?? 'none');
      } catch {
        if (active) setPilotSessionStatus('none');
      }
    });
    return () => { active = false; };
  }, []));

  if (!child) return <SafeAreaView style={styles.loading} edges={['top', 'left', 'right']}><ActivityIndicator size="large" color={colors.actionBlue} /></SafeAreaView>;
  const lessons = getLessonsForLevel(child.level);
  const progress = getLessonProgress(child.level, child.completedLessons);
  const curriculumStage = getCurriculumStageForLevel(child.level);
  const pilotCompleted = child.completedLessons.includes('explorer-buy-and-change');

  return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}><FocusResetScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <Text style={styles.kicker}>APRENDER · {curriculumStage.name.toUpperCase()}</Text><Text style={styles.title}>{child.level === 'creador' ? 'Ideas en acción' : child.level === 'estratega' ? 'Entrena tu estrategia' : 'Aprende jugando'}</Text>
    <Text style={styles.subtitle}>{child.level === 'creador' ? 'Explora costos, oportunidades y proyectos mediante simulaciones.' : child.level === 'estratega' ? 'Compara opciones, organiza presupuestos y planifica metas.' : 'Descubre cómo funciona el dinero con decisiones simples.'}</Text>
    <Text style={styles.kicker}>{curriculumStage.ebook} · {curriculumStage.ageRange}</Text>
    <View style={styles.hero}><Text style={styles.heroEmoji}>📘</Text><View style={styles.heroContent}><Text style={styles.heroTitle}>Tu camino de aprendizaje</Text><Text style={styles.mastery}>{pilotCompleted ? 'Todas las aventuras completadas' : progress.status}</Text><View style={styles.path}>{lessons.map((lesson, index) => { const state = getLessonState(lesson.id, child.level, child.completedLessons); return <View key={lesson.id} style={styles.pathPart}><View style={[styles.dot, state === 'completed' && styles.dotCompleted, state === 'available' && styles.dotAvailable]} />{index < lessons.length - 1 && <View style={[styles.line, state === 'completed' && styles.lineCompleted]} />}</View>; })}</View><Text style={styles.heroText}>{progress.completedCount} de {progress.total} aventuras completadas</Text></View></View>
    <Text style={styles.sectionTitle}>Tus aventuras</Text>
    {lessons.map((lesson, index) => {
      const state = getLessonState(lesson.id, child.level, child.completedLessons);
      const locked = state === 'locked';
      const isPilot = lesson.renderer === 'finite-session';
      const hasCompletion = state === 'completed';
      const hasPendingSession = isPilot && pilotSessionStatus !== 'none' && pilotSessionStatus !== 'completed';
      const needsFinalization = isPilot && pilotSessionStatus === 'completed' && !hasCompletion;
      const inProgress = isPilot && (hasPendingSession || needsFinalization);
      const statusLabel = locked ? 'Bloqueada 🔒' : inProgress ? `${hasCompletion ? 'Completada' : 'En curso'} · Continuar práctica` : hasCompletion ? 'Completada ✓' : 'Nueva';
      const startNewPractice = isPilot && hasCompletion && !hasPendingSession;
      const openLesson = () => router.push(startNewPractice
        ? { pathname: '/child/lesson/[lesson]', params: { lesson: lesson.id, newPractice: 'true' } }
        : `/child/lesson/${lesson.id}`);
      return <Pressable key={lesson.id} accessibilityRole="button" accessibilityState={{ disabled: locked }} disabled={locked} onPress={openLesson} style={({ pressed }) => [styles.card, locked && styles.lockedCard, pressed && !locked && styles.pressed]}>
        <Text style={[styles.cardEmoji, locked && styles.lockedEmoji]}>{locked ? '🔒' : lesson.emoji}</Text><View style={styles.cardContent}><Text style={styles.cardTitle}>{lesson.title}</Text><Text style={styles.cardText}>{lesson.subtitle}</Text><Text style={[styles.status, hasCompletion && styles.completed, locked && styles.lockedStatus]}>{statusLabel}{isPilot ? (startNewPractice ? ' · Practicar de nuevo' : inProgress ? '' : ' · Práctica') : ` · ${lesson.xp} XP`}</Text>{locked && <Text style={styles.unlockText}>Completa “{lessons[index - 1].title}” para desbloquear esta aventura.</Text>}</View>{!locked && <Text style={styles.arrow}>›</Text>}
      </Pressable>;
    })}
  </FocusResetScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }, screen: { flex: 1, backgroundColor: colors.background }, content: { padding: spacing.md, paddingBottom: spacing.xl },
  kicker: { color: colors.actionBlue, fontSize: 12, fontWeight: '900' }, title: { color: colors.text, fontSize: 30, fontWeight: '900', marginTop: 4 }, subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 6 },
  hero: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.navy, borderRadius: 24, padding: spacing.md, marginTop: spacing.lg }, heroEmoji: { fontSize: 45 }, heroContent: { flex: 1, marginLeft: 14 }, heroTitle: { color: '#FFF', fontSize: 19, fontWeight: '900' }, mastery: { color: colors.yellow, fontSize: 13, fontWeight: '900', marginTop: 4 }, heroText: { color: '#D8E5FF', fontSize: 13, marginTop: 7 }, path: { flexDirection: 'row', alignItems: 'center', marginTop: 10 }, pathPart: { flexDirection: 'row', alignItems: 'center', flex: 1 }, dot: { width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: '#AEBED8', backgroundColor: 'transparent' }, dotCompleted: { borderColor: colors.green, backgroundColor: colors.green }, dotAvailable: { borderColor: colors.yellow, backgroundColor: colors.yellow }, line: { height: 3, flex: 1, backgroundColor: '#536987' }, lineCompleted: { backgroundColor: colors.green },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: spacing.lg, marginBottom: spacing.sm }, card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 20, padding: spacing.md, marginBottom: 12 }, lockedCard: { backgroundColor: '#F1F3F6', borderColor: '#D9DEE7' }, pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] }, cardEmoji: { fontSize: 30 }, lockedEmoji: { opacity: 0.65 }, cardContent: { flex: 1, marginLeft: 12 }, cardTitle: { color: colors.text, fontSize: 16, fontWeight: '900' }, cardText: { color: colors.textMuted, fontSize: 13, lineHeight: 19, marginTop: 4 }, status: { color: colors.actionBlue, fontSize: 12, fontWeight: '900', marginTop: 8 }, completed: { color: colors.green }, lockedStatus: { color: colors.textMuted }, unlockText: { color: colors.textMuted, fontSize: 12, lineHeight: 17, marginTop: 5 }, arrow: { color: colors.textMuted, fontSize: 30, marginLeft: 8 },
});
