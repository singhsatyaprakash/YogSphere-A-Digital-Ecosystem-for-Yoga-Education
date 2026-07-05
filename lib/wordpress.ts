import "server-only";

/**
 * WordPress REST API client — WordPress is used purely as video storage.
 * Auth: Application Password over Basic auth.
 */

function wpConfig() {
  const base = process.env.WP_BASE_URL?.replace(/\/+$/, "");
  const user = process.env.WP_USERNAME;
  const pass = process.env.WP_APP_PASSWORD;
  if (!base || !user || !pass) {
    throw new Error(
      "WordPress is not configured. Set WP_BASE_URL, WP_USERNAME and WP_APP_PASSWORD in .env.local"
    );
  }
  return {
    base,
    authHeader:
      "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
  };
}

export interface WpMediaItem {
  id: number;
  title: string;
  sourceUrl: string;
  mimeType: string;
  date: string;
  fileSize?: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toMediaItem(m: any): WpMediaItem {
  return {
    id: m.id,
    title: m.title?.rendered ?? m.slug ?? String(m.id),
    sourceUrl: m.source_url,
    mimeType: m.mime_type,
    date: m.date,
    fileSize: m.media_details?.filesize,
  };
}

export async function listMedia({
  search = "",
  page = 1,
  perPage = 24,
}: {
  search?: string;
  page?: number;
  perPage?: number;
}): Promise<{ items: WpMediaItem[]; totalPages: number; total: number }> {
  const { base, authHeader } = wpConfig();
  const params = new URLSearchParams({
    media_type: "video",
    page: String(page),
    per_page: String(perPage),
    orderby: "date",
    order: "desc",
  });
  if (search) params.set("search", search);

  const res = await fetch(`${base}/wp-json/wp/v2/media?${params}`, {
    headers: { Authorization: authHeader },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`WordPress media list failed: ${res.status}`);
  }
  const items = (await res.json()) as unknown[];
  return {
    items: items.map(toMediaItem),
    totalPages: Number(res.headers.get("X-WP-TotalPages") ?? 1),
    total: Number(res.headers.get("X-WP-Total") ?? items.length),
  };
}

export async function getMedia(id: number): Promise<WpMediaItem> {
  const { base, authHeader } = wpConfig();
  const res = await fetch(`${base}/wp-json/wp/v2/media/${id}`, {
    headers: { Authorization: authHeader },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`WordPress media ${id} fetch failed: ${res.status}`);
  }
  return toMediaItem(await res.json());
}

export async function uploadMedia(
  file: File
): Promise<WpMediaItem> {
  const { base, authHeader } = wpConfig();
  const safeName = file.name.replace(/[^\w.\-]+/g, "_");

  const res = await fetch(`${base}/wp-json/wp/v2/media`, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": file.type || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeName}"`,
    },
    body: file.stream(),
    // @ts-expect-error — duplex is required by Node fetch for streamed bodies
    duplex: "half",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`WordPress upload failed: ${res.status} ${text.slice(0, 300)}`);
  }
  return toMediaItem(await res.json());
}

export async function deleteMedia(id: number): Promise<void> {
  const { base, authHeader } = wpConfig();
  const res = await fetch(`${base}/wp-json/wp/v2/media/${id}?force=true`, {
    method: "DELETE",
    headers: { Authorization: authHeader },
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`WordPress media delete failed: ${res.status}`);
  }
}

/** Fetch the raw video from WP, forwarding a Range header for seeking. */
export async function fetchVideoStream(
  sourceUrl: string,
  rangeHeader: string | null
): Promise<Response> {
  const headers: Record<string, string> = {};
  if (rangeHeader) headers.Range = rangeHeader;
  return fetch(sourceUrl, { headers, cache: "no-store" });
}
