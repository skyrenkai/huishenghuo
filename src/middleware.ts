import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// 每次请求时刷新登录状态，避免用户莫名其妙被登出
export async function middleware(request: NextRequest) {
  // 没登录的访客（包括各种爬虫，占了绝大多数）没有登录 cookie，什么都不用做，直接放行。
  // 这样能省下大量 Vercel 服务器运算额度。
  if (!request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) {
    return NextResponse.next()
  }

  // 登录令牌离过期还早（超过 10 分钟）就直接放行，不用连 Supabase。
  // 以前登录用户每打开一页都要先等这一步，所以登录后打开网站会慢一下。
  if (sessionStillFresh(request)) {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // getClaims 在本地校验登录令牌，过期时自动刷新，比 getUser 少一次网络请求
  await supabase.auth.getClaims()
  return response
}

// 从登录 cookie（sb-xxx-auth-token，可能被拆成 .0 .1 几段）里读出过期时间，只在本地解析，不联网
function sessionStillFresh(request: NextRequest): boolean {
  try {
    const parts = request.cookies
      .getAll()
      .filter((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name))
      .sort((a, b) => {
        const n = (x: string) => Number(x.match(/\.(\d+)$/)?.[1] ?? -1)
        return n(a.name) - n(b.name)
      })
    if (!parts.length) return false
    let raw = parts.map((c) => c.value).join('')
    if (raw.startsWith('base64-')) {
      const b64 = raw.slice(7).replace(/-/g, '+').replace(/_/g, '/')
      raw = new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)))
    }
    const session = JSON.parse(raw) as { expires_at?: number; access_token?: string }
    if (!session.access_token || !session.expires_at) return false
    return session.expires_at - Date.now() / 1000 > 600
  } catch {
    return false // 看不懂就按原来的方式刷新
  }
}

export const config = {
  matcher: [
    // 静态文件、图片、定时任务不需要
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|promo/|api/keepalive|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)',
  ],
}
