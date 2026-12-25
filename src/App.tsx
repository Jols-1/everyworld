import { useState } from 'react'
import type { Choice, GameState } from './types/game'
import { applyChoice } from './engine/applyChoice'
import { createInitialState } from './engine/initialState'
import { scenes } from './data/scenes'
import SceneView from './components/SceneView'

export default function App() {
  const [gameState, setGameState] = useState<GameState>(createInitialState)

  const scene = scenes[gameState.currentSceneId]

  function handleChoice(choice: Choice) {
    setGameState((currentState) => applyChoice(currentState, choice))
  }

  function handleRestart() {
    setGameState(createInitialState())
  }

  return (
    <main>
      <p>Courage: {gameState.player.courage}</p>

      <SceneView scene={scene} onChoose={handleChoice} />

      {scene.choices.length === 0 && (
        <button onClick={handleRestart}>
          Start over
        </button>
      )}
    </main>
  )
}
