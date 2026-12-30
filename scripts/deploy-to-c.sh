#!/usr/bin/env bash
set -euo pipefail

mode="${1:-}"
case "$mode" in
  ''|--check-only|--reserve-version) ;;
  *) echo 'Usage: bash scripts/deploy-to-c.sh [--check-only|--reserve-version]' >&2; exit 2;;
esac
: "${C_DEPLOY_SSH_KEY:?C_DEPLOY_SSH_KEY must be configured}"
: "${C_DEPLOY_KNOWN_HOSTS:?C_DEPLOY_KNOWN_HOSTS must be configured}"
: "${C_DEPLOY_HOST:?C_DEPLOY_HOST must be configured}"

auth_dir="$(mktemp -d "${RUNNER_TEMP:-/tmp}/deploy-c.XXXXXX")"
trap 'rm -rf "$auth_dir"' EXIT
chmod 700 "$auth_dir"
printf '%s\n' "$C_DEPLOY_SSH_KEY" > "$auth_dir/key"
printf '%s\n' "$C_DEPLOY_KNOWN_HOSTS" > "$auth_dir/known_hosts"
chmod 600 "$auth_dir/key" "$auth_dir/known_hosts"
cat > "$auth_dir/config" <<CONFIG
Host main-sites-c
  HostName $C_DEPLOY_HOST
  User web-deploy
  IdentityFile $auth_dir/key
  UserKnownHostsFile $auth_dir/known_hosts
  IdentitiesOnly yes
  BatchMode yes
  StrictHostKeyChecking yes
  ConnectTimeout 15
  ServerAliveInterval 15
  ServerAliveCountMax 3
CONFIG

if [[ "$mode" = --reserve-version ]]; then
  ssh -F "$auth_dir/config" main-sites-c dogeow-next-build-version
  exit
fi

revision="${GITHUB_SHA:-$(git rev-parse HEAD)}"
[[ "$revision" =~ ^[a-f0-9]{40}$ ]] || { echo 'Expected a full Git commit SHA' >&2; exit 1; }
[[ -f .deploy-runtime/server.js ]] || { echo 'Package standalone runtime first' >&2; exit 1; }

# Releases are immutable. Include the build number so rebuilding the same commit
# can activate a new release while retaining its original Git SHA in DEPLOYMENT.json.
release="$revision"
if [[ -n "${NEXT_PUBLIC_APP_DISPLAY_VERSION:-}" ]]; then
  : "${NEXT_PUBLIC_APP_BUILD_VERSION:?The unique production build number must be configured}"
  release=$(printf '%s\n' "$revision" "$NEXT_PUBLIC_APP_BUILD_VERSION" | sha256sum)
  release="${release:0:40}"
fi

export RSYNC_RSH="ssh -F $auth_dir/config"
if [[ "$mode" = --check-only ]]; then
  ssh -F "$auth_dir/config" main-sites-c 'test -d /var/www/dogeow-next/releases'
  echo 'Validation only: current C release will not be changed.'
else
  rsync -az -- .deploy-runtime/ "main-sites-c:/var/www/dogeow-next/releases/.incoming-$release/"
  ssh -F "$auth_dir/config" main-sites-c \
    "sudo -n /usr/local/sbin/deploy-main-sites dogeow-next $release"
  export EXPECTED_BUILD_VERSION="${NEXT_PUBLIC_APP_DISPLAY_VERSION:-}"
fi
node scripts/verify-server-c.mjs next.dogeow.com
