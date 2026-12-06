import { getDiaryEntries } from '@/lib/diary'

// 配信中の日記ページに sizu.me の最新の日記が無ければ、Deploy Hook を呼んで作り直す
export const syncDiary = async (env: Env) => {
  const hookUrl = env.DEPLOY_HOOK_URL
  if (!hookUrl) {
    console.error('DEPLOY_HOOK_URL が未設定です')
    return
  }
  const [latest] = await getDiaryEntries()
  if (!latest) return

  const page = await env.ASSETS.fetch('https://assets.local/diary')
  if (page.ok && (await page.text()).includes(latest.url)) return

  const res = await fetch(hookUrl, { method: 'POST' })
  if (!res.ok) throw new Error(`deploy hook returned ${res.status}`)
  console.log(`新しい日記を見つけたので作り直します: ${latest.url}`)
}
