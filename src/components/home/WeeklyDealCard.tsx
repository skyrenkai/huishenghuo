import Link from '@/components/Link'
import { cdnImg } from '@/lib/cdn'
import { catHref } from '@/lib/categories'
import { timeAgo } from '@/lib/format'
import type { WeeklyDeal } from '@/lib/home'

// 首页"本周超市特价"：显示最新一条超市特价帖子，点了进帖子；右边"往期"进超市特价列表
export default function WeeklyDealCard({ deal }: { deal: WeeklyDeal }) {
  return (
    <div className="mt-2 flex items-stretch overflow-hidden bg-white md:mt-4 md:rounded-xl md:border md:border-line">
      <Link href={`/post/${deal.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 hover:bg-[#fafafa]">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#e9f6ee] text-2xl" aria-hidden>
          {deal.thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cdnImg(deal.thumb)} alt="" className="h-full w-full object-cover" />
          ) : (
            '🛒'
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="shrink-0 text-[16px] font-bold text-ink">本周超市特价</span>
            <span className="truncate text-xs text-mute">{timeAgo(deal.bumped_at)}更新</span>
          </span>
          <span className="block truncate text-[13px] text-ink-soft">{deal.title}</span>
          {deal.snippet && <span className="block truncate text-xs text-mute">{deal.snippet}</span>}
        </span>
        <span className="shrink-0 text-sm text-seal">查看 →</span>
      </Link>
      <Link
        href={catHref('deal', { sub: '超市特价' })}
        className="hidden shrink-0 items-center border-l border-line px-4 text-sm text-mute hover:text-seal sm:flex"
      >
        往期
      </Link>
    </div>
  )
}
