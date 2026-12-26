import { useEffect, useRef, useState, type FormEvent } from 'react'
import { validatePlayerName } from '../engine/name'

interface NameEntryScreenProps {
  onConfirm: (name: string) => void
  onImportClick: () => void
  importError: string | null
  storageWarning: string | null
}

export default function NameEntryScreen({
  onConfirm,
  onImportClick,
  importError,
  storageWarning,
}: NameEntryScreenProps) {
  const [nameInput, setNameInput] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = validatePlayerName(nameInput)
    if (result.status === 'invalid') {
      setNameError(result.reason)
      return
    }

    setNameError(null)
    onConfirm(result.name)
  }

  return (
    <main className="name-entry">
      <h1>Begin a New Life</h1>
      <p>Choose a name for your protagonist to start your journey.</p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="name-entry-field">
          <label htmlFor="protagonist-name">Name</label>
          <input
            ref={inputRef}
            id="protagonist-name"
            name="protagonistName"
            type="text"
            value={nameInput}
            onChange={(event) => {
              setNameInput(event.target.value)
              if (nameError !== null) {
                setNameError(null)
              }
            }}
            autoComplete="off"
          />
        </div>

        {nameError && <p role="alert">{nameError}</p>}
        {importError && <p role="alert">{importError}</p>}
        {storageWarning && <p role="alert">{storageWarning}</p>}

        <div className="actions">
          <button type="submit">Begin journey</button>
          <button type="button" onClick={onImportClick}>Import save</button>
        </div>
      </form>
    </main>
  )
}
