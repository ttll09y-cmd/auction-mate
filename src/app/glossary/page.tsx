import type { Metadata } from "next";
import { GLOSSARY } from "@/content/glossary";
import { GlossaryList } from "@/components/GlossaryList";

export const metadata: Metadata = { title: "경매 용어 가이드" };

export default function GlossaryPage() {
  const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, "ko"));
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">경매 용어 가이드</h1>
        <p className="mt-2 text-sm text-ink-muted">책에서 막혔던 단어, 여기서 쉽게 풀어 드려요. 단계별로 나눠 두었으니 처음이라면 &lsquo;기본&rsquo;부터 읽어 보세요. ({terms.length}개)</p>
      </header>
      <GlossaryList terms={terms} />
    </div>
  );
}
