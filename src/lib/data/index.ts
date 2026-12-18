import "server-only";
import type { ItemRepository } from "./repository";
import { sampleRepository } from "./sample-repo";
import { createSupabaseRepository } from "./supabase-repo";
import { createOnbidRepository } from "./onbid-repo";
import { getOnbidKey } from "@/lib/sources/onbid";

export type { ItemRepository } from "./repository";

/**
 * 데이터 출처 선택 (ADR-0002, ADR-0006)
 * 1) Supabase 환경변수 → Supabase
 * 2) 공공데이터포털 키 → 온비드 공매 실물건 (실패 시 샘플)
 * 3) 없으면 샘플
 */
export function getRepository(): ItemRepository {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (url && key) return createSupabaseRepository(url, key);
  if (getOnbidKey()) return createOnbidRepository(sampleRepository);
  return sampleRepository;
}
