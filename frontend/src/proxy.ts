import { type NextRequest, NextResponse } from 'next/server';

import { parseNumericId } from '@/lib/sample-data/campaigns';

/**
 * Answers a creator page with an impossible id (`/creators/abc`) with a real HTTP 404. With
 * `cacheComponents` the page shell is sent as 200 before the id is read, so `notFound()` in the page
 * can only change what is shown, not the status. The path rewritten to doesn't exist, which renders
 * `app/not-found.tsx`.
 */
export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split('/')[2] ?? '';
  if (parseNumericId(id) !== null) return NextResponse.next();
  return NextResponse.rewrite(new URL('/_not-found', request.url));
}

export const config = {
  matcher: '/creators/:id',
};
