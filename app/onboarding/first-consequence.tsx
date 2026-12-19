import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useState } from 'react';

import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { KButton } from '@/components/ui/KButton';

import {
  colors,
  spacing,
  typography,
} from '@/theme/tokens';

import {
  KivunoChildState,
  loadChildState,
  saveChildState,
} from '@/lib/storage';
import { registerActivity } from '@/lib/streak';

export default function FirstConsequenceScreen() {
  const [saving, setSaving] = useState(false);
  const insets =
    useSafeAreaInsets();

  const params =
    useLocalSearchParams<{
      alias: string;
      age: string;
      level: string;
      avatar: string;

      goal: string;
      goalName: string;
      goalPrice: string;
      goalKivunos: string;

      choiceId: string;
      choiceTitle: string;
      choiceEmoji: string;

      kivunosDelta: string;
      savingsDelta: string;
      xpDelta: string;

      consequenceMessage: string;
      consequenceTone: string;
    }>();

  const initialBalance = 100;

  const kivunosDelta =
    Number(
      params.kivunosDelta
    ) || 0;

  const savingsDelta =
    Number(
      params.savingsDelta
    ) || 0;

  const xpDelta =
    Number(
      params.xpDelta
    ) || 0;

  /**
   * Dinero disponible después
   * de la decisión.
   */
  const newBalance =
    Math.max(
      0,
      initialBalance +
        kivunosDelta
    );

  /**
   * Dinero total ahorrado.
   *
   * Todavía NO se ha comprado
   * ni completado la meta.
   */
  const totalSavings =
    Math.max(
      0,
      savingsDelta
    );

  const goalAmount =
    Number(
      params.goalKivunos
    ) || 0;

  /**
   * Parte del ahorro que ya
   * podría cubrir la meta.
   */
  const reservedForGoal =
    goalAmount > 0
      ? Math.min(
          totalSavings,
          goalAmount
        )
      : 0;

  /**
   * Parte del MISMO ahorro
   * que no está comprometida
   * con la meta.
   */
  const freeSavings =
    Math.max(
      0,
      totalSavings -
        reservedForGoal
    );

  const goalProgress =
    goalAmount > 0
      ? Math.min(
          100,
          Math.round(
            (
              reservedForGoal /
              goalAmount
            ) * 100
          )
        )
      : 0;

  const goalReady =
    goalAmount > 0 &&
    reservedForGoal >=
      goalAmount;

  const handleGoHome =
    async () => {
      if (saving) return;

      setSaving(true);

      try {
        const savedState = await loadChildState();
        if (savedState?.onboardingCompleted) {
          router.dismissAll();
          router.replace('/child/home');
          return;
        }

        const initialState: KivunoChildState = {
        alias:
          params.alias,

        age:
          Number(params.age),

        level:
          params.level ===
          'estratega'
            ? 'estratega'
            : params.level ===
                'creador'
              ? 'creador'
              : 'explorador',

        avatar:
          params.avatar,

        goal:
          params.goal,

        goalName:
          params.goalName,

        goalPrice:
          Number(
            params.goalPrice
          ) || 0,

        goalKivunos:
          goalAmount,

        /**
         * Importante:
         * reunir el dinero NO
         * significa que ya compró
         * la meta.
         */
        goalCompleted: false,

        xp:
          xpDelta,

        currentStreak: 0,

        bestStreak: 0,

        lastActivityDate: '',

        completedLessons: [],

        completedChallenges: [],

        kivunos:
          newBalance,

        savings:
          totalSavings,

        onboardingCompleted:
          true,
        };

        await saveChildState({
          ...initialState,
          ...registerActivity(initialState),
        });

        router.dismissAll();
        router.replace('/child/home');
      } catch (error) {
        console.error(
          'Error completando onboarding KIVUNO:',
          error
        );
        Alert.alert(
          'No pudimos guardar tu progreso',
          'Inténtalo nuevamente antes de continuar.'
        );
        setSaving(false);
      }
    };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom:
              insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={
          false
        }
      >
        <Text
          style={styles.kicker}
        >
          MIRA QUÉ OCURRIÓ
        </Text>

        <Text
          style={styles.title}
        >
          Tu decisión tuvo
          consecuencias
        </Text>

        <View
          style={styles.choiceCard}
        >
          <Text
            style={
              styles.choiceEmoji
            }
          >
            {params.choiceEmoji}
          </Text>

          <View
            style={
              styles.choiceContent
            }
          >
            <Text
              style={
                styles.choiceLabel
              }
            >
              ELEGISTE
            </Text>

            <Text
              style={
                styles.choiceTitle
              }
            >
              {params.choiceTitle}
            </Text>
          </View>
        </View>

        <Text
          style={
            styles.sectionTitle
          }
        >
          Así cambió tu situación
        </Text>

        <View
          style={styles.metricsRow}
        >
          <View
            style={styles.metricCard}
          >
            <Text
              style={
                styles.metricEmoji
              }
            >
              🪙
            </Text>

            <Text
              style={
                styles.metricLabel
              }
            >
              Saldo
            </Text>

            <Text
              style={
                styles.metricValue
              }
            >
              {newBalance} K
            </Text>
          </View>

          <View
            style={styles.metricCard}
          >
            <Text
              style={
                styles.metricEmoji
              }
            >
              🐷
            </Text>

            <Text
              style={
                styles.metricLabel
              }
            >
              Ahorro
            </Text>

            <Text
              style={
                styles.metricValue
              }
            >
              {totalSavings} K
            </Text>
          </View>

          <View
            style={styles.metricCard}
          >
            <Text
              style={
                styles.metricEmoji
              }
            >
              ⭐
            </Text>

            <Text
              style={
                styles.metricLabel
              }
            >
              XP
            </Text>

            <Text
              style={
                styles.metricValue
              }
            >
              +{xpDelta}
            </Text>
          </View>
        </View>

        <View
          style={
            styles.learningCard
          }
        >
          <Text
            style={
              styles.learningKicker
            }
          >
            ¿QUÉ APRENDIMOS?
          </Text>

          <Text
            style={
              styles.learningText
            }
          >
            {
              params.consequenceMessage
            }
          </Text>
        </View>

        <View
          style={styles.goalCard}
        >
          <View
            style={styles.goalHeader}
          >
            <View
              style={
                styles.goalHeaderContent
              }
            >
              <Text
                style={
                  styles.goalLabel
                }
              >
                TU META
              </Text>

              <Text
                style={
                  styles.goalName
                }
              >
                {params.goalName}
              </Text>
            </View>

            <Text
              style={
                styles.goalPercent
              }
            >
              {goalProgress}%
            </Text>
          </View>

          <View
            style={
              styles.progressTrack
            }
          >
            <View
              style={[
                styles.progressFill,
                {
                  width:
                    `${goalProgress}%`,
                },
              ]}
            />
          </View>

          <Text
            style={
              styles.goalProgressText
            }
          >
            {reservedForGoal} de{' '}
            {goalAmount} K reservados
          </Text>

          {goalReady && (
            <View
              style={
                styles.readyCard
              }
            >
              <Text
                style={
                  styles.readyEmoji
                }
              >
                🎯
              </Text>

              <View
                style={
                  styles.readyContent
                }
              >
                <Text
                  style={
                    styles.readyTitle
                  }
                >
                  ¡Ya reuniste lo
                  necesario!
                </Text>

                <Text
                  style={
                    styles.readyText
                  }
                >
                  Tienes los{' '}
                  {goalAmount} K
                  necesarios para{' '}
                  {params.goalName}.
                  Todavía no los has
                  gastado.
                </Text>
              </View>
            </View>
          )}

          {freeSavings > 0 && (
            <View
              style={
                styles.freeSavingsCard
              }
            >
              <Text
                style={
                  styles.freeSavingsEmoji
                }
              >
                🐷
              </Text>

              <View
                style={
                  styles.freeSavingsContent
                }
              >
                <Text
                  style={
                    styles.freeSavingsTitle
                  }
                >
                  {freeSavings} K de
                  ahorro libre
                </Text>

                <Text
                  style={
                    styles.freeSavingsText
                  }
                >
                  Son parte de tus{' '}
                  {totalSavings} K
                  ahorrados y no están
                  reservados para esta
                  meta.
                </Text>
              </View>
            </View>
          )}
        </View>

        <View
          style={styles.rewardCard}
        >
          <Text
            style={
              styles.rewardEmoji
            }
          >
            ⭐
          </Text>

          <View
            style={
              styles.rewardContent
            }
          >
            <Text
              style={
                styles.rewardTitle
              }
            >
              ¡Ganaste {xpDelta} XP!
            </Text>

            <Text
              style={
                styles.rewardText
              }
            >
              Ya completaste tu
              primera decisión
              KIVUNO.
            </Text>
          </View>
        </View>

        <View
          style={
            styles.explanationCard
          }
        >
          <Text
            style={
              styles.explanationTitle
            }
          >
            💡 Recuerda
          </Text>

          <Text
            style={
              styles.explanationText
            }
          >
            Alcanzar una meta significa
            tener el dinero necesario.
            Gastarlo o no será una
            decisión aparte.
          </Text>
        </View>

        <KButton
          label="Ir a mi Home →"
          disabled={saving}
          style={
            styles.continueButton
          }
          onPress={handleGoHome}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles =
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor:
        colors.background,
    },

    scroll: {
      flex: 1,
    },

    content: {
      paddingHorizontal:
        spacing.md,
      paddingTop:
        spacing.xl,
    },

    kicker: {
      color: colors.green,
      fontSize:
        typography.caption,
      fontWeight: '900',
      textAlign: 'center',
    },

    title: {
      color: colors.text,
      fontSize: typography.h1,
      fontWeight: '900',
      textAlign: 'center',
      marginTop: spacing.sm,
      marginBottom:
        spacing.lg,
    },

    choiceCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        colors.navy,
      borderRadius: 24,
      padding: spacing.md,
    },

    choiceEmoji: {
      fontSize: 40,
    },

    choiceContent: {
      flex: 1,
      marginLeft: 14,
    },

    choiceLabel: {
      color: '#BFD3FF',
      fontSize: 11,
      fontWeight: '900',
    },

    choiceTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '900',
      marginTop: 3,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: typography.h3,
      fontWeight: '900',
      marginTop: spacing.lg,
      marginBottom:
        spacing.sm,
    },

    metricsRow: {
      flexDirection: 'row',
      gap: 10,
    },

    metricCard: {
      flex: 1,
      alignItems: 'center',
      backgroundColor:
        colors.surface,
      borderWidth: 1,
      borderColor:
        colors.border,
      borderRadius: 20,
      paddingVertical: 16,
    },

    metricEmoji: {
      fontSize: 25,
    },

    metricLabel: {
      color:
        colors.textMuted,
      fontSize: 12,
      fontWeight: '800',
      marginTop: 6,
    },

    metricValue: {
      color: colors.navy,
      fontSize: 20,
      fontWeight: '900',
      marginTop: 3,
    },

    learningCard: {
      backgroundColor:
        '#EEF5FF',
      borderRadius: 20,
      padding: spacing.md,
      marginTop: spacing.md,
    },

    learningKicker: {
      color:
        colors.actionBlue,
      fontSize: 12,
      fontWeight: '900',
    },

    learningText: {
      color: colors.text,
      fontSize: 16,
      lineHeight: 23,
      fontWeight: '700',
      marginTop: 6,
    },

    goalCard: {
      backgroundColor:
        colors.surface,
      borderWidth: 1,
      borderColor:
        colors.border,
      borderRadius: 22,
      padding: spacing.md,
      marginTop: spacing.md,
    },

    goalHeader: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    goalHeaderContent: {
      flex: 1,
      paddingRight: 10,
    },

    goalLabel: {
      color: colors.green,
      fontSize: 11,
      fontWeight: '900',
    },

    goalName: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '900',
      marginTop: 3,
    },

    goalPercent: {
      color: colors.green,
      fontSize: 22,
      fontWeight: '900',
    },

    progressTrack: {
      height: 10,
      backgroundColor:
        '#E8EDF5',
      borderRadius: 5,
      overflow: 'hidden',
      marginTop: 14,
    },

    progressFill: {
      height: '100%',
      backgroundColor:
        colors.green,
      borderRadius: 5,
    },

    goalProgressText: {
      color:
        colors.textMuted,
      fontSize: 13,
      marginTop: 8,
    },

    readyCard: {
      flexDirection: 'row',
      backgroundColor:
        '#EFFAF5',
      borderRadius: 18,
      padding: 12,
      marginTop: 12,
    },

    readyEmoji: {
      fontSize: 25,
    },

    readyContent: {
      flex: 1,
      marginLeft: 10,
    },

    readyTitle: {
      color: colors.green,
      fontSize: 14,
      fontWeight: '900',
    },

    readyText: {
      color:
        colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 3,
    },

    freeSavingsCard: {
      flexDirection: 'row',
      backgroundColor:
        '#FFF8DB',
      borderRadius: 18,
      padding: 12,
      marginTop: 10,
    },

    freeSavingsEmoji: {
      fontSize: 24,
    },

    freeSavingsContent: {
      flex: 1,
      marginLeft: 10,
    },

    freeSavingsTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '900',
    },

    freeSavingsText: {
      color:
        colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 3,
    },

    rewardCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        '#FFF8DB',
      borderRadius: 20,
      padding: spacing.md,
      marginTop: spacing.md,
    },

    rewardEmoji: {
      fontSize: 34,
    },

    rewardContent: {
      flex: 1,
      marginLeft: 12,
    },

    rewardTitle: {
      color: colors.navy,
      fontSize: 18,
      fontWeight: '900',
    },

    rewardText: {
      color:
        colors.textMuted,
      fontSize: 13,
      marginTop: 3,
    },

    explanationCard: {
      backgroundColor:
        '#EEF5FF',
      borderRadius: 18,
      padding: spacing.sm,
      marginTop: spacing.md,
    },

    explanationTitle: {
      color: colors.navy,
      fontSize: 14,
      fontWeight: '900',
    },

    explanationText: {
      color: colors.text,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 4,
    },

    continueButton: {
      marginTop: spacing.lg,
    },
  });
