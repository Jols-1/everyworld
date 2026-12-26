import type { GameState } from '../types/game'

export function createInitialState(name: string): GameState {
  return {
    currentSceneId: 'start',
    player: {
      name,
      courage: 0,
      birthMinute: 0,
    },
    elapsedMinutes: 0,
  }
}
