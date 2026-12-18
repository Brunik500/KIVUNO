import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Redirect,
  Stack,
  useFocusEffect,
} from 'expo-router';

import {
  loadChildState,
} from '@/lib/storage';

import {
  colors,
  spacing,
} from '@/theme/tokens';

export default function OnboardingLayout() {
  const [checking, setChecking] =
    useState(true);

  const [completed, setCompleted] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const checkOnboarding =
        async () => {
          const child =
            await loadChildState();

          if (!active) {
            return;
          }

          setCompleted(
            Boolean(
              child?.onboardingCompleted
            )
          );

          setChecking(false);
        };

      checkOnboarding();

      return () => {
        active = false;
      };
    }, [])
  );

  if (checking) {
    return (
      <SafeAreaView
        style={styles.loading}
      >
        <ActivityIndicator
          size="large"
          color={
            colors.actionBlue
          }
        />

        <Text
          style={styles.text}
        >
          Cargando KIVUNO...
        </Text>
      </SafeAreaView>
    );
  }

  if (completed) {
    return (
      <Redirect
        href="/child/home"
      />
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}

const styles =
  StyleSheet.create({
    loading: {
      flex: 1,
      backgroundColor:
        colors.background,

      justifyContent:
        'center',

      alignItems:
        'center',

      padding:
        spacing.lg,
    },

    text: {
      color:
        colors.textMuted,

      fontSize: 15,

      fontWeight:
        '700',

      marginTop: 14,
    },
  });
