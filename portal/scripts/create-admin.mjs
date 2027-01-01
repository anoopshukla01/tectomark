// Creates the first team login (or promotes an existing one).
// npm run create-admin -- you@example.com "Your Name"
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
const [email, name = ''] = process.argv.slice(2);
if (!email) { console.error('Usage: npm run create-admin -- you@example.com "Your Name"'); process.exit(1); }
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const password = randomBytes(12).toString('base64url');
let { data: found } = await db.from('profiles').select('id').eq('email', email.toLowerCase()).maybeSingle();
let created = false;
if (!found) {
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error) { console.error(error.message); process.exit(1); }
  found = data.user; created = true;
}
const { error } = await db.from('profiles').update({ role: 'admin', client_id: null, is_active: true, ...(name && { full_name: name }) }).eq('id', found.id);
if (error) { console.error(error.message); process.exit(1); }
console.log(created ? `Admin ready. Sign in as ${email} with password ${password} and change it in Settings.` : `${email} is now an admin. The password is unchanged.`);
