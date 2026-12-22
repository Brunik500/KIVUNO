import type { KivunoChildState } from './storage';

export function completeGoalState(state: KivunoChildState): KivunoChildState {
  return {
    ...state,
    savings: Math.max(0, state.savings - state.goalKivunos),
    goalCompleted: true,
  };
}
