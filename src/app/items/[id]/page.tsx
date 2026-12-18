import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAnalyzedItem, getItemIds } from "@/lib/data/queries";
import { calculateCost } from "@/lib/domain/cost";
import { RISK_LABEL } from "@/lib/domain/risk";
import { getPriceBand } from "@/lib/domain/price-band";
import { PRE_BID_BASE, PRE_BID_ONBID } from "@/content/guide";
import { HIDDEN_DEFECT_NOTE } from "@/lib/domain/failures";
import { formatDateKo, formatPercent, formatPyeong, formatWon } from "@/lib/format";
import { RiskBadge } from "@/components/RiskBadge";
import { SampleBadge } from "@/components/SampleBadge";
import { ScoreBar } from "@/components/ScoreBar";
import { Disclaimer } from "@/components/Disclaimer";
import { Price } from "@/components/Price";

export async function generateStaticParams() {
  const ids = await getItemIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/items/[id]">): Promise<Metadata> {
  const { id } = await params;
  const data = await getAnalyzedItem(id);
  return { title: data ? `${data.item.address} ${data.item.type}` : "물건 없음" };
}

export default async function ItemPage({ params }: PageProps<"/items/[id]">) {
  const { id } = await params;
  const data = await getAnalyzedItem(id);
  if (!data) notFound();
  const { item, analysis } = data;
  const { risk } = analysis;
  const { failures } = analysis;
  const cost = calculateCost({
    price: item.minBidPrice,
    minBidPrice: item.minBidPrice,
    type: item.type,
    areaM2: item.areaM2,
    houseCountAfter: 1,
    isRegulatedArea: item.isRegulatedArea,
    isFirstHome: false,
    isResale: item.isResale,
    unpaidMgmtFee: item.rights.unpaidMgmtFee,
    includeEviction: true,
  });
  const calcQs = new URLSearchParams({
    price: String(item.minBidPrice),
    min: String(item.minBidPrice),
    type: item.type,
    area: String(item.areaM2),
    regulated: item.isRegulatedArea ? "1" : "0",
    resale: item.isResale ? "1" : "0",
    fee: String(item.rights.unpaidMgmtFee ?? 0),
  });

  const isOnbid = item.source === "onbid";
  const rows: [string, string][] = [
    [isOnbid ? "물건관리번호" : "사건번호", item.caseNumber],
    [isOnbid ? "집행기관" : "관할 법원", item.court],
    ...(item.propertyKind ? ([["재산 유형", item.propertyKind]] as [string, string][]) : []),
    [isOnbid ? "입찰 마감" : "매각기일", formatDateKo(item.bidDate)],
    ["물건 종류", `${item.type}${item.floor ? ` · ${item.floor}층` : ""}`],
    ["전용면적", `${item.areaM2}㎡ (약 ${formatPyeong(item.areaM2)})`],
    ["준공", item.builtYear ? `${item.builtYear}년` : "—"],
    ["감정가", formatWon(item.appraisalPrice)],
    [isOnbid ? "최저입찰가" : "최저매각가격", `${formatWon(item.minBidPrice)} (${getPriceBand(item.minBidPrice).label})`],
    ["유찰", item.failedCount ? `${item.failedCount}회${item.isResale ? " · 재매각" : ""}` : "신건"],
    item.market.source === "appraisal"
      ? ["시세", "정보 없음 (감정가로 대신 계산)"]
      : ["시세(매매/전세)", `${formatWon(item.market.salePrice)} / ${item.market.jeonsePrice ? formatWon(item.market.jeonsePrice) : "—"}`],
    ["조정대상지역", item.isRegulatedArea ? "예" : "아니요"],
  ];

  return (
    <article className="space-y-5">
      <Link href="/" className="text-sm text-brand-700 hover:underline">← 목록으로</Link>

      <header className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <RiskBadge level={risk.level} score={risk.score} long />
          <span className="rounded bg-brand-50 px-1.5 py-0.5 text-xs font-medium text-brand-700">{item.type}</span>
          {item.isSample && <SampleBadge />}
          {isOnbid && <span className="rounded bg-accent/10 px-1.5 py-0.5 text-xs font-semibold text-accent">온비드 공매</span>}
        </div>
        <h1 className="mt-2 text-xl font-bold">{item.address}</h1>
        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <div className="text-xs text-ink-muted">{isOnbid ? "최저입찰가" : "최저매각가격"}</div>
            <Price won={item.minBidPrice} className="text-3xl font-bold text-brand-900" />
          </div>
          <div>
            <div className="text-xs text-ink-muted">전용면적</div>
            <div className="num text-xl font-bold">{formatPyeong(item.areaM2)} <span className="text-sm font-normal text-ink-muted">{item.areaM2}㎡</span></div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">{item.market.source === "appraisal" ? "감정가 대비" : "시세 대비"}</div>
            <div className="num text-xl font-bold text-accent">−{formatPercent(analysis.discountRate)}</div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">종합 점수</div>
            <div className="num text-xl font-bold">{analysis.overall}<span className="text-sm font-normal text-ink-muted"> / 100</span></div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">입찰보증금</div>
            <div className="num text-xl font-bold">{formatWon(cost.deposit)}</div>
          </div>
        </div>
      </header>

      {isOnbid && (
        <aside className="rounded-2xl border border-accent/30 bg-accent/5 p-5 text-sm leading-relaxed">
          <h2 className="font-bold text-brand-900">이 물건은 법원 경매가 아니라 &lsquo;공매&rsquo;예요</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>법원에 가지 않고 <b>온비드 사이트에서 인터넷으로 입찰</b>해요. 회원가입과 공동인증서(또는 금융인증서)가 필요해요.</li>
            <li>보증금은 최저입찰가의 10%를 입찰 마감 전까지 지정 계좌로 내요.</li>
            <li>압류재산 공매는 <b>인도명령 제도가 없어</b> 점유자가 안 나가면 명도소송을 해야 해요.</li>
            <li>목록 데이터에는 임차인·유치권 정보가 없어요. 온비드 물건 상세의 재산명세·감정평가서를 꼭 확인하세요.</li>
          </ul>
          <a href={item.detailUrl ?? "https://www.onbid.co.kr"} target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-lg bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-600">
            온비드에서 물건관리번호 {item.caseNumber} 찾아보기 ↗
          </a>
        </aside>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-surface p-5" aria-labelledby="risk-h">
            <h2 id="risk-h" className="text-lg font-bold">
              위험도 분석 <span className="num text-base font-normal text-ink-muted">{risk.score}점 · {RISK_LABEL[risk.level].long}</span>
            </h2>
            {risk.findings.length === 0 ? (
              <p className="mt-3 rounded-lg bg-risk-low-bg p-3 text-sm text-risk-low">
                자동 분석에서 발견된 위험 항목이 없어요. 그래도 등기부등본과 매각물건명세서는 꼭 직접 확인하세요.
              </p>
            ) : (
              <ol className="mt-3 space-y-3">
                {risk.findings.map((f) => (
                  <li key={f.id} className="rounded-lg border border-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{f.label}</span>
                      <span className="num shrink-0 rounded bg-risk-high-bg px-1.5 py-0.5 text-xs font-semibold text-risk-high">+{f.points}</span>
                    </div>
                    <p className="mt-1 text-sm">{f.reason}</p>
                    <p className="mt-1.5 text-xs text-ink-muted"><b className="text-ink">확인 방법</b> {f.howToCheck}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {failures.failedCount >= 2 && (
            <section className="rounded-2xl border border-risk-mid/30 bg-risk-mid-bg/50 p-5" aria-labelledby="fail-h">
              <h2 id="fail-h" className="text-lg font-bold">왜 {failures.failedCount}번이나 유찰됐을까요?</h2>
              <p className="mt-1 text-xs text-ink-muted">물건 정보로 추정한 이유예요. 실제 이유는 현장과 서류로 꼭 확인하세요.</p>
              {failures.unexplained ? (
                <p className="mt-3 rounded-lg bg-surface p-3 text-sm">{HIDDEN_DEFECT_NOTE}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {failures.reasons.map((r) => (
                    <li key={r.title} className="rounded-lg bg-surface p-3 text-sm">
                      <b>{r.title}</b>
                      <p className="mt-0.5 text-ink-muted">{r.detail}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-line bg-surface p-5" aria-labelledby="our-h">
            <h2 id="our-h" className="text-lg font-bold">경매메이트 분석</h2>
            <p className="mt-1 text-xs text-ink-muted">0~100점, 높을수록 좋아요. 종합 점수 = 지표 가중평균 {analysis.attractiveness}점 × (1 − 위험 {risk.score}%)</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {analysis.metrics.map((m) => (
                <ScoreBar key={m.id} label={m.label} score={m.score} detail={m.detail} />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5" aria-labelledby="info-h">
            <h2 id="info-h" className="text-lg font-bold">기본 정보</h2>
            <dl className="mt-3 grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-2 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="num">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-line bg-surface p-5" aria-labelledby="cost-h">
            <h2 id="cost-h" className="text-lg font-bold">최저가로 낙찰되면</h2>
            <p className="mt-1 text-xs text-ink-muted">1주택·대출 60% 가정. 내 상황은 계산기에서 바꿔 보세요.</p>
            <dl className="mt-3 space-y-1.5 text-sm">
              {[
                ["취득세 등 세금", cost.acquisitionTax + cost.eduTax + cost.ruralTax],
                ["법무사·채권 등", cost.lawyerFee + cost.bondCost],
                ["명도(이사비) 예상", cost.eviction],
                ["체납 관리비", cost.mgmtFee],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="num">{formatWon(v as number)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>총 필요 금액</dt>
                <dd className="num">{formatWon(cost.totalCost)}</dd>
              </div>
              <div className="flex justify-between text-brand-700">
                <dt className="font-semibold">대출 제외 내 현금</dt>
                <dd className="num text-lg font-bold">{formatWon(cost.cashNeeded)}</dd>
              </div>
            </dl>
            <Link href={`/calculator?${calcQs}`} className="mt-4 block rounded-lg bg-brand-700 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-600">
              내 조건으로 다시 계산하기
            </Link>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5" aria-labelledby="todo-h">
            <h2 id="todo-h" className="text-lg font-bold">입찰 전 해야 할 일</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {[...(isOnbid ? PRE_BID_ONBID : PRE_BID_BASE), ...risk.findings.map((f) => f.howToCheck)].map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded border border-brand-700/40 text-[0.6rem] text-brand-700">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            {!isOnbid && (
              <Link href="/guide/bid-day" className="mt-4 block text-center text-sm font-semibold text-brand-700 hover:underline">
                법원 입찰 당일 행동요령 보기 →
              </Link>
            )}
          </section>
        </aside>
      </div>

      <Disclaimer />
    </article>
  );
}
