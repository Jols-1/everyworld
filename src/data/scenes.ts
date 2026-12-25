import type { Scene, SceneId } from '../types/game'

export const scenes: Record<SceneId, Scene> = {
  start: {
    id: 'start',
    title: 'Crossroads',
    body: 'You stand at a fork in the path. The air smells like rain.',
    choices: [
      { id: 'go_left', text: 'Go left toward the village', nextSceneId: 'village', timeCost: 15 },
      { id: 'go_right', text: 'Go right into the forest', nextSceneId: 'forest', timeCost: 20 },
    ],
  },

  village: {
    id: 'village',
    title: 'Village Square',
    body: 'A quiet village with smoke rising from chimneys.',
    choices: [
      { id: 'back', text: 'Return to the crossroads', nextSceneId: 'start', timeCost: 15 },
      { id: 'visit_well', text: 'Visit the old well', nextSceneId: 'old_well', timeCost: 10 },
      { id: 'end', text: 'Rest here and end your journey', nextSceneId: 'ending' },
    ],
  },

  forest: {
    id: 'forest',
    title: 'Dark Forest',
    body: 'The trees close in around you.',
    choices: [
      { id: 'back', text: 'Return to the crossroads', nextSceneId: 'start', timeCost: 20 },
    ],
  },

  old_well: {
    id: 'old_well',
    title: 'The Old Well',
    body: 'An abandoned stone well stands beneath the trees. A faint blue light flickers far below.',
    choices: [
      { id: 'look_inside', text: 'Climb down and investigate', nextSceneId: 'well_bottom', courageChange: 1, timeCost: 10 },
      { id: 'return', text: 'Return to the village', nextSceneId: 'village', timeCost: 10 },
    ],
  },

  well_bottom: {
    id: 'well_bottom',
    title: 'Beneath the Village',
    body: 'At the bottom of the well, you find a small chamber and a sealed wooden chest.',
    choices: [
      { id: 'open_chest', text: 'Open the chest', nextSceneId: 'treasure', courageChange: 1, timeCost: 5 },
      { id: 'climb_out', text: 'Climb back up', nextSceneId: 'old_well', timeCost: 10 },
    ],
  },

  treasure: {
    id: 'treasure',
    title: 'A Forgotten Keepsake',
    body: 'Inside the chest rests an old silver pendant. Someone must have hidden it here long ago.',
    choices: [
      { id: 'return_village', text: 'Take the pendant and return to the village', nextSceneId: 'village', timeCost: 15 },
      { id: 'stay', text: 'End your journey here', nextSceneId: 'ending' },
    ],
  },

  ending: {
    id: 'ending',
    title: 'The End',
    body: 'Your journey comes to a quiet close.',
    choices: [],
  },
}
