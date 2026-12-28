// Builds all four apps into one static site for GitHub Pages, in pages/dist.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}pages/dist`;
const site = process.env.SITE_BASE || '/shopathome/';

const apps = [
  { name: 'angular', out: 'dist/angular-app', args: (base) => ['--base-href', base] },
  { name: 'react', out: 'build', args: (base) => ['--base', base] },
  { name: 'svelte', out: 'dist', args: (base) => ['--base', base] },
  { name: 'vue', out: 'dist', args: () => [] },
];

function run(command, args, options) {
  return new Promise((resolve, reject) => {
    spawn(command, args, { stdio: 'inherit', ...options })
      .on('error', reject)
      .on('exit', (code) => (code ? reject(new Error(`${args.join(' ')} failed`)) : resolve()));
  });
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

await build({
  entryPoints: [`${root}pages/demo.js`],
  outfile: `${dist}/demo.js`,
  bundle: true,
  minify: true,
  platform: 'browser',
  conditions: ['browser'],
  define: { __SITE_BASE__: JSON.stringify(site) },
});

// GitHub Pages lets browsers keep a file for 10 minutes. A new address for each
// version stops an updated page from running with an old script.
const version = createHash('sha256')
  .update(await readFile(`${dist}/demo.js`))
  .digest('hex')
  .slice(0, 8);

await Promise.all(
  apps.map(async ({ name, out, args }) => {
    const base = `${site}${name}/`;
    const cwd = `${root}${name}-app`;
    await run('npm', ['run', 'build', '--', ...args(base)], {
      cwd,
      env: { ...process.env, BASE_PATH: base },
    });
    await cp(`${cwd}/${out}`, `${dist}/${name}`, { recursive: true });

    const page = await readFile(`${dist}/${name}/index.html`, 'utf8');
    // First in the head, so it is ready before the app asks for data.
    const html = page.replace(/<head[^>]*>/, `$&<script src="${site}demo.js?v=${version}"></script>`);
    // A file for each main page, so its address answers 200 on GitHub Pages.
    for (const file of ['index', 'home', 'products', 'discounts']) {
      await writeFile(`${dist}/${name}/${file}.html`, html);
    }
  }),
);

await mkdir(`${dist}/all`);
await cp(`${root}pages/all/preview.webp`, `${dist}/all/preview.webp`);
for (const file of ['index.html', '404.html', 'all/index.html']) {
  const html = await readFile(`${root}pages/${file}`, 'utf8');
  await writeFile(`${dist}/${file}`, html.replaceAll('__SITE_BASE__', site).replaceAll('__VERSION__', version));
}
