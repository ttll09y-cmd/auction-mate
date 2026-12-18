import { describe, expect, it } from "vitest";
import { GUIDE_STEPS } from "@/content/guide";
import { getTerm } from "@/content/glossary";

describe("가이드 단계 용어", () => {
  it("모든 단계 용어가 용어 가이드에 있다", () => {
    for (const s of GUIDE_STEPS) for (const t of s.terms) expect(getTerm(t), `${s.slug}: ${t}`).toBeDefined();
  });
});
