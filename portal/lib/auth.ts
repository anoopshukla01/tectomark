import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { db } from './supabase';
import type { Profile } from './types';

export const me = cache(async (): Promise<Profile | null> => {
  const s = await db();
  const { data } = await s.auth.getClaims();
  if (!data?.claims?.sub) return null;
  const { data: profile } = await s.from('profiles').select('*').eq('id', data.claims.sub).maybeSingle();
  return profile?.is_active ? (profile as Profile) : null;
});
export async function requireUser() { return (await me()) ?? redirect('/login?ended=1'); }
export async function requireAdmin() { const p = await requireUser(); if (p.role !== 'admin') redirect('/'); return p; }
export async function requireClient() { const p = await requireUser(); if (p.role !== 'client') redirect('/admin'); return p; }
