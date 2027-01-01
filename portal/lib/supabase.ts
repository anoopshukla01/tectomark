import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { cache } from 'react';

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

/** Acts as the signed-in person. Row level security decides what it can touch. */
export const db = cache(async () => {
  const jar = await cookies();
  return createServerClient(URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      // Pages cannot set cookies; proxy.ts refreshes the session for them.
      setAll: (list) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {} },
    },
  });
});

/** Skips row level security. Only for invites, access changes and the message queue, after an admin check. */
export const root = () => createClient(URL, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });

/** Unwraps a query, throwing so the nearest error page shows instead of an empty list. */
export async function rows<T>(query: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as T;
}
