export interface DiaryEntry {
  title: string
  url: string
  date: string
  excerpt: string
}

export const diarySource = {
  name: 'しずかなインターネット',
  url: 'https://sizu.me/notosan',
  rss: 'https://sizu.me/notosan/rss',
}

const EXCERPT_LENGTH = 90

const decode = (text: string) =>
  text
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim()

const pick = (item: string, tag: string) =>
  decode(item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '')

const toExcerpt = (description: string) => {
  const text = description.replace(/\s+/g, ' ').replace(/…$/, '').trim()
  return text.length > EXCERPT_LENGTH
    ? `${text.slice(0, EXCERPT_LENGTH)}…`
    : text
}

// sizu.me の RSS を読み、新しい順に返す。取れないときはビルドを止めて前の版を残す
export const getDiaryEntries = async (): Promise<DiaryEntry[]> => {
  const res = await fetch(diarySource.rss)
  if (!res.ok) throw new Error(`sizu.me の RSS が ${res.status} を返しました`)
  const xml = await res.text()
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => ({
      title: pick(item, 'title'),
      url: pick(item, 'link'),
      date: new Date(pick(item, 'pubDate')).toISOString(),
      excerpt: toExcerpt(pick(item, 'description')),
    }))
    .toSorted((a, b) => b.date.localeCompare(a.date))
}
