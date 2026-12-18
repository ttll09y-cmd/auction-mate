import Link from "next/link";
import { Suspense } from "react";
import { getAnalyzedItems } from "@/lib/data/queries";
import { ItemBrowser, ItemBrowserFallback } from "@/components/ItemBrowser";
import { Disclaimer } from "@/components/Disclaimer";

export default async function HomePage() {
  const items = await getAnalyzedItems();
  const lowRisk = items.filter((i) => i.analysis.risk.level === "low").length;
  const highRisk = items.filter((i) => i.analysis.risk.level === "high").length;
  const isLive = items.some((i) => i.item.source === "onbid");

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-brand-900 px-5 py-7 text-white sm:px-8">
        <p className="text-sm text-white/70">책으로만 공부했다면, 이제 답을 맞춰볼 차례</p>
        <h1 className="mt-1 text-2xl leading-snug font-bold sm:text-3xl">
          위험은 낮게, 가격은 내 예산에 맞게.
          <br className="hidden sm:block" /> 초보도 할 수 있는 경매.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-white/80">
          물건마다 위험도와 그 이유, 학군·역세권·할인율까지 분석해 드려요. 법원 가는 날 무엇을 들고 가야 하는지도요.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/guide" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50">
            처음이세요? 경매 가이드 보기
          </Link>
          <Link href="/calculator" className="rounded-lg px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
            필요한 돈 계산하기
          </Link>
          <Link href="/glossary" className="rounded-lg px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
            경매 용어 가이드
          </Link>
        </div>
      </section>

      <p className={`rounded-xl px-4 py-3 text-sm ${isLive ? "bg-accent/10 text-brand-900" : "bg-slate-100 text-ink-muted"}`}>
        {isLive ? (
          <>📡 <b>온비드 공매 실제 물건</b>을 보여주고 있어요. 1시간마다 새로 불러와요.</>
        ) : (
          <>🧪 지금은 기능 시연용 <b>샘플(가상) 물건</b>이에요. 공공데이터포털 키를 연결하면 실제 공매 물건으로 바뀌어요.</>
        )}
      </p>

      <section aria-label="요약" className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "분석한 물건", value: items.length, cls: "text-brand-900" },
          { label: "초보 추천 (위험 낮음)", value: lowRisk, cls: "text-risk-low" },
          { label: "전문가용 (위험 높음)", value: highRisk, cls: "text-risk-high" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-surface p-3 sm:p-4">
            <div className="text-xs text-ink-muted">{s.label}</div>
            <div className={`num mt-1 text-2xl font-bold ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </section>

      <Suspense fallback={<ItemBrowserFallback />}>
        <ItemBrowser items={items} />
      </Suspense>

      <Disclaimer />
    </div>
  );
}
