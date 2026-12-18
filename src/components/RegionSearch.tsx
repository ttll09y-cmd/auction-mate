"use client";

import { useId, useMemo, useRef, useState } from "react";
import { suggestRegions, type RegionLike } from "@/lib/domain/region";

interface Props {
  value: string | undefined;
  regions: RegionLike[];
  onChange: (value: string | undefined) => void;
}

/** 지역 검색창 + 자동완성 (키보드: ↑↓ 이동, Enter 선택, Esc 닫기) */
export function RegionSearch({ value, regions, onChange }: Props) {
  const [text, setText] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [lastValue, setLastValue] = useState(value);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // URL 값이 바뀌면(뒤로 가기 등) 입력창도 맞춘다
  if (value !== lastValue) {
    setLastValue(value);
    setText(value ?? "");
  }

  const suggestions = useMemo(() => suggestRegions(regions, text, 8), [regions, text]);

  function apply(v: string | undefined) {
    const next = v?.trim() || undefined;
    setText(next ?? "");
    setOpen(false);
    setActive(-1);
    onChange(next);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(suggestions.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      apply(open && active >= 0 ? suggestions[active]?.value : text);
      inputRef.current?.blur();
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={`${listId}-input`} className="sr-only">지역 검색</label>
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </span>
      <input
        ref={inputRef}
        id={`${listId}-input`}
        type="search"
        role="combobox"
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        enterKeyHint="search"
        placeholder="지역 검색 (예: 강남, 부산 해운대, 경기도)"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
          if (e.target.value === "") apply(undefined);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        className="h-10 w-full rounded-lg border border-line bg-surface pr-9 pl-9 text-sm text-ink placeholder:text-ink-muted/80 focus-visible:outline-2 focus-visible:outline-brand-700 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label="지역 검색 지우기"
          onClick={() => {
            apply(undefined);
            inputRef.current?.focus();
          }}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-brand-50"
        >
          ✕
        </button>
      )}
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="지역 후보"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-auto rounded-lg border border-line bg-surface py-1 shadow-lg"
        >
          {suggestions.length === 0 ? (
            <li className="px-3 py-2 text-sm text-ink-muted">‘{text}’에 해당하는 지역의 물건이 없어요.</li>
          ) : (
            suggestions.map((s, i) => (
              <li
                key={s.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  apply(s.value);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between px-3 py-2 text-sm ${i === active ? "bg-brand-50" : ""}`}
              >
                <span>📍 {s.label}</span>
                <span className="num text-xs text-ink-muted">{s.count}건</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
