import { describe, expect, it } from 'vitest'
import { createInitialState } from './initialState'
import { scenes } from '../data/scenes'
import type { Scene, SceneId } from '../types/game'

describe('scene definitions', () => {
  it('sends every choice to an existing scene', () => {
    for (const scene of Object.values(scenes)) {
      for (const choice of scene.choices) {
        expect(scenes[choice.nextSceneId]).toBeDefined()
      }
    }
  })

  it('keeps each scene id equal to its key', () => {
    for (const [sceneId, scene] of Object.entries(scenes) as [SceneId, Scene][]) {
      expect(scene.id).toBe(sceneId)
    }
  })
})

describe('initial game state', () => {
  it('starts at an existing scene with the initial player values', () => {
    const initialState = createInitialState()

    expect(scenes[initialState.currentSceneId]).toBeDefined()
    expect(initialState.player.courage).toBe(0)
  })

  it('returns a fresh state each time', () => {
    const firstState = createInitialState()
    const secondState = createInitialState()

    expect(firstState).not.toBe(secondState)
    expect(firstState.player).not.toBe(secondState.player)
  })
})
