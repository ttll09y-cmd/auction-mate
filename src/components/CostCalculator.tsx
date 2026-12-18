"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { calculateCost } from "@/lib/domain/cost";
import { loanAdvice } from "@/lib/domain/loan";
import { PROPERTY_TYPES, HOUSING_TYPES, type PropertyType } from "@/lib/domain/types";
import { formatPercent, formatPyeong, formatWon } from "@/lib/format";

const inputCls =
  "h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm focus-visible:outline-2 focus-visible:outline-brand-700";

function num(v: string | null, fallback: number) {
  const n = Number(v);
  return v !== null && Number.isFinite(n) ? n : fallback;
}

export function CostCalculator() {
  const sp = useSearchParams();
  const initType = sp.get("type");
  const [price, setPrice] = useState(num(sp.get("price"), 300_000_000));
  const [minBid, setMinBid] = useState(num(sp.get("min"), num(sp.get("price"), 300_000_000)));
  const [type, setType] = useState<PropertyType>(PROPERTY_TYPES.includes(initType as PropertyType) ? (initType as PropertyType) : "아파트");
  const [area, setArea] = useState(num(sp.get("area"), 84));
  const [houses, setHouses] = useState(1);
  const [regulated, setRegulated] = useState(sp.get("regulated") === "1");
  const [firstHome, setFirstHome] = useState(false);
  const [resale, setResale] = useState(sp.get("resale") === "1");
  const [fee, setFee] = useState(num(sp.get("fee"), 0));
  const [loanPct, setLoanPct] = useState(60);
  const [eviction, setEviction] = useState(true);

  const c = calculateCost({
    price,
    minBidPrice: minBid,
    type,
    areaM2: area,
    houseCountAfter: houses,
    isRegulatedArea: regulated,
    isFirstHome: firstHome,
    isResale: resale,
    unpaidMgmtFee: fee,
    loanRatio: loanPct / 100,
    includeEviction: eviction,
  });
  const isHousing = HOUSING_TYPES.includes(type);
  const advice = loanAdvice({ price, type, isRegulatedArea: regulated, isFirstHome: firstHome, houseCountAfter: houses });
  const advisedPct = Math.round((advice.maxLoan / Math.max(1, price)) * 100);
  const overLimit = c.loan > advice.maxLoan;

  const rows: { label: string; value: number; note?: string }[] = [
    { label: "낙찰가", value: price },
    { label: "취득세", value: c.acquisitionTax, note: `${formatPercent(c.acquisitionTaxRate, 2)}${c.isHeavy ? " (중과)" : ""}` },
    ...(c.firstHomeReduction ? [{ label: "생애최초 감면", value: -c.firstHomeReduction }] : []),
    { label: "지방교육세", value: c.eduTax },
    { label: "농어촌특별세", value: c.ruralTax, note: c.ruralTax ? undefined : "85㎡ 이하 비과세" },
    { label: "국민주택채권 할인(근사)", value: c.bondCost },
    { label: "법무사 보수(근사)", value: c.lawyerFee },
    { label: "명도·이사비(근사)", value: c.eviction },
    { label: "체납 관리비", value: c.mgmtFee },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <form className="space-y-4 rounded-2xl border border-line bg-surface p-5" onSubmit={(e) => e.preventDefault()}>
        <h2 className="font-bold">내 조건 입력</h2>
        <label className="block text-sm">
          <span className="font-medium">예상 낙찰가 (원)</span>
          <input type="number" inputMode="numeric" min={0} step={1_000_000} className={`${inputCls} num mt-1`} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
          <span className="mt-1 block text-xs text-ink-muted">= {formatWon(price)}</span>
        </label>
        <label className="block text-sm">
          <span className="font-medium">최저매각가격 (원) — 보증금 계산 기준</span>
          <input type="number" inputMode="numeric" min={0} step={1_000_000} className={`${inputCls} num mt-1`} value={minBid} onChange={(e) => setMinBid(Number(e.target.value) || 0)} />
          <span className="mt-1 block text-xs text-ink-muted">= {formatWon(minBid)}</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="font-medium">물건 종류</span>
            <select className={`${inputCls} mt-1`} value={type} onChange={(e) => setType(e.target.value as PropertyType)}>
              {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">전용면적 (㎡)</span>
            <input type="number" inputMode="decimal" min={0} className={`${inputCls} num mt-1`} value={area} onChange={(e) => setArea(Number(e.target.value) || 0)} />
            <span className="mt-1 block text-xs text-ink-muted">= 약 {formatPyeong(area)}</span>
          </label>
        </div>
        {isHousing && (
          <label className="block text-sm">
            <span className="font-medium">낙찰 후 보유 주택 수</span>
            <select className={`${inputCls} mt-1`} value={houses} onChange={(e) => setHouses(Number(e.target.value))}>
              <option value={1}>1주택 (이번이 유일한 집)</option>
              <option value={2}>2주택</option>
              <option value={3}>3주택</option>
              <option value={4}>4주택 이상</option>
            </select>
          </label>
        )}
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            { label: "조정대상지역", v: regulated, set: setRegulated, show: isHousing },
            { label: "생애최초 주택 구입", v: firstHome, set: setFirstHome, show: isHousing },
            { label: "재매각 사건 (보증금 20%)", v: resale, set: setResale, show: true },
            { label: "점유자 있음 (명도비 포함)", v: eviction, set: setEviction, show: type !== "토지" },
          ]
            .filter((x) => x.show)
            .map((x) => (
              <label key={x.label} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                <input type="checkbox" className="size-4 accent-brand-700" checked={x.v} onChange={(e) => x.set(e.target.checked)} />
                {x.label}
              </label>
            ))}
        </div>
        <label className="block text-sm">
          <span className="font-medium">체납 관리비 (원)</span>
          <input type="number" inputMode="numeric" min={0} step={100_000} className={`${inputCls} num mt-1`} value={fee} onChange={(e) => setFee(Number(e.target.value) || 0)} />
        </label>
        <label className="block text-sm">
          <span className="flex justify-between font-medium"><span>경락잔금대출 비율</span><span className="num">{loanPct}%</span></span>
          <input type="range" min={0} max={80} step={5} className="mt-2 w-full accent-brand-700" value={loanPct} onChange={(e) => setLoanPct(Number(e.target.value))} />
          <span className="block text-xs text-ink-muted">실제 한도는 소득(DSR)·지역·주택 수에 따라 달라요. 은행에 꼭 확인하세요.</span>
        </label>
      </form>

      <section className="space-y-4" aria-live="polite">
        <div className="rounded-2xl bg-brand-900 p-5 text-white">
          <div className="text-sm text-white/70">대출 제외, 내 현금으로 필요한 돈</div>
          <div className="num mt-1 text-3xl font-bold">{formatWon(c.cashNeeded)}</div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-white/60">입찰 당일 보증금 (최저가의 {Math.round(c.depositRate * 100)}%)</div>
              <div className="num font-semibold">{formatWon(c.deposit)}</div>
            </div>
            <div>
              <div className="text-white/60">대출 예상액</div>
              <div className="num font-semibold">{formatWon(c.loan)}</div>
            </div>
          </div>
        </div>
        <div className={`rounded-2xl border p-5 ${overLimit ? "border-risk-mid/40 bg-risk-mid-bg" : "border-line bg-surface"}`}>
          <h2 className="font-bold">대출, 얼마까지 될까요?</h2>
          <p className="mt-1 text-sm">
            규제 기준 최대 약 <b className="num">{formatWon(advice.maxLoan)}</b> (낙찰가의 <span className="num">{advisedPct}%</span>)
          </p>
          {overLimit && (
            <p className="mt-2 text-sm font-medium text-risk-mid">
              ▲ 지금 입력한 대출 {loanPct}%는 규제 기준보다 많아요.{" "}
              <button type="button" className="underline" onClick={() => setLoanPct(Math.floor(advisedPct / 5) * 5)}>
                {Math.floor(advisedPct / 5) * 5}%로 맞추기
              </button>
            </p>
          )}
          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ink-muted">
            {advice.notes.map((n) => <li key={n}>· {n}</li>)}
          </ul>
          <a href="#lenders" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">상담할 수 있는 금융권 보기 ↓</a>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-bold">비용 내역</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            {rows.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-2">
                <dt className="text-ink-muted">{r.label}{r.note && <span className="ml-1 text-xs">({r.note})</span>}</dt>
                <dd className={`num ${r.value < 0 ? "text-risk-low" : ""}`}>{formatWon(r.value)}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-line pt-2 font-semibold">
              <dt>부대비용 합계</dt>
              <dd className="num">{formatWon(c.extraCosts)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>총 필요 금액</dt>
              <dd className="num">{formatWon(c.totalCost)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            세율은 2026-12-18 기준 지방세법을 따랐어요. 일시적 2주택 등 특례는 반영하지 않았어요. 법무사 보수·명도비·채권 할인은 관행에 따른 근사치예요. 취득세는 잔금 납부일부터 60일 안에 신고·납부하세요.
          </p>
        </div>
      </section>
    </div>
  );
}
