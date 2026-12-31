# DogeOW 物品 API · 私有 Sites OAuth

接入仅开放给固定的 Sites 客户端与 DogeOW 所有者账号。工具沿用现有物品 API 的账号隔离，允许查分类、查询和修改物品与位置、创建私有物品，禁止删除。

## Sites 配置

| 配置项                        | 值                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `DOGEOW_OAUTH_AUTHORIZE_URL`  | `https://next.dogeow.com/oauth/dogeow/authorize`                                                                          |
| `DOGEOW_OAUTH_TOKEN_URL`      | `https://next-api.dogeow.com/api/dot/v1/oauth/token`                                                                      |
| `DOGEOW_OAUTH_CLIENT_ID`      | `dogeow-inventory-sites`                                                                                                  |
| `DOGEOW_OAUTH_CLIENT_SECRET`  | 登录[物品 API 令牌页](https://next.dogeow.com/thing/integrations)，在「Sites 云端授权」生成，并直接复制到 Site 的密钥设置 |
| `DOGEOW_TOKEN_ENCRYPTION_KEY` | 由 Sites 服务端生成并保存在其密钥设置，使用插件要求的密钥格式                                                             |
| `DOGEOW_OAUTH_SCOPE`          | `inventory:read inventory:write offline_access`                                                                           |
| Redirect URI                  | `https://dogeow-inventory-dot.witty-bowl-1244.chatgpt.site/oauth/dogeow/callback`                                         |
| REST API                      | `https://next-api.dogeow.com/api/dot/v1`                                                                                  |

## 授权和续期

1. Sites 生成随机 `state` 和 PKCE verifier，将它们和浏览器会话绑定。打开授权 URL，带上 `response_type=code`、`client_id`、`redirect_uri`、`scope`、`state`、`code_challenge`、`code_challenge_method=S256`。
2. 所有者登录 DogeOW 并允许访问。回调收到 `code`、`state`、`iss`。校验 `state` 与会话相符，`iss` 为 `https://next-api.dogeow.com`。授权码有效 5 分钟，只能使用一次。拒绝时回调包含 `error=access_denied`。
3. Sites 服务端用 `application/x-www-form-urlencoded` POST 令牌 URL。授权码请求包含 `grant_type=authorization_code`、`code`、`redirect_uri`、`code_verifier`。用 HTTP Basic 传客户端 ID 和密钥，或用表单的 `client_id` 与 `client_secret`，每次只用一种。
4. 保存响应里的 `access_token`、`refresh_token` 和 `expires_in`。调用物品 API 时发送 `Authorization: Bearer <access_token>`。
5. 访问令牌临近过期时，Sites 用同一客户端身份提交 `grant_type=refresh_token` 和当前 `refresh_token`。每个授权同一时刻只发起一次刷新，成功后原子替换两枚新令牌。旧刷新令牌重用会撤销该授权。访问令牌最长 15 分钟，30 天未刷新或首次授权满 180 天需重新授权。

在「Sites 云端授权」可撤销授权或轮换客户端密钥。轮换也会断开现有授权。请将客户端密钥、刷新令牌和加密密钥留在 Sites 的服务端密钥或加密存储中。
