import 'server-only';
import nodemailer from 'nodemailer';
import { root } from './supabase';
import { messageText } from './text';
import type { Outbound, Settings } from './types';

const E = process.env;
export const SITE = (E.SITE_URL || E.RENDER_EXTERNAL_URL || 'http://localhost:3000').replace(/\/$/, '');
export const emailReady = () => !!(E.RESEND_API_KEY || E.SMTP_PASS || (E.SMTP_HOST && E.SMTP_HOST !== 'smtp.gmail.com'));
export const whatsappReady = () => !!(E.WHATSAPP_TOKEN && E.WHATSAPP_PHONE_NUMBER_ID && E.WHATSAPP_TEMPLATE_PUBLISHED && E.WHATSAPP_TEMPLATE_SEEN);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Gmail (or any SMTP server) by default, Resend when its key is set. */
export async function sendEmail(to: string, subject: string, text: string, button: { label: string; href: string }) {
  const from = E.EMAIL_FROM || `Tecto Mark <${E.SMTP_USER}>`;
  const paras = text.replace(button.href, '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p style="margin:0 0 16px">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const html = `<div style="background:#FFFDF1;padding:36px 20px;font:17px/1.5 'Fira Sans','Segoe UI',Arial,sans-serif;color:#222B38"><div style="max-width:520px;margin:0 auto">
<p style="margin:0 0 28px;font:28px/1 Anton,Impact,'Arial Black',sans-serif;color:#1046A0">TECTO MARK.</p>${paras}
<p style="margin:26px 0"><a href="${esc(button.href)}" style="display:inline-block;background:#1046A0;color:#FFFDF1;padding:13px 24px;border-radius:2px;text-decoration:none;font-weight:600">${esc(button.label)}</a></p></div></div>`;
  if (E.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${E.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to, subject, text, html }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`Resend answered ${r.status}`);
    return;
  }
  const port = Number(E.SMTP_PORT || 465);
  await nodemailer.createTransport({
    host: E.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465, connectionTimeout: 15000, greetingTimeout: 15000,
    auth: E.SMTP_PASS ? { user: E.SMTP_USER, pass: E.SMTP_PASS } : undefined,
  }).sendMail({ from, to, subject, text, html });
}

/** WhatsApp Cloud API. Meta only lets a business start a chat with an approved template, so the
    wording is the template's; it receives name, project, title and link as {{1}} to {{4}}. */
async function sendWhatsApp(m: Outbound, link: string) {
  const r = await fetch(`https://graph.facebook.com/${E.WHATSAPP_API_VERSION || 'v23.0'}/${E.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${E.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      messaging_product: 'whatsapp', to: m.recipient.replace(/\D/g, ''), type: 'template',
      template: {
        name: m.event === 'update_seen' ? E.WHATSAPP_TEMPLATE_SEEN : E.WHATSAPP_TEMPLATE_PUBLISHED, language: { code: E.WHATSAPP_TEMPLATE_LANG || 'en' },
        components: [{ type: 'body', parameters: [m.vars.name, m.vars.project, m.vars.title, link].map((text) => ({ type: 'text', text })) }],
      },
    }),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.error?.message || `WhatsApp answered ${r.status}`);
}

/** Sends everything waiting in the queue. Each row is claimed first, so two runs never send it twice. */
export async function flushQueue() {
  const s = root();
  const { data: settings } = await s.from('app_settings').select('*').single();
  await s.from('outbound_messages').update({ status: 'failed', error: 'Interrupted while sending' }).eq('status', 'sending').lt('updated_at', new Date(Date.now() - 6e5).toISOString());
  const { data: waiting } = await s.from('outbound_messages').select('id').eq('status', 'queued').order('created_at').limit(50);
  let sent = 0;
  for (const { id } of waiting ?? []) {
    const { data } = await s.from('outbound_messages').update({ status: 'sending' }).eq('id', id).eq('status', 'queued').select('*').maybeSingle();
    if (!data) continue;
    const m = data as Outbound, link = `${SITE}/projects/${m.project_id}#updates`;
    const done = (patch: object) => s.from('outbound_messages').update(patch).eq('id', id);
    if (m.channel === 'email' ? !emailReady() : !whatsappReady()) { await done({ status: 'not_configured' }); continue; }
    try {
      if (m.channel === 'whatsapp') await sendWhatsApp(m, link);
      else await sendEmail(m.recipient, m.event === 'update_seen' ? `Thanks for checking in on ${m.vars.project}` : `${m.vars.project}: ${m.vars.title}`, messageText(m, settings as Settings, link), { label: m.event === 'update_seen' ? 'Leave feedback' : 'See the update', href: link });
      await done({ status: 'sent', sent_at: new Date().toISOString(), error: null, attempts: m.attempts + 1 }); sent++;
    } catch (e) { await done({ status: 'failed', error: String((e as Error).message).slice(0, 300), attempts: m.attempts + 1 }); }
  }
  return sent;
}
