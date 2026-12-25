import { getAge } from '../engine/time'
import type { GameState } from '../types/game'

interface TimeStatusProps {
  gameState: GameState
}

export default function TimeStatus({ gameState }: TimeStatusProps) {
  const age = getAge(gameState)
  const unit = gameState.elapsedMinutes === 1 ? 'minute' : 'minutes'

  return (
    <section aria-label="Time and age">
      <p>Elapsed time: {gameState.elapsedMinutes} {unit}</p>
      <p>Age: {age}</p>
    </section>
  )
}
