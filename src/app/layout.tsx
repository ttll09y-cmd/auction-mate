import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "경매메이트 — 초보도 할 수 있는 부동산 경매", template: "%s · 경매메이트" },
  description: "경매 물건을 가격대·위험도로 분류하고, 학군·역세권까지 분석해 드려요. 법원 입찰부터 명도까지 실전 가이드.",
};

export const viewport: Viewport = { themeColor: "#0f1f3d" };

const NAV = [
  { href: "/", label: "물건 찾기", short: "물건" },
  { href: "/guide", label: "경매 가이드", short: "가이드" },
  { href: "/calculator", label: "비용 계산기", short: "계산기" },
  { href: "/glossary", label: "용어 가이드", short: "용어" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 bg-brand-900 text-white shadow-sm">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 font-bold">
              <span aria-hidden className="grid size-7 place-items-center rounded-md bg-white text-sm text-brand-900">경</span>
              <span className="hidden min-[380px]:inline">경매메이트</span>
            </Link>
            <nav aria-label="주요 메뉴" className="no-scrollbar -mx-1 flex flex-1 justify-end gap-1 overflow-x-auto text-sm">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="shrink-0 rounded-md px-2.5 py-1.5 text-white/85 hover:bg-white/10 hover:text-white">
                  <span className="sm:hidden">{n.short}</span>
                  <span className="hidden sm:inline">{n.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <footer className="border-t border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs leading-relaxed text-ink-muted">
            <p>경매메이트는 공부와 참고를 돕는 서비스예요. 실제 입찰 전에는 매각물건명세서·등기부등본을 직접 확인하고 필요하면 법무사·변호사와 상담하세요.</p>
            <p className="mt-1">&lsquo;샘플&rsquo; 표시가 붙은 물건은 기능 시연용 가상 데이터예요. 공매 물건 출처: 한국자산관리공사 온비드(공공데이터포털). 세율 기준일 2026-12-18.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
