import type { Choice, GameState } from '../types/game'

export function applyChoice(state: GameState, choice: Choice): GameState {
  return {
    currentSceneId: choice.nextSceneId,
    player: {
      ...state.player,
      courage: state.player.courage + (choice.courageChange ?? 0),
    },
    elapsedMinutes: state.elapsedMinutes + (choice.timeCost ?? 0),
  }
}
