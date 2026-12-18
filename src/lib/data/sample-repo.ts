import type { AuctionItem } from "@/lib/domain/types";
import type { ItemRepository } from "./repository";
import sample from "../../../data/sample-items.json";

const items = sample as AuctionItem[];

export const sampleRepository: ItemRepository = {
  async list() {
    return items;
  },
  async get(id) {
    return items.find((i) => i.id === id) ?? null;
  },
};
