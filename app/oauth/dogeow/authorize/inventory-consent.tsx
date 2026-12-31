'use client'

import { useState } from 'react'
import { PageContainer, PageTitle } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { AuthDialog } from '@/components/launcher/AuthPanel'
import { INVENTORY_CONSENT_RESUME_KEY } from '@/lib/auth/inventory-consent-return'
import { apiRequest } from '@/lib/api'
import useAuthStore from '@/stores/authStore'

export interface ConsentRequest {
  client_id: string
  response_type: string
  redirect_uri: string
  scope: string
  state: string
  code_challenge: string
  code_challenge_method: string
}

export function InventoryConsent({ request }: { request: ConsentRequest }) {
  const user = useAuthStore(state => state.user)
  const loading = useAuthStore(state => state.loading)
  const [loginOpen, setLoginOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const openLogin = () => {
    try {
      sessionStorage.setItem(
        INVENTORY_CONSENT_RESUME_KEY,
        JSON.stringify({
          query: new URLSearchParams({ ...request }).toString(),
          expiresAt: Date.now() + 10 * 60 * 1000,
        })
      )
    } catch {
      // Email sign-in in this tab remains available without session storage.
    }
    setLoginOpen(true)
  }

  const finish = async (approved: boolean) => {
    setPending(true)
    setError('')
    try {
      const { redirect_url } = await apiRequest<{ redirect_url: string }>(
        '/thing-integration/oauth/authorize',
        'POST',
        { ...request, approved },
        { handleError: false, suppressUnauthorizedRedirect: true }
      )
      const url = new URL(redirect_url)
      const expected = new URL(request.redirect_uri)
      if (url.origin !== expected.origin || url.pathname !== expected.pathname) {
        throw new Error('授权回调地址不匹配')
      }
      window.location.replace(url.href)
    } catch (error) {
      setError(error instanceof Error ? error.message : '授权暂不可用，请重试')
      setPending(false)
    }
  }

  return (
    <PageContainer className="max-w-lg space-y-5">
      <PageTitle>授权 DogeOW 物品管理</PageTitle>
      <p className="text-muted-foreground text-sm">
        Sites 插件将能查询分类、新增和修改你自己的物品和位置，并在授权有效期内自动续期。
      </p>
      {request.scope.split(' ').includes('inventory:images:append') && (
        <p className="text-muted-foreground text-sm">此授权也允许 Sites 给你已有的物品追加照片。</p>
      )}
      {user && <p className="text-sm">当前账号：{user.name}</p>}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {user ? (
          <>
            <Button onClick={() => void finish(true)} disabled={pending}>
              允许访问
            </Button>
            <Button onClick={() => void finish(false)} variant="outline" disabled={pending}>
              拒绝
            </Button>
          </>
        ) : (
          <Button onClick={openLogin} disabled={loading}>
            {loading ? '正在检查登录状态' : '登录 DogeOW'}
          </Button>
        )}
      </div>
      {loginOpen && (
        <AuthDialog
          open={loginOpen}
          onOpenChange={open => {
            if (!open) {
              try {
                sessionStorage.removeItem(INVENTORY_CONSENT_RESUME_KEY)
              } catch {
                // Closing the dialog does not depend on session storage.
              }
            }
            setLoginOpen(open)
          }}
        />
      )}
    </PageContainer>
  )
}
