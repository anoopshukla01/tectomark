import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const OPEN = ['/login', '/forgot', '/auth/confirm'];

// Keeps the session fresh and sends signed-out visitors to the login page.
// This is for convenience only: every page and action checks again, and the database has the last word.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  if (!data?.claims && !OPEN.includes(path)) {
    const to = new URL('/login', request.url);
    if (path !== '/') to.searchParams.set('next', path);
    return NextResponse.redirect(to);
  }
  return response;
}
export const config = { matcher: ['/((?!_next/|api/|.*\\.(?:webp|png|ico|woff2|txt)$).*)'] };
