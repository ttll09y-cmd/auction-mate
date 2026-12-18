import "server-only";
import type { ItemRepository } from "./repository";
import { sampleRepository } from "./sample-repo";
import { createSupabaseRepository } from "./supabase-repo";

export type { ItemRepository } from "./repository";

/** 환경변수가 있으면 Supabase, 없으면 샘플 데이터 (ADR-0002) */
export function getRepository(): ItemRepository {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (url && key) return createSupabaseRepository(url, key);
  return sampleRepository;
}
