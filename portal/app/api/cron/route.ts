import { timingSafeEqual } from 'node:crypto';
import { flushQueue } from '@/lib/send';

// Optional safety net: sends anything left in the message queue. Call it with "Authorization: Bearer <CRON_SECRET>".
export async function GET(request: Request) {
  const want = Buffer.from(`Bearer ${process.env.CRON_SECRET}`), got = Buffer.from(request.headers.get('authorization') ?? '');
  if (!process.env.CRON_SECRET || want.length !== got.length || !timingSafeEqual(want, got)) return new Response('Not allowed', { status: 401 });
  return Response.json({ sent: await flushQueue() });
}
