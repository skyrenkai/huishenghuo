import type { MetadataRoute } from 'next'
import { CATEGORIES, catHref } from '@/lib/categories'
import { createPublicClient } from '@/lib/supabase/public'
import { SITE } from '@/lib/seo'

// 网站地图：告诉 Google 网站有哪些页面。每 6 小时更新一次（不会频繁查数据库）
export const revalidate = 21600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const pages: MetadataRoute.Sitemap = [{ url: SITE, lastModified: now, changeFrequency: 'hourly', priority: 1 }]

  for (const c of CATEGORIES) {
    pages.push({ url: SITE + catHref(c.code), lastModified: now, changeFrequency: 'hourly', priority: 0.9 })
    for (const s of c.subs) {
      pages.push({ url: SITE + catHref(c.code, { sub: s }), lastModified: now, changeFrequency: 'daily', priority: 0.6 })
    }
  }

  try {
    const { data } = await createPublicClient()
      .from('posts')
      .select('id, bumped_at')
      .eq('is_hidden', false)
      .eq('is_approved', true)
      .order('bumped_at', { ascending: false })
      .limit(5000)
    for (const p of data ?? []) {
      pages.push({ url: `${SITE}/post/${p.id}`, lastModified: new Date(p.bumped_at), changeFrequency: 'weekly', priority: 0.7 })
    }
  } catch {
    // 数据库暂时连不上时，先只给出板块页面
  }
  return pages
}
