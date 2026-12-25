import { useState } from 'react'
  import type { Choice } from './types/game'
  import { scenes } from './Data/scenes.ts'

  export default function App() {
    const [currentSceneId, setCurrentSceneId] = useState<string>('start')
    const scene = scenes[currentSceneId]

    function handleChoice(choice: Choice) {
      if (choice.nextSceneId) {
        setCurrentSceneId(choice.nextSceneId)
      } else {
        // End of the road
        setCurrentSceneId('start')
      }
    }

    if (!scene) {
      return <p>Scene not found.</p>
    }

    return (
      <main>
        <h1>{scene.title}</h1>
        <p>{scene.body}</p>

        {scene.choices.length > 0 ? (
          <div>
            {scene.choices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleChoice(choice)}
              >
                {choice.text}
              </button>
            ))}
          </div>
        ) : (
          <p>The end.</p>
        )}
      </main>
    )
  }