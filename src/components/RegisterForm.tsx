"use client";

import { useState, type FormEvent } from "react";
import { UNIT_OPTIONS } from "@/data/content";
import { SITE } from "@/data/site";
import { isMobile, smsHref } from "@/lib/sms";
import { trackConversion } from "@/lib/track";

// 관심고객 등록 폼 — 본문 섹션과 진입 팝업에서 함께 쓴다.
type Status = "idle" | "sent" | "desktop";

export default function RegisterForm({ idPrefix, compact = false, className = "" }: { idPrefix: string; compact?: boolean; className?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [unit, setUnit] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const onPhone = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 11);
    const f = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
    setPhone(f);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (name.trim().length < 2) return setError("이름을 2자 이상 입력해 주세요.");
    if (!/^01[016789]\d{7,8}$/.test(digits)) return setError("휴대폰 번호를 정확히 입력해 주세요.");
    if (!unit) return setError("관심 타입을 선택해 주세요.");
    if (!agree) return setError("개인정보 수집·이용에 동의해 주세요.");
    setError("");

    if (!isMobile()) {
      setStatus("desktop");
      return;
    }

    const body = [
      `[${SITE.name} 관심고객 등록]`,
      `이름: ${name.trim()}`,
      `연락처: ${phone}`,
      `관심타입: ${unit}`,
      "개인정보 수집·이용 동의: 동의",
    ].join("\n");

    trackConversion("sms");
    setStatus("sent");
    window.location.href = smsHref(body);
  };

  const field = "h-12 w-full border border-pearl/25 bg-transparent px-4 text-[16px] text-pearl placeholder:text-pearl/40 focus:border-goldl focus:outline-none";

  return (
    <form onSubmit={onSubmit} noValidate className={className} aria-describedby={`${idPrefix}-help`}>
      <div className={`grid sm:grid-cols-2 ${compact ? "gap-3" : "gap-5"}`}>
        <label className="block">
          <span className="mb-2 block text-[14px] font-medium text-pearl/80">이름</span>
          <input
            className={field}
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="홍길동"
            maxLength={20}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[14px] font-medium text-pearl/80">연락처</span>
          <input
            className={`${field} num`}
            name="tel"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={phone}
            onChange={(e) => onPhone(e.target.value)}
            placeholder="010-0000-0000"
          />
        </label>
      </div>

      <fieldset className={compact ? "mt-4" : "mt-6"}>
        <legend className="mb-3 text-[14px] font-medium text-pearl/80">관심 타입</legend>
        <div className={`grid gap-2 ${compact ? "grid-cols-4" : "grid-cols-2 sm:grid-cols-4"}`}>
          {UNIT_OPTIONS.map((u) => (
            <label
              key={u}
              className={`flex ${compact ? "h-11 text-[14px]" : "h-12 text-[15px]"} cursor-pointer items-center justify-center border font-medium transition-colors ${
                unit === u ? "border-pearl bg-pearl text-ink" : "border-pearl/25 text-pearl/85 hover:border-pearl/60"
              }`}
            >
              <input type="radio" name={`${idPrefix}-unit`} value={u} checked={unit === u} onChange={() => setUnit(u)} className="sr-only" />
              <span className="num">{u}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`border border-pearl/15 text-[13px] leading-[1.7] text-pearl/65 ${compact ? "mt-4 p-3" : "mt-6 p-4"}`}>
        <label className="flex cursor-pointer items-start gap-3 text-[14px] text-pearl/90">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="mt-[3px] h-4 w-4 shrink-0 accent-[#D99941]"
          />
          <span>개인정보 수집·이용에 동의합니다. (필수)</span>
        </label>
        <p className="mt-2 pl-7">
          수집 항목: 이름, 연락처, 관심 타입 · 이용 목적: 관심고객 상담 및 공급 일정 안내 · 보유 기간: 상담 목적 달성 시까지(최대 1년).{" "}
          <a href="/privacy" className="underline underline-offset-2 hover:text-pearl">
            개인정보처리방침
          </a>
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-[14px] font-medium text-[#F0A46A]">
          {error}
        </p>
      )}

      <button
        type="submit"
        className={`w-full bg-pearl ${compact ? "mt-4 h-12" : "mt-6 h-14"} text-[16px] font-semibold text-ink transition-colors hover:bg-white`}
      >
        문자로 관심고객 등록하기
      </button>

      <div id={`${idPrefix}-help`} aria-live="polite" className="mt-4 text-[13px] leading-[1.7] text-pearl/60">
        {status === "idle" && <p>버튼을 누르면 입력하신 내용이 담긴 문자 창이 열립니다. 문자 앱에서 전송 버튼을 눌러야 등록이 완료됩니다.</p>}
        {status === "sent" && (
          <p className="text-pearl/85">문자 창에서 전송 버튼을 눌러 주세요. 문자 창이 열리지 않으면 대표번호 {SITE.tel}로 연락해 주세요.</p>
        )}
        {status === "desktop" && (
          <p className="text-pearl/85">
            PC에서는 문자 전송이 지원되지 않습니다. 휴대폰으로 접속해 등록하시거나 대표번호 {SITE.tel}로 연락해 주세요.
          </p>
        )}
      </div>
    </form>
  );
}
