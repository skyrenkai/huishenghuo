import CategoryGrid from '@/components/CategoryGrid'
import BannerCarousel from '@/components/BannerCarousel'
import HomeSections from '@/components/home/HomeSections'
import WechatShareImage from '@/components/WechatShareImage'
import { getSelectedCity } from '@/lib/session'
import { getHomeData, getWeeklyDeals, SECTIONS, type HomeData, type WeeklyDeals } from '@/lib/home'
import WeeklyDealCard from '@/components/home/WeeklyDealCard'

// 首页整页缓存 5 分钟，访客直接从 CDN 拿；发帖、管理员操作后马上刷新
export const revalidate = 300

export default async function HomePage() {
  const city = await getSelectedCity()

  let data: HomeData
  try {
    data = await getHomeData(city ?? '')
  } catch (e) {
    console.error('home', e)
    // 运行中出错就抛出：CDN 会继续用上一份正常的首页，不会把空首页缓存下来
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw e
    data = { banners: [], sections: SECTIONS.map((code) => ({ code, posts: [] })) }
  }

  // 超市特价、Costco 特价卡片：查不到或出错就不显示，不影响首页其他部分
  let deals: WeeklyDeals = { grocery: null, costco: null }
  try {
    deals = await getWeeklyDeals(city ?? '')
  } catch (e) {
    console.error('weekly deal', e)
  }

  const hasBanner = data.banners.length > 0

  return (
    <div className="page-wide md:px-4">
      <WechatShareImage src="/og.png" />
      {/* 宽屏：广告占左边两列，分类图标占右边一列；没有广告时分类图标占满一行 */}
      <div className={hasBanner ? 'lg:grid lg:grid-cols-3 lg:gap-4' : ''}>
        {hasBanner && (
          <div className="min-w-0 lg:col-span-2">
            <BannerCarousel banners={data.banners} />
          </div>
        )}
        <CategoryGrid side={hasBanner} />
      </div>
      <WeeklyDealCard deals={deals} />
      <div className="mt-2 md:mt-4">
        <HomeSections sections={data.sections} />
      </div>
    </div>
  )
}