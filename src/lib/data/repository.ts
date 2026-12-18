import type { AuctionItem } from "@/lib/domain/types";

export interface ItemRepository {
  list(): Promise<AuctionItem[]>;
  get(id: string): Promise<AuctionItem | null>;
}
