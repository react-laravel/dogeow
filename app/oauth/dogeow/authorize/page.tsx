import { PageContainer, PageTitle } from '@/components/layout'
import { InventoryConsent, type ConsentRequest } from './inventory-consent'

const callback = 'https://dogeow-inventory-dot.witty-bowl-1244.chatgpt.site/oauth/dogeow/callback'
const scopes = 'inventory:read inventory:write offline_access'
const scopesWithImages = 'inventory:images:append inventory:read inventory:write offline_access'

export default async function InventoryAuthorizePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = await searchParams
  const requestedScope =
    typeof query.scope === 'string' ? query.scope.trim().split(/\s+/).sort().join(' ') : ''
  if (
    query.client_id !== 'dogeow-inventory-sites' ||
    query.response_type !== 'code' ||
    query.redirect_uri !== callback ||
    (requestedScope !== scopes && requestedScope !== scopesWithImages) ||
    query.code_challenge_method !== 'S256' ||
    typeof query.code_challenge !== 'string' ||
    !/^[A-Za-z0-9_-]{43}$/.test(query.code_challenge) ||
    typeof query.state !== 'string' ||
    !/^[!-~]{16,512}$/.test(query.state)
  ) {
    return (
      <PageContainer className="max-w-lg space-y-3">
        <PageTitle>无法打开授权</PageTitle>
        <p className="text-muted-foreground text-sm">
          请从 DogeOW 物品管理 Sites 插件重新发起连接。
        </p>
      </PageContainer>
    )
  }

  const request: ConsentRequest = {
    client_id: query.client_id,
    response_type: query.response_type,
    redirect_uri: query.redirect_uri,
    scope: requestedScope,
    state: query.state,
    code_challenge: query.code_challenge,
    code_challenge_method: query.code_challenge_method,
  }
  return <InventoryConsent request={request} />
}
