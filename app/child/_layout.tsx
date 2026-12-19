import { useEffect, useState } from 'react';
import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { loadChildState } from '@/lib/storage';
import { colors } from '@/theme/tokens';

export default function ChildLayout() {
  const insets = useSafeAreaInsets();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    loadChildState().then((child) => {
      if (!active) return;
      setAllowed(child?.onboardingCompleted === true);
      setChecking(false);
    });

    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.actionBlue} />
      </View>
    );
  }

  if (!allowed) {
    return <Redirect href="/onboarding/profile" />;
  }

  return (
    <Tabs
      initialRouteName="home"
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor:
          colors.actionBlue,

        tabBarInactiveTintColor:
          colors.textMuted,

        tabBarStyle: {
          backgroundColor:
            colors.surface,

          borderTopColor:
            colors.border,

          borderTopWidth: 1,

          height: 62 + insets.bottom,

          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 10),
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ focused }) => (
            <Text
              style={{
                fontSize: 22,
                opacity: focused
                  ? 1
                  : 0.55,
              }}
            >
              🏠
            </Text>
          ),
        }}
      />

      <Tabs.Screen
        name="learn"
        options={{
          title: 'Aprender',
          tabBarIcon: ({ focused }) => (
            <Text
              style={{
                fontSize: 22,
                opacity: focused
                  ? 1
                  : 0.55,
              }}
            >
              📘
            </Text>
          ),
        }}
      />

      <Tabs.Screen
        name="challenges"
        options={{
          title: 'Desafíos',
          tabBarIcon: ({ focused }) => (
            <Text
              style={{
                fontSize: 22,
                opacity: focused
                  ? 1
                  : 0.55,
              }}
            >
              ⚡
            </Text>
          ),
        }}
      />

      <Tabs.Screen
        name="goals"
        options={{
          title: 'Meta',
          tabBarIcon: ({ focused }) => (
            <Text
              style={{
                fontSize: 22,
                opacity: focused
                  ? 1
                  : 0.55,
              }}
            >
              🎯
            </Text>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused }) => (
            <Text
              style={{
                fontSize: 22,
                opacity: focused
                  ? 1
                  : 0.55,
              }}
            >
              👤
            </Text>
          ),
        }}
      />

      <Tabs.Screen
        name="lesson/[lesson]"
        options={{ href: null, tabBarStyle: { display: 'none' } }}
      />
      <Tabs.Screen
        name="challenge/[challenge]"
        options={{ href: null, tabBarStyle: { display: 'none' } }}
      />
      <Tabs.Screen
        name="goals/new"
        options={{ href: null, tabBarStyle: { display: 'none' } }}
      />
    </Tabs>
  );
}
