import type { GameState } from '../types/game'
import { MINUTES_PER_YEAR } from './timeConfig'

/**
 * Derives the protagonist's whole-year age from the authoritative game clock
 * and their birth reference. Never increment age directly.
 */
export function getAge(state: GameState): number {
  const livedMinutes = state.elapsedMinutes - state.player.birthMinute
  return Math.floor(livedMinutes / MINUTES_PER_YEAR)
}
