import Link from '@/components/Link'
import { CATEGORIES } from '@/lib/categories'

// 首页分类入口：每个分类一个汉字图标。手机 4 列 × 3 排；side = 宽屏时放在广告右边，也是 4 列 × 3 排
export default function CategoryGrid({ side = false }: { side?: boolean }) {
  return (
    <nav
      aria-label="分类"
      className={`grid grid-cols-4 gap-y-4 bg-white px-2 py-4 md:mt-4 md:grid-cols-6 md:rounded-xl md:border md:border-line ${
        side ? 'lg:grid-cols-4 lg:content-evenly lg:gap-y-0 lg:py-2' : 'lg:grid-cols-12'
      }`}
    >
      {CATEGORIES.map((c) => (
        <Link key={c.code} href={`/c/${c.code}`} className="flex flex-col items-center gap-1.5">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-[14px] text-xl font-bold text-white"
            style={{ background: c.color }}
            aria-hidden
          >
            {c.glyph}
          </span>
          <span className="text-xs text-ink-soft">{c.name}</span>
        </Link>
      ))}
    </nav>
  )
}
