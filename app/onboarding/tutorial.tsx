import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  router,
  useLocalSearchParams,
} from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { KButton } from '@/components/ui/KButton';
import { colors, spacing, typography } from '@/theme/tokens';

const tutorialSteps = [
  {
    emoji: '🧠',
    title: '1. Decide',
    description:
      'KIVUNO te mostrará situaciones y tú elegirás qué harías.',
  },
  {
    emoji: '🔎',
    title: '2. Mira qué ocurre',
    description:
      'Cada decisión puede cambiar tu saldo, ahorro, progreso o reputación.',
  },
  {
    emoji: '⭐',
    title: '3. Gana XP',
    description:
      'Aprender y completar desafíos te ayuda a avanzar de nivel.',
  },
  {
    emoji: '🚀',
    title: '4. Aprende y sigue',
    description:
      'No se trata de acertar siempre. Se trata de entender las consecuencias.',
  },
];

export default function TutorialScreen() {
  const insets = useSafeAreaInsets();

  const params = useLocalSearchParams<{
    alias: string;
    age: string;
    level: string;
    avatar: string;
    goal: string;
    goalName: string;
    goalPrice: string;
    goalKivunos: string;
  }>();

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>
          ASÍ FUNCIONA KIVUNO
        </Text>

        <Text style={styles.title}>
          Tu aventura está por comenzar
        </Text>

        <Text style={styles.description}>
          Solo necesitas tomar decisiones,
          mirar qué ocurre y aprender de cada paso.
        </Text>

        <View style={styles.stepsContainer}>
          {tutorialSteps.map((step) => (
            <View key={step.title} style={styles.stepCard}>
              <View style={styles.iconCircle}>
                <Text style={styles.icon}>
                  {step.emoji}
                </Text>
              </View>

              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>
                  {step.title}
                </Text>

                <Text style={styles.stepDescription}>
                  {step.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.goalCard}>
          <Text style={styles.goalKicker}>
            TU PRIMERA META
          </Text>

          <Text style={styles.goalName}>
            {params.goalName}
          </Text>

          <Text style={styles.goalValue}>
            Objetivo: {params.goalKivunos} K
          </Text>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>
            💡
          </Text>

          <Text style={styles.tipText}>
            En KIVUNO no existen respuestas perfectas.
            Lo importante es descubrir qué consecuencias
            tiene cada decisión.
          </Text>
        </View>

        <KButton
          label="Comenzar mi primera decisión →"
          style={styles.continueButton}
          onPress={() =>
            router.push({
              pathname: '/onboarding/first-decision',
              params,
            })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },

  kicker: {
    color: colors.actionBlue,
    fontSize: typography.caption,
    fontWeight: '900',
    textAlign: 'center',
  },

  title: {
    color: colors.text,
    fontSize: typography.h1,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: spacing.sm,
  },

  description: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },

  stepsContainer: {
    gap: 14,
  },

  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: spacing.sm,
  },

  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EEF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: {
    fontSize: 28,
  },

  stepContent: {
    flex: 1,
    marginLeft: 14,
  },

  stepTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },

  stepDescription: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 3,
  },

  goalCard: {
    backgroundColor: '#FFF8DB',
    borderRadius: 20,
    padding: spacing.md,
    marginTop: spacing.lg,
  },

  goalKicker: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: '900',
  },

  goalName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 5,
  },

  goalValue: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },

  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFFAF5',
    borderRadius: 18,
    padding: spacing.sm,
    marginTop: spacing.md,
  },

  tipEmoji: {
    fontSize: 22,
    marginRight: 10,
  },

  tipText: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },

  continueButton: {
    marginTop: spacing.lg,
  },
});
