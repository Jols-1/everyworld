import { describe, expect, it } from 'vitest'
import { createInitialState } from './initialState'
import { scenes } from '../data/scenes'

describe('scene definitions', () => {
  it('sends every choice to an existing scene', () => {
    for (const scene of Object.values(scenes)) {
      for (const choice of scene.choices) {
        expect(scenes[choice.nextSceneId]).toBeDefined()
      }
    }
  })

  it('keeps each scene id equal to its key', () => {
    for (const [sceneId, scene] of Object.entries(scenes)) {
      expect(scene.id).toBe(sceneId)
    }
  })

  it('has no dead ends outside the ending scene', () => {
    for (const scene of Object.values(scenes)) {
      if (scene.id !== 'ending') {
        expect(scene.choices.length).toBeGreaterThan(0)
      }
    }
  })

  it('uses non-negative safe whole numbers for every timeCost', () => {
    for (const scene of Object.values(scenes)) {
      for (const choice of scene.choices) {
        if (choice.timeCost !== undefined) {
          expect(Number.isSafeInteger(choice.timeCost)).toBe(true)
          expect(choice.timeCost).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })
})

describe('initial game state', () => {
  it('starts at an existing scene with the initial player values', () => {
    const initialState = createInitialState('Ada')

    expect(initialState).toEqual({
      currentSceneId: 'start',
      player: { name: 'Ada', courage: 0, birthMinute: 0 },
      elapsedMinutes: 0,
    })
    expect(scenes[initialState.currentSceneId]).toBeDefined()
  })

  it('returns a fresh state each time', () => {
    const firstState = createInitialState('Ada')
    const secondState = createInitialState('Ada')

    expect(firstState).not.toBe(secondState)
    expect(firstState.player).not.toBe(secondState.player)
  })
})
