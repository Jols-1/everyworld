export type SceneId =
  | 'start'
  | 'village'
  | 'forest'
  | 'old_well'
  | 'well_bottom'
  | 'treasure'
  | 'ending'

export interface Player {
  name: string
  courage: number
  birthMinute: number
}

export interface GameState {
  currentSceneId: SceneId
  player: Player
  elapsedMinutes: number
}

export interface Choice {
  id: string
  text: string
  nextSceneId: SceneId
  courageChange?: number
  timeCost?: number
}

export interface Scene {
  id: SceneId
  title: string
  body: string
  choices: Choice[]
}
