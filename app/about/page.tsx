'use client'

import { useEffect, useState } from 'react'
import { Columns3, Rows3, Settings2 } from 'lucide-react'
import { PageContainer } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Slider } from '@/components/ui/slider'

const QUOTES = [
  '世界需要更多的英雄。有时候英雄可能为了一辆摩托车而死，但英雄不论成败，只要是对面邪恶，绝不袖手旁观，那就是英雄。',
  '花气袭人知昼暖',
  "I'm beyond the farthest stars 我越过无尽的银河 and I have been looking for you 寻找着你的身影 The light went down before my eyes 光在我眼前掠过 The light shone in the darkness 照亮了前方的黑夜。",
  '对受伤习以为常的我们逐渐明白，仅仅依靠心中的温柔天真的想法，怎能在复杂社会上立足。',
  '如果你不提出要求，就什么都得不到。当你这么想时，还怕被拒绝吗？',
  "You're only limited by your imagination.",
  '编程的艺术就是处理复杂性的艺术',
  '优秀软件的作用是让复杂的东西看起来简单',
  '这些(监狱的)围墙很有趣。起初你痛恨它; 然后你逐渐习惯它; 足够长时间后, 你开始依赖它 -- 这就是体制化!',
  '路虽远，行则必达。事虽难，做则必成。',
  '视其之所往，方能知来者。',
  '一如往常的某一天，你突然站起来说，"今晚去看星星吧！"',
  '那是天鵝座α、牽牛星、織女星，你指向的夏季大三角。',
  'To become a hero in the future，So start from now on.',
  '内心要强大，自信和理念才能支撑起弱小的人类身躯。',
  'I Say Yes!',
  'Make something people want（制造用户需要的东西，如果没有，可以先制造自己需要的东西）',
  "If you aren't getting rejected on a daily basis, your goals aren't ambitious enough.",
  '生命给予生活中选择的权利，物质精神追求都需劳动去奠基，在浩瀚繁星而却昙花一现的宇宙中应正确对待事物、珍惜现在、创造未来。',
  '每个行为背后都有一个动机',
  '人生如棋，我身为卒，行动虽慢，不曾后退。',
  '天道酬勤',
  '一分为二',
  '幸福的家庭彼此相似，不幸的家庭各不相同。',
  '整装待发',
  '心之所向，身之所往。',
  'Le vent se leve, il faut tenter de vivre(起风了，唯有努力生存)',
  '人生不相见，动如参与商',
  '微尘中，各现无边刹海；刹海之中，复有微尘；彼诸微尘内，复有刹海；如是重重，不可穷尽，非是心识思量境界。',
  '每个人都是有思想的，所以要尊重每个人，当然狗也是，它也有情感。',
  '',
]

const STORAGE_KEY = 'dogeow:about-reading-settings'
const SETTINGS_VERSION = 2
const MIN_FONT_SIZE = 16
const MAX_FONT_SIZE = 48
const DEFAULT_FONT_SIZE = '1rem'

type ReadingDirection = 'horizontal' | 'vertical'

interface ReadingSettings {
  fontSize: number | typeof DEFAULT_FONT_SIZE
  color: string
  direction: ReadingDirection
}

const DEFAULT_SETTINGS: ReadingSettings = {
  fontSize: DEFAULT_FONT_SIZE,
  color: '#737373',
  direction: 'horizontal',
}

function parseSettings(value: string | null): ReadingSettings | null {
  if (!value) return null

  try {
    const settings = JSON.parse(value) as Partial<ReadingSettings> & { version?: number }
    const { fontSize, color, direction } = settings
    if (
      (fontSize !== DEFAULT_FONT_SIZE &&
        (typeof fontSize !== 'number' || fontSize < MIN_FONT_SIZE || fontSize > MAX_FONT_SIZE)) ||
      typeof color !== 'string' ||
      !/^#[0-9a-f]{6}$/i.test(color) ||
      (direction !== 'horizontal' && direction !== 'vertical')
    ) {
      return null
    }

    return {
      // The old page saved 24px even when the reader never changed the size.
      fontSize:
        settings.version !== SETTINGS_VERSION && fontSize === 24 ? DEFAULT_FONT_SIZE : fontSize,
      color,
      direction,
    }
  } catch {
    return null
  }
}

export default function AboutPage() {
  const [settings, setSettings] = useState<ReadingSettings>(DEFAULT_SETTINGS)
  const [settingsLoaded, setSettingsLoaded] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const savedSettings = parseSettings(window.localStorage.getItem(STORAGE_KEY))
    // localStorage 只能在客户端挂载后读取，需要在此恢复用户偏好。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedSettings) setSettings(savedSettings)
    setSettingsLoaded(true)
  }, [])

  useEffect(() => {
    if (!settingsLoaded) return
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...settings, version: SETTINGS_VERSION })
    )
  }, [settings, settingsLoaded])

  const isVertical = settings.direction === 'vertical'
  const fontSize =
    typeof settings.fontSize === 'number' ? `${settings.fontSize}px` : settings.fontSize

  return (
    <PageContainer className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-6">
        <section className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="flex shrink-0 items-center gap-3">
            <h2 className="text-lg font-medium text-foreground">自言自语</h2>
            <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-haspopup="dialog"
                  aria-expanded={settingsOpen}
                >
                  <Settings2 aria-hidden="true" />
                  阅读设置
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                collisionPadding={16}
                className="w-[min(calc(100vw-2rem),20rem)] space-y-4"
                aria-labelledby="about-reading-settings-title"
              >
                <h3 id="about-reading-settings-title" className="font-medium">
                  阅读设置
                </h3>

                <label className="grid gap-2 text-sm text-foreground">
                  <span>字体大小：{fontSize}</span>
                  <Slider
                    aria-label="字体大小"
                    min={MIN_FONT_SIZE}
                    max={MAX_FONT_SIZE}
                    step={1}
                    value={[
                      typeof settings.fontSize === 'number' ? settings.fontSize : MIN_FONT_SIZE,
                    ]}
                    onValueChange={([fontSize]) =>
                      setSettings(current => ({
                        ...current,
                        fontSize: fontSize === MIN_FONT_SIZE ? DEFAULT_FONT_SIZE : fontSize,
                      }))
                    }
                  />
                </label>

                <label className="flex items-center justify-between gap-4 text-sm text-foreground">
                  <span>文字颜色</span>
                  <input
                    aria-label="文字颜色"
                    type="color"
                    value={settings.color}
                    onChange={event =>
                      setSettings(current => ({ ...current, color: event.target.value }))
                    }
                    className="h-8 w-14 cursor-pointer rounded border border-input bg-background p-1"
                  />
                </label>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-foreground">排列方向</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setSettings(current => ({
                        ...current,
                        direction: current.direction === 'horizontal' ? 'vertical' : 'horizontal',
                      }))
                    }
                  >
                    {isVertical ? <Rows3 aria-hidden="true" /> : <Columns3 aria-hidden="true" />}
                    {isVertical ? '切换为横排' : '切换为竖排'}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <ul
            aria-label="自言自语内容"
            className={
              isVertical
                ? 'flex min-h-0 flex-1 flex-row-reverse items-stretch gap-5 overflow-x-auto overflow-y-hidden py-2'
                : 'flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto'
            }
            style={{
              color: settings.color,
              fontFamily: 'var(--font-long-cang, serif)',
              fontSize,
            }}
          >
            {QUOTES.map(q => (
              <li
                key={q.slice(0, 20)}
                className={
                  isVertical
                    ? 'h-full shrink-0 border-l border-border/50 px-3 leading-relaxed last:border-0'
                    : 'border-b border-border/50 pb-2 last:border-0'
                }
                style={{
                  writingMode: isVertical ? 'vertical-rl' : 'horizontal-tb',
                  textOrientation: 'mixed',
                }}
              >
                {q}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageContainer>
  )
}
