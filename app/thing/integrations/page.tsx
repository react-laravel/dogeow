'use client'

import { useState, type FormEvent } from 'react'
import useSWR from 'swr'
import { ClipboardCopy, KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { PageContainer, PageTitle } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiRequest } from '@/lib/api'
import useAuthStore from '@/stores/authStore'
import { SitesCredentials } from './sites-credentials'

const TOKEN_PATH = '/thing-integration/tokens'

interface TokenRecord {
  id: number
  name: string
  expires_at: number
  created_at: number
}

export default function ThingIntegrationsPage() {
  const userId = useAuthStore(state => state.user?.id)
  const isAdmin = useAuthStore(state => state.user?.is_admin === true)
  const { data, error, isLoading, mutate } = useSWR(
    userId ? [TOKEN_PATH, userId] : null,
    ([path]) => apiRequest<TokenRecord[]>(path, 'GET')
  )
  const [name, setName] = useState('ChatGPT Dot')
  const [days, setDays] = useState('7')
  const [secret, setSecret] = useState('')
  const [pending, setPending] = useState(false)

  const createToken = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPending(true)
    setSecret('')
    try {
      const result = await apiRequest<{ token: string }>(
        TOKEN_PATH,
        'POST',
        {
          name: name.trim(),
          ttl_days: Number(days),
        },
        { handleError: false }
      )
      setSecret(result.token)
      void mutate()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建令牌失败')
    } finally {
      setPending(false)
    }
  }

  const revokeToken = async (id: number) => {
    setPending(true)
    try {
      await apiRequest(`${TOKEN_PATH}/${id}`, 'DELETE', undefined, { handleError: false })
      setSecret('')
      await mutate()
      toast.success('已撤销令牌')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '撤销令牌失败')
    } finally {
      setPending(false)
    }
  }

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(secret)
      toast.success('已复制令牌')
    } catch {
      toast.error('无法读取剪贴板权限，请手动复制令牌')
    }
  }

  return (
    <PageContainer className="space-y-5">
      <PageTitle>物品 API 令牌</PageTitle>
      <p className="text-muted-foreground text-sm">
        ChatGPT Dot 可查询、新增和修改自己的物品与位置。令牌到期或撤销后会立即失效。
      </p>

      {userId && isAdmin && <SitesCredentials userId={userId} />}

      <form onSubmit={createToken} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
          名称
          <Input
            value={name}
            onChange={event => setName(event.target.value)}
            maxLength={80}
            required
          />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          有效期（天）
          <Input
            type="number"
            min={1}
            max={30}
            required
            value={days}
            onChange={event => setDays(event.target.value)}
          />
        </label>
        <Button type="submit" disabled={pending || !userId || !name.trim()}>
          <KeyRound className="size-4" aria-hidden="true" />
          创建令牌
        </Button>
      </form>

      {secret && (
        <div className="border-border space-y-2 rounded-lg border p-3">
          <p className="text-sm">令牌只显示这一次。请保存到钥匙串或连接器的密钥设置。</p>
          <div className="flex gap-2">
            <Input aria-label="新令牌" type="password" value={secret} readOnly autoComplete="off" />
            <Button type="button" variant="outline" onClick={() => void copyToken()}>
              <ClipboardCopy className="size-4" aria-hidden="true" />
              复制
            </Button>
          </div>
        </div>
      )}

      {isLoading && (
        <p role="status" className="text-muted-foreground text-sm">
          正在加载令牌…
        </p>
      )}
      {error && (
        <p role="alert" className="text-muted-foreground text-sm">
          令牌列表加载失败。
        </p>
      )}
      {data?.length === 0 && <p className="text-muted-foreground text-sm">暂无令牌。</p>}
      {data && data.length > 0 && (
        <ul className="divide-border divide-y">
          {data.map(token => (
            <li key={token.id} className="flex items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{token.name}</p>
                <p className="text-muted-foreground text-xs">
                  {token.expires_at * 1000 <= Date.now() ? '已过期 · ' : '到期 · '}
                  {new Date(token.expires_at * 1000).toLocaleString('zh-CN')}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`撤销 ${token.name}`}
                disabled={pending}
                onClick={() => void revokeToken(token.id)}
              >
                撤销
              </Button>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  )
}
