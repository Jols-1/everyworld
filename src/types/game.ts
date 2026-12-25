export type SceneId =
  | 'start'
  | 'village'
  | 'forest'
  | 'old_well'
  | 'well_bottom'
  | 'treasure'
  | 'ending'

export interface Player {
  courage: number
}

export interface GameState {
  currentSceneId: SceneId
  player: Player
}

export interface Choice {
  id: string
  text: string
  nextSceneId: SceneId
  courageChange?: number
}

export interface Scene {
  id: SceneId
  title: string
  body: string
  choices: Choice[]
}
