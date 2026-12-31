'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { ClipboardCopy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiRequest } from '@/lib/api'

const CLIENT_PATH = '/thing-integration/oauth/client'
type ClientStatus = { client_id: string; configured: boolean; connected: boolean }

export function SitesCredentials({ userId }: { userId: number }) {
  const { data, error, mutate } = useSWR([CLIENT_PATH, userId], ([path]) =>
    apiRequest<ClientStatus>(path, 'GET', undefined, { handleError: false })
  )
  const [secret, setSecret] = useState('')
  const [pending, setPending] = useState(false)

  const issue = async () => {
    if (data?.configured && !window.confirm('轮换密钥会断开当前 Sites 授权。继续轮换？')) return
    setPending(true)
    setSecret('')
    try {
      const result = await apiRequest<{ client_secret: string }>(
        CLIENT_PATH,
        'POST',
        {},
        { handleError: false }
      )
      setSecret(result.client_secret)
      void mutate()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '生成客户端密钥失败')
    } finally {
      setPending(false)
    }
  }

  const revoke = async () => {
    if (!window.confirm('撤销后，Sites 需要重新登录 DogeOW 并授权。继续撤销？')) return
    setPending(true)
    try {
      await apiRequest('/thing-integration/oauth/grant', 'DELETE', undefined, {
        handleError: false,
      })
      setSecret('')
      void mutate()
      toast.success('Sites 授权已撤销')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '撤销 Sites 授权失败')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="border-border space-y-3 rounded-lg border p-4">
      <h2 className="font-medium">Sites 云端授权</h2>
      <p className="text-muted-foreground text-sm">
        用于私有 Sites 插件。客户端密钥只需保存在该 Site 的密钥设置中。
      </p>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          无法读取 Sites 授权设置。
        </p>
      )}
      {data && (
        <>
          <p className="text-muted-foreground text-sm">
            客户端：<code>{data.client_id}</code> · {data.connected ? '已授权' : '未授权'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => void issue()} disabled={pending}>
              {data.configured ? '轮换客户端密钥' : '生成客户端密钥'}
            </Button>
            {data.connected && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void revoke()}
                disabled={pending}
              >
                撤销 Sites 授权
              </Button>
            )}
          </div>
        </>
      )}
      {secret && (
        <div className="space-y-2">
          <p className="text-sm">仅本次可复制。请粘贴到 Site 的 DOGEOW_OAUTH_CLIENT_SECRET。</p>
          <div className="flex gap-2">
            <Input
              aria-label="新 Sites 客户端密钥"
              type="password"
              value={secret}
              readOnly
              autoComplete="off"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void navigator.clipboard.writeText(secret).then(
                  () => toast.success('已复制客户端密钥'),
                  () => toast.error('暂时无法复制，请检查剪贴板权限')
                )
              }}
            >
              <ClipboardCopy className="size-4" aria-hidden="true" />
              复制
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
