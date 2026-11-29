import { refreshSupabaseSession } from '@/lib/supabase/middleware';

export async function middleware(request) {
  return refreshSupabaseSession(request);
}

export const config = {
  matcher: [
    '/account/:path*',
    '/admin/:path*',
    '/auth/:path*',
  ],
};
