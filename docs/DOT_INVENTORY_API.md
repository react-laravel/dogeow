# ChatGPT Dot 物品接入

- REST 基础地址 `https://next-api.dogeow.com/api/dot/v1`
- MCP 地址 `https://next.dogeow.com/api/thing/mcp`，使用 Streamable HTTP
- [OpenAPI 规范](https://next.dogeow.com/api-spec/dogeow-dot.json)
- 请求发送 `Authorization: Bearer <物品 API 令牌>`，写入时使用 `Content-Type: application/json`

## 令牌与 Dot

1. 登录[物品 API 令牌](https://next.dogeow.com/thing/integrations)，创建名为 `ChatGPT Dot` 的令牌。有效期可选 1–30 天，默认 7 天。
2. 从页面复制一次性令牌，保存到连接器的密钥设置或钥匙串。在同一页面撤销旧令牌。令牌只可操作所属账号的物品、分类查询和位置，无法删除物品或位置、公开物品、修改图片或调用其他 API。
3. 在连接了本机的 Dot 中，可让 Dot 启动本机 Codex 任务使用下面的 MCP 配置。账号与工作区需要启用相应的本机访问权限。

在 macOS「钥匙串访问」里新增密码项目，名称填 `dogeow-dot-inventory`，密码填刚复制的令牌。在本机 `~/.codex/config.toml` 配置以下内容，脚本路径指向自己的仓库副本。脚本通过宿主的凭据管道把令牌交给连接，配置文件中只有 URL 和脚本路径。

```toml
[mcp_servers.dogeow_inventory]
url = "https://next.dogeow.com/api/thing/mcp"
http_headers_helper = "/usr/bin/env node /Users/sam/Code/DogeOW/dogeow/scripts/dogeow-dot-auth.mjs"
```

若使用支持从环境读取 Bearer 令牌的 MCP 客户端，可以把密钥保存在该环境的私密配置中，并改用 `bearer_token_env_var = "DOGEOW_DOT_TOKEN"`。请勿把密钥写进对话、URL、仓库、命令参数、调试日志或明文配置。

ChatGPT 云端自定义插件的原生认证使用 OAuth，无法直接配置自定义静态 API Key。纯云端接入可以通过工作区允许的 Plugin Creator / Sites 方案，把本文和 OpenAPI 文件交给插件创建者，并通过其服务端密钥设置连接 REST API。该路径需要用户自己的工作区权限。参见 [Dot 的电脑与应用连接说明](https://learn.chatgpt.com/docs/dots/computers-and-apps) 和 [OpenAI 插件认证说明](https://developers.openai.com/plugins/build/auth)。

## API

| 方法  | 路径                                        | 用途                                                                                                                         |
| ----- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| GET   | `/items`                                    | 物品列表。名称用 `filter[name]`，分类和位置用 `filter[category_id]`、`filter[area_id]`、`filter[room_id]`、`filter[spot_id]` |
| GET   | `/items/{id}`                               | 读取单件物品                                                                                                                 |
| POST  | `/items`                                    | 新增私有物品                                                                                                                 |
| PATCH | `/items/{id}`                               | 修改自己拥有的物品。传 `name`，其余仅传要修改的字段                                                                          |
| GET   | `/categories`                               | 读取现有分类和 ID                                                                                                            |
| GET   | `/locations/tree`                           | 读取位置树和 `areas`、`rooms`、`spots` 列表                                                                                  |
| GET   | `/areas`、`/rooms`、`/spots`                | 读取位置。房间支持 `area_id` 筛选，具体位置支持 `room_id` 筛选                                                               |
| GET   | `/areas/{id}`、`/rooms/{id}`、`/spots/{id}` | 读取单条位置                                                                                                                 |
| GET   | `/areas/{id}/rooms`、`/rooms/{id}/spots`    | 读取下一级位置                                                                                                               |
| POST  | `/areas`、`/rooms`、`/spots`                | 新增位置或容器                                                                                                               |
| PATCH | `/areas/{id}`、`/rooms/{id}`、`/spots/{id}` | 修改位置、父级关系或尺寸                                                                                                     |

物品列表支持 `page[number]`、`page[size]` 和 `limit`。返回 `data` 和 `meta`，使用 `meta.last_page` 翻页。其他接口使用既有 API 响应格式 `{success,message,data}`。位置的单项结果位于 `data.area`、`data.room` 或 `data.spot`。

### 物品字段

- `name` 必填。更新时若不改名，传当前名称。
- `description` 描述，`quantity` 数量，`status` 状态（`active`、`inactive`、`expired`）。
- `category_id` 分类，`area_id`、`room_id`、`spot_id` 位置。使用位置树返回的真实 ID，提供相符的上级；字段传 `null` 可清空对应关联。
- `purchase_date`、`expiry_date` 使用 `YYYY-MM-DD`。 `purchase_price` 为金额。
- 新建前先查名称并核对位置。相同账号、位置和名称已存在时，返回 HTTP `409` 和 `existing_id`，可据此核对后修改已有记录。新物品默认为私有。

### 位置字段

- `name` 创建时必填。房间用 `area_id` 归属区域，具体位置用 `room_id` 归属房间。沿用现有三级位置结构和物品的关联字段。
- 桌子、抽屉、柜子和收纳盒建在 `/spots`。需要表达现有房间内的容器路径时，可用明确名称，如「文件柜 / 右侧第二格」。
- `length_cm`、`width_cm`、`height_cm` 为厘米，允许两位小数。传 `null` 清空尺寸。
- 新建前查位置树。同一上级已有同名位置时，返回 HTTP `409` 和 `existing_id`。

## HTTPS 示例

下面的 Bash 函数从 macOS 钥匙串读取密钥，再经 curl 配置的标准输入传入 Authorization。请在关闭 shell 跟踪的终端使用。

```bash
dot_api() {
  local token
  token="$(/usr/bin/security find-generic-password -s dogeow-dot-inventory -w)" || return
  [[ "$token" =~ ^dogeow_dot_[a-f0-9]{64}$ ]] || return 1
  printf 'header = "Authorization: Bearer %s"\n' "$token" |
    curl -fsS --config - "$@"
}

base=https://next-api.dogeow.com/api/dot/v1

# 先找位置和同名物品
dot_api "$base/locations/tree"
dot_api --get --data-urlencode 'filter[name]=卷尺' "$base/items"

# 用查询到的 room_id 新建容器（示例 ID）
dot_api --json '{"name":"工具柜","room_id":12,"length_cm":80,"width_cm":40,"height_cm":120}' "$base/spots"

# 新建物品，ID 替换为位置树及分类返回的 ID
dot_api --json '{"name":"卷尺","quantity":1,"category_id":5,"area_id":1,"room_id":12,"spot_id":34}' "$base/items"

# 修改物品，保留原名称
dot_api -X PATCH --json '{"name":"卷尺","quantity":2}' "$base/items/123"
```

认证失败、过期或撤销返回 `401`；不允许的操作返回 `403`、`404` 或 `405`；输入无效返回 `422`。MCP 的工具响应会把后端错误返回为工具错误。
