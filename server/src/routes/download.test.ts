import {describe, expect, test} from 'bun:test'
import {unzipSync} from 'fflate'
import {type DownloadClaims, signDownloadToken} from '../lib/download-token.ts'
import {createDownloadRouter} from './download.ts'

const SECRET = 'download-route-test-secret'
const split = {config: 'AllowedIPs = 192.0.2.0/24', vpn_link: 'split-link'}
const full = {config: 'AllowedIPs = 0.0.0.0/0, ::/0', vpn_link: 'full-link'}
const router = createDownloadRouter(
  {JWT_SECRET: SECRET},
  {
    getConnectionConfig: async () => ({...split, full_tunnel: full}),
  },
)

async function url(routing?: DownloadClaims['routing'], fmt: DownloadClaims['fmt'] = 'conf') {
  const token = await signDownloadToken({cid: 'peer', uid: 'user', proto: 'awg3', fmt, name: 'home', routing}, SECRET)
  return `/${token}`
}

describe('routing profile downloads', () => {
  test('old links and explicit split links both return the split profile', async () => {
    for (const mode of [undefined, 'split'] as const) {
      const response = await router.request(await url(mode))
      expect(response.status).toBe(200)
      expect(await response.text()).toBe(split.config)
    }
  })

  test('the native file and zip both contain the requested full-tunnel profile', async () => {
    const native = await router.request(await url('full'))
    expect(await native.text()).toBe(full.config)

    const zip = await router.request(`${await url('full', 'vpn')}.zip`)
    const contents = unzipSync(new Uint8Array(await zip.arrayBuffer()))
    expect(contents['home.vpn']).toEqual(new TextEncoder().encode(full.vpn_link))
  })

  test('an old panel cannot silently substitute the default profile', async () => {
    const old = createDownloadRouter({JWT_SECRET: SECRET}, {getConnectionConfig: async () => split})
    for (const mode of ['split', 'full'] as const) {
      expect((await old.request(await url(mode))).status).toBe(409)
    }
  })
})
