import { scenes } from '../data/scenes'
import { validatePlayerName } from '../engine/name'
import { DEFAULT_PROTAGONIST_NAME } from '../engine/nameConfig'
import type { GameState, SceneId } from '../types/game'

export const SAVE_VERSION = 3

export interface SaveFile {
  version: number
  state: GameState
}

export type ParseSaveResult =
  | { status: 'ok'; state: GameState }
  | { status: 'invalid'; reason: string }

type MigrateSaveResult =
  | { status: 'ok'; save: Record<string, unknown> }
  | { status: 'invalid'; reason: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSceneId(value: unknown): value is SceneId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(scenes, value)
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

/**
 * Pure migration step that upgrades older save shapes to SAVE_VERSION
 * before final validation runs. Rejects unknown or future versions safely.
 */
export function migrateSave(raw: Record<string, unknown>): MigrateSaveResult {
  if (typeof raw.version !== 'number' || !Number.isSafeInteger(raw.version)) {
    return { status: 'invalid', reason: 'The save version is missing or unsupported.' }
  }

  let current: Record<string, unknown> = raw

  if (current.version === 1) {
    if (!isRecord(current.state)) {
      return { status: 'invalid', reason: 'The save data is missing its game state.' }
    }

    if (!isRecord(current.state.player)) {
      return { status: 'invalid', reason: 'The save data is missing player details.' }
    }

    current = {
      version: 2,
      state: {
        currentSceneId: current.state.currentSceneId,
        player: {
          courage: current.state.player.courage,
          birthMinute: 0,
        },
        elapsedMinutes: 0,
      },
    }
  }

  if (current.version === 2) {
    if (!isRecord(current.state)) {
      return { status: 'invalid', reason: 'The save data is missing its game state.' }
    }

    if (!isRecord(current.state.player)) {
      return { status: 'invalid', reason: 'The save data is missing player details.' }
    }

    current = {
      version: 3,
      state: {
        currentSceneId: current.state.currentSceneId,
        player: {
          name: DEFAULT_PROTAGONIST_NAME,
          courage: current.state.player.courage,
          birthMinute: current.state.player.birthMinute,
        },
        elapsedMinutes: current.state.elapsedMinutes,
      },
    }
  }

  if (current.version !== SAVE_VERSION) {
    return { status: 'invalid', reason: 'The save version is missing or unsupported.' }
  }

  return { status: 'ok', save: current }
}

export function serializeSave(state: GameState): string {
  const saveFile: SaveFile = {
    version: SAVE_VERSION,
    state: {
      currentSceneId: state.currentSceneId,
      player: {
        name: state.player.name,
        courage: state.player.courage,
        birthMinute: state.player.birthMinute,
      },
      elapsedMinutes: state.elapsedMinutes,
    },
  }

  return JSON.stringify(saveFile)
}

export function parseSave(text: string): ParseSaveResult {
  let parsed: unknown

  try {
    parsed = JSON.parse(text)
  } catch {
    return { status: 'invalid', reason: 'The save file is not valid JSON.' }
  }

  if (!isRecord(parsed)) {
    return { status: 'invalid', reason: 'The save file must be a JSON object.' }
  }

  const migrated = migrateSave(parsed)
  if (migrated.status === 'invalid') {
    return migrated
  }

  const { state } = migrated.save
  if (!isRecord(state)) {
    return { status: 'invalid', reason: 'The save data is missing its game state.' }
  }

  if (!isSceneId(state.currentSceneId)) {
    return { status: 'invalid', reason: 'The save refers to an unknown scene.' }
  }

  if (!isRecord(state.player)) {
    return { status: 'invalid', reason: 'The save data is missing player details.' }
  }

  const { name, courage, birthMinute } = state.player
  if (typeof name !== 'string') {
    return { status: 'invalid', reason: 'The player name is missing or invalid.' }
  }

  const nameResult = validatePlayerName(name)
  if (nameResult.status === 'invalid') {
    return { status: 'invalid', reason: nameResult.reason }
  }

  if (typeof courage !== 'number' || !Number.isFinite(courage)) {
    return { status: 'invalid', reason: 'The player courage value is invalid.' }
  }

  if (!isNonNegativeSafeInteger(birthMinute)) {
    return { status: 'invalid', reason: 'The player birth time value is invalid.' }
  }

  const { elapsedMinutes } = state
  if (!isNonNegativeSafeInteger(elapsedMinutes)) {
    return { status: 'invalid', reason: 'The elapsed game time value is invalid.' }
  }

  if (birthMinute > elapsedMinutes) {
    return { status: 'invalid', reason: 'The player birth time cannot be after elapsed game time.' }
  }

  return {
    status: 'ok',
    state: {
      currentSceneId: state.currentSceneId,
      player: { name: nameResult.name, courage, birthMinute },
      elapsedMinutes,
    },
  }
}
