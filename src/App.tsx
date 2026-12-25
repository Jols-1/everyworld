import { useRef, useState, type ChangeEvent } from 'react'
import type { Choice, GameState } from './types/game'
import { applyChoice } from './engine/applyChoice'
import { createInitialState } from './engine/initialState'
import { scenes } from './data/scenes'
import { parseSave, serializeSave } from './persistence/saveFormat'
import { clearSave, getBrowserStorage, loadSave, writeSave } from './persistence/storage'
import SceneView from './components/SceneView'
import TimeStatus from './components/TimeStatus'

interface StartupState {
  gameState: GameState
  invalidSaveReason: string | null
  storageWarning: string | null
}

function loadInitialState(): StartupState {
  const storage = getBrowserStorage()
  if (storage === null) {
    return {
      gameState: createInitialState(),
      invalidSaveReason: null,
      storageWarning: 'Browser storage is unavailable. Progress will not be saved automatically.',
    }
  }

  const result = loadSave(storage)

  if (result.status === 'ok') {
    return {
      gameState: result.state,
      invalidSaveReason: null,
      storageWarning: null,
    }
  }

  if (result.status === 'invalid') {
    return {
      gameState: createInitialState(),
      invalidSaveReason: result.reason,
      storageWarning: null,
    }
  }

  if (result.status === 'error') {
    return {
      gameState: createInitialState(),
      invalidSaveReason: null,
      storageWarning: result.reason,
    }
  }

  return {
    gameState: createInitialState(),
    invalidSaveReason: null,
    storageWarning: null,
  }
}

export default function App() {
  const [startup] = useState<StartupState>(loadInitialState)
  const [gameState, setGameState] = useState<GameState>(startup.gameState)
  const [invalidSaveReason, setInvalidSaveReason] = useState<string | null>(startup.invalidSaveReason)
  const [storageWarning, setStorageWarning] = useState<string | null>(startup.storageWarning)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function persistState(nextState: GameState) {
    const storage = getBrowserStorage()
    if (storage === null) {
      setStorageWarning('Browser storage is unavailable. Progress will not be saved automatically.')
      return
    }

    const result = writeSave(storage, nextState)
    if (result.status === 'error') {
      setStorageWarning(result.reason)
    } else {
      setStorageWarning(null)
    }
  }

  function handleChoice(choice: Choice) {
    const nextState = applyChoice(gameState, choice)
    setGameState(nextState)
    setImportError(null)
    persistState(nextState)
  }

  function resetToNewLife() {
    const storage = getBrowserStorage()
    if (storage === null) {
      setStorageWarning('Browser storage is unavailable. Progress will not be saved automatically.')
    } else {
      const result = clearSave(storage)
      setStorageWarning(result.status === 'error' ? result.reason : null)
    }

    setGameState(createInitialState())
    setInvalidSaveReason(null)
    setImportError(null)
  }

  function handleNewLife() {
    const confirmed = window.confirm('Start a new life? This will clear your saved game.')
    if (!confirmed) {
      return
    }

    resetToNewLife()
  }

  function handleExportSave() {
    const blob = new Blob([serializeSave(gameState)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'every-world-save.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) {
      return
    }

    let text: string
    try {
      text = await file.text()
    } catch {
      setImportError('Could not read the selected file.')
      return
    }

    const result = parseSave(text)
    if (result.status === 'invalid') {
      setImportError(result.reason)
      return
    }

    const confirmed = window.confirm('Replace your current game with the imported save?')
    if (!confirmed) {
      return
    }

    setGameState(result.state)
    setInvalidSaveReason(null)
    setImportError(null)
    persistState(result.state)
  }

  const fileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".json,application/json"
      onChange={handleImportFile}
      style={{ display: 'none' }}
    />
  )

  if (invalidSaveReason !== null) {
    return (
      <main>
        <h1>Save Could Not Be Read</h1>
        <p>Your existing save was left unchanged: {invalidSaveReason}</p>
        {importError && <p role="alert">{importError}</p>}
        {storageWarning && <p role="alert">{storageWarning}</p>}
        <div>
          <button onClick={handleNewLife}>Start a new life</button>
          <button onClick={handleImportClick}>Import save</button>
        </div>
        {fileInput}
      </main>
    )
  }

  const scene = scenes[gameState.currentSceneId]

  return (
    <main>
      <TimeStatus gameState={gameState} />
      <p>Courage: {gameState.player.courage}</p>

      {storageWarning && <p role="alert">{storageWarning}</p>}
      {importError && <p role="alert">{importError}</p>}

      <SceneView scene={scene} onChoose={handleChoice} />

      {scene.id === 'ending' && (
        <div>
          <button onClick={resetToNewLife}>Begin a new life</button>
        </div>
      )}

      <div>
        <button onClick={handleNewLife}>New life</button>
        <button onClick={handleExportSave}>Export save</button>
        <button onClick={handleImportClick}>Import save</button>
      </div>

      {fileInput}
    </main>
  )
}
