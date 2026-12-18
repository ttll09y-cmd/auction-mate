import type { Metadata } from "next";
import { Suspense } from "react";
import { CostCalculator } from "@/components/CostCalculator";
import { Disclaimer } from "@/components/Disclaimer";
import { LenderGuide } from "@/components/LenderGuide";

export const metadata: Metadata = { title: "경매 비용 계산기" };

export default function CalculatorPage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">경매 비용 계산기</h1>
        <p className="mt-2 text-sm text-ink-muted">낙찰가 말고도 세금, 법무사비, 이사비가 들어요. 입찰 전에 내 현금이 얼마 필요한지 확인하세요.</p>
      </header>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
        <CostCalculator />
      </Suspense>
      <LenderGuide />
      <Disclaimer />
    </div>
  );
}
