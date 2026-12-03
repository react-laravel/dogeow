/**
 * 首屏皮肤：应用运行时把接下来几十天的皮肤写进 localStorage，
 * body 开头的内联脚本在首次绘制前按今天的日期读取并挂上，避免先闪一下平时的样子。
 * 本文件不依赖其他模块，供服务端 layout 直接引用。
 */

export const FESTIVAL_BOOT_KEY = 'festival-skin-boot'

/** 皮肤在白天或夜里的样子：[data-festival 主题, 是否深色 1/0, 首页横幅底色] */
export type FestivalBootLook = [theme: string, dark: 0 | 1, heroBackground: string]

/** 缓存里的一天：[皮肤 id, 白天的样子, 夜里的样子] */
export type FestivalBootEntry = [skinId: string, day: FestivalBootLook, night: FestivalBootLook]

export interface FestivalBootCache {
  /** 手动模式：每天都用这一套 */
  all?: FestivalBootEntry
  /** 自动模式：有皮肤的日子，键为 dayKey */
  days?: Record<string, FestivalBootEntry>
}

/** 与内联脚本一致的日期键：本地时间 年-月-日，不补零 */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

export const FESTIVAL_BOOT_SCRIPT = `
(function () {
  try {
    var cache = JSON.parse(localStorage.getItem('${FESTIVAL_BOOT_KEY}') || 'null')
    if (!cache) return
    var now = new Date()
    var key = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate()
    var entry = cache.all || (cache.days && cache.days[key])
    if (!entry) return
    var hour = now.getHours()
    var look = hour >= 18 || hour < 6 ? entry[2] : entry[1]
    // 旧版缓存格式不同，跳过，等应用加载后重写
    if (!Array.isArray(look) || typeof look[0] !== 'string') return
    var body = document.body
    body.dataset.festivalSkin = entry[0]
    body.dataset.festival = look[0]
    if (look[1]) body.classList.add('dark')
    body.style.setProperty('--festival-hero-bg', look[2])
  } catch (e) {}
})()
`
