import { useState } from 'react';
import {
  Pressable,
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

const choices = [
  {
    id: 'buy-now',
    emoji: '🎮',
    title: 'Gastar 60 K ahora',
    description:
      'Compras algo que quieres hoy y sigues ahorrando después.',
    consequence: {
      kivunos: -60,
      savings: 0,
      xp: 5,
      tone: 'risk',
      message:
        'Disfrutas tu compra ahora, pero tu meta queda más lejos.',
    },
  },
  {
    id: 'save-part',
    emoji: '🐷',
    title: 'Guardar 40 K',
    description:
      'Reservas una parte para tu meta y conservas dinero disponible.',
    consequence: {
      kivunos: -40,
      savings: 40,
      xp: 15,
      tone: 'balanced',
      message:
        'Avanzas hacia tu meta y aún conservas parte de tu saldo.',
    },
  },
  {
    id: 'save-all',
    emoji: '🎯',
    title: 'Guardar los 100 K',
    description:
      'Decides priorizar completamente tu meta por ahora.',
    consequence: {
      kivunos: -100,
      savings: 100,
      xp: 10,
      tone: 'goal',
      message:
        'Tu meta avanza mucho, pero hoy te quedas sin saldo disponible.',
    },
  },
] as const;

export default function FirstDecisionScreen() {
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

  const [selectedChoice, setSelectedChoice] =
    useState<string | null>(null);

  const selectedData = choices.find(
    (choice) => choice.id === selectedChoice
  );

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
          TU PRIMERA DECISIÓN
        </Text>

        <Text style={styles.title}>
          Tienes 100 K
        </Text>

        <Text style={styles.description}>
          Estás ahorrando para {params.goalName || 'tu meta'}.
          ¿Qué decides hacer con tus Kivunos?
        </Text>

        <View style={styles.balanceCard}>
          <View>
            <Text style={styles.balanceLabel}>
              SALDO DISPONIBLE
            </Text>

            <Text style={styles.balanceValue}>
              100 K
            </Text>
          </View>

          <View style={styles.goalMini}>
            <Text style={styles.goalMiniLabel}>
              META
            </Text>

            <Text style={styles.goalMiniValue}>
              {params.goalKivunos || '0'} K
            </Text>
          </View>
        </View>

        <Text style={styles.question}>
          ¿Qué harías?
        </Text>

        <View style={styles.choices}>
          {choices.map((choice) => {
            const selected =
              choice.id === selectedChoice;

            return (
              <Pressable
                key={choice.id}
                onPress={() =>
                  setSelectedChoice(choice.id)
                }
                style={({ pressed }) => [
                  styles.choiceCard,
                  selected && styles.choiceSelected,
                  pressed && styles.choicePressed,
                ]}
              >
                <View style={styles.choiceIcon}>
                  <Text style={styles.choiceEmoji}>
                    {choice.emoji}
                  </Text>
                </View>

                <View style={styles.choiceContent}>
                  <Text style={styles.choiceTitle}>
                    {choice.title}
                  </Text>

                  <Text style={styles.choiceDescription}>
                    {choice.description}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radio,
                    selected && styles.radioSelected,
                  ]}
                >
                  {selected && (
                    <View style={styles.radioDot} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>
            💭
          </Text>

          <Text style={styles.tipText}>
            No busques la “respuesta correcta”.
            Elige lo que tú harías y mira qué ocurre.
          </Text>
        </View>

        <KButton
          label="Ver qué ocurre →"
          disabled={!selectedChoice}
          style={[
            !selectedChoice
              ? styles.disabledButton
              : undefined,
            styles.continueButton,
          ]}
          onPress={() => {
            if (!selectedData) return;

            router.push({
              pathname: '/onboarding/first-consequence',
              params: {
                ...params,
                choiceId: selectedData.id,
                choiceTitle: selectedData.title,
                choiceEmoji: selectedData.emoji,
                kivunosDelta:
                  String(selectedData.consequence.kivunos),
                savingsDelta:
                  String(selectedData.consequence.savings),
                xpDelta:
                  String(selectedData.consequence.xp),
                consequenceMessage:
                  selectedData.consequence.message,
                consequenceTone:
                  selectedData.consequence.tone,
              },
            });
          }}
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

  balanceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 24,
    padding: spacing.md,
  },

  balanceLabel: {
    color: '#BFD3FF',
    fontSize: 12,
    fontWeight: '900',
  },

  balanceValue: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 4,
  },

  goalMini: {
    backgroundColor: '#FFFFFF18',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },

  goalMiniLabel: {
    color: '#BFD3FF',
    fontSize: 11,
    fontWeight: '900',
  },

  goalMiniValue: {
    color: colors.yellow,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 3,
  },

  question: {
    color: colors.text,
    fontSize: typography.h3,
    fontWeight: '900',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  choices: {
    gap: 12,
  },

  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 22,
    padding: spacing.sm,
  },

  choiceSelected: {
    borderColor: colors.actionBlue,
    backgroundColor: '#EDF5FF',
  },

  choicePressed: {
    transform: [{ scale: 0.985 }],
  },

  choiceIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#F2F6FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  choiceEmoji: {
    fontSize: 27,
  },

  choiceContent: {
    flex: 1,
    marginLeft: 12,
  },

  choiceTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  choiceDescription: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },

  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  radioSelected: {
    borderColor: colors.actionBlue,
  },

  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.actionBlue,
  },

  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF8DB',
    borderRadius: 18,
    padding: spacing.sm,
    marginTop: spacing.md,
  },

  tipIcon: {
    fontSize: 21,
    marginRight: 10,
  },

  tipText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },

  continueButton: {
    marginTop: spacing.lg,
  },

  disabledButton: {
    opacity: 0.45,
  },
});
