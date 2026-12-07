import {QRCodeSVG} from 'qrcode.react'
import {useTranslation} from 'react-i18next'
import {qrLevel} from '../lib/qr-level.ts'

export function InstructionQrCard({value, hint}: {value: string; hint?: string}) {
  const {t} = useTranslation()
  const level = qrLevel(value)
  if (!level) {
    return (
      <p className="rounded-2xl bg-tg-secondaryBg p-4 text-sm text-tg-hint">{t('instructionsBlock.qrUnavailable')}</p>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-2xl bg-white p-4">
        <QRCodeSVG
          value={value}
          size={360}
          fgColor="#000000"
          bgColor="#ffffff"
          level={level}
          boostLevel={false}
          marginSize={2}
          title={t('instructionsBlock.qrTitle')}
          style={{width: '100%', height: 'auto', maxWidth: 360}}
        />
      </div>
      {hint && <p className="text-center text-sm text-tg-hint">{hint}</p>}
    </div>
  )
}
