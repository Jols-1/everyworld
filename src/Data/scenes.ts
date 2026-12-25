import type { Scene } from '../types/game'

  export const scenes: Record<string, Scene> = {
    start: {
      id: 'start',
      title: 'Crossroads',
      body: 'You stand at a fork in the path. The air smells like rain.',
      choices: [
        { id: 'go_left', text: 'Go left toward the village', nextSceneId: 'village' },
        { id: 'go_right', text: 'Go right into the forest', nextSceneId: 'forest' },
      ],
    },
    village: {
      id: 'village',
      title: 'Village Square',
      body: 'A quiet village with smoke rising from chimneys.',
      choices: [
        { id: 'back', text: 'Return to the crossroads', nextSceneId: 'start' },
        { id: 'end', text: 'Rest here and end your journey', nextSceneId: null },
      ],
    },
    forest: {
      id: 'forest',
      title: 'Dark Forest',
      body: 'The trees close in around you.',
      choices: [
        { id: 'back', text: 'Return to the crossroads', nextSceneId: 'start' },
      ],
    },
  }