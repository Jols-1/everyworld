
import type { Choice, Scene } from '../types/game'

interface SceneViewProps {
  scene: Scene
  onChoose: (choice: Choice) => void
}

export default function SceneView({ scene, onChoose }: SceneViewProps) {
  return (
    <>
      <h1>{scene.title}</h1>
      <p>{scene.body}</p>

      {scene.choices.length > 0 ? (
        <div>
          {scene.choices.map((choice) => (
            <button
              key={choice.id}
              onClick={() => onChoose(choice)}
            >
              {choice.text}
            </button>
          ))}
        </div>
      ) : (
        <p>The end.</p>
      )}
    </>
  )
}
