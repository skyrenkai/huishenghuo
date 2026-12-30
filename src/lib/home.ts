import { unstable_cache } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'
import { LIST_CACHE_SECONDS } from '@/lib/feed'
import { POST_LIST_FIELDS, type PostListItem } from '@/lib/types'
import type { Banner } from '@/components/BannerCarousel'

// 首页板块顺序（宽屏每排三个）：求职招聘|房屋租售|吃喝玩乐，本地新闻|本地服务|二手闲置，生意转让|优惠信息|汽车买卖
// 其他板块（顺风车、打听求助等）从上面的分类图标进入
export const SECTIONS = ['job', 'house', 'fun', 'news', 'service', 'used', 'biz', 'deal', 'car']
// 每个板块显示几条：求职招聘、房屋租售多显示一些，其他 5 条
const PER_SECTION = 5
const SECTION_COUNT: Record<string, number> = { job: 8, house: 8 }
const countOf = (code: string) => SECTION_COUNT[code] ?? PER_SECTION

export type HomeData = { banners: Banner[]; sections: { code: string; posts: PostListItem[] }[] }

// 首页所有数据一起缓存：60 秒内所有访客共用一份，不重复查数据库。
// 缓存过期后，先给访客看旧的，同时在后台更新；数据库临时连不上时也能继续显示旧内容。
export const getHomeData = unstable_cache(
  async (city: string): Promise<HomeData> => {
    const supabase = createPublicClient()
    const now = new Date().toISOString()

    // 优先用数据库函数一次查完所有板块（15-home-sections.sql）；广告单独查一次
    const [rpcRes, bannerOnly] = await Promise.all([
      supabase.rpc('home_sections', { p_city: city, p_codes: SECTIONS, p_counts: SECTIONS.map(countOf) }),
      supabase
        .from('banners')
        .select('id, image_url, link_url, title')
        .eq('is_active', true)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .order('sort', { ascending: true })
        .order('id', { ascending: true })
        .limit(10),
    ])
    const missingFn = rpcRes.error && (rpcRes.error.code === 'PGRST202' || /home_sections/.test(rpcRes.error.message))
    if (!missingFn) {
      if (rpcRes.error) throw new Error(rpcRes.error.message)
      if (bannerOnly.error) throw new Error(bannerOnly.error.message)
      const map = (rpcRes.data ?? {}) as Record<string, PostListItem[]>
      return {
        banners: (bannerOnly.data ?? []) as Banner[],
        sections: SECTIONS.map((code) => ({ code, posts: (map[code] ?? []).slice(0, countOf(code)) })),
      }
    }

    // 数据库函数还没建好时的旧办法：每个板块分开查
    const base = (code: string) => {
      let q = supabase.from('posts').select(POST_LIST_FIELDS).eq('is_hidden', false).eq('is_approved', true).eq('category', code)
      if (city) q = q.eq('city', city)
      return q
    }

    const [bannerRes, ...sectionRes] = await Promise.all([
      // 广告位：只取正在显示、没到期的
      supabase
        .from('banners')
        .select('id, image_url, link_url, title')
        .eq('is_active', true)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .order('sort', { ascending: true })
        .order('id', { ascending: true })
        .limit(10),
      // 每个板块：正在置顶的排最前面（到期自动不算），再接最新的
      ...SECTIONS.flatMap((code) => [
        base(code).gt('pinned_until', now).order('pinned_until', { ascending: false }).limit(countOf(code)),
        base(code)
          .or(`pinned_until.is.null,pinned_until.lte.${now}`)
          .order('bumped_at', { ascending: false })
          .limit(countOf(code)),
      ]),
    ])

    // 有任何一个查询出错就不缓存这次结果
    const failed = [bannerRes, ...sectionRes].find((r) => r.error)
    if (failed?.error) throw new Error(failed.error.message)

    return {
      banners: (bannerRes.data ?? []) as Banner[],
      sections: SECTIONS.map((code, i) => {
        const pin = (sectionRes[i * 2].data ?? []) as PostListItem[]
        const rest = (sectionRes[i * 2 + 1].data ?? []) as PostListItem[]
        return { code, posts: [...pin, ...rest].slice(0, countOf(code)) }
      }),
    }
  },
  ['home-v2'],
  { revalidate: LIST_CACHE_SECONDS, tags: ['posts', 'banners'] }
)

// 首页"本周特价"卡片：
// 第一行：优惠信息里最新一条"超市特价"（不含 Costco）
// 第二行：最新一条 Costco 特价（优惠信息里标题带 Costco 的；还没有的话用第 54 号帖子）
export type WeeklyDeal = { id: number; title: string; snippet: string; thumb: string | null; bumped_at: string }
export type WeeklyDeals = { grocery: WeeklyDeal | null; costco: WeeklyDeal | null }

type DealRow = { id: number; title: string; body: string | null; images: unknown; bumped_at: string }

function toDeal(p: DealRow | undefined): WeeklyDeal | null {
  if (!p) return null
  const imgs = (p.images ?? []) as { thumb?: string; url?: string }[]
  return {
    id: p.id,
    title: p.title,
    snippet: String(p.body ?? '').replace(/\s+/g, ' ').trim().slice(0, 80),
    thumb: imgs[0]?.thumb ?? imgs[0]?.url ?? null,
    bumped_at: p.bumped_at,
  }
}

const COSTCO_FALLBACK_ID = 54

export const getWeeklyDeals = unstable_cache(
  async (city: string): Promise<WeeklyDeals> => {
    const supabase = createPublicClient()
    const base = () => {
      let q = supabase
        .from('posts')
        .select('id, title, body, images, bumped_at')
        .eq('is_hidden', false)
        .eq('is_approved', true)
        .order('bumped_at', { ascending: false })
        .limit(1)
      if (city) q = q.eq('city', city)
      return q
    }
    const [g, c] = await Promise.all([
      base().eq('category', 'deal').eq('subcategory', '超市特价').not('title', 'ilike', '%costco%').not('title', 'ilike', '%开市客%'),
      base().or(
        `and(category.eq.deal,title.ilike.%costco%),and(category.eq.deal,title.ilike.%开市客%),id.eq.${COSTCO_FALLBACK_ID}`
      ),
    ])
    if (g.error) throw new Error(g.error.message)
    if (c.error) throw new Error(c.error.message)
    return { grocery: toDeal(g.data?.[0] as DealRow), costco: toDeal(c.data?.[0] as DealRow) }
  },
  ['weekly-deals-v2'],
  { revalidate: LIST_CACHE_SECONDS, tags: ['posts'] }
)
