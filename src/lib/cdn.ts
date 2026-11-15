// 图片走自己网站的 /img/ 路径（由 Vercel CDN 缓存），不直接从 Supabase 读取，
// 这样图片流量基本不占 Supabase 的免费额度（每月 5 GB）。
// next.config.ts 里把 /img/... 转发到 Supabase 存储，Vercel 缓存后就不再回源。
const PREFIX = `${(process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')}/storage/v1/object/public/post-images/`

export function cdnImg<T extends string | null | undefined>(url: T): T {
  if (url && url.startsWith(PREFIX)) return ('/img/' + url.slice(PREFIX.length)) as T
  return url
}

// 新闻 / 吃喝玩乐正文（HTML）里的图片链接一起换掉
export function cdnHtml(html: string) {
  return html.split(PREFIX).join('/img/')
}
