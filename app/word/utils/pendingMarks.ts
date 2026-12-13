/**
 * 学习卡片「记住了 / 尚未记住」采用乐观更新：先切到下一张卡，标记请求在后台完成。
 * 打卡会统计当天已标记的单词，因此打卡前需要等待仍在进行中的标记请求。
 */
const pendingMarks = new Set<Promise<unknown>>()

export function trackPendingMark<T>(promise: Promise<T>): Promise<T> {
  pendingMarks.add(promise)
  promise.then(
    () => pendingMarks.delete(promise),
    () => pendingMarks.delete(promise)
  )
  return promise
}

export async function waitForPendingMarks(): Promise<void> {
  await Promise.allSettled([...pendingMarks])
}
