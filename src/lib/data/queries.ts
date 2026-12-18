import "server-only";
import { cacheLife } from "next/cache";
import { getRepository } from "./index";
import { analyzeAll, type AnalyzedItem } from "@/lib/domain/filter";
import { analyzeItem } from "@/lib/domain/scores";

/** 분석까지 끝낸 목록 (1시간 캐시) */
export async function getAnalyzedItems(): Promise<AnalyzedItem[]> {
  "use cache";
  cacheLife("hours");
  const items = await getRepository().list();
  return analyzeAll(items, new Date());
}

export async function getAnalyzedItem(id: string): Promise<AnalyzedItem | null> {
  "use cache";
  cacheLife("hours");
  const item = await getRepository().get(id);
  return item ? { item, analysis: analyzeItem(item, new Date()) } : null;
}

export async function getItemIds(): Promise<string[]> {
  "use cache";
  const items = await getRepository().list();
  return items.map((i) => i.id);
}
