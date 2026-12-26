import { describe, expect, it } from 'vitest'
import { applyChoice } from './applyChoice'
import type { Choice, GameState } from '../types/game'

describe('applyChoice', () => {
  const initialState: GameState = {
    currentSceneId: 'start',
    player: { name: 'Ada', courage: 2, birthMinute: 0 },
    elapsedMinutes: 30,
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

  it('advances elapsedMinutes by exactly timeCost', () => {
    const choice: Choice = {
      id: 'walk',
      text: 'Walk to the village',
      nextSceneId: 'village',
      timeCost: 15,
    }

    const nextState = applyChoice(initialState, choice)

    expect(nextState.elapsedMinutes).toBe(45)
  })

  it('adds zero elapsedMinutes when timeCost is missing', () => {
    const choice: Choice = {
      id: 'rest',
      text: 'Rest here',
      nextSceneId: 'ending',
    }

    const nextState = applyChoice(initialState, choice)

    expect(nextState.elapsedMinutes).toBe(30)
  })

  it('returns a new state without changing the original state', () => {
    const choice: Choice = {
      id: 'open_chest',
      text: 'Open the chest',
      nextSceneId: 'treasure',
      courageChange: 1,
      timeCost: 5,
    }

    const nextState = applyChoice(initialState, choice)

    expect(nextState).not.toBe(initialState)
    expect(nextState.player).not.toBe(initialState.player)
    expect(nextState.player.name).toBe('Ada')
    expect(initialState.currentSceneId).toBe('start')
    expect(initialState.player.name).toBe('Ada')
    expect(initialState.player.courage).toBe(2)
    expect(initialState.player.birthMinute).toBe(0)
    expect(initialState.elapsedMinutes).toBe(30)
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
