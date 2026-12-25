import { useState } from 'react'
import type { Choice, Player, SceneId } from './types/game'
import { scenes } from './data/scenes.ts'
import SceneView from './components/SceneView.tsx'

export default function App() {
  const [currentSceneId, setCurrentSceneId] = useState<SceneId>('start')
  const [player, setPlayer] = useState<Player>({ courage: 0 })
  const [isGameOver, setIsGameOver] = useState(false)

  const scene = scenes[currentSceneId]

  function handleChoice(choice: Choice) {
    setPlayer({
      ...player,
      courage: player.courage + (choice.courageChange ?? 0),
    })

    if (choice.nextSceneId !== null) {
      setCurrentSceneId(choice.nextSceneId)
    } else {
      setIsGameOver(true)
    }
  }

  function handleRestart() {
    setCurrentSceneId('start')
    setPlayer({ courage: 0 })
    setIsGameOver(false)
  }

  if (!scene) {
    return <p>Scene not found.</p>
  }

  const displayedScene = isGameOver
    ? { ...scene, choices: [] }
    : scene

  return (
    <main>
      <p>Courage: {player.courage}</p>

      <SceneView scene={displayedScene} onChoose={handleChoice} />

      {isGameOver && (
        <button onClick={handleRestart}>
          Start over
        </button>
      )}
    </main>
  )
}
