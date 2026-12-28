const api = 'http://localhost:7071/api';
const production = process.env.NODE_ENV === 'production';
const API = import.meta.env.VITE_API
  ? import.meta.env.VITE_API
  : production
    ? '/api'
    : api;
const DEV: boolean = import.meta.env.DEV || true;

// The path to a page, for when the app is not at the root of its site.
const BASE = import.meta.env.BASE_URL;
const appPath = (path: string) => BASE.replace(/\/$/, '') + path;

function logEnvironment() {
  console.log('API:', API);
  console.log('DEV:', DEV);
}

logEnvironment();

export { API, BASE, DEV, appPath, logEnvironment };
