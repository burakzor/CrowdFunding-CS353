import { type NextRequest, NextResponse } from 'next/server';

import { parseNumericId } from '@/lib/sample-data/campaigns';

/**
 * Answers campaign or creator pages with an impossible id (`/creators/abc`, `/campaigns/abc`) with
 * a real HTTP 404. With `cacheComponents` the page shell is sent as 200 before the id is read, so
 * `notFound()` in the page can only change what is shown, not the status. Rewriting to a path that
 * doesn't exist renders `app/not-found.tsx` with HTTP 404.
 */
export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split('/')[2] ?? '';
  if (parseNumericId(id) !== null) return NextResponse.next();
  return NextResponse.rewrite(new URL('/_not-found', request.url));
}

export const config = {
  matcher: ['/creators/:id', '/campaigns/:id', '/campaigns/:id/:path*'],
};
