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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { KButton } from '@/components/ui/KButton';
import { colors, spacing, typography } from '@/theme/tokens';

const avatars = [
  { id: 'boy-light', emoji: '👦🏻', label: 'Niño' },
  { id: 'girl-light', emoji: '👧🏻', label: 'Niña' },
  { id: 'boy-medium', emoji: '👦🏽', label: 'Niño' },
  { id: 'girl-medium', emoji: '👧🏽', label: 'Niña' },
  { id: 'boy-dark', emoji: '👦🏿', label: 'Niño' },
  { id: 'girl-dark', emoji: '👧🏿', label: 'Niña' },

  { id: 'football', emoji: '⚽', label: 'Fútbol' },
  { id: 'basketball', emoji: '🏀', label: 'Básquetbol' },
  { id: 'bike', emoji: '🚲', label: 'Bicicleta' },
  { id: 'rocket', emoji: '🚀', label: 'Cohete' },

  { id: 'robot', emoji: '🤖', label: 'Robot' },
  { id: 'gamepad', emoji: '🎮', label: 'Gamer' },
  { id: 'headphones', emoji: '🎧', label: 'Música' },
  { id: 'book', emoji: '📚', label: 'Libros' },

  { id: 'star', emoji: '⭐', label: 'Estrella' },
  { id: 'coin', emoji: '🪙', label: 'Moneda' },
  { id: 'dog', emoji: '🐶', label: 'Perro' },
  { id: 'cat', emoji: '🐱', label: 'Gato' },

  { id: 'planet', emoji: '🪐', label: 'Planeta' },
  { id: 'lightning', emoji: '⚡', label: 'Energía' },
];

export default function AvatarScreen() {
  const params = useLocalSearchParams<{
    alias: string;
    age: string;
    level: string;
  }>();

  const insets = useSafeAreaInsets();

  const [selectedAvatar, setSelectedAvatar] =
    useState<string | null>(null);

  const selectedData = avatars.find(
    (avatar) => avatar.id === selectedAvatar
  );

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
      >
        <Text style={styles.step}>PASO 4 DE 5</Text>

        <Text style={styles.title}>
          Elige tu avatar
        </Text>

        <Text style={styles.description}>
          Elige el personaje, objeto o símbolo que más te represente.
        </Text>

        <View style={styles.grid}>
          {avatars.map((avatar) => {
            const selected =
              avatar.id === selectedAvatar;

            return (
              <Pressable
                key={avatar.id}
                onPress={() =>
                  setSelectedAvatar(avatar.id)
                }
                style={({ pressed }) => [
                  styles.avatarCard,
                  selected && styles.selectedCard,
                  pressed && styles.pressedCard,
                ]}
              >
                <Text style={styles.avatarEmoji}>
                  {avatar.emoji}
                </Text>

                <Text style={styles.avatarLabel}>
                  {avatar.label}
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

        {selectedAvatar && selectedData && (
          <View style={styles.preview}>
            <Text style={styles.previewEmoji}>
              {selectedData.emoji}
            </Text>

            <View style={styles.previewContent}>
              <Text style={styles.previewTitle}>
                ¡Excelente, {params.alias}!
              </Text>

              <Text style={styles.previewText}>
                Elegiste {selectedData.label}.
              </Text>
            </View>
          </View>
        )}

        <KButton
          label="Continuar →"
          disabled={!selectedAvatar}
          style={[
            !selectedAvatar
              ? styles.disabledButton
              : undefined,
            styles.continueButton,
          ]}
          onPress={() =>
            router.push({
              pathname: '/onboarding/goal',
              params: {
                alias: params.alias,
                age: params.age,
                level: params.level,
                avatar: selectedAvatar ?? '',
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
    textAlign: 'center',
    lineHeight: 24,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },

  avatarCard: {
    width: '23%',
    minHeight: 94,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    position: 'relative',
  },

  selectedCard: {
    borderColor: colors.actionBlue,
    backgroundColor: '#EDF5FF',
  },

  pressedCard: {
    transform: [{ scale: 0.97 }],
  },

  avatarEmoji: {
    fontSize: 38,
  },

  avatarLabel: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 5,
  },

  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.actionBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },

  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7D9',
    borderRadius: 20,
    padding: spacing.sm,
    marginTop: spacing.lg,
  },

  previewEmoji: {
    fontSize: 38,
  },

  previewContent: {
    marginLeft: 12,
    flex: 1,
  },

  previewTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },

  previewText: {
    color: colors.textMuted,
    marginTop: 4,
  },

  continueButton: {
    marginTop: spacing.lg,
  },

  disabledButton: {
    opacity: 0.45,
  },
});
