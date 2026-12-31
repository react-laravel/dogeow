import { spawnSync } from 'node:child_process'

const credential = spawnSync(
  '/usr/bin/security',
  ['find-generic-password', '-s', 'dogeow-dot-inventory', '-w'],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
)
const token = credential.stdout?.trim()

if (credential.status !== 0 || !token || !/^dogeow_dot_[a-f0-9]{64}$/.test(token)) {
  process.stderr.write('DogeOW inventory token unavailable in macOS Keychain.\n')
  process.exit(1)
}

// The MCP host consumes this private stdout pipe as a credential source.
process.stdout.write(JSON.stringify({ Authorization: `Bearer ${token}` }))
