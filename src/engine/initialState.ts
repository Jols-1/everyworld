import type { GameState } from '../types/game'

export function createInitialState(): GameState {
  return {
    currentSceneId: 'start',
    player: {
      courage: 0,
      birthMinute: 0,
    },
    elapsedMinutes: 0,
  }
}
