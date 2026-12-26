import { describe, expect, it } from 'vitest'
import { getAge } from './time'
import { MINUTES_PER_YEAR } from './timeConfig'
import type { GameState } from '../types/game'

function makeState(elapsedMinutes: number, birthMinute: number): GameState {
  return {
    currentSceneId: 'start',
    player: {
      name: 'Ada',
      courage: 0,
      birthMinute,
    },
    elapsedMinutes,
  }
}

describe('getAge', () => {
  it('starts at age 0 when elapsed time equals birthMinute', () => {
    expect(getAge(makeState(0, 0))).toBe(0)
    expect(getAge(makeState(50, 50))).toBe(0)
  })

  it('rounds down to whole completed years', () => {
    expect(getAge(makeState(MINUTES_PER_YEAR - 1, 0))).toBe(0)
    expect(getAge(makeState(MINUTES_PER_YEAR, 0))).toBe(1)
    expect(getAge(makeState(MINUTES_PER_YEAR * 2 + 15, 0))).toBe(2)
  })

  it('derives age from the difference between elapsedMinutes and birthMinute', () => {
    expect(getAge(makeState(MINUTES_PER_YEAR * 3 + 30, MINUTES_PER_YEAR))).toBe(2)
    expect(getAge(makeState(MINUTES_PER_YEAR + 10, 20))).toBe(0)
  })
})
