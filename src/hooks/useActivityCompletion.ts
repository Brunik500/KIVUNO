import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { createCompletionAttemptController } from '@/lib/completion-attempt';
import type { CompletionResult } from '@/lib/progress';

type Options = {
  activityKey: string;
  complete: () => Promise<CompletionResult>;
  onError?: (error: unknown) => void;
};

export function useActivityCompletion({ activityKey, complete, onError }: Options) {
  const [result, setResult] = useState<CompletionResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const controllerRef = useRef(createCompletionAttemptController());
  const completeRef = useRef(complete);
  const onErrorRef = useRef(onError);
  completeRef.current = complete;
  onErrorRef.current = onError;

  useFocusEffect(
    useCallback(() => {
      controllerRef.current.invalidate();
      setResult(null);
      setSaving(false);
      setError(null);
      return () => controllerRef.current.invalidate();
    }, [activityKey])
  );

  const finish = useCallback(async () => {
    setResult(null);
    setError(null);
    setSaving(true);
    const accepted = await controllerRef.current.run(
      () => completeRef.current(),
      (nextResult) => setResult(nextResult),
      (nextError) => {
        setError(nextError);
        onErrorRef.current?.(nextError);
      },
      () => setSaving(false)
    );
    return accepted;
  }, []);

  return { result, saving, error, finish };
}
