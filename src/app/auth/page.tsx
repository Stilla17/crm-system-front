"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCurrentCompany } from "src/hooks/companies/useCurrentCompany";
import { useLogin } from "src/hooks/useAuth";
import { LoginData } from "src/types/auth.type";

type LoginFormData = Omit<LoginData, "companyId">;

export default function LoginAuth() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { mutate, isPending } = useLogin();
  const router = useRouter();
  const { companyId, company, companyName } = useCurrentCompany();
  const companyLogo = company?.logo || null;

  const { register, handleSubmit } = useForm<LoginFormData>({
    defaultValues: {
      login: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormData) => {
    if (!companyId) {
      toast.error("Avval kompaniyani tanlang");
      router.replace("/auth/companies");
      return;
    }

    mutate({
      companyId,
      login: data.login.trim().toLowerCase(),
      password: data.password,
    });
  };

  return (
    <main className="auth-page relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-6 text-[#202622] sm:px-8 sm:py-10">
      <div aria-hidden="true" className="auth-page__glow" />
      <div
        aria-hidden="true"
        className="auth-page__glow auth-page__glow--bottom"
      />

      <div className="auth-card relative grid w-full max-w-[1080px] overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_36px_100px_-45px_rgba(31,48,38,0.38)] md:min-h-[640px] md:grid-cols-[0.92fr_1.08fr]">
        <section
          aria-label="Tanlangan kompaniya"
          className="auth-intro relative flex min-h-[250px] flex-col overflow-hidden px-6 py-6 text-white sm:px-9 sm:py-8 md:min-h-full md:px-11 md:py-10"
        >
          <div aria-hidden="true" className="auth-intro__texture" />
          <div
            aria-hidden="true"
            className="auth-intro__ring auth-intro__ring--one"
          />
          <div
            aria-hidden="true"
            className="auth-intro__ring auth-intro__ring--two"
          />

          <Link
            href="/"
            aria-label="Bosh sahifa"
            className="relative z-10 flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/8 py-2 pl-2 pr-4 text-[17px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/12"
          >
            {companyLogo ? (
              <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
                <Image
                  src={companyLogo}
                  alt={
                    companyName
                      ? `${companyName} logotipi`
                      : "Kompaniya logotipi"
                  }
                  width={40}
                  height={40}
                  className="size-full object-contain"
                  priority
                />
              </span>
            ) : (
              <span className="flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                <BookOpen size={17} strokeWidth={1.8} />
              </span>
            )}
            {companyName && (
              <p className="max-w-[240px] truncate text-base font-semibold text-white">
                {companyName}
              </p>
            )}
          </Link>

          <div className="relative z-10 flex flex-1 items-center justify-center py-5 sm:py-8 md:py-10">
            {companyLogo ? (
              <div className="auth-logo-frame flex size-36 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_30px_70px_-25px_rgba(4,15,9,0.7)] sm:size-44 md:size-56">
                <div className="flex size-full items-center justify-center p-5 md:p-7">
                  <Image
                    src={companyLogo}
                    alt={
                      companyName
                        ? `${companyName} logotipi`
                        : "Kompaniya logotipi"
                    }
                    width={224}
                    height={224}
                    className="size-full object-contain"
                    priority
                  />
                </div>
              </div>
            ) : (
              <div className="auth-logo-frame flex size-36 items-center justify-center rounded-[34px] border border-white/15 bg-white/10 sm:size-44 md:size-56">
                <BookOpen
                  size={72}
                  strokeWidth={1}
                  className="text-[#e8c89f]"
                />
              </div>
            )}
          </div>

          <div className="relative z-10 hidden items-center gap-3 border-t border-white/10 pt-5 md:flex">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#f0cfaa]">
              <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-white">
                Xavfsiz boshqaruv tizimi
              </p>
              <p className="mt-0.5 text-xs leading-5 text-white/55">
                Hisobingizga kirib ishni davom ettiring
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center bg-[#fffefd] px-6 py-10 sm:px-12 sm:py-14 md:px-16">
          <div className="w-full max-w-[400px]">
            <Link
              href="/auth/companies"
              className="mb-10 inline-flex items-center gap-2 rounded-full border border-[#e7ebe7] bg-white px-3.5 py-2 text-[13px] font-medium text-[#68786e] shadow-sm transition-all hover:border-[#cfd8d2] hover:text-[#2e4437]"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Kompaniyalarga qaytish
            </Link>
            <div className="auth-form-heading mb-9">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#a4764c]">
                Xush kelibsiz
              </p>
              <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.035em] text-[#202622] sm:text-[36px]">
                Tizimga kirish
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#7b847e]">
                Davom etish uchun login va parolingizni kiriting.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              aria-busy={isPending}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="login"
                  className="mb-2.5 block text-[13px] font-semibold text-[#3c4540]"
                >
                  Login
                </label>
                <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#e3e7e3] bg-white px-4 shadow-[0_5px_18px_-15px_rgba(37,55,44,0.45)] transition-all focus-within:border-[#71877a] focus-within:ring-4 focus-within:ring-[#71877a]/10">
                  <UserRound
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-[#8e9a92]"
                  />
                  <input
                    id="login"
                    type="text"
                    {...register("login", { required: true })}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="Loginingizni kiriting"
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#28312c] outline-none placeholder:text-[#a4aba7]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2.5 block text-[13px] font-semibold text-[#3c4540]"
                >
                  Parol
                </label>
                <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#e3e7e3] bg-white px-4 shadow-[0_5px_18px_-15px_rgba(37,55,44,0.45)] transition-all focus-within:border-[#71877a] focus-within:ring-4 focus-within:ring-[#71877a]/10">
                  <LockKeyhole
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-[#8e9a92]"
                  />
                  <input
                    id="password"
                    type={passwordVisible ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Parolingizni kiriting"
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#28312c] outline-none placeholder:text-[#a4aba7]"
                    {...register("password", { required: true })}
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    aria-label={
                      passwordVisible
                        ? "Parolni yashirish"
                        : "Parolni ko‘rsatish"
                    }
                    aria-pressed={passwordVisible}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl text-[#89928c] transition-colors hover:bg-[#f0f3f0] hover:text-[#34483d] focus-visible:outline-2 focus-visible:outline-[#728579]"
                  >
                    {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#30483b] px-4 text-sm font-semibold text-white shadow-[0_14px_28px_-15px_rgba(48,72,59,0.9)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-[#3a5647] hover:shadow-[0_18px_32px_-15px_rgba(48,72,59,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34483d] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? "Kirilmoqda..." : "Tizimga kirish"}
                {!isPending && (
                  <ArrowRight
                    size={17}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
