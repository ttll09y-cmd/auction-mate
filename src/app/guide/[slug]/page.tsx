import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDE_STEPS, getGuideStep } from "@/content/guide";
import { getTerm } from "@/content/glossary";

export function generateStaticParams() {
  return GUIDE_STEPS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guide/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getGuideStep(slug);
  return { title: s ? `${s.no}단계 ${s.title}` : "가이드" };
}

function Block({ title, icon, items, ordered = false }: { title: string; icon: string; items: string[]; ordered?: boolean }) {
  if (!items.length) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2 font-bold"><span aria-hidden>{icon}</span>{title}</h2>
      <List className="mt-3 space-y-2 text-sm leading-relaxed">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2.5">
            {ordered ? (
              <span className="num mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{i + 1}</span>
            ) : (
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-600" />
            )}
            <span>{t}</span>
          </li>
        ))}
      </List>
    </section>
  );
}

export default async function GuideStepPage({ params }: PageProps<"/guide/[slug]">) {
  const { slug } = await params;
  const step = getGuideStep(slug);
  if (!step) notFound();
  const prev = GUIDE_STEPS.find((s) => s.no === step.no - 1);
  const next = GUIDE_STEPS.find((s) => s.no === step.no + 1);

  return (
    <article className="space-y-4">
      <Link href="/guide" className="text-sm text-brand-700 hover:underline">← 전체 단계</Link>
      <header className="rounded-2xl bg-brand-900 p-5 text-white">
        <p className="text-sm text-white/70">{step.no}단계 / {GUIDE_STEPS.length}</p>
        <h1 className="mt-1 text-2xl font-bold">{step.title}</h1>
        <p className="mt-2 text-sm text-white/85">{step.summary}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Block title="이렇게 하세요" icon="✅" items={step.actions} ordered />
          <Block title="초보가 자주 하는 실수" icon="⚠️" items={step.mistakes} />
        </div>
        <div className="space-y-4">
          <Block title="어디서" icon="📍" items={step.where} />
          <Block title="준비물" icon="🎒" items={step.bring} />
          <Block title="기한" icon="⏰" items={step.deadline} />
          <Block title="드는 돈" icon="💰" items={step.costs} />
          {step.terms.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="flex items-center gap-2 font-bold"><span aria-hidden>📖</span>이 단계에서 알아야 할 용어</h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                {step.terms.map((name) => {
                  const t = getTerm(name);
                  if (!t) return null;
                  return (
                    <div key={name}>
                      <dt><a href={`/glossary#${encodeURIComponent(name)}`} className="font-semibold text-brand-700 hover:underline">{name}</a></dt>
                      <dd className="text-ink-muted">{t.meaning}</dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          )}
          {step.links && (
            <section className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-bold">바로가기</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {step.links.map((l) => (
                  <li key={l.href}>
                    {l.href.startsWith("/") ? (
                      <Link href={l.href} className="text-brand-700 hover:underline">{l.label} →</Link>
                    ) : (
                      <a href={l.href} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline">{l.label} ↗</a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <nav className="flex justify-between gap-2 pt-2 text-sm" aria-label="단계 이동">
        {prev ? <Link href={`/guide/${prev.slug}`} className="rounded-lg border border-line bg-surface px-3 py-2 hover:bg-brand-50">← {prev.no}. {prev.title}</Link> : <span />}
        {next ? <Link href={`/guide/${next.slug}`} className="rounded-lg bg-brand-700 px-3 py-2 font-semibold text-white hover:bg-brand-600">{next.no}. {next.title} →</Link> : <Link href="/" className="rounded-lg bg-brand-700 px-3 py-2 font-semibold text-white">물건 찾으러 가기 →</Link>}
      </nav>
    </article>
  );
}
