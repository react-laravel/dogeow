import type { ComponentType } from 'react'
import type { SolarTermSkinId } from '@/lib/festival/festivals'
import { Bailu, Chushu, Hanlu, Liqiu, Qiufen, Shuangjiang } from './solar-terms/AutumnScenes'
import { Chunfen, Guyu, Jingzhe, Lichun, Qingming, Yushui } from './solar-terms/SpringScenes'
import { Dashu, Lixia, Mangzhong, Xiaoman, Xiaoshu, Xiazhi } from './solar-terms/SummerScenes'
import { SceneNightContext } from './solar-terms/shapes'
import { Dahan, Daxue, Dongzhi, Lidong, Xiaohan, Xiaoxue } from './solar-terms/WinterScenes'

/** 每个节气一幅：物候加上当天的习俗（冬至汤圆、立冬饺子、清明青团……） */
const SCENES: Record<SolarTermSkinId, ComponentType> = {
  'term-lichun': Lichun,
  'term-yushui': Yushui,
  'term-jingzhe': Jingzhe,
  'term-chunfen': Chunfen,
  'term-qingming': Qingming,
  'term-guyu': Guyu,
  'term-lixia': Lixia,
  'term-xiaoman': Xiaoman,
  'term-mangzhong': Mangzhong,
  'term-xiazhi': Xiazhi,
  'term-xiaoshu': Xiaoshu,
  'term-dashu': Dashu,
  'term-liqiu': Liqiu,
  'term-chushu': Chushu,
  'term-bailu': Bailu,
  'term-qiufen': Qiufen,
  'term-hanlu': Hanlu,
  'term-shuangjiang': Shuangjiang,
  'term-lidong': Lidong,
  'term-xiaoxue': Xiaoxue,
  'term-daxue': Daxue,
  'term-dongzhi': Dongzhi,
  'term-xiaohan': Xiaohan,
  'term-dahan': Dahan,
}

/** 节气横幅右侧的装饰，绘制在 340×260 的盒子里 */
export function SolarTermOrnament({ skinId, night = false }: { skinId: string; night?: boolean }) {
  const Scene = SCENES[skinId as SolarTermSkinId]
  if (!Scene) return null
  return (
    <SceneNightContext.Provider value={night}>
      <Scene />
    </SceneNightContext.Provider>
  )
}
