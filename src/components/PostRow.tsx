import { cdnImg } from '@/lib/cdn'
import Link from '@/components/Link'
import { getCategory, cityName, SINGLE_CITY } from '@/lib/categories'
import { formatPrice, isNegotiable, timeAgo } from '@/lib/format'
import { isPinned } from '@/lib/pin'
import type { PostListItem } from '@/lib/types'

// 列表里的一条：左图右文，没有图就用分类字当缩略图
// hidden：在标题前显示“已隐藏”标记（只有作者和管理员会看到隐藏的帖子）
export default function PostRow({ post, hidden }: { post: PostListItem; hidden?: boolean }) {
  const cat = getCategory(post.category)
  const thumb = post.images?.[0]?.thumb
  const done = post.status === 'done'

  return (
    <Link
      href={`/post/${post.id}`}
      // 不自动预加载：列表里每条帖子都预加载会产生大量数据库请求；点击时才加载（有加载占位框，不会卡住）
      prefetch={false}
      className="flex gap-3 border-b border-line bg-white px-4 py-3 last:border-b-0 hover:bg-[#fafafa]"
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-paper">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cdnImg(thumb)} alt="" loading="lazy" className={`h-full w-full object-cover ${done ? 'opacity-50' : ''}`} />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center text-3xl font-bold text-white"
            style={{ background: cat?.color ?? '#8a93a0', opacity: done ? 0.5 : 0.92 }}
            aria-hidden
          >
            {cat?.glyph ?? '帖'}
          </span>
        )}
        {done && (
          <span className="stamp-done absolute inset-x-2 top-6 py-0.5 text-xs">已完成</span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className={`line-clamp-2 text-[15px] font-medium leading-snug ${done ? 'text-mute' : 'text-ink'}`}>
          {post.is_approved === false && <span className="mr-1 rounded bg-[#f5a524]/15 px-1 py-px align-[1px] text-[11px] text-[#b36b00]">待审核</span>}
          {hidden && <span className="mr-1 rounded bg-price/10 px-1 py-px align-[1px] text-[11px] text-price">已隐藏</span>}
          {isPinned(post.pinned_until) && <span className="mr-1 rounded bg-seal px-1 py-px align-[1px] text-[11px] text-white">置顶</span>}
          {post.title}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <p className="flex min-w-0 gap-2 truncate text-xs text-mute">
            <span>{post.subcategory}</span>
            {post.city && !SINGLE_CITY && <span>{cityName(post.city)}</span>}
            <span>{timeAgo(post.bumped_at)}</span>
            {post.comment_count > 0 && <span>{post.comment_count} 评论</span>}
          </p>
          {post.price && (
            <span className={`shrink-0 text-[15px] ${isNegotiable(post.price) ? 'text-mute' : 'font-semibold text-price'}`}>
              {formatPrice(post.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
