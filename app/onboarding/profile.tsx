import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { KButton } from '@/components/ui/KButton';
import { colors, spacing, typography } from '@/theme/tokens';

export default function ProfileScreen() {
  const [alias, setAlias] = useState('');
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const inputFocusedRef = useRef(false);

  const canContinue = alias.trim().length >= 2;

  useEffect(() => {
    const subscription = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        if (inputFocusedRef.current) {
          scrollRef.current?.scrollToEnd({ animated: true });
        }
      }
    );

    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'left', 'right']}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom: insets.bottom + 28,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoRow}>
          <View style={styles.coin}>
            <Text style={styles.coinText}>K</Text>
          </View>

          <Text style={styles.logo}>KIVUNO</Text>
        </View>

        <View style={styles.progressRow}>
          <View style={[styles.step, styles.activeStep]}>
            <Text style={styles.activeStepText}>1</Text>
          </View>

          <View style={styles.progressLine} />

          {[2, 3, 4, 5].map((item) => (
            <View key={item} style={styles.step}>
              <Text style={styles.stepText}>{item}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.stepLabel}>PASO 1 DE 5</Text>

        <Text style={styles.title}>Crea tu perfil</Text>

        <Text style={styles.description}>
          Primero dinos cómo quieres que te llamemos.
          Después elegirás tu edad y conocerás tu aventura KIVUNO.
        </Text>

        <Text style={styles.label}>Nombre o alias</Text>

        <TextInput
          value={alias}
          onChangeText={setAlias}
          placeholder="Ej. Mateo"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="words"
          maxLength={24}
          style={styles.input}
          onFocus={() => {
            inputFocusedRef.current = true;
          }}
          onBlur={() => {
            inputFocusedRef.current = false;
          }}
        />

        <Text style={styles.helper}>
          No necesitamos tu nombre completo.
        </Text>

        <View style={styles.spacer} />

        <KButton
          label="Continuar →"
          disabled={!canContinue}
          style={!canContinue ? styles.disabledButton : undefined}
          onPress={() =>
            router.push({
              pathname: '/onboarding/age',
              params: {
                alias: alias.trim(),
              },
            })
          }
        />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  keyboardAvoiding: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
  },

  logoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: spacing.sm,
  },

  coin: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: '#F0AA00',
    justifyContent: 'center',
    alignItems: 'center',
  },

  coinText: {
    color: colors.navy,
    fontSize: 24,
    fontWeight: '900',
  },

  logo: {
    color: colors.navy,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
  },

  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },

  step: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8EDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeStep: {
    backgroundColor: colors.actionBlue,
  },

  stepText: {
    color: colors.textMuted,
    fontWeight: '800',
  },

  activeStepText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  progressLine: {
    width: 24,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 5,
  },

  stepLabel: {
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

  label: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '800',
    marginBottom: 8,
  },

  input: {
    minHeight: 58,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    color: colors.text,
    fontSize: typography.body,
  },

  helper: {
    color: colors.textMuted,
    fontSize: typography.caption,
    marginTop: 8,
  },

  spacer: {
    flex: 1,
  },

  disabledButton: {
    opacity: 0.45,
  },
});
