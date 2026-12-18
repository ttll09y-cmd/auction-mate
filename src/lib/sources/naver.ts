import "server-only";

/**
 * 네이버 검색 API - 뉴스 (무료, 일 25,000회). https://developers.naver.com/docs/serviceapi/search/news/news.md
 * 키가 없거나 실패하면 null.
 */
export interface NewsItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
}

const strip = (s: string) =>
  s.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'");

export async function searchNews(query: string, display = 5): Promise<NewsItem[] | null> {
  const id = process.env.NAVER_CLIENT_ID;
  const secret = process.env.NAVER_CLIENT_SECRET;
  if (!id || !secret || !query.trim()) return null;
  try {
    const qs = new URLSearchParams({ query, display: String(display), sort: "date" });
    const res = await fetch(`https://openapi.naver.com/v1/search/news.json?${qs}`, {
      headers: { "X-Naver-Client-Id": id, "X-Naver-Client-Secret": secret },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { items?: NewsItem[] };
    return (json.items ?? []).map((n) => ({
      title: strip(n.title),
      link: n.link,
      description: strip(n.description),
      pubDate: n.pubDate,
    }));
  } catch {
    return null;
  }
}
