import type { Metadata } from "next";
import Link from "next/link";
import { GUIDE_STEPS } from "@/content/guide";

export const metadata: Metadata = { title: "경매 진행 가이드" };

export default function GuidePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">경매, 처음부터 끝까지 8단계</h1>
        <p className="mt-2 text-sm text-ink-muted">
          단계마다 <b>어디에 가서</b>, <b>무엇을 들고</b>, <b>언제까지</b>, <b>얼마를</b> 내야 하는지 정리했어요. 순서대로 따라 하세요.
        </p>
        <Link href="/glossary" className="mt-3 inline-block rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
          📖 모르는 단어가 나오면? 경매 용어 가이드 (67개) →
        </Link>
      </header>

      <ol className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-px before:bg-brand-100">
        {GUIDE_STEPS.map((s) => (
          <li key={s.slug} className="relative">
            <Link href={`/guide/${s.slug}`} className="flex gap-3 rounded-xl border border-line bg-surface p-4 hover:border-brand-100 hover:shadow-sm">
              <span className="num relative z-[1] grid size-10 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">{s.no}</span>
              <span className="min-w-0">
                <span className="block font-semibold">{s.title}</span>
                <span className="mt-0.5 block text-sm text-ink-muted">{s.summary}</span>
                <span className="mt-1.5 block text-xs text-ink-muted">📍 {s.where[0]}{s.deadline[0] ? ` · ⏰ ${s.deadline[0]}` : ""}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
