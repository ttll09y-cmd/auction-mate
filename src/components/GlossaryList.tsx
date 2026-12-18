"use client";

import { useState } from "react";
import type { Term } from "@/content/glossary";

export function GlossaryList({ terms }: { terms: Term[] }) {
  const [q, setQ] = useState("");
  const shown = q.trim() ? terms.filter((t) => t.term.includes(q.trim()) || t.meaning.includes(q.trim())) : terms;
  return (
    <div className="space-y-4">
      <input
        type="search"
        placeholder="용어 검색 (예: 대항력)"
        aria-label="용어 검색"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm focus-visible:outline-2 focus-visible:outline-brand-700"
      />
      <dl className="grid gap-3 sm:grid-cols-2">
        {shown.map((t) => (
          <div key={t.term} id={t.term} className="rounded-xl border border-line bg-surface p-4">
            <dt className="font-semibold text-brand-900">{t.term}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-ink-muted">{t.meaning}</dd>
          </div>
        ))}
      </dl>
      {shown.length === 0 && <p className="text-center text-sm text-ink-muted">찾는 용어가 없어요.</p>}
    </div>
  );
}
