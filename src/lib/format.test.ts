import { describe, expect, it } from 'vitest'
import { formatDate, initials, label, toDate } from './format'

describe('format helpers', () => {
  it('converts valid date inputs and rejects invalid values', () => {
    expect(toDate('2026-07-08T15:30:00.000Z')?.toISOString()).toBe('2026-07-08T15:30:00.000Z')
    expect(toDate('not-a-date')).toBeNull()
    expect(toDate(null)).toBeNull()
  })

  it('formats dates for Ecuadorian Spanish users', () => {
    const formatted = formatDate(new Date('2026-07-08T15:30:00.000Z'), false)

    expect(formatted).toContain('2026')
    expect(formatted.toLowerCase()).toContain('jul')
  })

  it('returns a readable placeholder when a date is missing', () => {
    expect(formatDate(undefined)).toBe('Sin registro')
  })

  it('builds initials from the first two words', () => {
    expect(initials('David Pilaguano Torres')).toBe('DP')
    expect(initials('  Ana   Maria  ')).toBe('AM')
    expect(initials()).toBe('A')
  })

  it('normalizes labels with underscores', () => {
    expect(label('registro_pendiente')).toBe('Registro pendiente')
    expect(label()).toBe('Sin dato')
  })
})
