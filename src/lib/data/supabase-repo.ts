import "server-only";
import type { AuctionItem } from "@/lib/domain/types";
import type { ItemRepository } from "./repository";

/** Supabase REST(PostgREST)로 auction_items 테이블을 읽는다. 스키마: supabase/schema.sql */
export function createSupabaseRepository(url: string, anonKey: string): ItemRepository {
  const headers = { apikey: anonKey, Authorization: `Bearer ${anonKey}` };
  async function query(params: string): Promise<AuctionItem[]> {
    const res = await fetch(`${url}/rest/v1/auction_items?select=data&${params}`, { headers });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    const rows = (await res.json()) as { data: AuctionItem }[];
    return rows.map((r) => r.data);
  }
  return {
    list: () => query("order=bid_date.asc"),
    async get(id) {
      const rows = await query(`id=eq.${encodeURIComponent(id)}&limit=1`);
      return rows[0] ?? null;
    },
  };
}
