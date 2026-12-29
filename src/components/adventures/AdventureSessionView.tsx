import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { KButton } from '@/components/ui/KButton';
import { KCard } from '@/components/ui/KCard';
import {
  continueAdventureSession,
  getAdventureSessionSummary,
  shouldShowAdventureSummary,
  submitAdventureAnswer,
  type AdventureSession,
  type SubmitOutcome,
} from '@/lib/adventures/finite-session';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type Props = {
  session: AdventureSession;
  learning: string;
  simulationNotice?: string;
  awardedXp?: number;
  onSessionChange: (session: AdventureSession) => void;
  onAnswerChecked?: (outcome: Extract<SubmitOutcome, { accepted: true }>) => void;
  onSessionCompleted?: (session: AdventureSession) => void;
  onReinforcementRequested?: () => void;
  onExit?: () => void;
};

function MoneyGroups({ amount }: { amount: number }) {
  if (amount === 0) return <Text style={styles.coinGroupEmpty}>Ninguna moneda</Text>;

  const groupsOfTen = Math.floor(amount / 10);
  const remaining = amount % 10;
  return (
    <View style={styles.coinGroups}>
      {groupsOfTen > 0 ? (
        <Text style={styles.coinGroup}>🟡 {groupsOfTen} grupo{groupsOfTen === 1 ? '' : 's'} de 10 K</Text>
      ) : null}
      {remaining > 0 ? (
        <Text style={styles.coinGroup}>🟡 {remaining} K</Text>
      ) : null}
    </View>
  );
}

function FeedbackExplanation({ exercise, response }: {
  exercise: AdventureSession['exercises'][number];
  response: AdventureSession['responses'][number];
}) {
  const correctChange = exercise.payment - exercise.price;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.feedback, response.correct ? styles.correctFeedback : styles.incorrectFeedback]}
    >
      <Text style={styles.feedbackIcon}>{response.correct ? '✓' : 'i'}</Text>
      <View style={styles.feedbackContent}>
        <Text style={styles.feedbackText}>{response.correct ? '¡Bien pensado!' : 'Gracias por intentarlo. Veamos las cantidades juntos.'}</Text>
        <View style={styles.answerCompare}>
          <Text style={styles.answerCompareText}>Tu respuesta: {response.answer} K</Text>
          <Text style={styles.answerCompareText}>Vuelto correcto: {correctChange} K</Text>
        </View>
        <Text style={styles.explanationTitle}>Miremos las monedas</Text>
        <View style={styles.moneyStep}>
          <Text style={styles.moneyStepLabel}>Entregaste</Text>
          <MoneyGroups amount={exercise.payment} />
        </View>
        <Text style={styles.moneyOperator}>−</Text>
        <View style={styles.moneyStep}>
          <Text style={styles.moneyStepLabel}>La compra costó</Text>
          <MoneyGroups amount={exercise.price} />
        </View>
        <Text style={styles.moneyOperator}>=</Text>
        <View style={styles.moneyStep}>
          <Text style={styles.moneyStepLabel}>Te devolvieron</Text>
          <MoneyGroups amount={correctChange} />
        </View>
        <Text style={styles.feedbackText}>{response.feedback}</Text>
      </View>
    </View>
  );
}

export function AdventureSessionView({
  session,
  learning,
  simulationNotice,
  awardedXp,
  onSessionChange,
  onAnswerChecked,
  onSessionCompleted,
  onReinforcementRequested,
  onExit,
}: Props) {
  const currentResponse = session.responses[session.currentIndex];
  const currentExercise = session.exercises[session.currentIndex];
  const [answer, setAnswer] = useState(() => currentResponse ? String(currentResponse.answer) : '');
  const [reinforcementRequested, setReinforcementRequested] = useState(false);
  const [summaryRequested, setSummaryRequested] = useState(false);
  const [reviewExerciseIndex, setReviewExerciseIndex] = useState<number | null>(null);
  const submittingRef = useRef(false);
  const exerciseScrollRef = useRef<ScrollView>(null);
  const summaryScrollRef = useRef<ScrollView>(null);
  const reviewScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setAnswer(currentResponse ? String(currentResponse.answer) : '');
    submittingRef.current = false;
  }, [currentResponse, session.currentIndex, session.seed]);

  useEffect(() => {
    setReinforcementRequested(false);
    setSummaryRequested(false);
    setReviewExerciseIndex(null);
  }, [session.seed]);

  useEffect(() => {
    const activeScrollRef = shouldShowAdventureSummary(session, summaryRequested)
      ? reviewExerciseIndex === null ? summaryScrollRef : reviewScrollRef
      : exerciseScrollRef;
    activeScrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [reviewExerciseIndex, session.currentIndex, session.seed, summaryRequested]);

  const answerIsValid = /^\d+$/.test(answer.trim()) && Number.isSafeInteger(Number(answer.trim()));
  const answered = Boolean(currentResponse);
  const summary = useMemo(() => getAdventureSessionSummary(session), [session]);
  const progressPercent = `${((session.currentIndex + 1) / session.totalExercises) * 100}%` as `${number}%`;

  const checkAnswer = () => {
    if (!answerIsValid || answered || submittingRef.current) return;
    submittingRef.current = true;
    const outcome = submitAdventureAnswer(session, answer);
    if (!outcome.accepted) {
      submittingRef.current = false;
      return;
    }
    onSessionChange(outcome.session);
    onAnswerChecked?.(outcome);
    if (outcome.session.status === 'completed') onSessionCompleted?.(outcome.session);
  };

  const nextExercise = () => {
    if (!answered || session.status === 'completed') return;
    const nextSession = continueAdventureSession(session);
    if (nextSession === session) return;
    setAnswer('');
    onSessionChange(nextSession);
  };

  if (shouldShowAdventureSummary(session, summaryRequested)) {
    if (reviewExerciseIndex !== null) {
      const exercise = session.exercises[reviewExerciseIndex];
      const response = exercise
        ? session.responses.find((item) => item.exerciseId === exercise.id)
        : undefined;
      if (exercise && response && !response.correct) {
        return (
          <ScrollView ref={reviewScrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <KCard style={styles.exerciseCard}>
              <Text style={styles.eyebrow}>REVISIÓN OPCIONAL · EJERCICIO {reviewExerciseIndex + 1}</Text>
              <Text style={styles.context}>{exercise.context}</Text>
              <FeedbackExplanation exercise={exercise} response={response} />
            </KCard>
            <KButton label="Volver a mis resultados" variant="secondary" onPress={() => setReviewExerciseIndex(null)} />
          </ScrollView>
        );
      }
    }
    return (
      <ScrollView
        ref={summaryScrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <KCard accessibilityLabel="Resumen de la sesión" style={styles.summaryCard}>
          <Text style={styles.eyebrow}>SESIÓN COMPLETADA</Text>
          <Text style={styles.title}>¡Terminaste los 5 ejercicios!</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, styles.correctText]}>{summary.correctCount}</Text>
              <Text style={styles.summaryLabel}>Aciertos</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryNumber, styles.incorrectText]}>{summary.incorrectCount}</Text>
              <Text style={styles.summaryLabel}>Errores</Text>
            </View>
          </View>
          <View style={styles.learningBox}>
            <Text style={styles.learningTitle}>Lo que aprendiste</Text>
            <Text style={styles.learningText}>{learning}</Text>
          </View>
          {awardedXp !== undefined ? (
            <View style={styles.rewardBox}>
              <Text style={styles.rewardText}>{awardedXp > 0 ? `¡Ganaste ${awardedXp} XP!` : 'Esta práctica otorgó 0 XP.'}</Text>
            </View>
          ) : null}
        </KCard>

        {summary.incorrectCount > 0 ? (
          <View style={styles.reviewList}>
            <Text style={styles.reviewTitle}>Si quieres, puedes revisar tus errores:</Text>
            {session.responses.map((response, index) => response.correct ? null : (
              <KButton
                key={response.exerciseId}
                label={`Revisar ejercicio ${index + 1}`}
                variant="secondary"
                onPress={() => setReviewExerciseIndex(index)}
              />
            ))}
          </View>
        ) : null}

        {onReinforcementRequested && !reinforcementRequested ? (
          <View style={styles.reinforcement}>
            <Text style={styles.reinforcementText}>¿Quieres practicar un poco más? Es opcional.</Text>
            <KButton
              label="Hacer refuerzo opcional"
              onPress={() => {
                setReinforcementRequested(true);
                onReinforcementRequested();
              }}
            />
          </View>
        ) : null}
        {onExit ? <KButton label="Volver a Aprender" variant="secondary" onPress={onExit} /> : null}
      </ScrollView>
    );
  }

  if (!currentExercise) return null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <ScrollView
        ref={exerciseScrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            Ejercicio {session.currentIndex + 1} de {session.totalExercises}
          </Text>
          <Text style={styles.progressCount}>{session.currentIndex + 1}/5</Text>
        </View>
        <View
          accessibilityLabel={`Progreso: ejercicio ${session.currentIndex + 1} de ${session.totalExercises}`}
          accessibilityRole="progressbar"
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: progressPercent }]} />
        </View>
        {simulationNotice ? <Text style={styles.simulationNotice}>{simulationNotice}</Text> : null}

        <KCard style={styles.exerciseCard}>
          <Text style={styles.context}>{currentExercise.context}</Text>
          <View style={styles.factsGrid}>
            <View style={styles.factCard}>
              <Text style={styles.factIcon}>👛</Text>
              <Text style={styles.factLabel}>Tienes</Text>
              <Text style={styles.factValue}>{currentExercise.availableMoney} K</Text>
            </View>
            <View style={styles.factCard}>
              <Text style={styles.factIcon}>🏷️</Text>
              <Text style={styles.factLabel}>Cuesta</Text>
              <Text style={styles.factValue}>{currentExercise.price} K</Text>
            </View>
            <View style={styles.factCard}>
              <Text style={styles.factIcon}>🤲</Text>
              <Text style={styles.factLabel}>Pagas</Text>
              <Text style={styles.factValue}>{currentExercise.payment} K</Text>
            </View>
          </View>
          <Text style={styles.prompt}>¿Cuánto vuelto debe darte el vendedor?</Text>
          {currentExercise.supportHint ? (
            <Text style={styles.hint}>💡 {currentExercise.supportHint}</Text>
          ) : null}

          <Text style={styles.inputLabel}>Tu respuesta</Text>
          <View style={[styles.inputRow, answered && styles.inputAnswered]}>
            <TextInput
              accessibilityLabel="Respuesta en Kivunos"
              editable={!answered}
              keyboardType="number-pad"
              maxLength={9}
              onChangeText={setAnswer}
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              returnKeyType="done"
              style={styles.input}
              value={answer}
            />
            <Text style={styles.unit}>K</Text>
          </View>

          {!answered ? (
            <KButton
              label="Comprobar respuesta"
              disabled={!answerIsValid}
              onPress={checkAnswer}
              style={!answerIsValid ? styles.disabledButton : undefined}
            />
          ) : null}

          {currentResponse ? <FeedbackExplanation exercise={currentExercise} response={currentResponse} /> : null}
        </KCard>

        {answered && session.status === 'completed' ? (
          <KButton label="Ver mis resultados" onPress={() => setSummaryRequested(true)} />
        ) : answered ? (
          <KButton label="Siguiente ejercicio" onPress={nextExercise} />
        ) : null}
        {onExit ? <KButton label="Salir a Aprender" variant="secondary" onPress={onExit} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressText: { color: colors.text, fontSize: typography.body, fontWeight: '800' },
  progressCount: { color: colors.actionBlue, fontSize: typography.caption, fontWeight: '900' },
  progressTrack: { height: 10, overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.border },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.actionBlue },
  simulationNotice: { color: colors.textMuted, fontSize: typography.caption, lineHeight: 20, textAlign: 'center' },
  exerciseCard: { gap: spacing.sm },
  context: { color: colors.textMuted, fontSize: typography.body, lineHeight: 24 },
  prompt: { color: colors.text, fontSize: typography.h3, fontWeight: '900' },
  factsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  factCard: { width: '48%', minHeight: 96, justifyContent: 'center', borderRadius: radius.button, backgroundColor: colors.background, padding: spacing.xs },
  factIcon: { fontSize: typography.h3 },
  factLabel: { color: colors.textMuted, fontSize: 12, lineHeight: 16, fontWeight: '800', marginTop: 3 },
  factValue: { color: colors.navy, fontSize: typography.body, lineHeight: 22, fontWeight: '900', marginTop: 2 },
  hint: { color: colors.navy, fontSize: typography.caption, lineHeight: 20, backgroundColor: '#EEF5FF', borderRadius: radius.button, padding: spacing.sm },
  inputLabel: { color: colors.text, fontSize: typography.caption, fontWeight: '800' },
  inputRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: colors.actionBlue, borderRadius: radius.button, backgroundColor: colors.surface, paddingHorizontal: spacing.sm },
  inputAnswered: { borderColor: colors.border, backgroundColor: colors.background },
  input: { flex: 1, color: colors.text, fontSize: typography.h2, fontWeight: '900', paddingVertical: spacing.xs },
  unit: { color: colors.textMuted, fontSize: typography.body, fontWeight: '900' },
  disabledButton: { opacity: 0.45 },
  feedback: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs, borderRadius: radius.button, padding: spacing.sm },
  correctFeedback: { backgroundColor: '#EAF8F1' },
  incorrectFeedback: { backgroundColor: '#FFF1E8' },
  feedbackIcon: { width: 24, color: colors.navy, fontSize: typography.body, fontWeight: '900', textAlign: 'center' },
  feedbackText: { flex: 1, color: colors.text, fontSize: typography.caption, lineHeight: 20, fontWeight: '700' },
  feedbackContent: { flex: 1, gap: spacing.xs },
  answerCompare: { gap: 4, borderRadius: radius.button, backgroundColor: colors.surface, padding: spacing.xs },
  answerCompareText: { color: colors.text, fontSize: typography.caption, lineHeight: 19, fontWeight: '800' },
  explanationTitle: { color: colors.navy, fontSize: typography.caption, fontWeight: '900', marginTop: spacing.xs },
  moneyStep: { borderRadius: radius.button, backgroundColor: colors.surface, padding: spacing.xs },
  moneyStepLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', marginBottom: 3 },
  coinGroups: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  coinGroup: { color: colors.navy, backgroundColor: '#FFF8DB', borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 5, fontSize: 12, fontWeight: '900' },
  coinGroupEmpty: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  moneyOperator: { color: colors.navy, fontSize: typography.body, fontWeight: '900', textAlign: 'center', lineHeight: 18 },
  summaryCard: { gap: spacing.md },
  eyebrow: { color: colors.green, fontSize: typography.caption, fontWeight: '900', textAlign: 'center' },
  title: { color: colors.text, fontSize: typography.h2, fontWeight: '900', textAlign: 'center' },
  summaryRow: { flexDirection: 'row', gap: spacing.sm },
  summaryItem: { flex: 1, alignItems: 'center', borderRadius: radius.card, backgroundColor: colors.background, padding: spacing.sm },
  summaryNumber: { fontSize: typography.h1, fontWeight: '900' },
  correctText: { color: colors.green },
  incorrectText: { color: colors.orange },
  summaryLabel: { color: colors.textMuted, fontSize: typography.caption, fontWeight: '800' },
  learningBox: { borderRadius: radius.button, backgroundColor: '#EEF5FF', padding: spacing.sm },
  learningTitle: { color: colors.navy, fontSize: typography.body, fontWeight: '900' },
  learningText: { color: colors.text, fontSize: typography.caption, lineHeight: 20, marginTop: spacing.xs },
  rewardBox: { borderRadius: radius.card, backgroundColor: colors.background, padding: spacing.sm },
  rewardText: { color: colors.actionBlue, fontSize: typography.body, fontWeight: '900', textAlign: 'center' },
  reinforcement: { gap: spacing.sm },
  reinforcementText: { color: colors.textMuted, fontSize: typography.caption, lineHeight: 20, textAlign: 'center' },
  reviewList: { gap: spacing.xs },
  reviewTitle: { color: colors.text, fontSize: typography.caption, lineHeight: 20, fontWeight: '800', textAlign: 'center' },
});
