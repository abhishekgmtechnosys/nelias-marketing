const configuredBase = import.meta.env?.VITE_CMS_API_BASE_URL;

export function cmsLanguage(language) {
  return /^fr(?:-|$)/i.test(language) ? "fr" : "en";
}

/** Build only public CMS URLs, preserving the gateway's path prefix. */
export function cmsUrl(resource, language, params = {}, base = configuredBase) {
  if (!base || !["home", "page", "bootstrap", "media"].includes(resource)) return null;
  if (resource === "page" && !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(params.slug ?? ""))
    return null;
  let url;
  try {
    url = new URL(base);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  url.pathname = url.pathname.replace(/\/+$/, "") + "/" + (resource === "home" ? "page" : resource);
  url.search = new URLSearchParams({
    ...params,
    ...(resource === "home" && { slug: "/" }),
    lang: cmsLanguage(language),
  });
  url.hash = "";
  return url;
}

export function mediaUrl(asset, language, revision, base = configuredBase) {
  if (asset?.source_mode !== "Uploaded File" || !asset.asset_key) return undefined;
  return cmsUrl(
    "media",
    language,
    {
      asset_key: asset.asset_key,
      ...(revision && { v: revision }),
    },
    base,
  )?.href;
}

function record(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

export async function fetchCms(
  resource,
  language,
  { signal, base, fetcher = fetch, params = {} } = {},
) {
  const url = cmsUrl(resource, language, params, base);
  if (!url) return null;
  const response = await fetcher(url, {
    method: "GET",
    credentials: "omit",
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error(`CMS HTTP ${response.status}`);
  const { message } = await response.json();
  if (message?.lang !== cmsLanguage(language)) throw new Error("Unexpected CMS language");
  if (resource === "home" || resource === "page") {
    const page = message.page;
    if (
      (resource === "home" && page?.page_key !== "home") ||
      (resource === "page" &&
        (page?.route_path !== params.slug || page?.page_key !== params.slug.slice(1))) ||
      page?.status !== "Published" ||
      page.is_live_published !== true ||
      !Array.isArray(page.sections)
    )
      throw new Error(resource === "home" ? "Invalid CMS Home" : "Invalid CMS Page");
  } else if (!record(message.shell) || !record(message.navigation)) {
    throw new Error("Invalid CMS Bootstrap");
  }
  return message;
}

/** Coalesce reads and abort only after the last subscriber releases its request. */
export function createCmsRequests(read = fetchCms, timeout = 8000) {
  const pending = new Map();
  return function acquire(resource, language, params = {}) {
    const lang = cmsLanguage(language);
    const key = resource + ":" + (params.slug ?? "") + ":" + lang;
    let entry = pending.get(key);
    if (!entry) {
      const controller = new AbortController();
      entry = { controller, users: 0 };
      pending.set(key, entry);
      const timer = setTimeout(() => controller.abort(), timeout);
      entry.promise = read(resource, lang, { signal: controller.signal, params }).finally(() => {
        clearTimeout(timer);
        if (pending.get(key) === entry) pending.delete(key);
      });
    }
    entry.users++;
    return {
      promise: entry.promise,
      release() {
        entry.users--;
        queueMicrotask(() => {
          if (!entry.users && pending.get(key) === entry) {
            pending.delete(key);
            entry.controller.abort();
          }
        });
      },
    };
  };
}

export const acquireCms = createCmsRequests();
