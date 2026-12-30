import https from 'node:https'
import { checkServerIdentity } from 'node:tls'

// 源站地址来自部署 Secret，不写进公开仓库
const originHost = process.env.C_DEPLOY_HOST
if (!originHost) throw new Error('C_DEPLOY_HOST must be configured')
const expectedVersion = process.env.EXPECTED_BUILD_VERSION
const hosts = process.argv.slice(2)
if (!hosts.length || hosts.some(host => host !== 'next.dogeow.com')) {
  throw new Error('Expected the configured Next domains.')
}
function request(host, path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: originHost,
        port: 443,
        servername: host,
        path,
        method,
        rejectUnauthorized: true,
        checkServerIdentity: (_hostname, certificate) => checkServerIdentity(host, certificate),
        headers: { Host: host, 'User-Agent': 'main-sites-deploy-health' },
        timeout: 20000,
      },
      res => {
        const chunks = []
        res.on('data', data => chunks.push(data))
        res.on('error', reject)
        res.on('end', () =>
          resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') })
        )
      }
    )
    req.on('timeout', () => req.destroy(new Error(`Timeout checking ${host}${path}`)))
    req.on('error', reject)
    req.end()
  })
}
for (const host of hosts) {
  for (const route of ['/', '/about']) {
    const page = await request(host, route)
    if (page.status !== 200) throw new Error(`${host}${route}: HTTP ${page.status}`)
    if (route === '/' && expectedVersion) {
      if (!page.body.includes(`data-build-version="${expectedVersion}"`)) {
        throw new Error(`${host}: homepage footer is missing build ${expectedVersion}`)
      }
      console.log(`${host}: homepage footer shows build ${expectedVersion}`)
    }
    const assets = [
      ...new Set(
        [...page.body.matchAll(/(?:src|href)="(\/_next\/static\/[^"?#]+)(?:\?[^"#]*)?"/g)].map(
          match => match[1]
        )
      ),
    ]
    if (!assets.length) throw new Error(`${host}${route}: no Next assets found`)
    for (const asset of assets) {
      const response = await request(host, asset, 'HEAD')
      if (response.status !== 200) throw new Error(`${host}${asset}: HTTP ${response.status}`)
    }
    console.log(`${host}${route}: HTTP 200 and ${assets.length} assets verified directly on C`)
  }
}
