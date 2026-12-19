import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect } from 'expo-router';

import { loadChildState } from '@/lib/storage';
import { colors, spacing } from '@/theme/tokens';

export default function IndexScreen() {
  const [checking, setChecking] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const child = await loadChildState();

        setCompleted(
          child?.onboardingCompleted === true
        );
      } catch (error) {
        console.error(
          'Error revisando inicio de KIVUNO:',
          error
        );

      } finally {
        setChecking(false);
      }
    };

    checkSession();
  }, []);

  if (!checking) {
    return (
      <Redirect
        href={
          completed
            ? '/child/home'
            : '/onboarding/profile'
        }
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ActivityIndicator
        size="large"
        color={colors.actionBlue}
      />

      <Text style={styles.text}>
        Cargando KIVUNO...
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },

  text: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 14,
  },
});
