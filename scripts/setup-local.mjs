// One-step local setup: checks Node, creates the (gitignored) env files from the examples and
// tells you which values are still missing. Safe to re-run — never overwrites an existing file.
import { copyFileSync, existsSync, readFileSync } from 'node:fs';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 20 || (major === 20 && minor < 19)) {
  console.error(`Node.js 20.19+ is required (you have ${process.versions.node}); Node 22 is recommended.`);
  process.exit(1);
}
if (major < 22) console.warn(`Node ${process.versions.node}: \`npm run dev\` and the worker jobs work, but tests (vitest) and \`npm run preview\` (wrangler) need Node 22.\n`);

const files = [
  { example: 'apps/web/.env.example', target: 'apps/web/.env.local', required: ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SITE_URL'] },
  { example: 'worker/.env.example', target: 'worker/.env', required: ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'] },
];

let missing = 0;
for (const f of files) {
  if (!existsSync(f.target)) {
    copyFileSync(f.example, f.target);
    console.log(`created ${f.target}`);
  }
  const text = readFileSync(f.target, 'utf8');
  for (const key of f.required) {
    const m = new RegExp(`^${key}=(.*)$`, 'm').exec(text);
    const v = (m?.[1] ?? '').trim();
    if (!v || v.includes('YOUR-PROJECT')) {
      console.log(`  ${f.target}: fill in ${key}`);
      missing++;
    }
  }
}
console.log(missing ? '\nFill in the values above (Supabase → Project Settings → API), then run: npm run dev' : '\nAll set. Run: npm run dev  →  http://localhost:3000');
