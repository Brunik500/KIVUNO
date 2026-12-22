import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KButton } from '@/components/ui/KButton';
import { getCompletionPresentation } from '@/lib/completion-presentation';
import type { CompletionResult } from '@/lib/progress';
import { colors, spacing } from '@/theme/tokens';

type Props = {
  result: CompletionResult;
  emoji: string;
  children?: ReactNode;
  reviewMessage?: string;
  backLabel: string;
  onBack: () => void;
};

export function CompletionResultView({
  result,
  emoji,
  children,
  reviewMessage,
  backLabel,
  onBack,
}: Props) {
  const presentation = getCompletionPresentation(result, reviewMessage);
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.result}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.title}>{presentation.title}</Text>
        {children}
        <Text style={styles.message}>{presentation.message}</Text>
        <KButton label={backLabel} onPress={onBack} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  result: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    gap: 16,
    backgroundColor: colors.background,
  },
  emoji: { fontSize: 58, textAlign: 'center' },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  message: {
    color: colors.green,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '900',
    textAlign: 'center',
  },
});
