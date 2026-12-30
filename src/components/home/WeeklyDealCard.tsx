import Link from '@/components/Link'
import { cdnImg } from '@/lib/cdn'
import { timeAgo } from '@/lib/format'
import type { WeeklyDeal, WeeklyDeals } from '@/lib/home'

// 首页"本周特价"卡片：超市特价一行、Costco 特价一行，点了进对应帖子
export default function WeeklyDealCard({ deals }: { deals: WeeklyDeals }) {
  const rows = [
    deals.grocery && { label: '本周超市特价', icon: '🛒', bg: '#e9f6ee', deal: deals.grocery },
    deals.costco && { label: 'Costco 特价', icon: '🏬', bg: '#e8f0fb', deal: deals.costco },
  ].filter(Boolean) as { label: string; icon: string; bg: string; deal: WeeklyDeal }[]
  if (!rows.length) return null

  return (
    <div className="mt-2 divide-y divide-line overflow-hidden bg-white md:mt-4 md:rounded-xl md:border md:border-line">
      {rows.map(({ label, icon, bg, deal }) => (
        <Link key={label} href={`/post/${deal.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-[#fafafa]">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl text-2xl"
            style={{ background: bg }}
            aria-hidden
          >
            {deal.thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cdnImg(deal.thumb)} alt="" className="h-full w-full object-cover" />
            ) : (
              icon
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-2">
              <span className="shrink-0 text-[16px] font-bold text-ink">{label}</span>
              <span className="truncate text-xs text-mute">{timeAgo(deal.bumped_at)}更新</span>
            </span>
            <span className="block truncate text-[13px] text-ink-soft">{deal.title}</span>
            {deal.snippet && <span className="block truncate text-xs text-mute">{deal.snippet}</span>}
          </span>
          <span className="shrink-0 text-sm text-seal">查看 →</span>
        </Link>
      ))}
    </div>
  )
}
