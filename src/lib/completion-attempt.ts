export function createCompletionAttemptController() {
  let generation = 0;
  let running = false;

  return {
    invalidate() {
      generation += 1;
      running = false;
    },

    async run<T>(
      operation: () => Promise<T>,
      onResult: (result: T) => void,
      onError?: (error: unknown) => void,
      onSettled?: () => void
    ): Promise<boolean> {
      if (running) return false;
      running = true;
      const attempt = ++generation;
      try {
        const result = await operation();
        if (attempt === generation) onResult(result);
      } catch (error) {
        if (attempt === generation) onError?.(error);
      } finally {
        if (attempt === generation) {
          running = false;
          onSettled?.();
        }
      }
      return true;
    },
  };
}
