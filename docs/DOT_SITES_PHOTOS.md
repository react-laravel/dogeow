# Dot Sites · 给物品追加照片

## Sites 配置增量

将 Sites 的 `DOGEOW_OAUTH_SCOPE` 改为以下值，从插件重新连接、登录 DogeOW，并在同意页确认「给已有物品追加照片」。

```dotenv
DOGEOW_OAUTH_SCOPE=inventory:read inventory:write inventory:images:append offline_access
```

OAuth 地址、客户端 ID、密钥与回调地址沿用原配置。旧授权和手动创建的 API 令牌仍可按原权限使用；刷新旧令牌不会增加上传权限。

## 追加接口

- `POST https://next-api.dogeow.com/api/dot/v1/items/{id}/images`
- 认证用带 `inventory:images:append` 的 OAuth 访问令牌。
- 用 `multipart/form-data`，每张照片作为一个 `images[]` 文件字段。支持 JPEG、PNG、WebP 和 HEIC/HEIF；每次最多 5 张，每张最多 10 MiB，合计最多 20 MiB。每件物品最多保留 10 张。
- 先确认物品 ID，再提交用户指定的照片。保留已有图片、顺序和主图；物品没图时，第一张新图成为主图。同一个文件在这个接口重复提交会复用。
- 响应位于 `data`，有 `item_id`、`appended`、`reused`、`images`。新增成功为 `201`，所有文件已存在为 `200`，缺少追加权限为 `403`，物品不存在或不属于你为 `404`。

Sites 可增加一个「给物品追加照片」工具。服务端从已授权的附件来源获取实际文件字节，使用现有 OAuth 刷新逻辑取得访问令牌，再调用接口。例如：

```ts
const form = new FormData()
for (const photo of photos) form.append('images[]', photo.blob, photo.name)

const response = await fetch(`https://next-api.dogeow.com/api/dot/v1/items/${itemId}/images`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${accessToken}` },
  body: form,
})
```

`photo.blob` 为 Sites 已能读取的用户附件。由 `FormData` 生成带 boundary 的 Content-Type。追加入口接收文件字节；物品通用更新接口依旧拒绝图片字段。
