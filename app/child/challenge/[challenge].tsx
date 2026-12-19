import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { KButton } from '@/components/ui/KButton';
import { challengeCatalog } from '@/lib/challenges';
import { completeChallenge, completeDailyChallenge } from '@/lib/progress';
import { getLocalDateString } from '@/lib/streak';
import { loadChildState } from '@/lib/storage';
import { colors, spacing } from '@/theme/tokens';

const observedTypes = ['Una necesidad', 'Un deseo', 'Una meta', 'No estoy seguro'];
const delayedEffects = ['Nada importante', 'Habría que comprarlo después', 'Podría causar un problema', 'No estoy seguro'];
const pauseThoughts = ['Lo necesito ahora', 'Puedo esperar', 'Quiero comparar opciones', 'Todavía no lo sé'];
const exampleItems = [
  { emoji: '🍎', label: 'Comida' },
  { emoji: '👟', label: 'Zapatillas' },
  { emoji: '🎮', label: 'Videojuego' },
  { emoji: '💊', label: 'Medicamento' },
  { emoji: '🎧', label: 'Audífonos' },
  { emoji: '📚', label: 'Útiles escolares' },
];

type Reward = { challengeId: string; isNew: boolean; awardedXp: number } | null;

function getObservationReflection(type: string | null, effect: string | null) {
  if (effect === 'Podría causar un problema') {
    return 'Parece que esa compra era importante en ese momento. Algunas compras pueden esperar y otras ayudan a resolver una necesidad hoy.';
  }
  if (effect === 'Habría que comprarlo después') {
    return 'Esa compra podía esperar, pero seguiría siendo necesaria más adelante. Elegir cuándo comprar también es una decisión de dinero.';
  }
  if (effect === 'Nada importante') {
    return 'Esa compra quizá podía esperar. Cada vez que usamos dinero para una cosa, dejamos de poder usarlo para otra.';
  }
  if (type === 'No estoy seguro' || effect === 'No estoy seguro') {
    return 'No siempre es fácil saber por qué se hace una compra. Observar qué pasaría si esperamos nos ayuda a entender mejor la decisión.';
  }
  return 'Muy bien. Algunas compras pueden esperar y otras son necesarias en ese momento. Cada decisión cambia lo que podemos hacer con ese dinero.';
}

function getNeedWantReflection(need: string | null, want: string | null) {
  const needMessages: Record<string, string> = {
    Comida: 'La comida suele ser una necesidad porque nos ayuda a vivir y crecer.',
    Zapatillas: 'Las zapatillas pueden ser una necesidad si las anteriores ya no sirven.',
    Videojuego: 'Un videojuego normalmente es un deseo, aunque elegiste observarlo como necesidad en esta situación.',
    Medicamento: 'Un medicamento suele ser una necesidad cuando alguien lo necesita para cuidar su salud.',
    Audífonos: 'Los audífonos suelen ser un deseo, pero podrían ser necesarios en alguna situación especial.',
    'Útiles escolares': 'Los útiles escolares suelen ser una necesidad para aprender y hacer las tareas.',
  };
  const wantMessages: Record<string, string> = {
    Comida: 'Una comida especial también puede ser un deseo si ya tenemos lo necesario para alimentarnos.',
    Zapatillas: 'Otro par de zapatillas puede ser un deseo si las que tenemos todavía sirven.',
    Videojuego: 'Un videojuego normalmente es un deseo: puede divertirnos, pero generalmente podemos esperar.',
    Medicamento: 'Un medicamento no suele ser un deseo cuando se necesita para cuidar la salud.',
    Audífonos: 'Unos audífonos normalmente pueden ser un deseo si no son indispensables.',
    'Útiles escolares': 'Algunos útiles extra pueden ser un deseo si ya contamos con lo necesario.',
  };
  const needLabel = Object.keys(needMessages).find((label) => need?.endsWith(label));
  const wantLabel = Object.keys(wantMessages).find((label) => want?.endsWith(label));

  return `${needLabel ? needMessages[needLabel] : ''} ${wantLabel ? wantMessages[wantLabel] : ''} La situación importa: una misma cosa puede ser necesidad o deseo en momentos distintos.`.trim();
}

export default function ChallengeScreen() {
  const { challenge, daily } = useLocalSearchParams<{ challenge: string; daily?: string }>();
  const challengeId = Array.isArray(challenge) ? challenge[0] : challenge;
  const isDaily = daily === 'true';
  const item = challengeCatalog.find((entry) => entry.id === challengeId);
  const [step, setStep] = useState(1);
  const [firstAnswer, setFirstAnswer] = useState<string | null>(null);
  const [secondAnswer, setSecondAnswer] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reward, setReward] = useState<Reward>(null);
  const [alreadyCompleted, setAlreadyCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    setStep(1);
    setFirstAnswer(null);
    setSecondAnswer(null);
    setReward(null);
    setAlreadyCompleted(null);
    loadChildState().then((child) => {
      if (active) {
        setAlreadyCompleted(Boolean(
          isDaily
            ? child?.dailyChallengeCompletions?.some(
                (completion) => completion.date === getLocalDateString()
              )
            : challengeId && child?.completedChallenges.includes(challengeId)
        ));
      }
    });
    return () => { active = false; };
  }, [challengeId, isDaily]);

  if (!item) return <SafeAreaView style={styles.result}><Text style={styles.title}>Desafío no encontrado</Text><KButton label="Volver" onPress={() => router.replace('/child/challenges')} /></SafeAreaView>;

  const isObserve = item.id === 'challenge-observe-decision';
  const isNeedWant = item.id === 'challenge-need-vs-want';
  const instruction = item.instruction;
  const reflection = isObserve
    ? getObservationReflection(firstAnswer, secondAnswer)
    : isNeedWant
      ? getNeedWantReflection(firstAnswer, secondAnswer)
      : item.explanation;

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const result = isDaily
        ? await completeDailyChallenge(item.id)
        : await completeChallenge(item.id);
      setAlreadyCompleted(true);
      setReward({ challengeId: item.id, isNew: result.isNew, awardedXp: result.awardedXp });
    } catch (error) {
      console.error('Error completando reto:', error);
      Alert.alert('No pudimos guardar tu progreso', 'Inténtalo nuevamente.');
    } finally { setSaving(false); }
  };

  const currentReward = reward?.challengeId === challengeId ? reward : null;
  if (currentReward) return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.result}>
    <Text style={styles.emoji}>⚡</Text><Text style={styles.title}>{currentReward.awardedXp > 0 ? `¡Ganaste ${currentReward.awardedXp} XP!` : '¡Buen repaso!'}</Text>
    <View style={styles.learningCard}><Text style={styles.learningTitle}>Lo que descubriste</Text><Text style={styles.body}>{reflection}</Text></View>
    <Text style={styles.rewardText}>{currentReward.awardedXp > 0 ? 'Tu progreso quedó guardado.' : isDaily ? 'Los XP del desafío diario de hoy ya fueron obtenidos.' : 'Los XP de este desafío ya fueron obtenidos.'}</Text>
    <KButton label="Volver a Desafíos" onPress={() => router.replace('/child/challenges')} />
  </ScrollView></SafeAreaView>;

  const Option = ({ value, selected, disabled, onPress }: { value: string; selected: boolean; disabled?: boolean; onPress: () => void }) => (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.choice, selected && styles.selected, disabled && styles.disabled]}>
      <Text style={styles.choiceText}>{value}</Text>
    </Pressable>
  );

  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content}>
    <Text style={styles.kicker}>DESAFÍO KIVUNO</Text><Text style={styles.title}>{item.title}</Text>
    <Text style={styles.step}>Paso {step} de 3</Text>
    {alreadyCompleted === true && <View style={styles.completedBanner}><Text style={styles.completedText}>{isDaily ? 'Desafío diario completado hoy · puedes repetirlo para practicar' : 'Ya completaste este desafío · puedes repetirlo para practicar'}</Text></View>}

    {step === 1 && <>
      <View style={styles.scene}><Text style={styles.sceneLabel}>QUÉ TIENES QUE HACER</Text><Text style={styles.sceneText}>{instruction}</Text></View>
      <Text style={styles.prompt}>{item.firstPrompt}</Text>{item.firstOptions.map((value) => <Option key={value} value={value} selected={firstAnswer === value} onPress={() => setFirstAnswer(value)} />)}
      <KButton label="Continuar" disabled={!firstAnswer} style={!firstAnswer ? styles.disabled : undefined} onPress={() => setStep(2)} />
    </>}

    {step === 2 && <>
      <View style={styles.answerCard}><Text style={styles.answerLabel}>TU RESPUESTA DEL PASO 1</Text><Text style={styles.answerText}>{firstAnswer}</Text></View>
      <Text style={styles.prompt}>{item.secondPrompt}</Text>{item.secondOptions.map((value) => <Option key={value} value={value} selected={secondAnswer === value} disabled={item.distinctAnswers && firstAnswer === value} onPress={() => setSecondAnswer(value)} />)}
      {item.distinctAnswers && <Text style={styles.hint}>Las dos respuestas deben ser elementos distintos.</Text>}
      <KButton label="Ver lo que aprendí" disabled={!secondAnswer} style={!secondAnswer ? styles.disabled : undefined} onPress={() => setStep(3)} />
    </>}

    {step === 3 && <>
      <View style={styles.answerCard}><Text style={styles.answerLabel}>LO QUE RESPONDISTE</Text><Text style={styles.answerText}>{firstAnswer}</Text><Text style={styles.answerText}>{secondAnswer}</Text></View>
      <View style={styles.learningCard}><Text style={styles.learningTitle}>Lo que aprendiste</Text><Text style={styles.body}>{reflection}</Text></View>
      <KButton label={saving ? 'Guardando...' : alreadyCompleted === null ? 'Comprobando progreso...' : alreadyCompleted ? 'Finalizar repaso' : `Completar desafío · ${item.xp} XP`} disabled={saving || alreadyCompleted === null} onPress={finish} />
    </>}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: spacing.md, paddingBottom: spacing.xl, gap: 12 }, kicker: { color: colors.orange, fontSize: 12, fontWeight: '900', textAlign: 'center' }, title: { color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center' }, step: { color: colors.actionBlue, fontSize: 14, fontWeight: '900', textAlign: 'center', marginBottom: 4 }, scene: { backgroundColor: colors.navy, borderRadius: 24, padding: spacing.lg }, sceneLabel: { color: colors.yellow, fontSize: 12, fontWeight: '900', marginBottom: 8 }, sceneText: { color: '#FFF', fontSize: 17, lineHeight: 25, fontWeight: '700' }, prompt: { color: colors.text, fontSize: 20, lineHeight: 27, fontWeight: '900', marginTop: 4 }, choice: { minHeight: 54, justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, borderRadius: 18, padding: 12 }, selected: { borderColor: colors.actionBlue, backgroundColor: '#EDF5FF' }, disabled: { opacity: 0.42 }, choiceText: { color: colors.text, fontWeight: '800', textAlign: 'center' }, examples: { color: colors.text, fontSize: 16, lineHeight: 34, textAlign: 'center', backgroundColor: colors.surface, borderRadius: 18, padding: 12 }, hint: { color: colors.textMuted, fontSize: 12, textAlign: 'center' }, answerCard: { backgroundColor: '#EEF5FF', borderRadius: 18, padding: spacing.md, gap: 5 }, answerLabel: { color: colors.actionBlue, fontSize: 11, fontWeight: '900' }, answerText: { color: colors.text, fontSize: 15, fontWeight: '800' }, learningCard: { backgroundColor: '#FFF8DB', borderRadius: 20, padding: spacing.md }, learningTitle: { color: colors.orange, fontSize: 18, fontWeight: '900', textAlign: 'center', marginBottom: 8 }, body: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center' }, completedBanner: { backgroundColor: '#EFFAF5', borderRadius: 16, padding: 12 }, completedText: { color: colors.green, fontSize: 13, fontWeight: '900', textAlign: 'center' }, result: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: 16, backgroundColor: colors.background }, emoji: { fontSize: 58, textAlign: 'center' }, rewardText: { color: colors.green, fontSize: 18, lineHeight: 25, fontWeight: '900', textAlign: 'center' },
});
