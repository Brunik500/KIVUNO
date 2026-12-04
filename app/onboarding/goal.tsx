import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  router,
  useLocalSearchParams,
} from 'expo-router';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { KButton } from '@/components/ui/KButton';
import { colors, spacing, typography } from '@/theme/tokens';

const goalOptions = [
  { id: 'headphones', emoji: '🎧', label: 'Audífonos' },
  { id: 'bike', emoji: '🚲', label: 'Bicicleta' },
  { id: 'game', emoji: '🎮', label: 'Videojuego' },
  { id: 'tech', emoji: '💻', label: 'Tecnología' },
  { id: 'sport', emoji: '⚽', label: 'Deporte' },
  { id: 'experience', emoji: '🎟️', label: 'Experiencia' },
  { id: 'other', emoji: '✨', label: 'Otra meta' },
];

export default function GoalScreen() {
  const insets = useSafeAreaInsets();

  const params = useLocalSearchParams<{
    alias: string;
    age: string;
    level: string;
    avatar: string;
  }>();

  const [selectedGoal, setSelectedGoal] =
    useState<string | null>(null);

  const [customGoal, setCustomGoal] = useState('');
  const [price, setPrice] = useState('');

  const numericPrice = Number(price);

  const selectedData = goalOptions.find(
    (goal) => goal.id === selectedGoal
  );

  const goalName =
    selectedGoal === 'other'
      ? customGoal.trim()
      : selectedData?.label ?? '';

  const kivunos = useMemo(() => {
    if (!numericPrice || numericPrice <= 0) {
      return 0;
    }

    return Math.max(
      1,
      Math.round(numericPrice / 1000)
    );
  }, [numericPrice]);

  const canContinue =
    Boolean(selectedGoal) &&
    numericPrice > 0 &&
    (
      selectedGoal !== 'other' ||
      customGoal.trim().length >= 2
    );

  const formattedPrice =
    numericPrice > 0
      ? numericPrice.toLocaleString('es-CL')
      : '';

  const handleSelectGoal = (goalId: string) => {
    setSelectedGoal(goalId);

    if (goalId !== 'other') {
      setCustomGoal('');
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
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.step}>
          PASO 5 DE 5
        </Text>

        <Text style={styles.title}>
          Elige tu primera meta
        </Text>

        <Text style={styles.description}>
          Tener una meta nos ayuda a decidir mejor
          qué hacer con nuestro dinero.
        </Text>

        <View style={styles.grid}>
          {goalOptions.map((goal) => {
            const selected =
              selectedGoal === goal.id;

            return (
              <Pressable
                key={goal.id}
                onPress={() =>
                  handleSelectGoal(goal.id)
                }
                style={({ pressed }) => [
                  styles.goalCard,
                  selected &&
                    styles.goalCardSelected,
                  pressed &&
                    styles.goalCardPressed,
                ]}
              >
                <Text style={styles.goalEmoji}>
                  {goal.emoji}
                </Text>

                <Text style={styles.goalLabel}>
                  {goal.label}
                </Text>

                {selected && (
                  <View style={styles.check}>
                    <Text style={styles.checkText}>
                      ✓
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        {selectedGoal === 'other' && (
          <View style={styles.customGoalSection}>
            <Text style={styles.customGoalLabel}>
              ¿Cuál es tu meta?
            </Text>

            <TextInput
              value={customGoal}
              onChangeText={setCustomGoal}
              placeholder="Ej. Auto a control remoto"
              placeholderTextColor={
                colors.textMuted
              }
              style={styles.customGoalInput}
              maxLength={40}
              autoCapitalize="sentences"
              returnKeyType="done"
            />
          </View>
        )}

        <Text style={styles.priceLabel}>
          ¿Cuánto cuesta aproximadamente?
        </Text>

        <View style={styles.priceBox}>
          <Text style={styles.currency}>
            $
          </Text>

          <TextInput
            value={price}
            onChangeText={(text) =>
              setPrice(
                text.replace(/[^0-9]/g, '')
              )
            }
            placeholder="Ej. 35000"
            placeholderTextColor={
              colors.textMuted
            }
            keyboardType="number-pad"
            style={styles.priceInput}
            maxLength={9}
          />

          <Text style={styles.currencyCode}>
            CLP
          </Text>
        </View>

        {numericPrice > 0 && (
          <View style={styles.conversionCard}>
            <View style={styles.coin}>
              <Text style={styles.coinText}>
                K
              </Text>
            </View>

            <View style={styles.conversionContent}>
              <Text style={styles.conversionTitle}>
                En KIVUNO
              </Text>

              <Text style={styles.conversionValue}>
                {kivunos} K
              </Text>

              <Text style={styles.conversionHint}>
                ${formattedPrice} CLP
              </Text>
            </View>
          </View>
        )}

        {goalName && numericPrice > 0 && (
          <View style={styles.summary}>
            <Text style={styles.summaryEmoji}>
              {selectedData?.emoji ?? '✨'}
            </Text>

            <View style={styles.summaryContent}>
              <Text style={styles.summaryTitle}>
                Tu meta
              </Text>

              <Text style={styles.summaryText}>
                {goalName}
              </Text>

              <Text style={styles.summarySubtext}>
                Objetivo: {kivunos} K
              </Text>
            </View>
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>
            💡
          </Text>

          <Text style={styles.infoText}>
            Para esta experiencia educativa,
            1 Kivuno equivale aproximadamente
            a $1.000 CLP.
          </Text>
        </View>

        <Text style={styles.disclaimer}>
          Los Kivunos son una moneda educativa
          y no tienen valor real.
        </Text>

        <KButton
          label="Crear mi meta →"
          disabled={!canContinue}
          style={[
            !canContinue
              ? styles.disabledButton
              : undefined,
            styles.continueButton,
          ]}
          onPress={() =>
            router.push({
              pathname: '/onboarding/tutorial',
              params: {
                ...params,
                goal: selectedGoal ?? '',
                goalName,
                goalPrice:
                  String(numericPrice),
                goalKivunos:
                  String(kivunos),
              },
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

  step: {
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
    marginTop: spacing.md,
  },

  description: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },

  goalCard: {
    width: '31%',
    minHeight: 105,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    position: 'relative',
  },

  goalCardSelected: {
    borderColor: colors.actionBlue,
    backgroundColor: '#EDF5FF',
  },

  goalCardPressed: {
    transform: [{ scale: 0.97 }],
  },

  goalEmoji: {
    fontSize: 34,
  },

  goalLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 7,
  },

  check: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.actionBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  customGoalSection: {
    marginTop: spacing.md,
  },

  customGoalLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },

  customGoalInput: {
    minHeight: 56,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    color: colors.text,
    fontSize: typography.body,
  },

  priceLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: spacing.lg,
    marginBottom: 9,
  },

  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 58,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 14,
  },

  currency: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '900',
  },

  priceInput: {
    flex: 1,
    marginLeft: 10,
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },

  currencyCode: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '800',
  },

  conversionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8DB',
    borderRadius: 20,
    padding: spacing.sm,
    marginTop: spacing.md,
  },

  coin: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E9A900',
  },

  coinText: {
    color: colors.navy,
    fontSize: 23,
    fontWeight: '900',
  },

  conversionContent: {
    marginLeft: 12,
  },

  conversionTitle: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '800',
  },

  conversionValue: {
    color: colors.navy,
    fontSize: 23,
    fontWeight: '900',
  },

  conversionHint: {
    color: colors.textMuted,
    marginTop: 1,
  },

  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFFAF5',
    borderRadius: 18,
    padding: spacing.sm,
    marginTop: spacing.md,
  },

  summaryEmoji: {
    fontSize: 32,
  },

  summaryContent: {
    marginLeft: 12,
    flex: 1,
  },

  summaryTitle: {
    color: colors.green,
    fontSize: 13,
    fontWeight: '900',
  },

  summaryText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },

  summarySubtext: {
    color: colors.textMuted,
    marginTop: 2,
  },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF5FF',
    borderRadius: 16,
    padding: 12,
    marginTop: spacing.md,
  },

  infoIcon: {
    fontSize: 20,
    marginRight: 8,
  },

  infoText: {
    flex: 1,
    color: colors.navy,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },

  disclaimer: {
    color: colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },

  continueButton: {
    marginTop: spacing.lg,
  },

  disabledButton: {
    opacity: 0.45,
  },
});