import { describe, expect, it, vi } from 'vitest'
import type { GameState } from '../types/game'
import { clearSave, loadSave, SAVE_STORAGE_KEY, writeSave, type SaveStorage } from './storage'

function createFakeStorage(initial?: Record<string, string>): SaveStorage {
  const data = new Map<string, string>(initial ? Object.entries(initial) : [])

  return {
    getItem(key) {
      return data.get(key) ?? null
    },
    setItem(key, value) {
      data.set(key, value)
    },
    removeItem(key) {
      data.delete(key)
    },
  }
}

function createThrowingStorage(): SaveStorage {
  return {
    getItem() {
      throw new Error('storage unavailable')
    },
    setItem() {
      throw new Error('storage full')
    },
    removeItem() {
      throw new Error('storage unavailable')
    },
  }
}

describe('storage', () => {
  const sampleState: GameState = {
    currentSceneId: 'village',
    player: { name: 'Ada', courage: 2, birthMinute: 0 },
    elapsedMinutes: 15,
  }

  it('returns none when no save exists and does not create one', () => {
    const storage = createFakeStorage()
    const setItemSpy = vi.spyOn(storage, 'setItem')

    const result = loadSave(storage)

    expect(result).toEqual({ status: 'none' })
    expect(setItemSpy).not.toHaveBeenCalled()
    expect(storage.getItem(SAVE_STORAGE_KEY)).toBeNull()
  })

  it('writes, loads, and clears a valid save', () => {
    const storage = createFakeStorage()

    expect(writeSave(storage, sampleState)).toEqual({ status: 'ok' })
    expect(loadSave(storage)).toEqual({ status: 'ok', state: sampleState })
    expect(clearSave(storage)).toEqual({ status: 'ok' })
    expect(loadSave(storage)).toEqual({ status: 'none' })
  })

  it('returns invalid without overwriting or removing a corrupted save', () => {
    const corrupted = '{bad json'
    const storage = createFakeStorage({ [SAVE_STORAGE_KEY]: corrupted })
    const setItemSpy = vi.spyOn(storage, 'setItem')
    const removeItemSpy = vi.spyOn(storage, 'removeItem')

    const result = loadSave(storage)

    expect(result.status).toBe('invalid')
    expect(setItemSpy).not.toHaveBeenCalled()
    expect(removeItemSpy).not.toHaveBeenCalled()
    expect(storage.getItem(SAVE_STORAGE_KEY)).toBe(corrupted)
  })

  it('does not crash when storage throws', () => {
    const storage = createThrowingStorage()

    expect(loadSave(storage).status).toBe('error')
    expect(writeSave(storage, sampleState).status).toBe('error')
    expect(clearSave(storage).status).toBe('error')
  })
})
