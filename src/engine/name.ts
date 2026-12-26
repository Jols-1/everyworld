import { MAX_NAME_LENGTH } from './nameConfig'

export type NameValidationResult =
  | { status: 'ok'; name: string }
  | { status: 'invalid'; reason: string }

// Matches Unicode control characters (Cc) and format characters (Cf),
// including zero-width characters and bidirectional overrides like U+202E.
const DISALLOWED_CHAR_PATTERN = /[\p{Cc}\p{Cf}]/u

/**
 * Single authoritative rule for validating and normalizing a protagonist name.
 * Used by both the name-entry screen and save parsing.
 */
export function validatePlayerName(raw: string): NameValidationResult {
  const normalized = raw.replace(/^ +| +$/g, '').replace(/ +/g, ' ')

  if (DISALLOWED_CHAR_PATTERN.test(normalized)) {
    return {
      status: 'invalid',
      reason: 'Please remove hidden or control characters from your name.',
    }
  }

  if (normalized.length === 0) {
    return {
      status: 'invalid',
      reason: 'Please enter a name.',
    }
  }

  if (Array.from(normalized).length > MAX_NAME_LENGTH) {
    return {
      status: 'invalid',
      reason: `Name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    }
  }

  return { status: 'ok', name: normalized }
}
