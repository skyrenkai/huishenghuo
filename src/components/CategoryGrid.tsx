import Link from '@/components/Link'
import { CATEGORIES } from '@/lib/categories'

// 首页分类入口：每个分类一个彩色小图标。手机 4 列 × 3 排；side = 宽屏时放在广告右边，也是 4 列 × 3 排
export default function CategoryGrid({ side = false }: { side?: boolean }) {
  return (
    <nav
      aria-label="分类"
      className={`grid grid-cols-4 gap-y-4 bg-white px-2 py-4 md:mt-4 md:grid-cols-6 md:rounded-xl md:border md:border-line ${
        side ? 'lg:grid-cols-4 lg:content-evenly lg:gap-y-0 lg:py-2' : 'lg:grid-cols-12'
      }`}
    >
      {CATEGORIES.map((c) => (
        <Link key={c.code} href={`/c/${c.code}`} className="flex flex-col items-center gap-2 rounded-lg py-1 hover:text-seal">
          <span className="text-[32px] leading-none md:text-[34px]" aria-hidden>{c.icon}</span>
          <span className="text-[13px]">{c.name}</span>
        </Link>
      ))}
    </nav>
  )
}
