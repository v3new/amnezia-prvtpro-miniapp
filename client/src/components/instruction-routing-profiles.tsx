import {useState} from 'react'
import {useTranslation} from 'react-i18next'
import type {ConfigRouting, ConnectionConfig} from '../api/types.ts'
import type {InstructionSupportedEntry} from '../instructions/index.ts'
import {hapticLight} from '../lib/telegram.ts'
import {type DownloadFormat, useConfigActions} from '../lib/use-config-actions.ts'
import {Button} from './button.tsx'
import {DownloadIcon} from './icons.tsx'
import {InstructionQrCard} from './instruction-qr-card.tsx'

const ROUTING_OPTIONS = ['split', 'full'] as const

export function InstructionRoutingProfiles({
  config,
  entry,
  format,
  protocol,
}: {
  config: ConnectionConfig
  entry: InstructionSupportedEntry
  format: DownloadFormat
  protocol: string
}) {
  const {t} = useTranslation()
  const [routing, setRouting] = useState<ConfigRouting>('split')
  const actions = useConfigActions(config)
  const fullTunnel = config.full_tunnel
  if (!fullTunnel) return null

  const split = routing === 'split'
  const qrApp = protocol === 'wireguard' ? 'WireGuard' : 'AmneziaWG'
  const fileSteps = entry.flows.find((flow) => flow.id === 'config_file')?.steps
  const downloadLabel = format === 'vpn' ? 'instructionsBlock.downloadVpn' : 'instructionsBlock.downloadConf'

  return (
    <div className="space-y-3">
      <fieldset className="min-w-0">
        <legend className="sr-only">{t('instructionsBlock.routing.label')}</legend>
        <div className="flex gap-1 rounded-xl bg-tg-secondaryBg p-1">
          {ROUTING_OPTIONS.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={routing === option}
              onClick={() => {
                setRouting(option)
                hapticLight()
              }}
              className={`min-h-11 flex-1 rounded-lg px-2 py-2 text-sm leading-tight transition ${
                routing === option ? 'bg-tg-bg font-medium text-tg-text shadow-sm' : 'text-tg-hint'
              }`}
            >
              {t(`instructionsBlock.routing.${option}`)}
            </button>
          ))}
        </div>
      </fieldset>
      {split ? (
        <p className="text-sm text-tg-hint">{t('instructionsBlock.routing.splitHint')}</p>
      ) : (
        <InstructionQrCard value={fullTunnel.config} hint={t('instructionsBlock.routing.scanHint', {app: qrApp})} />
      )}
      <Button
        variant={split ? 'primary' : 'secondary'}
        icon={<DownloadIcon />}
        onClick={() => actions.download(format, routing)}
        className="w-full"
      >
        {t(downloadLabel)}
      </Button>
      {fileSteps ? (
        <ol className="space-y-2 rounded-2xl bg-tg-secondaryBg p-4 text-sm">
          {fileSteps.map((step, index) => (
            <li key={step} className="flex gap-2">
              <span className="shrink-0 text-tg-hint">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-tg-hint">
          {t('instructionsBlock.routing.importFile', {app: entry.primary_app.name})}
        </p>
      )}
    </div>
  )
}
