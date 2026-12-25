import { describe, expect, it } from 'vitest'
import type { GameState } from '../types/game'
import { parseSave, SAVE_VERSION, serializeSave } from './saveFormat'

describe('saveFormat', () => {
  const sampleState: GameState = {
    currentSceneId: 'well_bottom',
    player: { courage: 3 },
  }

  it('serializes and parses back to the same state', () => {
    const text = serializeSave(sampleState)
    const parsedJson = JSON.parse(text) as { version: number; state: GameState }

    expect(parsedJson).toEqual({
      version: SAVE_VERSION,
      state: sampleState,
    })

    expect(parseSave(text)).toEqual({
      status: 'ok',
      state: sampleState,
    })
  })

  it('rejects invalid JSON without throwing', () => {
    expect(parseSave('{not valid json').status).toBe('invalid')
    expect(parseSave('').status).toBe('invalid')
  })

  it('rejects null and arrays without throwing', () => {
    expect(parseSave('null').status).toBe('invalid')
    expect(parseSave('[]').status).toBe('invalid')
    expect(parseSave(JSON.stringify([1, 2, 3])).status).toBe('invalid')
  })

  it('rejects a missing or unsupported version', () => {
    const missingVersion = JSON.stringify({ state: sampleState })
    const wrongVersion = JSON.stringify({ version: 99, state: sampleState })
    const stringVersion = JSON.stringify({ version: '1', state: sampleState })

    expect(parseSave(missingVersion).status).toBe('invalid')
    expect(parseSave(wrongVersion).status).toBe('invalid')
    expect(parseSave(stringVersion).status).toBe('invalid')
  })

  it('rejects an unknown scene id', () => {
    const unknownScene = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'secret_castle', player: { courage: 1 } },
    })
    const prototypeKey = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'toString', player: { courage: 1 } },
    })

    expect(parseSave(unknownScene).status).toBe('invalid')
    expect(parseSave(prototypeKey).status).toBe('invalid')
  })

  it('rejects a missing or non-object player', () => {
    const missingPlayer = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start' },
    })
    const nullPlayer = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: null },
    })
    const arrayPlayer = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: [] },
    })

    expect(parseSave(missingPlayer).status).toBe('invalid')
    expect(parseSave(nullPlayer).status).toBe('invalid')
    expect(parseSave(arrayPlayer).status).toBe('invalid')
  })

  it('rejects a non-numeric or non-finite courage value', () => {
    const stringCourage = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { courage: '2' } },
    })
    const nullCourage = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { courage: null } },
    })
    const missingCourage = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: {} },
    })

    expect(parseSave(stringCourage).status).toBe('invalid')
    expect(parseSave(nullCourage).status).toBe('invalid')
    expect(parseSave(missingCourage).status).toBe('invalid')
  })
})
