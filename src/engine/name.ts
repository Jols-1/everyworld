import { MAX_NAME_LENGTH } from './nameConfig'

export type NameValidationResult =
  | { status: 'ok'; name: string }
  | { status: 'invalid'; reason: string }

// Matches Unicode control characters (Cc) and format characters (Cf),
// including zero-width characters and bidirectional overrides like U+202E.
const DISALLOWED_CHAR_PATTERN = /[\p{Cc}\p{Cf}]/u

// Matches any run of Unicode separator/space characters (NBSP, em/ideographic spaces, U+2028/2029, etc.).
const UNICODE_SPACE_RUN_PATTERN = /[\p{Z}]+/gu

// Requires at least one Unicode letter (L) or number (N).
const LETTER_OR_NUMBER_PATTERN = /[\p{L}\p{N}]/u

/**
 * Single authoritative rule for validating and normalizing a protagonist name.
 * Used by both the name-entry screen and save parsing.
 */
export function validatePlayerName(raw: string): NameValidationResult {
  if (DISALLOWED_CHAR_PATTERN.test(raw)) {
    return {
      status: 'invalid',
      reason: 'Please remove hidden or control characters from your name.',
    }
  }

  const normalized = raw.replace(UNICODE_SPACE_RUN_PATTERN, ' ').trim()

  if (normalized.length === 0) {
    return {
      status: 'invalid',
      reason: 'Please enter a name.',
    }
  }

  if (!LETTER_OR_NUMBER_PATTERN.test(normalized)) {
    return {
      status: 'invalid',
      reason: 'Please use at least one letter or number.',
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
