import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { colors, spacing, typography } from '@/theme/tokens';

const ageRows = [
  [6, 7, 8, 9],
  [10, 11, 12, 13],
  [14, 15],
];

export default function AgeScreen() {
  const { alias } = useLocalSearchParams<{ alias: string }>();
  const insets = useSafeAreaInsets();

  const selectAge = (age: number) => {
    router.push({
      pathname: '/onboarding/level',
      params: {
        alias,
        age: String(age),
      },
    });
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
            paddingBottom: insets.bottom + 28,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.step}>PASO 2 DE 5</Text>

        <Text style={styles.title}>
          ¿Cuántos años tienes?
        </Text>

        <Text style={styles.description}>
          Tu edad nos permite elegir automáticamente
          la aventura que mejor se adapta a ti.
        </Text>

        <View style={styles.rows}>
          {ageRows.map((row, rowIndex) => (
            <View
              key={rowIndex}
              style={[
                styles.row,
                row.length === 2 && styles.centeredRow,
              ]}
            >
              {row.map((age) => (
                <Pressable
                  key={age}
                  style={({ pressed }) => [
                    styles.ageCard,
                    pressed && styles.agePressed,
                  ]}
                  onPress={() => selectAge(age)}
                >
                  <Text style={styles.ageNumber}>
                    {age}
                  </Text>
                  <Text style={styles.ageLabel}>
                    años
                  </Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>✨</Text>

          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>
              Tu edad define tu aventura
            </Text>

            <Text style={styles.infoDescription}>
              No tendrás que elegir un nivel manualmente.
            </Text>
          </View>
        </View>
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
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    justifyContent: 'center',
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
    marginTop: spacing.sm,
  },

  description: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 25,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },

  rows: {
    gap: 14,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  centeredRow: {
    justifyContent: 'center',
    gap: 16,
  },

  ageCard: {
    width: 72,
    height: 76,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  agePressed: {
    borderColor: colors.actionBlue,
    backgroundColor: '#EDF5FF',
    transform: [{ scale: 0.97 }],
  },

  ageNumber: {
    color: colors.navy,
    fontSize: 25,
    fontWeight: '900',
  },

  ageLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E9',
    borderRadius: 20,
    padding: spacing.sm,
    marginTop: spacing.lg,
    gap: 12,
  },

  infoIcon: {
    fontSize: 28,
  },

  infoText: {
    flex: 1,
  },

  infoTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  infoDescription: {
    color: colors.textMuted,
    marginTop: 3,
  },
});
