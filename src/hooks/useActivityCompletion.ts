import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  createCompletionAttemptController,
  getCurrentCompletionResult,
  type CompletionResultSnapshot,
} from '@/lib/completion-attempt';
import type { CompletionResult } from '@/lib/progress';

type Options = {
  activityKey: string;
  complete: () => Promise<CompletionResult>;
  onError?: (error: unknown) => void;
};

export function useActivityCompletion({ activityKey, complete, onError }: Options) {
  const [resultSnapshot, setResultSnapshot] = useState<CompletionResultSnapshot<CompletionResult> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const controllerRef = useRef(createCompletionAttemptController());
  const focusGenerationRef = useRef(0);
  const activityKeyRef = useRef(activityKey);
  const completeRef = useRef(complete);
  const onErrorRef = useRef(onError);
  completeRef.current = complete;
  onErrorRef.current = onError;
  activityKeyRef.current = activityKey;

  useFocusEffect(
    useCallback(() => {
      focusGenerationRef.current += 1;
      controllerRef.current.invalidate();
      setResultSnapshot(null);
      setSaving(false);
      setError(null);
      return () => {
        focusGenerationRef.current += 1;
        controllerRef.current.invalidate();
      };
    }, [activityKey])
  );

  const finish = useCallback(async () => {
    const attemptActivityKey = activityKeyRef.current;
    const attemptFocusGeneration = focusGenerationRef.current;
    setResultSnapshot(null);
    setError(null);
    setSaving(true);
    const accepted = await controllerRef.current.run(
      () => completeRef.current(),
      (nextResult) => setResultSnapshot({
        activityKey: attemptActivityKey,
        focusGeneration: attemptFocusGeneration,
        result: nextResult,
      }),
      (nextError) => {
        setError(nextError);
        onErrorRef.current?.(nextError);
      },
      () => setSaving(false)
    );
    return accepted;
  }, []);

  const result = getCurrentCompletionResult(resultSnapshot, activityKey, focusGenerationRef.current);
  return { result, saving, error, finish };
}
