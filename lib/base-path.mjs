// The site is served under /wiki. Next adds this to links and assets it
// handles itself, but not to metadata URLs, fetches, plain <img> sources or
// generated CSS, so those use withBase. Plain JS so next.config.mjs and the
// build scripts can import it too.
export const basePath = '/wiki';

/**
 * Puts the base path in front of a root-relative path. Other URLs pass through.
 * @param {string} path
 * @returns {string}
 */
export function withBase(path) {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  if (path === basePath || path.startsWith(`${basePath}/`)) return path;
  return path === '/' ? basePath : `${basePath}${path}`;
}
