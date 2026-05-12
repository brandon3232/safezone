import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import type { NextRequest } from 'next/server'
import type { NextFetchEvent } from 'next/dist/server/web/spec-extension/fetch-event'

const isProtected = createRouteMatcher(['/reportar(.*)', '/mis-reportes(.*)'])

const handler = clerkMiddleware(async (auth, request) => {
  if (isProtected(request)) {
    await auth.protect()
  }
})

export function proxy(request: NextRequest, event: NextFetchEvent) {
  return handler(request, event)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.png$).*)',
  ],
}
