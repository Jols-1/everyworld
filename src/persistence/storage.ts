import type { GameState } from '../types/game'
import { parseSave, serializeSave } from './saveFormat'

export const SAVE_STORAGE_KEY = 'every-world-save'

export interface SaveStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export type LoadSaveResult =
  | { status: 'none' }
  | { status: 'ok'; state: GameState }
  | { status: 'invalid'; reason: string }
  | { status: 'error'; reason: string }

export type StorageWriteResult =
  | { status: 'ok' }
  | { status: 'error'; reason: string }

export function getBrowserStorage(): SaveStorage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadSave(storage: SaveStorage): LoadSaveResult {
  let raw: string | null

  try {
    raw = storage.getItem(SAVE_STORAGE_KEY)
  } catch {
    return { status: 'error', reason: 'Could not read saved game from browser storage.' }
  }

  if (raw === null) {
    return { status: 'none' }
  }

  return parseSave(raw)
}

export function writeSave(storage: SaveStorage, state: GameState): StorageWriteResult {
  try {
    storage.setItem(SAVE_STORAGE_KEY, serializeSave(state))
    return { status: 'ok' }
  } catch {
    return { status: 'error', reason: 'Could not save your game to browser storage.' }
  }
}

export function clearSave(storage: SaveStorage): StorageWriteResult {
  try {
    storage.removeItem(SAVE_STORAGE_KEY)
    return { status: 'ok' }
  } catch {
    return { status: 'error', reason: 'Could not clear your saved game from browser storage.' }
  }
}
