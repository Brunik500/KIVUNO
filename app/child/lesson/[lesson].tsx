import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { KButton } from '@/components/ui/KButton';
import { completeLesson } from '@/lib/progress';
import { colors, spacing } from '@/theme/tokens';
import { lessonCatalog } from '@/lib/lessons';
import { loadChildState } from '@/lib/storage';

export default function LessonScreen() {
  const { lesson } = useLocalSearchParams<{ lesson: string }>();
  const data = lessonCatalog.find((item) => item.id === lesson);
  const [choice, setChoice] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [reward, setReward] = useState<{
    lessonId: string;
    isNew: boolean;
    awardedXp: number;
  } | null>(null);
  const [alreadyCompleted, setAlreadyCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    setChoice(null);
    setReward(null);
    setAlreadyCompleted(null);
    let active = true;
    loadChildState().then((child) => {
      if (active) {
        setAlreadyCompleted(Boolean(lesson && child?.completedLessons.includes(lesson)));
      }
    });
    return () => { active = false; };
  }, [lesson]);

  if (!data) return <SafeAreaView style={styles.center}><Text style={styles.title}>Aventura no encontrada</Text><KButton label="Volver" onPress={() => router.back()} /></SafeAreaView>;

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const result = await completeLesson(lesson);
      setAlreadyCompleted(true);
      setReward({ lessonId: lesson, isNew: result.isNew, awardedXp: result.awardedXp });
    }
    catch (error) { console.error('Error completando lección:', error); Alert.alert('No pudimos guardar tu progreso', 'Inténtalo nuevamente.'); }
    finally { setSaving(false); }
  };

  const currentReward = reward?.lessonId === lesson ? reward : null;
  if (currentReward) return <SafeAreaView style={styles.screen}><View style={styles.result}><Text style={styles.bigEmoji}>⭐</Text><Text style={styles.title}>{currentReward.awardedXp > 0 ? `¡Ganaste ${currentReward.awardedXp} XP!` : '¡Buen repaso!'}</Text><Text style={styles.body}>{currentReward.awardedXp > 0 ? 'Tu progreso quedó guardado.' : 'Los XP de esta aventura ya fueron obtenidos.'}</Text><KButton label="Volver a Aprender" onPress={() => router.replace('/child/learn')} /></View></SafeAreaView>;

  const selected = choice === null ? null : data.choices[choice];
  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.kicker}>ESCENA</Text><Text style={styles.title}>{data.title}</Text><View style={styles.scene}><Text style={styles.sceneText}>{data.scene}</Text></View>
    <>
      <Text style={styles.section}>¿Qué decides?</Text>{data.choices.map((option, index) => <Pressable key={option.label} onPress={() => setChoice(index)} style={[styles.choice, choice === index && styles.selected]}><Text style={styles.choiceText}>{option.label}</Text></Pressable>)}
      {selected && <View style={styles.explanation}><Text style={styles.explanationTitle}>CONSECUENCIA</Text><Text style={styles.consequence}>{selected.consequence}</Text><Text style={styles.explanationTitle}>EXPLICACIÓN</Text><Text style={styles.body}>{selected.explanation}</Text></View>}
      {selected && <KButton label={saving ? 'Guardando...' : alreadyCompleted === null ? 'Comprobando progreso...' : alreadyCompleted ? 'Finalizar repaso' : `Completar · ${data.xp} XP`} disabled={saving || alreadyCompleted === null} onPress={finish} />}
    </>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, center: { flex: 1, justifyContent: 'center', padding: spacing.md, backgroundColor: colors.background }, content: { padding: spacing.md, paddingBottom: spacing.xl, gap: 12 }, kicker: { color: colors.actionBlue, fontSize: 12, fontWeight: '900' }, title: { color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 10 }, scene: { backgroundColor: colors.navy, borderRadius: 24, padding: spacing.lg }, sceneText: { color: '#FFF', fontSize: 20, lineHeight: 29, fontWeight: '800', textAlign: 'center' }, section: { color: colors.text, fontSize: 19, fontWeight: '900', marginTop: 8 }, choice: { minHeight: 58, justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, borderRadius: 18, padding: 14 }, selected: { borderColor: colors.actionBlue, backgroundColor: '#EDF5FF' }, choiceText: { color: colors.text, fontWeight: '800', textAlign: 'center' }, explanation: { backgroundColor: '#FFF8DB', borderRadius: 20, padding: spacing.md, gap: 6 }, explanationTitle: { color: colors.orange, fontSize: 12, fontWeight: '900', marginTop: 4 }, consequence: { color: colors.text, fontSize: 18, fontWeight: '900' }, body: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: spacing.md }, item: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12 }, itemText: { color: colors.text, fontWeight: '800', textAlign: 'center', marginBottom: 8 }, row: { flexDirection: 'row', gap: 8 }, smallChoice: { flex: 1, borderWidth: 2, borderColor: colors.border, borderRadius: 14, padding: 10 }, result: { flex: 1, justifyContent: 'center', padding: spacing.lg, gap: 14 }, bigEmoji: { fontSize: 58, textAlign: 'center' },
});
