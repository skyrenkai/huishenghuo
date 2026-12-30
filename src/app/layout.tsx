import type { Metadata, Viewport } from 'next'
import './globals.css'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'
import { getSelectedCity } from '@/lib/session'
import { SITE, GOOGLE_VERIFICATION } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: '惠生活｜达拉斯华人同城信息：租房、招聘、二手、本地服务', template: '%s - 惠生活' },
  description:
    '达拉斯（DFW）华人的同城分类信息网：找工作招聘、租房买房、二手买卖、二手车、顺风车、生意转让、装修搬家保险会计等本地服务，免费发布，不用下载 App。',
  keywords: ['达拉斯华人', '达拉斯招聘', '达拉斯找工作', '达拉斯租房', 'DFW华人', 'Plano', 'Frisco', '达拉斯二手', '达拉斯华人信息'],
  alternates: { canonical: '/' },
  ...(GOOGLE_VERIFICATION ? { verification: { google: GOOGLE_VERIFICATION } } : {}),
  openGraph: {
    siteName: '惠生活',
    locale: 'zh_CN',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#2b7d8b',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const city = await getSelectedCity()
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">
        <Header city={city} />
        <main className="mx-auto max-w-3xl pb-24 md:pb-10">{children}</main>
        <BottomNav />
      </body>
    </html>
  )
}
