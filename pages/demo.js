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
// True on the page that shows all four apps, false when an app is open alone.
const together = Boolean(window.frameElement?.matches('.demo-frame'));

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
function loadList() {
  try {
    const saved = JSON.parse(storage.get('shopathome:products'));
    if (Array.isArray(saved)) {
      const list = products.getProducts();
      list.splice(0, list.length, ...saved);
    }
  } catch {
    // Damaged data: keep the list as it is.
  }
}
loadList();

const json = (body, status = 200) => Response.json(body, { status });

async function answer(request) {
  const { pathname } = new URL(request.url);
  if (pathname.endsWith('/.auth/me')) return json({ clientPrincipal: null });

  const match = pathname.match(/\/api\/(products|discounts)(?:\/(\d+))?$/);
  if (!match) return undefined;
  if (match[1] === 'discounts') return json(discounts.getDiscounts());
  loadList();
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

// When the apps are side by side, show a change made in another one by pressing
// this app's own refresh button. That button closes an open form or question, so
// wait until the person is done with it.
if (together) {
  let waiting;
  const refresh = () => {
    clearTimeout(waiting);
    if (!/\/products(\/|$)/.test(location.pathname)) return; // The list loads when it opens.
    if (document.querySelector('.edit-detail, .modal.is-active')) {
      waiting = setTimeout(refresh, 300);
      return;
    }
    // React's button also adds a step to the Back button. Leave that out.
    const { pushState } = history;
    history.pushState = history.replaceState;
    document.querySelector('.refresh-button')?.click();
    history.pushState = pushState;
  };
  addEventListener('storage', ({ key }) => {
    if (key === 'shopathome:products') refresh();
  });
}

// Side by side, each app has a quarter of the page. Fit the whole list in it.
// The apps' own styles load later, so these need the extra html[data-theme].
const COMPACT = `
  html[data-theme] body {
    .section.columns { padding: 1rem; }
    @media (min-width: 769px) {
      .container.columns { margin: 0; max-width: none; }
      .container.columns > .column.is-8 { padding: 0; width: 100%; }
      .content-container .column.is-8 { width: 100%; }
      ul.list { display: grid; gap: 10px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
      ul.list .card { height: 100%; margin: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
      app-card-content { display: flex; flex: 1; }
      ul.list .card-content { flex: 1; padding: 10px 12px; }
      ul.list .card-content .name { font-size: 20px; }
      ul.list .card-content .description { font-size: 15px; }
      ul.list .card-footer-item { padding: 6px; }
      .discount-grid { grid-template-columns: auto minmax(0, 1fr); gap: 4px 0; font-size: 14px; }
      .discount-grid .label { font-size: inherit; margin: 0; }
      .edit-detail { margin: 0; }
      .edit-detail .card-header-title { padding: 6px 16px; }
      .edit-detail .card-content { padding: 10px 16px 14px; }
      .edit-detail .content { display: grid; gap: 8px 16px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .edit-detail .field { margin: 0; }
      .edit-detail .label { margin: 0 0 2px; }
      .edit-detail .card-footer-item { padding: 8px; }
    }
  }
`;

// A bar to switch between the four apps. Signing in needs Azure, so hide it.
const style = document.createElement('style');
style.textContent = `
  .menu.auth, .content-title-group > h2 + p + p { display: none; }
  ${together ? COMPACT : 'body { padding-bottom: 72px !important; }'}
  .demo-bar { position: fixed; inset: auto 0 0 0; z-index: 30; display: flex; flex-wrap: wrap;
    gap: 4px 16px; justify-content: center; padding: 10px 12px; background: #222; color: #fff;
    font: 14px/1.5 system-ui, sans-serif; }
  .demo-bar a, .demo-bar a:visited { color: #fff; text-decoration: underline; }
  .demo-bar a[aria-current] { font-weight: 700; text-decoration: none; }
`;
document.head.append(style);

document.addEventListener('DOMContentLoaded', () => {
  if (together) return;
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
  link('All four together', `${SITE}all/`);
  document.body.append(bar);
});
