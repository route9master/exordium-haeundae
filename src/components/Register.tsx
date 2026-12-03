import RegisterForm from "./RegisterForm";
import TelLink from "./TelLink";

export default function Register() {
  return (
    <section id="register" className="bg-night py-24 text-pearl md:py-36">
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-goldl">Register</p>
          <h2 className="mt-4 font-serif text-[30px] font-semibold leading-[1.3] md:text-[42px]">관심고객 등록</h2>
          <p className="mt-5 max-w-[440px] text-[16px] leading-[1.8] text-pearl/70 md:text-[17px]">
            공급 일정과 모델하우스 방문 상담 안내를 받아보세요. 등록은 계약이나 청약 신청이 아닙니다.
          </p>

          <div className="mt-10 border-t border-pearl/25 pt-6">
            <p className="text-[13px] text-pearl/60">대표번호</p>
            <TelLink className="num mt-1 block font-serif text-[36px] font-semibold text-pearl md:text-[44px]" />
          </div>
        </div>

        <RegisterForm idPrefix="register" className="lg:col-span-7" />
      </div>
    </section>
  );
}
