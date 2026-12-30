import { cdnImg, cdnHtml } from '@/lib/cdn'
import Link from '@/components/Link'
import { Suspense } from 'react'
import { getCategory, cityName, catHref } from '@/lib/categories'
import { displayViews, formatDateTime, formatPrice, timeAgo } from '@/lib/format'
import type { Post, PostContact } from '@/lib/types'
import Avatar from '@/components/Avatar'
import Gallery from './Gallery'
import { sanitizeNewsHtml } from '@/lib/sanitize'
import ContactBox from './ContactBox'
import { maskEmail, maskPhone, maskWechat } from '@/lib/mask'
import Comments from './Comments'
import OwnerBar from './OwnerBar'
import ReportButton from './ReportButton'
import ViewPing from './ViewPing'
import WechatShareImage from '@/components/WechatShareImage'
import ShareButton from './ShareButton'
import RelatedPosts from './RelatedPosts'

export type Bundle = { post: Post; contact: PostContact | null }

// 帖子正文（公开页和"仅作者/管理员可见"页共用）
// 这里不读登录信息：作者操作栏、举报、评论这些"看人而定"的部分都在浏览器里判断
export default function PostView({ bundle }: { bundle: Bundle }) {
  const { post } = bundle
  // 只把打码后的联系方式放进网页，完整的要点击后再取
  const c = bundle.contact
  const masked = c
    ? {
        phone: c.phone ? maskPhone(c.phone) : undefined,
        wechat: c.wechat ? maskWechat(c.wechat) : undefined,
        email: c.email ? maskEmail(c.email) : undefined,
      }
    : null
  // 本地新闻的图文内容：服务器端过滤后再显示，防止有害代码
  const richHtml = getCategory(post.category)?.rich && post.body_html ? cdnHtml(sanitizeNewsHtml(post.body_html)) : ''
  const cat = getCategory(post.category)
  const extras = [...(cat?.fields ?? []), ...(cat?.contactFields ?? [])]
    .map((f) => ({ label: f.label, value: post.extra?.[f.key], suffix: f.suffix, wide: f.wide }))
    .filter((x) => x.value)

  return (
    // 电脑宽屏：左边帖子正文和评论，右边"更多同类信息"；手机上上下排列
    <div className="page-wide md:px-4 md:pt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-5">
    <article className="min-w-0">
      <ViewPing id={post.id} />
      <WechatShareImage src={cdnImg(post.images[0]?.url) ?? (cat ? `/og/${post.category}.png` : '/og.png')} />

      {post.is_approved === false && !post.is_hidden && (
        <p className="bg-[#fff4dc] px-4 py-2 text-sm text-[#8a5a00]">
          这条信息正在等待管理员审核，通过后其他人才能看到。
        </p>
      )}
      {post.is_hidden && (
        <p className="bg-price/10 px-4 py-2 text-sm text-price">这条信息已被管理员隐藏，只有你和管理员能看到。</p>
      )}

      {/* 图文新闻的图片在文章里，不在顶部重复显示 */}
      {post.images.length > 0 && !richHtml && <Gallery images={post.images} />}

      <div
        className={`relative bg-white px-4 py-4 md:border md:border-line ${
          post.images.length > 0 && !richHtml ? 'md:rounded-b-xl md:border-t-0' : 'md:rounded-xl'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link href={`/c/${post.category}`} className="rounded px-1.5 py-0.5 text-white" style={{ background: cat?.color ?? '#8a93a0' }}>
            {cat?.name ?? '其他'}
          </Link>
          <Link href={catHref(post.category, { sub: post.subcategory })} className="rounded bg-paper px-1.5 py-0.5 text-ink-soft">
            {post.subcategory}
          </Link>
          <span className="text-mute">{cityName(post.city)}</span>
        </div>

        <h1 className="mt-2 text-xl font-bold leading-snug">{post.title}</h1>

        {post.price && <p className="mt-2 text-2xl font-bold text-price">{formatPrice(post.price)}</p>}

        {post.status === 'done' && !cat?.noStatus && (
          <span className="stamp-done absolute right-6 top-6 px-3 py-1 text-lg">已完成</span>
        )}

        <p className="mt-2 text-xs leading-5 text-mute">
          发布时间 {formatDateTime(post.created_at)}（{timeAgo(post.created_at)}）
          {post.edited_at && <span className="ml-2">更新于 {formatDateTime(post.edited_at)}</span>}
          <span className="ml-2">{displayViews(post.view_count)} 次浏览</span>
        </p>

        {extras.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg bg-paper p-3 text-sm">
            {extras.map((x) => (
              <div key={x.label} className={`flex gap-2 ${x.wide ? 'col-span-2' : ''}`}>
                <dt className="shrink-0 text-mute">{x.label}</dt>
                <dd className="min-w-0 break-words">
                  {x.value}
                  {x.suffix && <span className="ml-0.5 text-mute">{x.suffix}</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {richHtml ? (
          <div className="news-body mt-4 text-[16px] leading-8" dangerouslySetInnerHTML={{ __html: richHtml }} />
        ) : post.body && (
          <div className="mt-4 whitespace-pre-wrap break-words text-[15px] leading-7">{post.body}</div>
        )}

        {/* 图文板块一般把联系方式写在文章里；以前发的帖子留过联系方式的照样显示 */}
        {(!getCategory(post.category)?.rich || (masked && (masked.phone || masked.wechat || masked.email))) && (
          <ContactBox postId={post.id} masked={masked} />
        )}

        <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
          <Avatar name={post.author?.name ?? '用户'} url={post.author?.avatar_url ?? null} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{post.author?.name ?? '用户'}</p>
            <p className="text-xs text-mute">发布者</p>
          </div>
          <ShareButton title={post.title} />
          <ReportButton postId={post.id} authorId={post.author_id} />
        </div>

        <OwnerBar
          id={post.id}
          status={post.status}
          bumpedAt={post.bumped_at}
          authorId={post.author_id}
          isHidden={post.is_hidden}
          pinnedUntil={post.pinned_until}
          isApproved={post.is_approved !== false}
          showStatus={!cat?.noStatus || post.status === 'done'}
        />

        <p className="mt-4 rounded-lg bg-paper px-3 py-2 text-xs leading-5 text-mute">
          交易时请当面验货，不要提前转账或支付定金。遇到可疑信息请点“举报”。
        </p>
      </div>

      <Comments postId={post.id} />
    </article>

      {/* 同板块的其他信息：单独加载，不拖慢帖子本身的显示 */}
      <aside className="min-w-0 lg:sticky lg:top-[72px]">
        <Suspense fallback={null}>
          <RelatedPosts postId={post.id} category={post.category} city={post.city} />
        </Suspense>
      </aside>
    </div>
  )
}
