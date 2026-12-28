// Runs before each app on GitHub Pages, which can't run the API. It answers the
// apps' /api calls in the browser, with the Fastify API's own sample data.
import { BatchInterceptor } from '@mswjs/interceptors';
import { FetchInterceptor } from '@mswjs/interceptors/fetch';
import { XMLHttpRequestInterceptor } from '@mswjs/interceptors/XMLHttpRequest';
import discounts from '../fastify-api-server/src/shared/discount-data.js';
import products from '../fastify-api-server/src/shared/product-data.js';

const SITE = __SITE_BASE__;
const APPS = ['angular', 'react', 'svelte', 'vue'];
const [app] = location.pathname.slice(SITE.length).split('/');

const storage = {
  get(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // Storage can be blocked. The demo still works until the page reloads.
    }
  },
};

// 404.html sends an address like /react/products/0 here, to be opened by the app.
const wanted = storage.get('shopathome:path');
if (wanted) {
  storage.set('shopathome:path', '');
  if (wanted.startsWith(`${SITE}${app}/`)) history.replaceState(null, '', wanted);
}

// Keep the list for this tab, so it is the same in all four apps.
try {
  const saved = JSON.parse(storage.get('shopathome:products'));
  if (Array.isArray(saved)) {
    const list = products.getProducts();
    list.splice(0, list.length, ...saved);
  }
} catch {
  // Damaged data: start with the sample list.
}

const json = (body, status = 200) => Response.json(body, { status });

async function answer(request) {
  const { pathname } = new URL(request.url);
  if (pathname.endsWith('/.auth/me')) return json({ clientPrincipal: null });

  const match = pathname.match(/\/api\/(products|discounts)(?:\/(\d+))?$/);
  if (!match) return undefined;
  if (match[1] === 'discounts') return json(discounts.getDiscounts());
  if (request.method === 'GET') return json(products.getProducts());

  const id = Number(match[2]);
  const body = request.method === 'DELETE' ? {} : await request.json();
  const product = {
    id,
    name: body.name,
    description: body.description,
    quantity: parseInt(body.quantity, 10),
  };
  let response;
  if (request.method === 'POST') response = json(products.addProduct(product), 201);
  if (request.method === 'PUT') response = json(products.updateProduct(product));
  if (request.method === 'DELETE') response = json(products.deleteProduct(id));
  storage.set('shopathome:products', JSON.stringify(products.getProducts()));
  return response;
}

const interceptor = new BatchInterceptor({
  name: 'shopathome-demo',
  interceptors: [new FetchInterceptor(), new XMLHttpRequestInterceptor()],
});
interceptor.apply();
interceptor.on('request', async ({ request, controller }) => {
  const response = await answer(request);
  if (response) controller.respondWith(response);
});

// A bar to switch between the four apps. Signing in needs Azure, so hide it.
const style = document.createElement('style');
style.textContent = `
  .menu.auth, .content-title-group > h2 + p + p { display: none; }
  body { padding-bottom: 72px !important; }
  .demo-bar { position: fixed; inset: auto 0 0 0; z-index: 30; display: flex; flex-wrap: wrap;
    gap: 4px 16px; justify-content: center; padding: 10px 12px; background: #222; color: #fff;
    font: 14px/1.5 system-ui, sans-serif; }
  .demo-bar a, .demo-bar a:visited { color: #fff; text-decoration: underline; }
  .demo-bar a[aria-current] { font-weight: 700; text-decoration: none; }
`;
document.head.append(style);

document.addEventListener('DOMContentLoaded', () => {
  const bar = document.createElement('nav');
  bar.className = 'demo-bar';
  bar.setAttribute('aria-label', 'Demo');
  const link = (text, href) => {
    const a = document.createElement('a');
    a.textContent = text;
    a.href = href;
    bar.append(a);
    return a;
  };
  link('All demos', SITE);
  for (const name of APPS) {
    const a = link(name[0].toUpperCase() + name.slice(1), `${SITE}${name}/`);
    if (name === app) a.setAttribute('aria-current', 'true');
    // Open the same page in the other app.
    a.addEventListener('click', () => {
      const page = location.pathname.slice(SITE.length).split('/')[1];
      const known = ['home', 'products', 'discounts'].includes(page);
      a.href = `${SITE}${name}/${known ? page : ''}`;
    });
  }
  document.body.append(bar);
});
