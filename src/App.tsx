
import { useState } from 'react'
import type { Choice, SceneId } from './types/game'
import { scenes } from './Data/scenes.ts'
import SceneView from './components/SceneView.tsx'

export default function App() {
  const [currentSceneId, setCurrentSceneId] = useState<SceneId>('start')

  const scene = scenes[currentSceneId]

  function handleChoice(choice: Choice) {
    if (choice.nextSceneId !== null) {
      setCurrentSceneId(choice.nextSceneId)
    }
  }

  function handleRestart() {
    setCurrentSceneId('start')
  }

  if (!scene) {
    return <p>Scene not found.</p>
  }

  const isEnding = scene.choices.length === 0

  return (
    <main>
      <SceneView scene={scene} onChoose={handleChoice} />

      {isEnding && (
        <button onClick={handleRestart}>
          Start over
        </button>
      )}
    </main>
  )
}
