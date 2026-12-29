import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';

import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme/tokens';
import { FocusResetScrollView } from '@/components/navigation/FocusResetScrollView';
import { KButton } from '@/components/ui/KButton';
import { completeGoalState } from '@/lib/goals';

import {
  KivunoChildState,
  loadChildState,
  saveChildState,
} from '@/lib/storage';

export default function GoalsScreen() {
  const [completing, setCompleting] = useState(false);
  const [
    child,
    setChild,
  ] =
    useState<KivunoChildState | null>(
      null
    );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      loadChildState().then((saved) => {
        if (active) setChild(saved);
      });

      return () => {
        active = false;
      };
    }, [])
  );

  if (!child) {
    return (
      <SafeAreaView
        style={styles.loading}
        edges={['top', 'left', 'right']}
      >
        <ActivityIndicator
          size="large"
          color={colors.actionBlue}
        />
      </SafeAreaView>
    );
  }

  const goalAmount =
    child.goalKivunos;

  const reserved =
    child.goalCompleted
      ? 0
      : Math.min(
          child.savings,
          goalAmount
        );

  const freeSavings =
    child.goalCompleted
      ? child.savings
      : Math.max(
          0,
          child.savings -
            reserved
        );

  const progress =
    child.goalCompleted
      ? 100
      : goalAmount > 0
        ? Math.min(
            100,
            Math.round(
              (
                reserved /
                goalAmount
              ) * 100
            )
          )
        : 0;

  const completeGoal = () => {
    if (completing || child.goalCompleted || reserved < goalAmount) return;
    Alert.alert(
      '¿Completar tu meta?',
      `Usarás ${goalAmount} K de tu ahorro para completar "${child.goalName}".`,
      [
        { text: 'Todavía no', style: 'cancel' },
        { text: 'Sí, completar', onPress: async () => {
          setCompleting(true);
          const updated = completeGoalState(child);
          try { await saveChildState(updated); setChild(updated); }
          finally { setCompleting(false); }
        } },
      ]
    );
  };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'left', 'right']}
    >
      <FocusResetScrollView
        contentContainerStyle={
          styles.content
        }
      >
        <Text style={styles.kicker}>
          META
        </Text>

        <Text style={styles.title}>
          Tus objetivos
        </Text>

        <Text style={styles.subtitle}>
          Mira cuánto has avanzado y cuánto ahorro
          tienes disponible.
        </Text>

        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryEmoji}>
              🐷
            </Text>

            <Text style={styles.summaryLabel}>
              Ahorro total
            </Text>

            <Text style={styles.summaryValue}>
              {child.savings} K
            </Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.summaryEmoji}>
              🔓
            </Text>

            <Text style={styles.summaryLabel}>
              Ahorro libre
            </Text>

            <Text style={styles.summaryValue}>
              {freeSavings} K
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          {child.goalCompleted ? 'Meta completada' : 'Meta actual'}
        </Text>

        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <View>
              <Text style={styles.goalName}>
                {child.goalName}
              </Text>

              <Text style={styles.goalStatus}>
                {child.goalCompleted
                  ? 'Meta completada 🎉'
                  : `${reserved} de ${goalAmount} K reservados · faltan ${Math.max(0, goalAmount - reserved)} K`}
              </Text>
            </View>

            <Text style={styles.percent}>
              {progress}%
            </Text>
          </View>

          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width:
                    `${progress}%`,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoEmoji}>
            💡
          </Text>

          <Text style={styles.infoText}>
            El ahorro libre no está comprometido con
            ninguna meta. Podrás usarlo para crear
            nuevos objetivos.
          </Text>
        </View>

        {child.goalCompleted ? (
          <KButton
            label="Crear nueva meta"
            style={styles.actionButton}
            onPress={() => router.push('/child/goals/new')}
          />
        ) : reserved >= goalAmount && goalAmount > 0 ? (
          <KButton
            label={completing ? 'Guardando...' : 'Completar mi meta'}
            disabled={completing}
            style={styles.actionButton}
            onPress={completeGoal}
          />
        ) : null}
      </FocusResetScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },

  kicker: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '900',
  },

  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 4,
  },

  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },

  summary: {
    flexDirection: 'row',
    gap: 12,
    marginTop: spacing.lg,
  },

  summaryItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 18,
  },

  summaryEmoji: {
    fontSize: 27,
  },

  summaryLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 7,
  },

  summaryValue: {
    color: colors.navy,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 3,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  goalCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: spacing.md,
  },

  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  goalName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
  },

  goalStatus: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },

  percent: {
    color: colors.green,
    fontSize: 22,
    fontWeight: '900',
  },

  track: {
    height: 10,
    backgroundColor: '#E8EDF5',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 16,
  },

  fill: {
    height: '100%',
    backgroundColor: colors.green,
  },

  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#EEF5FF',
    borderRadius: 18,
    padding: spacing.md,
    marginTop: spacing.md,
  },

  infoEmoji: {
    fontSize: 22,
  },

  infoText: {
    flex: 1,
    marginLeft: 10,
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
