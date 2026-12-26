import { describe, expect, it } from 'vitest'
import { validatePlayerName } from './name'
import { DEFAULT_PROTAGONIST_NAME, MAX_NAME_LENGTH } from './nameConfig'

describe('validatePlayerName', () => {
  it('accepts a valid name and normalizes spaces', () => {
    expect(validatePlayerName('  Ada   Lovelace  ')).toEqual({
      status: 'ok',
      name: 'Ada Lovelace',
    })
  })

  it('accepts DEFAULT_PROTAGONIST_NAME', () => {
    expect(validatePlayerName(DEFAULT_PROTAGONIST_NAME)).toEqual({
      status: 'ok',
      name: DEFAULT_PROTAGONIST_NAME,
    })
  })

  it('accepts accented names and emoji', () => {
    expect(validatePlayerName('Élodie')).toEqual({
      status: 'ok',
      name: 'Élodie',
    })
    expect(validatePlayerName('Ada 🌟')).toEqual({
      status: 'ok',
      name: 'Ada 🌟',
    })
  })

  it('counts length in Unicode code points, not UTF-16 code units', () => {
    const exactEmojiName = '🌟'.repeat(MAX_NAME_LENGTH)
    const tooLongEmojiName = '🌟'.repeat(MAX_NAME_LENGTH + 1)

    expect(validatePlayerName(exactEmojiName)).toEqual({
      status: 'ok',
      name: exactEmojiName,
    })
    expect(validatePlayerName(tooLongEmojiName).status).toBe('invalid')
  })

  it('rejects empty and whitespace-only names', () => {
    expect(validatePlayerName('').status).toBe('invalid')
    expect(validatePlayerName('     ').status).toBe('invalid')
  })

  it('rejects names longer than MAX_NAME_LENGTH', () => {
    const exact = 'a'.repeat(MAX_NAME_LENGTH)
    const tooLong = 'a'.repeat(MAX_NAME_LENGTH + 1)

    expect(validatePlayerName(exact).status).toBe('ok')
    expect(validatePlayerName(tooLong).status).toBe('invalid')
  })

  it('rejects Unicode control characters such as newline and tab', () => {
    expect(validatePlayerName('Ada\nLovelace').status).toBe('invalid')
    expect(validatePlayerName('Ada\tLovelace').status).toBe('invalid')
    expect(validatePlayerName('\nAda').status).toBe('invalid')
  })

  it('rejects Unicode format characters such as zero-width space and U+202E', () => {
    expect(validatePlayerName('Ada\u200BLovelace').status).toBe('invalid')
    expect(validatePlayerName('Ada\u202ELovelace').status).toBe('invalid')
  })
})
