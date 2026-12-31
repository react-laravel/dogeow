import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'

const MAX_REQUEST_BYTES = 64 * 1024
const idSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER)
const placeType = z.enum(['area', 'room', 'spot'])
const placePaths = { area: '/areas', room: '/rooms', spot: '/spots' }
const dimensions = z.number().min(0.01).max(100_000).nullable().optional()
const itemFields = {
  name: z.string().trim().min(1).max(255),
  description: z.string().max(8000).nullable().optional(),
  quantity: z.number().int().min(1).max(2_147_483_647).optional(),
  status: z.enum(['active', 'inactive', 'expired']).optional(),
  category_id: idSchema.nullable().optional(),
  area_id: idSchema.nullable().optional(),
  room_id: idSchema.nullable().optional(),
  spot_id: idSchema.nullable().optional(),
  purchase_date: z.string().date().nullable().optional(),
  expiry_date: z.string().date().nullable().optional(),
  purchase_price: z.number().nonnegative().nullable().optional(),
}
const placeFields = {
  name: z.string().trim().min(1).max(255),
  area_id: idSchema.optional().describe('房间所属区域'),
  room_id: idSchema.optional().describe('具体位置所属房间'),
  length_cm: dimensions.describe('长度，厘米'),
  width_cm: dimensions.describe('宽度，厘米'),
  height_cm: dimensions.describe('高度，厘米'),
}

async function readRequest(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('Missing body')
  const chunks = []
  let size = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_REQUEST_BYTES) {
        await reader.cancel()
        throw new RangeError('Request too large')
      }
      chunks.push(value)
    }
    return JSON.parse(Buffer.concat(chunks, size).toString('utf8')) as unknown
  } finally {
    reader.releaseLock()
  }
}

function createServer(authorization: string, signal: AbortSignal) {
  const server = new McpServer(
    { name: 'DogeOW 物品管理', version: '1.0.0' },
    {
      instructions:
        '新增物品或位置前先查询已有记录。桌子、抽屉、柜子、收纳盒记为位置。已有同名物品时先核对位置和数量。新增物品默认为私有。',
    }
  )

  async function requestInventory(path: string, method = 'GET', body?: object) {
    const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'
    try {
      const response = await fetch(`${api}/api/dot/v1${path}`, {
        method,
        headers: { Authorization: authorization, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
      })
      const result = await response.json()
      return {
        isError: !response.ok,
        content: [{ type: 'text' as const, text: JSON.stringify(result) }],
      }
    } catch {
      return {
        isError: true,
        content: [{ type: 'text' as const, text: '物品接口暂不可用，请稍后重试。' }],
      }
    }
  }

  server.registerTool(
    'list_items',
    {
      description: '查询已有物品。新增前先按名称和位置查重。',
      inputSchema: {
        name: z.string().trim().min(1).max(255).optional(),
        spot_id: idSchema.optional(),
        page: z.number().int().min(1).max(10_000).default(1),
      },
      annotations: { readOnlyHint: true },
    },
    ({ name, spot_id, page }) => {
      const params = new URLSearchParams({ 'page[number]': String(page), limit: '30' })
      if (name) params.set('filter[name]', name)
      if (spot_id) params.set('filter[spot_id]', String(spot_id))
      return requestInventory(`/items?${params}`)
    }
  )

  server.registerTool(
    'get_item',
    {
      description: '按 ID 查看物品详情。',
      inputSchema: { id: idSchema },
      annotations: { readOnlyHint: true },
    },
    ({ id }) => requestInventory(`/items/${id}`)
  )

  server.registerTool(
    'create_item',
    {
      description: '新增私有物品。先按名称和位置查重。',
      inputSchema: itemFields,
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    fields => requestInventory('/items', 'POST', fields)
  )

  server.registerTool(
    'update_item',
    {
      description: '修改现有物品。未改名时请传入原名称，只传需要修改的其他字段。',
      inputSchema: { id: idSchema, ...itemFields },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    ({ id, ...fields }) => requestInventory(`/items/${id}`, 'PATCH', fields)
  )

  server.registerTool(
    'list_categories',
    { description: '查找现有分类 ID。', annotations: { readOnlyHint: true } },
    () => requestInventory('/categories')
  )

  server.registerTool(
    'list_locations',
    {
      description: '查看区域、房间和具体位置的树结构与尺寸。新增位置前先从这里查重。',
      annotations: { readOnlyHint: true },
    },
    () => requestInventory('/locations/tree')
  )

  server.registerTool(
    'create_location',
    {
      description: '新增区域、房间或具体位置。桌子、抽屉、柜子、收纳盒使用 spot。',
      inputSchema: { kind: placeType, ...placeFields },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    ({ kind, ...fields }) => requestInventory(placePaths[kind], 'POST', fields)
  )

  server.registerTool(
    'update_location',
    {
      description: '修改位置或容器，省略的字段保持原值，用 null 清空尺寸。',
      inputSchema: {
        kind: placeType,
        id: idSchema,
        ...placeFields,
        name: placeFields.name.optional(),
      },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    ({ kind, id, ...fields }) => requestInventory(`${placePaths[kind]}/${id}`, 'PATCH', fields)
  )

  return server
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== (process.env.DOGEOW_NEXT_ORIGIN ?? 'https://next.dogeow.com')) {
    return Response.json({ error: '请求来源不合法' }, { status: 403 })
  }
  const authorization = request.headers.get('authorization')
  if (!authorization || !/^Bearer dogeow_dot_[a-f0-9]{64}$/i.test(authorization)) {
    return Response.json(
      { error: '需要物品 API 令牌' },
      {
        status: 401,
        headers: { 'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store' },
      }
    )
  }

  let body: unknown
  try {
    body = await readRequest(request)
  } catch (error) {
    return Response.json(
      { error: '请求格式无效或请求过大' },
      { status: error instanceof RangeError ? 413 : 400 }
    )
  }

  try {
    const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'
    const auth = await fetch(`${api}/api/dot/v1/items?limit=1`, {
      headers: { Authorization: authorization },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
    })
    await auth.body?.cancel()
    if (auth.status === 401 || auth.status === 403) {
      return Response.json(
        { error: '物品 API 令牌无效、已撤销或已过期' },
        {
          status: auth.status,
          headers: { 'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store' },
        }
      )
    }
    if (!auth.ok) {
      return Response.json(
        { error: '物品接口暂不可用' },
        { status: auth.status === 429 ? 429 : 502 }
      )
    }
  } catch {
    return Response.json({ error: '物品接口暂不可用' }, { status: 502 })
  }

  const server = createServer(authorization, request.signal)
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true })
  await server.connect(transport)
  try {
    const result = await transport.handleRequest(request, { parsedBody: body })
    result.headers.set('Cache-Control', 'private, no-store')
    return result
  } finally {
    await server.close()
  }
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: 'POST' } })
}
