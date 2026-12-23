export interface Choice {
    id: string
    text: string
    nextSceneId: string | null
  }

  export interface Scene {
    id: string
    title: string
    body: string
    choices: Choice[]
  }