// Maximum byte-mode payloads for a version 40 QR code.
const MAX_MEDIUM_BYTES = 2331
const MAX_LOW_BYTES = 2953

export function qrLevel(value: string): 'M' | 'L' | null {
  if (!value || value.length > MAX_LOW_BYTES || /\p{Surrogate}/u.test(value)) return null
  const bytes = new TextEncoder().encode(value).byteLength
  if (bytes <= MAX_MEDIUM_BYTES) return 'M'
  return bytes <= MAX_LOW_BYTES ? 'L' : null
}
