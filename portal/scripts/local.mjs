// npm run local: starts the database, writes .env.local, loads sample data and opens the portal on localhost.
import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const sh = (c, quiet) => execSync(c, { stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8' });
const stop = (m) => { console.error(`\n${m}\n`); process.exit(1); };

if (Number(process.versions.node.split('.')[0]) < 22) stop('This needs Node 22 or newer. Get it from https://nodejs.org');
try { sh('docker info', true); } catch { stop('Docker is not running. Install Docker Desktop from https://docker.com, open it, wait until it says it is running, then try again.'); }
if (existsSync('.env.local') && !/SUPABASE_URL="?http:\/\/(127\.0\.0\.1|localhost)/.test(readFileSync('.env.local', 'utf8'))) stop('.env.local points at a live database. Rename that file first, so this cannot touch it.');

console.log('\nStarting the database. The first time downloads a few things, so give it some minutes.\n');
try { sh('npx supabase start -x studio,edge-runtime,logflare,vector,imgproxy,postgres-meta,supavisor > ' + (process.platform === 'win32' ? 'NUL' : '/dev/null')); } catch { stop('The database did not start. The lines above say why.'); }
const env = Object.fromEntries([...sh('npx supabase status -o env', true).matchAll(/^(\w+)="?(.*?)"?$/gm)].map((m) => [m[1], m[2]]));
if (!env.API_URL || !env.PUBLISHABLE_KEY || !env.SECRET_KEY) stop('Could not read the local database keys. Run "npx supabase status" to see them.');
writeFileSync('.env.local', `NEXT_PUBLIC_SUPABASE_URL=${env.API_URL}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${env.PUBLISHABLE_KEY}
SUPABASE_SECRET_KEY=${env.SECRET_KEY}
SITE_URL=http://localhost:3000
SMTP_HOST=127.0.0.1
SMTP_PORT=54325
EMAIL_FROM="Tecto Mark <tectomarksupport@gmail.com>"
`);
sh('npx supabase migration up', true);
sh('npm run -s seed');
console.log(`
  Portal         http://localhost:3000
  Team login     admin@demo.test
  Client login   mariner@demo.test
  Password       tectomark-demo
  Emails it sends land here, not in real inboxes: http://127.0.0.1:54324

  Press Ctrl+C to stop the portal, and run "npx supabase stop" to stop the database.
`);
spawn('npx next dev -p 3000', { stdio: 'inherit', shell: true });
