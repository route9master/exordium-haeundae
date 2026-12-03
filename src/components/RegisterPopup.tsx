"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DISCLAIMER } from "@/data/site";
import RegisterForm from "./RegisterForm";

// 진입 1.2초 뒤 관심고객 등록 팝업. "오늘 하루 열지 않기"는 날짜 기준으로 저장한다.
const KEY = "exo-register-popup-hide";
const DELAY = 1200;

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export default function RegisterPopup() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let hidden = false;
    try {
      hidden = localStorage.getItem(KEY) === today();
    } catch {
      hidden = false;
    }
    if (hidden) return;
    const t = window.setTimeout(() => setOpen(true), DELAY);
    return () => window.clearTimeout(t);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  const hideToday = () => {
    try {
      localStorage.setItem(KEY, today());
    } catch {
      /* 저장이 막힌 브라우저는 이번 방문만 닫는다 */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), [tabindex]:not([tabindex="-1"])',
      );
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[55] flex items-end justify-center bg-night/75 sm:items-center sm:p-6" onClick={close}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92svh] w-full max-w-[880px] flex-col overflow-hidden border border-pearl/15 bg-night text-pearl outline-none md:flex-row"
      >
        <div className="relative hidden w-[40%] shrink-0 md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/render/perspective-dusk.webp"
            alt="해 질 녘 엑소디움 시그니처 해운대 투시도"
            width={1920}
            height={1072}
            className="absolute inset-0 h-full w-full object-cover object-[42%_50%]"
          />
          <p className="absolute inset-x-0 bottom-0 bg-night/70 px-3 py-2 text-[11px] leading-[1.5] text-pearl/80">{DISCLAIMER.cg}</p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-6 sm:px-8 sm:pt-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-goldl">Register</p>
                <h2 id="popup-title" className="mt-2 font-serif text-[24px] font-semibold leading-[1.3] sm:text-[28px]">
                  관심고객 등록
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="팝업 닫기"
                className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center text-[26px] leading-none text-pearl/70 hover:text-pearl"
              >
                ×
              </button>
            </div>
            <p className="mt-3 text-[14px] leading-[1.7] text-pearl/70 sm:text-[15px]">
              엑소디움 시그니처 해운대 공급 일정과 모델하우스 방문 상담 안내를 받아보세요. 등록은 계약이나 청약 신청이 아닙니다.
            </p>

            <RegisterForm idPrefix="popup" compact className="mt-5" />
          </div>

          <div className="grid shrink-0 grid-cols-2 border-t border-pearl/15 text-[14px]">
            <button type="button" onClick={hideToday} className="h-12 text-pearl/70 hover:text-pearl">
              오늘 하루 열지 않기
            </button>
            <button type="button" onClick={close} className="h-12 border-l border-pearl/15 font-semibold text-pearl hover:bg-pearl/5">
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
