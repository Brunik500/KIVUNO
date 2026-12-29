# KIVUNO development standards

These rules apply to the entire repository.

- Use `src/lib/progress.ts` for every XP-bearing completion. New activities must return the shared `CompletionResult`; UI code must never infer awarded XP from catalog values after completion.
- Use `useActivityCompletion` and `CompletionResultView` for activity completion flows. Results must belong to the current attempt and must be cleared on focus changes or navigation.
- Never announce XP unless `CompletionResult.awardedXp` is greater than zero. Repetitions, new zero-XP activities, and rewarded completions are distinct outcomes.
- Keep duplicate protection and the shared operation queue intact. Daily challenges are unique by local calendar date; do not replace date checks with general challenge history.
- Preserve streak behavior: same-day activity does not increment the streak, the following day increments it, and a gap resets it.
- Do not add XP rewards to goals or change savings, Kivunos, goal reservation, or completion rules without explicit authorization and regression tests.
- Use the centralized child routes for repeated module destinations and avoid stacking duplicate return screens.
- The Inicio, Aprender, Desafíos, Meta, and Perfil tab routes must use the shared `FocusResetScrollView`, which resets to y=0 without animation only when navigation focus is gained; never reset on renders, state changes, typing, or keyboard events.
- Use `react-native-safe-area-context`, avoid duplicated insets, and retain scrolling/keyboard avoidance for forms.
- Official child-facing terminology is `Inicio`, `Aprender`, `Desafíos`, `Meta`, and `Perfil`. Do not rename persisted identifiers or existing routes to match display labels.
- Use official graphics from `assets/branding`; preserve aspect ratio and do not regenerate or distort them.
- Every progress change requires regression coverage for first completion, repetition, daily date behavior, concurrency, persistence, streaks, levels, and announced-versus-awarded XP as applicable.
- Before each commit run `npm.cmd test`, `npm.cmd run typecheck`, `git diff --check`, and review `git status -sb` plus `git diff --stat`.
