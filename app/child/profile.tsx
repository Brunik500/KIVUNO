import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme/tokens';

import {
  KivunoChildState,
  loadChildState,
} from '@/lib/storage';
import { getChallengeProgress, getLessonProgress } from '@/lib/unlocks';

const avatarMap:
  Record<string, string> = {
  'boy-light': '👦🏻',
  'girl-light': '👧🏻',
  'boy-medium': '👦🏽',
  'girl-medium': '👧🏽',
  'boy-dark': '👦🏿',
  'girl-dark': '👧🏿',

  football: '⚽',
  basketball: '🏀',
  bike: '🚲',
  rocket: '🚀',
  robot: '🤖',
  gamepad: '🎮',
  headphones: '🎧',
  book: '📚',
  star: '⭐',
  coin: '🪙',
  dog: '🐶',
  cat: '🐱',
  planet: '🪐',
  lightning: '⚡',
};

export default function ProfileScreen() {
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

  const avatar =
    avatarMap[child.avatar] ||
    '🧭';

  const levelName =
    child.level ===
    'explorador'
      ? 'Explorador'
      : child.level ===
        'estratega'
        ? 'Estratega'
        : 'Creador';
  const levelDescription = child.level === 'explorador'
    ? 'Estás descubriendo cómo funciona el dinero.'
    : child.level === 'estratega'
      ? 'Estás aprendiendo a organizar y planificar.'
      : 'Estás aprendiendo a convertir ideas en proyectos.';
  const lessonProgress = getLessonProgress(child.level, child.completedLessons);
  const challengeProgress = getChallengeProgress(child.level, child.completedChallenges);

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={
          styles.content
        }
      >
        <Text style={styles.kicker}>
          PERFIL
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>
              {avatar}
            </Text>
          </View>

          <Text style={styles.name}>
            {child.alias}
          </Text>

          <Text style={styles.level}>
            {levelName} · {child.age} años
          </Text>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statEmoji}>
              ⭐
            </Text>

            <Text style={styles.statValue}>
              {child.xp}
            </Text>

            <Text style={styles.statLabel}>
              XP
            </Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statEmoji}>
              🪙
            </Text>

            <Text style={styles.statValue}>
              {child.kivunos} K
            </Text>

            <Text style={styles.statLabel}>
              Saldo
            </Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statEmoji}>
              🐷
            </Text>

            <Text style={styles.statValue}>
              {child.savings} K
            </Text>

            <Text style={styles.statLabel}>
              Ahorro
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Tu camino KIVUNO</Text>

        <View style={styles.pathCard}>
          <Text style={styles.pathLevel}>{levelName.toUpperCase()}</Text>
          <Text style={styles.pathText}>{levelDescription}</Text>
          <View style={styles.pathSummary}>
            <View style={styles.pathMetric}><Text style={styles.pathMetricLabel}>Aprender</Text><Text style={styles.pathMetricValue}>{lessonProgress.completedCount}/{lessonProgress.total}</Text></View>
            <View style={styles.pathMetric}><Text style={styles.pathMetricLabel}>Desafíos</Text><Text style={styles.pathMetricValue}>{challengeProgress.completedCount}/{challengeProgress.total}</Text></View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Tu progreso
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardEmoji}>
            🏆
          </Text>

          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>
              Primera decisión
            </Text>

            <Text style={styles.cardText}>
              Completaste tu primera experiencia
              KIVUNO.
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardEmoji}>
            🎯
          </Text>

          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>
              Meta actual
            </Text>

            <Text style={styles.cardText}>
              {child.goalName}
            </Text>
          </View>
        </View>

        <View style={styles.familyCard}>
          <Text style={styles.familyEmoji}>
            👨‍👩‍👧
          </Text>

          <View style={styles.familyContent}>
            <Text style={styles.familyTitle}>
              Zona familiar
            </Text>

            <Text style={styles.familyText}>
              Más adelante los adultos podrán revisar
              progreso, metas y aprendizaje desde aquí.
            </Text>
          </View>
        </View>
      </ScrollView>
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
    color: colors.purple,
    fontSize: 12,
    fontWeight: '900',
  },

  profileCard: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFF4C7',
    borderWidth: 3,
    borderColor: colors.yellow,
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarEmoji: {
    fontSize: 50,
  },

  name: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    marginTop: 12,
  },

  level: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },

  stats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: spacing.lg,
  },

  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    alignItems: 'center',
    paddingVertical: 14,
  },

  statEmoji: {
    fontSize: 22,
  },

  statValue: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },

  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: spacing.md,
    marginBottom: 12,
  },

  pathCard: {
    backgroundColor: '#EEF5FF',
    borderRadius: 20,
    padding: spacing.md,
  },

  pathLevel: {
    color: colors.actionBlue,
    fontSize: 16,
    fontWeight: '900',
  },

  pathText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },

  pathSummary: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  pathMetric: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 11,
  },

  pathMetricLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },

  pathMetricValue: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 3,
  },

  cardEmoji: {
    fontSize: 28,
  },

  cardContent: {
    flex: 1,
    marginLeft: 12,
  },

  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  cardText: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },

  familyCard: {
    flexDirection: 'row',
    backgroundColor: '#F1ECFF',
    borderRadius: 20,
    padding: spacing.md,
    marginTop: spacing.sm,
  },

  familyEmoji: {
    fontSize: 30,
  },

  familyContent: {
    flex: 1,
    marginLeft: 12,
  },

  familyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  familyText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
});
