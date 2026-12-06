import { handle } from '@astrojs/cloudflare/handler'
import { syncDiary } from '@/server/diary-sync'

export default {
  fetch: handle,
  scheduled(_controller, env, ctx) {
    ctx.waitUntil(syncDiary(env))
  },
} satisfies ExportedHandler<Env>
