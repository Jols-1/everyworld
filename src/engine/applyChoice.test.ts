import { describe, expect, it } from 'vitest'
import { applyChoice } from './applyChoice'
import type { Choice, GameState } from '../types/game'

describe('applyChoice', () => {
  const initialState: GameState = {
    currentSceneId: 'start',
    player: { courage: 2 },
  }

  it('adds the courage change to the player', () => {
    const choice: Choice = {
      id: 'climb',
      text: 'Climb down',
      nextSceneId: 'well_bottom',
      courageChange: 1,
    }

    const nextState = applyChoice(initialState, choice)

    expect(nextState.player.courage).toBe(3)
  })

  it('uses zero when courageChange is missing', () => {
    const choice: Choice = {
      id: 'return',
      text: 'Return',
      nextSceneId: 'village',
    }

    const nextState = applyChoice(initialState, choice)

    expect(nextState.player.courage).toBe(2)
  })

  it('returns a new state without changing the original state', () => {
    const choice: Choice = {
      id: 'open_chest',
      text: 'Open the chest',
      nextSceneId: 'treasure',
      courageChange: 1,
    }

    const nextState = applyChoice(initialState, choice)

    expect(nextState).not.toBe(initialState)
    expect(nextState.player).not.toBe(initialState.player)
    expect(initialState.currentSceneId).toBe('start')
    expect(initialState.player.courage).toBe(2)
  })

  it('moves to the scene selected by the choice', () => {
    const choice: Choice = {
      id: 'go_left',
      text: 'Go left',
      nextSceneId: 'village',
    }

    expect(applyChoice(initialState, choice).currentSceneId).toBe('village')
  })
})
