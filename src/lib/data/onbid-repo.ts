import "server-only";
import type { AuctionItem } from "@/lib/domain/types";
import type { ItemRepository } from "./repository";
import { fetchOnbidItems } from "@/lib/sources/onbid";
import { mapOnbidItem } from "./onbid-map";

/** 온비드 공매 물건. 실패하거나 비어 있으면 fallback(샘플) 사용 */
export function createOnbidRepository(fallback: ItemRepository): ItemRepository {
  async function load(): Promise<AuctionItem[]> {
    const raw = await fetchOnbidItems();
    if (!raw) return fallback.list();
    const today = new Date().toISOString().slice(0, 10);
    const seen = new Set<string>();
    const items: AuctionItem[] = [];
    for (const r of raw) {
      const item = mapOnbidItem(r);
      if (!item || item.bidDate < today || seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
    return items.length ? items : fallback.list();
  }
  return {
    list: load,
    async get(id) {
      if (!id.startsWith("onbid-")) return fallback.get(id);
      return (await load()).find((i) => i.id === id) ?? null;
    },
  };
}
