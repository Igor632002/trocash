import { NextResponse } from 'next/server'

// Map hostnames to a path prefix while keeping the public URL unchanged.
const domainMap = {
  'trocash.pt': '/pt',
  'www.trocash.pt': '/pt',
  'trocash.com': '/en',
  'www.trocash.com': '/en',
  'trocash.ua': '/uk',
  // add or edit mappings for your real hostnames
}

const localizedSections = new Set([
  "contact",
  "exchange",
  "how",
  "project",
  "rules",
  "safety",
  "sustainable",
  "worldwide",
]);

function getPathLocale(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  const locale = localizedSections.has(segments[0]) ? segments[1] : segments[0];
  return ["pt", "en", "uk"].includes(locale) ? locale : null;
}

export function proxy(req) {
  const host = req.headers.get('host') || ''
  const hostname = host.split(':')[0]
  const localePath = domainMap[hostname]
  const { pathname } = req.nextUrl
  if (pathname.startsWith('/assets/')) {
    return NextResponse.next()
  }
  const requestHeaders = new Headers(req.headers)
  const hostLocale = localePath?.slice(1)
  requestHeaders.set('x-trocash-locale', getPathLocale(pathname) || hostLocale || 'pt')
  const hasLocalePrefix = ['/pt', '/en', '/uk'].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
  // Routes like /exchange/pt, /safety/pt, /how/en already carry the locale as a segment
  const hasSegmentLocale = /^\/[^/]+\/(pt|en|uk)(\/|$)/.test(pathname)

  // Routes that exist without a locale prefix and must not be rewritten
  const noRewrite = ['/auth', '/api', '/dashboard', '/exchange', '/offers', '/profile', '/chat', '/chat-test']
  if (noRewrite.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next({ request: { headers: requestHeaders } })
  }

  if (localePath && !hasLocalePrefix && !hasSegmentLocale) {
    const url = req.nextUrl.clone()
    url.pathname = localePath + pathname
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
  }

  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  // Match all requests except Next.js internals, static files, and root metadata files.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots\\.txt$|sitemap\\.xml$|googleca1809db1811d246\\.html$|BingSiteAuth\\.xml$).*)'],
}
