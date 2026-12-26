import { describe, expect, it } from 'vitest'
import { DEFAULT_PROTAGONIST_NAME, MAX_NAME_LENGTH } from '../engine/nameConfig'
import type { GameState } from '../types/game'
import { parseSave, SAVE_VERSION, serializeSave } from './saveFormat'

describe('saveFormat', () => {
  const sampleState: GameState = {
    currentSceneId: 'well_bottom',
    player: { name: 'Ada', courage: 3, birthMinute: 0 },
    elapsedMinutes: 45,
  }

  it('uses save version 3', () => {
    expect(SAVE_VERSION).toBe(3)
  })

  it('migrates a version 1 save through v2 to v3 with defaults', () => {
    const v1Save = JSON.stringify({
      version: 1,
      state: {
        currentSceneId: 'old_well',
        player: { courage: 2 },
      },
    })

    expect(parseSave(v1Save)).toEqual({
      status: 'ok',
      state: {
        currentSceneId: 'old_well',
        player: { name: DEFAULT_PROTAGONIST_NAME, courage: 2, birthMinute: 0 },
        elapsedMinutes: 0,
      },
    })
  })

  it('migrates a version 2 save to version 3 with DEFAULT_PROTAGONIST_NAME', () => {
    const v2Save = JSON.stringify({
      version: 2,
      state: {
        currentSceneId: 'village',
        player: { courage: 1, birthMinute: 0 },
        elapsedMinutes: 30,
      },
    })

    expect(parseSave(v2Save)).toEqual({
      status: 'ok',
      state: {
        currentSceneId: 'village',
        player: { name: DEFAULT_PROTAGONIST_NAME, courage: 1, birthMinute: 0 },
        elapsedMinutes: 30,
      },
    })
  })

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
    const zeroVersion = JSON.stringify({ version: 0, state: sampleState })
    const negativeVersion = JSON.stringify({ version: -1, state: sampleState })
    const decimalVersion = JSON.stringify({ version: 1.5, state: sampleState })
    const futureVersion = JSON.stringify({ version: 4, state: sampleState })
    const wrongVersion = JSON.stringify({ version: 99, state: sampleState })
    const stringVersion = JSON.stringify({ version: '3', state: sampleState })

    expect(parseSave(missingVersion).status).toBe('invalid')
    expect(parseSave(zeroVersion).status).toBe('invalid')
    expect(parseSave(negativeVersion).status).toBe('invalid')
    expect(parseSave(decimalVersion).status).toBe('invalid')
    expect(parseSave(futureVersion).status).toBe('invalid')
    expect(parseSave(wrongVersion).status).toBe('invalid')
    expect(parseSave(stringVersion).status).toBe('invalid')
  })

  it('rejects a missing, non-string, empty, too-long, or disallowed player name', () => {
    const missingName = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { courage: 0, birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const numberName = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 123, courage: 0, birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const emptyName = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: '   ', courage: 0, birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const tooLongName = JSON.stringify({
      version: SAVE_VERSION,
      state: {
        currentSceneId: 'start',
        player: { name: 'a'.repeat(MAX_NAME_LENGTH + 1), courage: 0, birthMinute: 0 },
        elapsedMinutes: 0,
      },
    })
    const controlCharName = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada\u202ELovelace', courage: 0, birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const brailleBlankName = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: '\u2800', courage: 0, birthMinute: 0 }, elapsedMinutes: 0 },
    })

    expect(parseSave(missingName).status).toBe('invalid')
    expect(parseSave(numberName).status).toBe('invalid')
    expect(parseSave(emptyName).status).toBe('invalid')
    expect(parseSave(tooLongName).status).toBe('invalid')
    expect(parseSave(controlCharName).status).toBe('invalid')
    expect(parseSave(brailleBlankName).status).toBe('invalid')
  })

  it('normalizes a valid player name on load', () => {
    const paddedName = JSON.stringify({
      version: SAVE_VERSION,
      state: {
        currentSceneId: 'start',
        player: { name: '  Ada   Lovelace  ', courage: 0, birthMinute: 0 },
        elapsedMinutes: 0,
      },
    })

    expect(parseSave(paddedName)).toEqual({
      status: 'ok',
      state: {
        currentSceneId: 'start',
        player: { name: 'Ada Lovelace', courage: 0, birthMinute: 0 },
        elapsedMinutes: 0,
      },
    })
  })

  it('rejects an unknown scene id', () => {
    const unknownScene = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'secret_castle', player: { name: 'Ada', courage: 1, birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const prototypeKey = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'toString', player: { name: 'Ada', courage: 1, birthMinute: 0 }, elapsedMinutes: 0 },
    })

    expect(parseSave(unknownScene).status).toBe('invalid')
    expect(parseSave(prototypeKey).status).toBe('invalid')
  })

  it('rejects a missing or non-object player', () => {
    const missingPlayer = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', elapsedMinutes: 0 },
    })
    const nullPlayer = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: null, elapsedMinutes: 0 },
    })
    const arrayPlayer = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: [], elapsedMinutes: 0 },
    })

    expect(parseSave(missingPlayer).status).toBe('invalid')
    expect(parseSave(nullPlayer).status).toBe('invalid')
    expect(parseSave(arrayPlayer).status).toBe('invalid')
  })

  it('rejects a non-numeric or non-finite courage value', () => {
    const stringCourage = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: '2', birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const nullCourage = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: null, birthMinute: 0 }, elapsedMinutes: 0 },
    })
    const missingCourage = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', birthMinute: 0 }, elapsedMinutes: 0 },
    })

    expect(parseSave(stringCourage).status).toBe('invalid')
    expect(parseSave(nullCourage).status).toBe('invalid')
    expect(parseSave(missingCourage).status).toBe('invalid')
  })

  it('rejects invalid elapsedMinutes and birthMinute values', () => {
    const negativeElapsed = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: 0, birthMinute: 0 }, elapsedMinutes: -5 },
    })
    const decimalElapsed = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: 0, birthMinute: 0 }, elapsedMinutes: 1.5 },
    })
    const stringElapsed = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: 0, birthMinute: 0 }, elapsedMinutes: '10' },
    })
    const missingElapsed = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: 0, birthMinute: 0 } },
    })
    const negativeBirth = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: 0, birthMinute: -1 }, elapsedMinutes: 10 },
    })
    const decimalBirth = JSON.stringify({
      version: SAVE_VERSION,
      state: { currentSceneId: 'start', player: { name: 'Ada', courage: 0, birthMinute: 0.5 }, elapsedMinutes: 10 },
    })
    const unsafeLargeElapsed = JSON.stringify({
      version: SAVE_VERSION,
      state: {
        currentSceneId: 'start',
        player: { name: 'Ada', courage: 0, birthMinute: 0 },
        elapsedMinutes: Number.MAX_SAFE_INTEGER + 1,
      },
    })
    const unsafeLargeBirth = JSON.stringify({
      version: SAVE_VERSION,
      state: {
        currentSceneId: 'start',
        player: { name: 'Ada', courage: 0, birthMinute: Number.MAX_SAFE_INTEGER + 1 },
        elapsedMinutes: Number.MAX_SAFE_INTEGER + 1,
      },
    })

    expect(parseSave(negativeElapsed).status).toBe('invalid')
    expect(parseSave(decimalElapsed).status).toBe('invalid')
    expect(parseSave(stringElapsed).status).toBe('invalid')
    expect(parseSave(missingElapsed).status).toBe('invalid')
    expect(parseSave(negativeBirth).status).toBe('invalid')
    expect(parseSave(decimalBirth).status).toBe('invalid')
    expect(parseSave(unsafeLargeElapsed).status).toBe('invalid')
    expect(parseSave(unsafeLargeBirth).status).toBe('invalid')
  })

  it('rejects a save where birthMinute is greater than elapsedMinutes', () => {
    const birthAfterElapsed = JSON.stringify({
      version: SAVE_VERSION,
      state: {
        currentSceneId: 'start',
        player: { name: 'Ada', courage: 0, birthMinute: 20 },
        elapsedMinutes: 10,
      },
    })

    expect(parseSave(birthAfterElapsed).status).toBe('invalid')
  })
})
