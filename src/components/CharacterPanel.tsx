import placeholderSprite from '../assets/protagonist-placeholder.svg'
import { getAge } from '../engine/time'
import type { GameState } from '../types/game'

interface CharacterPanelProps {
  gameState: GameState
}

export default function CharacterPanel({ gameState }: CharacterPanelProps) {
  const age = getAge(gameState)
  const unit = gameState.elapsedMinutes === 1 ? 'minute' : 'minutes'

  return (
    <aside className="character-panel" aria-label="Character">
      <img
        className="character-sprite"
        src={placeholderSprite}
        alt={`Placeholder portrait of ${gameState.player.name}`}
      />
      <div className="character-details">
        <p className="character-name">{gameState.player.name}</p>
        <p>Age: {age}</p>
        <p>Elapsed time: {gameState.elapsedMinutes} {unit}</p>
        <p>Courage: {gameState.player.courage}</p>
      </div>
    </aside>
  )
}
