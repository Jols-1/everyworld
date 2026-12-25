import { scenes } from '../data/scenes'
import type { GameState, SceneId } from '../types/game'

export const SAVE_VERSION = 1

export interface SaveFile {
  version: number
  state: GameState
}

export type ParseSaveResult =
  | { status: 'ok'; state: GameState }
  | { status: 'invalid'; reason: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSceneId(value: unknown): value is SceneId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(scenes, value)
}

export function serializeSave(state: GameState): string {
  const saveFile: SaveFile = {
    version: SAVE_VERSION,
    state: {
      currentSceneId: state.currentSceneId,
      player: {
        courage: state.player.courage,
      },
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

  if (typeof parsed.version !== 'number' || parsed.version !== SAVE_VERSION) {
    return { status: 'invalid', reason: 'The save version is missing or unsupported.' }
  }

  if (!isRecord(parsed.state)) {
    return { status: 'invalid', reason: 'The save data is missing its game state.' }
  }

  if (!isSceneId(parsed.state.currentSceneId)) {
    return { status: 'invalid', reason: 'The save refers to an unknown scene.' }
  }

  if (!isRecord(parsed.state.player)) {
    return { status: 'invalid', reason: 'The save data is missing player details.' }
  }

  const { courage } = parsed.state.player
  if (typeof courage !== 'number' || !Number.isFinite(courage)) {
    return { status: 'invalid', reason: 'The player courage value is invalid.' }
  }

  return {
    status: 'ok',
    state: {
      currentSceneId: parsed.state.currentSceneId,
      player: { courage },
    },
  }
}
