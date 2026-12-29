import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { CompletionResultView } from '@/components/activity/CompletionResultView';
import { AdventureSessionView } from '@/components/adventures/AdventureSessionView';
import { KButton } from '@/components/ui/KButton';
import { useActivityCompletion } from '@/hooks/useActivityCompletion';
import { completeLesson, completeLessonRewardAttempt, completeLessonWithoutRewards } from '@/lib/progress';
import { colors, spacing } from '@/theme/tokens';
import { lessonCatalog } from '@/lib/lessons';
import { loadChildState, type KivunoChildState } from '@/lib/storage';
import { childRoutes } from '@/navigation/routes';
import { createAdventureSession } from '@/lib/adventures/finite-session';
import { createAdventureProfileKey, loadFiniteAdventureSession, saveFiniteAdventureSession } from '@/lib/adventures/session-storage';

let lastAdventureSeed = Date.now();

function nextAdventureSeed() {
  lastAdventureSeed += 1;
  return lastAdventureSeed;
}

export default function LessonScreen() {
  const { lesson, newPractice } = useLocalSearchParams<{ lesson: string; newPractice?: string }>();
  const data = lessonCatalog.find((item) => item.id === lesson);
  const [choice, setChoice] = useState<number | null>(null);
  const [alreadyCompleted, setAlreadyCompleted] = useState<boolean | null>(null);
  const [adventureSession, setAdventureSession] = useState(() => createAdventureSession(nextAdventureSeed()));
  const [adventureProfileKey, setAdventureProfileKey] = useState<string | null>(null);
  const [adventureSessionReady, setAdventureSessionReady] = useState(false);
  const [reinforcementUsed, setReinforcementUsed] = useState(false);
  const previousLesson = useRef(lesson);
  const adventureProfileKeyRef = useRef<string | null>(null);
  const finalizedAdventureRef = useRef<string | null>(null);
  const pendingAdventureSaveRef = useRef<Promise<void>>(Promise.resolve());
  const completion = useActivityCompletion({
    activityKey: `lesson:${lesson ?? ''}`,
    complete: () => {
      if (lesson === 'explorer-buy-and-change') {
        const validateProfile = (child: KivunoChildState) =>
          adventureProfileKeyRef.current === createAdventureProfileKey(child);
        return adventureSession.rewardEligible
          ? completeLessonRewardAttempt(lesson, String(adventureSession.seed), validateProfile)
          : completeLessonWithoutRewards(lesson, validateProfile);
      }
      return completeLesson(lesson);
    },
    onError: () => Alert.alert('No pudimos guardar tu progreso', 'Inténtalo nuevamente.'),
  });

  useEffect(() => {
    if (previousLesson.current !== lesson) {
      previousLesson.current = lesson;
      setAdventureSession(createAdventureSession(nextAdventureSeed()));
      setReinforcementUsed(false);
      setAdventureProfileKey(null);
      adventureProfileKeyRef.current = null;
      finalizedAdventureRef.current = null;
      setAdventureSessionReady(false);
    }
    setChoice(null);
    setAlreadyCompleted(null);
    let active = true;
    loadChildState().then((child) => {
      if (active) {
        setAlreadyCompleted(Boolean(lesson && child?.completedLessons.includes(lesson)));
      }
    });
    return () => { active = false; };
  }, [lesson]);

  useEffect(() => {
    if (data?.renderer !== 'finite-session') return;
    let active = true;
    setAdventureSessionReady(false);
    loadChildState().then(async (child) => {
      if (!active) return;
      if (!child) {
        setAdventureProfileKey(null);
        setAdventureSession(createAdventureSession(nextAdventureSeed()));
        setAdventureSessionReady(true);
        return;
      }
      const profileKey = createAdventureProfileKey(child);
      const savedSession = await loadFiniteAdventureSession(profileKey);
      if (!active) return;
      setAdventureProfileKey(profileKey);
      adventureProfileKeyRef.current = profileKey;
      const startNewPractice = newPractice === 'true' && child.completedLessons.includes('explorer-buy-and-change');
      setAdventureSession(startNewPractice ? createAdventureSession(nextAdventureSeed()) : savedSession ?? createAdventureSession(nextAdventureSeed()));
      setAdventureSessionReady(true);
    }).catch((error) => {
      if (!active) return;
      Alert.alert('No pudimos recuperar la práctica', 'Inténtalo nuevamente.');
      console.error('Error recuperando la sesión educativa:', error);
    });
    return () => { active = false; };
  }, [data?.renderer, lesson, newPractice]);

  useEffect(() => {
    if (!adventureSessionReady || !adventureProfileKey || data?.renderer !== 'finite-session') return;
    const pendingSave = saveFiniteAdventureSession(adventureProfileKey, adventureSession);
    pendingAdventureSaveRef.current = pendingSave;
    void pendingSave.catch((error) => {
      Alert.alert('No pudimos guardar la práctica', 'Tu sesión no se pudo guardar en este momento.');
      console.error('Error guardando la sesión educativa:', error);
    });
  }, [adventureProfileKey, adventureSession, adventureSessionReady, data?.renderer]);

  useEffect(() => {
    if (!adventureSessionReady || !adventureProfileKey || data?.renderer !== 'finite-session' || adventureSession.status !== 'completed') return;
    const attemptKey = `${adventureProfileKey}:${adventureSession.seed}`;
    if (finalizedAdventureRef.current === attemptKey) return;
    finalizedAdventureRef.current = attemptKey;
    void pendingAdventureSaveRef.current.then(() => completion.finish()).then((accepted) => {
      if (!accepted && finalizedAdventureRef.current === attemptKey) finalizedAdventureRef.current = null;
    }).catch(() => {
      if (finalizedAdventureRef.current === attemptKey) finalizedAdventureRef.current = null;
    });
  }, [adventureProfileKey, adventureSession.seed, adventureSession.status, adventureSessionReady, completion.finish, data?.renderer]);

  useEffect(() => {
    if (completion.result) setAlreadyCompleted(true);
  }, [completion.result]);

  if (!data) return <SafeAreaView style={styles.center}><Text style={styles.title}>Aventura no encontrada</Text><KButton label="Volver" onPress={() => router.back()} /></SafeAreaView>;

  if (data.renderer === 'finite-session') {
    if (!adventureSessionReady) {
      return <SafeAreaView style={styles.center} edges={['top', 'left', 'right']}><ActivityIndicator size="large" color={colors.actionBlue} /></SafeAreaView>;
    }
    return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <AdventureSessionView
        session={adventureSession}
        learning={data.learning ?? data.explanation}
        simulationNotice="Simulación educativa: esta práctica no cambia tu saldo."
        awardedXp={completion.result?.awardedXp}
        onSessionChange={setAdventureSession}
        onExit={() => router.replace(childRoutes.learn)}
        onReinforcementRequested={reinforcementUsed ? undefined : () => {
          setReinforcementUsed(true);
          setAdventureSession(createAdventureSession(nextAdventureSeed(), false));
        }}
      />
    </SafeAreaView>;
  }

  if (completion.result) return <CompletionResultView result={completion.result} emoji="⭐" reviewMessage="Los XP de esta aventura ya fueron obtenidos." backLabel="Volver a Aprender" onBack={() => router.replace(childRoutes.learn)} />;

  const selected = choice === null ? null : data.choices[choice];
  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.kicker}>ESCENA</Text><Text style={styles.title}>{data.title}</Text><View style={styles.scene}><Text style={styles.sceneText}>{data.scene}</Text></View>
    <>
      <Text style={styles.section}>¿Qué decides?</Text>{data.choices.map((option, index) => <Pressable key={option.label} onPress={() => setChoice(index)} style={[styles.choice, choice === index && styles.selected]}><Text style={styles.choiceText}>{option.label}</Text></Pressable>)}
      {selected && <View style={styles.explanation}><Text style={styles.explanationTitle}>CONSECUENCIA</Text><Text style={styles.consequence}>{selected.consequence}</Text><Text style={styles.explanationTitle}>EXPLICACIÓN</Text><Text style={styles.body}>{selected.explanation}</Text></View>}
      {selected && <KButton label={completion.saving ? 'Guardando...' : alreadyCompleted === null ? 'Comprobando progreso...' : alreadyCompleted ? 'Finalizar repaso' : `Completar · ${data.xp} XP`} disabled={completion.saving || alreadyCompleted === null} onPress={completion.finish} />}
    </>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, center: { flex: 1, justifyContent: 'center', padding: spacing.md, backgroundColor: colors.background }, content: { padding: spacing.md, paddingBottom: spacing.xl, gap: 12 }, kicker: { color: colors.actionBlue, fontSize: 12, fontWeight: '900' }, title: { color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 10 }, scene: { backgroundColor: colors.navy, borderRadius: 24, padding: spacing.lg }, sceneText: { color: '#FFF', fontSize: 20, lineHeight: 29, fontWeight: '800', textAlign: 'center' }, section: { color: colors.text, fontSize: 19, fontWeight: '900', marginTop: 8 }, choice: { minHeight: 58, justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, borderRadius: 18, padding: 14 }, selected: { borderColor: colors.actionBlue, backgroundColor: '#EDF5FF' }, choiceText: { color: colors.text, fontWeight: '800', textAlign: 'center' }, explanation: { backgroundColor: '#FFF8DB', borderRadius: 20, padding: spacing.md, gap: 6 }, explanationTitle: { color: colors.orange, fontSize: 12, fontWeight: '900', marginTop: 4 }, consequence: { color: colors.text, fontSize: 18, fontWeight: '900' }, body: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: spacing.md }, item: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12 }, itemText: { color: colors.text, fontWeight: '800', textAlign: 'center', marginBottom: 8 }, row: { flexDirection: 'row', gap: 8 }, smallChoice: { flex: 1, borderWidth: 2, borderColor: colors.border, borderRadius: 14, padding: 10 }, result: { flex: 1, justifyContent: 'center', padding: spacing.lg, gap: 14 }, bigEmoji: { fontSize: 58, textAlign: 'center' },
});
