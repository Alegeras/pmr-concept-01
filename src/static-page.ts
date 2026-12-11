import {allRoutes} from './data.ts';
import {renderPage} from './pages.ts';

const routes = new Set(allRoutes);

export function renderStaticPage(url: URL, basePath: string) {
  const withinSite = url.pathname === basePath || url.pathname.startsWith(basePath + '/');
  const route = withinSite ? url.pathname.slice(basePath.length).replace(/\/$/, '') || '/' : '';
  const page = renderPage(new URL((routes.has(route) ? route : '/404.html') + url.search, url.origin));

  // Prefix root-relative URLs in the shared templates and use directory URLs for Pages.
  const html = page.html.replace(/\b(href|src|action|data-gallery)="\/(?!\/)([^"]*)"/g,
    (_, attribute: string, value: string) => {
      const suffixIndex = value.search(/[?#]/);
      const path = '/' + (suffixIndex === -1 ? value : value.slice(0, suffixIndex));
      const suffix = suffixIndex === -1 ? '' : value.slice(suffixIndex);
      const trailingSlash = path !== '/' && routes.has(path) ? '/' : '';
      return `${attribute}="${basePath}${path}${trailingSlash}${suffix}"`;
    });
  return {...page, html};
}
