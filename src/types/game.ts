
export type SceneId =
  | 'start'
  | 'village'
  | 'forest'
  | 'old_well'
  | 'well_bottom'
  | 'treasure'

export interface Choice {
  id: string
  text: string
  nextSceneId: SceneId | null
}

export interface Scene {
  id: SceneId
  title: string
  body: string
  choices: Choice[]
}
