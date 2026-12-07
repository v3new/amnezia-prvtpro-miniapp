import {describe, expect, test} from 'bun:test'
import {createInstance} from 'i18next'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {I18nextProvider} from 'react-i18next'
import en from '../i18n/locales/en.json'
import {qrLevel} from '../lib/qr-level.ts'
import {InstructionQrCard} from './instruction-qr-card.tsx'

describe('connection QR codes', () => {
  test('uses the byte-mode limits for checks, including multibyte profiles', () => {
    expect(qrLevel('a'.repeat(2331))).toBe('M')
    expect(qrLevel('a'.repeat(2332))).toBe('L')
    expect(qrLevel(`${'я'.repeat(1476)}a`)).toBe('L')
    expect(qrLevel('я'.repeat(1477))).toBeNull()
    expect(qrLevel('\uD800')).toBeNull()
  })

  test('renders maximum-size byte-mode QR codes and keeps oversized profiles on screen', async () => {
    const i18n = createInstance()
    await i18n.init({lng: 'en', resources: {en: {translation: en}}})
    const render = (value: string) =>
      renderToStaticMarkup(createElement(I18nextProvider, {i18n}, createElement(InstructionQrCard, {value})))

    expect(render('a'.repeat(2331))).toContain('<svg')
    expect(render('a'.repeat(2953))).toContain('<svg')
    const unavailable = render('a'.repeat(2954))
    expect(unavailable).not.toContain('<svg')
    expect(unavailable).toContain(en.instructionsBlock.qrUnavailable)
  })
})
