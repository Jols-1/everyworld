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

  it('collapses non-breaking, em, and ideographic spaces to a single ordinary space', () => {
    expect(validatePlayerName('Ada\u00A0\u2003\u3000Lovelace')).toEqual({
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

  it('accepts accented names, punctuation, CJK characters, and emoji with letters', () => {
    expect(validatePlayerName('Élodie')).toEqual({ status: 'ok', name: 'Élodie' })
    expect(validatePlayerName('José')).toEqual({ status: 'ok', name: 'José' })
    expect(validatePlayerName("O'Brien")).toEqual({ status: 'ok', name: "O'Brien" })
    expect(validatePlayerName('Anne-Marie')).toEqual({ status: 'ok', name: 'Anne-Marie' })
    expect(validatePlayerName('李雷')).toEqual({ status: 'ok', name: '李雷' })
    expect(validatePlayerName('Ash 🔥')).toEqual({ status: 'ok', name: 'Ash 🔥' })
  })

  it('counts length in Unicode code points, not UTF-16 code units', () => {
    const exactEmojiName = 'a' + '🌟'.repeat(MAX_NAME_LENGTH - 1)
    const tooLongEmojiName = 'a' + '🌟'.repeat(MAX_NAME_LENGTH)

    expect(validatePlayerName(exactEmojiName)).toEqual({
      status: 'ok',
      name: exactEmojiName,
    })
    expect(validatePlayerName(tooLongEmojiName).status).toBe('invalid')
  })

  it('rejects empty, whitespace-only, and ideographic-space-only names', () => {
    expect(validatePlayerName('').status).toBe('invalid')
    expect(validatePlayerName('     ').status).toBe('invalid')
    expect(validatePlayerName('\u3000\u3000').status).toBe('invalid')
  })

  it('rejects names without any letter or number', () => {
    expect(validatePlayerName('\u2800').status).toBe('invalid')
    expect(validatePlayerName('\u0301').status).toBe('invalid')
    expect(validatePlayerName('\uE000').status).toBe('invalid')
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
