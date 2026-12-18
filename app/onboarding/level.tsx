import {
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

import { KButton } from '@/components/ui/KButton';
import { getLevelForAge } from '@/lib/age';
import { colors, spacing, typography } from '@/theme/tokens';

const levelData = {
  explorador: {
    title: 'EXPLORADOR',
    emoji: '🧭',
    color: colors.yellow,
    description:
      'Descubrirás qué es el dinero, cómo ahorrar y cómo tomar tus primeras decisiones.',
  },

  estratega: {
    title: 'ESTRATEGA',
    emoji: '🎯',
    color: colors.green,
    description:
      'Aprenderás a administrar, comparar, ahorrar y enfrentar imprevistos.',
  },

  creador: {
    title: 'CREADOR',
    emoji: '🚀',
    color: colors.purple,
    description:
      'Convertirás ideas en proyectos y aprenderás sobre costos, precios y ganancias.',
  },
} as const;

export default function LevelScreen() {
  const params =
    useLocalSearchParams<{ alias: string; age: string }>();

  const insets = useSafeAreaInsets();

  const age = Number(params.age);
  const level = getLevelForAge(age);
  const data = levelData[level];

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
        <Text style={styles.step}>PASO 3 DE 5</Text>

        <Text style={styles.kicker}>
          TU AVENTURA COMIENZA AQUÍ
        </Text>

        <Text style={styles.title}>
          Según tu edad, tu nivel KIVUNO es:
        </Text>

        <View style={styles.card}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: data.color },
            ]}
          >
            <Text style={styles.icon}>{data.emoji}</Text>
          </View>

          <Text style={styles.level}>
            {data.title}
          </Text>

          <Text style={styles.age}>
            {age} años
          </Text>

          <Text style={styles.description}>
            {data.description}
          </Text>
        </View>

        <View style={styles.note}>
          <Text style={styles.noteText}>
            No tienes que elegir otro nivel.
            KIVUNO crecerá contigo.
          </Text>
        </View>

        <View style={styles.spacer} />

        <KButton
          label="Elegir mi avatar →"
          onPress={() =>
            router.push({
              pathname: '/onboarding/avatar',
              params: {
                alias: params.alias,
                age: params.age,
                level,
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
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },

  step: {
    color: colors.actionBlue,
    fontSize: typography.caption,
    fontWeight: '900',
    textAlign: 'center',
  },

  kicker: {
    color: colors.orange,
    fontSize: typography.caption,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: spacing.lg,
  },

  title: {
    color: colors.text,
    fontSize: typography.h1,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: spacing.sm,
  },

  card: {
    backgroundColor: colors.navy,
    borderRadius: 28,
    padding: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.lg,
  },

  iconCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: {
    fontSize: 42,
  },

  level: {
    color: colors.yellow,
    fontSize: 38,
    fontWeight: '900',
    marginTop: spacing.md,
  },

  age: {
    color: '#BFD3FF',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },

  description: {
    color: '#FFFFFF',
    fontSize: typography.body,
    lineHeight: 25,
    textAlign: 'center',
    marginTop: spacing.sm,
  },

  note: {
    padding: spacing.sm,
    borderRadius: 18,
    backgroundColor: '#EEF5FF',
    marginTop: spacing.md,
  },

  noteText: {
    color: colors.navy,
    textAlign: 'center',
    lineHeight: 21,
    fontWeight: '700',
  },

  spacer: {
    flex: 1,
  },
});
