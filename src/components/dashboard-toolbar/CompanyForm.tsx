"use client";

import { Controller, useForm } from "react-hook-form";

import {
  COMPANY_TYPES,
  CompanyFormProps,
  type CompanyFormValues,
} from "src/types/company";

import { AppSelect } from "../others/AppSelect";
import { Check, ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useMoyskladOrganizations } from "src/hooks/moysklad/useMoyskladOrganizations";

const LOGO_ACCEPT = "image/png,image/jpeg,image/webp";
/** Backend chegarasi bilan mos (Cloudinary'ga yuklashdan oldin). */
const LOGO_MAX_BYTES = 1024 * 1024;

/** Logo faylini data URL'ga o'giradi; saqlashda backend uni Cloudinary'ga yuklaydi. */
const readLogoFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    if (!LOGO_ACCEPT.split(",").includes(file.type)) {
      reject(new Error("Faqat PNG, JPEG yoki WebP rasm yuklash mumkin"));
      return;
    }
    if (file.size > LOGO_MAX_BYTES) {
      reject(new Error("Logo hajmi 1 MB dan oshmasligi kerak"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Rasmni o‘qib bo‘lmadi"));
    reader.readAsDataURL(file);
  });

// Tavsiya etiladigan chiroyli brend ranglar palitrasi
const PRESET_COLORS = [
  "#e8622a", // To'q sariq (Orange)
  "#16a34a", // Yashil (Green)
  "#2563eb", // Moviy (Blue)
  "#8b5cf6", // Binafsharang (Purple)
  "#db2777", // Pushti (Pink)
  "#0891b2", // Firuza (Cyan)
  "#4b5563", // Kulrang (Slate)
];

export default function CompanyForm({
  defaultValues,
  isSubmitting = false,
  submitLabel,
  onSubmit,
}: CompanyFormProps) {
  const { data: organizations = [], isLoading: isOrganizationsLoading } =
    useMoyskladOrganizations();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CompanyFormValues>({ defaultValues });
  const [logoError, setLogoError] = useState<string | null>(null);

  return (
    <form className="mt-5" onSubmit={handleSubmit(onSubmit)}>
      <label
        htmlFor="companyName"
        className="text-xs font-semibold uppercase tracking-wider text-[#41383a]"
      >
        Kompaniya nomi
      </label>
      <div className="group flex h-11 w-full items-center rounded-xl border border-[#e1e4e9] bg-[#f9fafb] px-3.5 transition-all duration-150 focus-within:border-[#e8622a] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#e8622a]/10 hover:border-[#cbd0d7]">
        <input
          id="companyName"
          type="text"
          {...register("companyName", {
            required: "Kompaniya nomini kiritish shart",
          })}
          autoComplete="organization"
          placeholder="Kompaniya nomini kiriting"
          aria-invalid={Boolean(errors.companyName)}
          className="w-full bg-transparent text-sm text-[#30272a] placeholder-[#b2aaab] outline-none"
        />
      </div>
      {errors.companyName && (
        <p className="mt-1 text-xs text-red-500">
          {errors.companyName.message}
        </p>
      )}

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#41383a]">
          Logo
        </p>

        <Controller
          name="logo"
          control={control}
          defaultValue=""
          render={({ field }) => (
            <div className="mt-2 flex items-center gap-3">
              <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e1e4e9] bg-[#f9fafb] p-1.5">
                {field.value ? (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL preview
                  <img
                    src={field.value}
                    alt="Kompaniya logosi"
                    className="size-full object-contain"
                  />
                ) : (
                  <ImagePlus className="size-6 text-[#b2aaab]" />
                )}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center rounded-[10px] border border-[#e1e4e9] bg-white px-3 text-[13px] font-medium text-[#30272a] transition hover:border-[#e8622a] hover:text-[#e8622a]">
                  {field.value ? "Almashtirish" : "Logo yuklash"}
                  <input
                    type="file"
                    accept={LOGO_ACCEPT}
                    className="sr-only"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (!file) return;

                      try {
                        field.onChange(await readLogoFile(file));
                        setLogoError(null);
                      } catch (error) {
                        setLogoError(
                          error instanceof Error
                            ? error.message
                            : "Rasmni yuklab bo‘lmadi",
                        );
                      }
                    }}
                  />
                </label>

                {field.value && (
                  <button
                    type="button"
                    onClick={() => field.onChange("")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#fecaca] bg-white px-3 text-[13px] font-medium text-[#dc2626] transition hover:bg-[#fef2f2]"
                  >
                    <Trash2 className="size-3.5" />
                    O‘chirish
                  </button>
                )}
              </div>
            </div>
          )}
        />
        {logoError ? (
          <p className="mt-1 text-xs text-red-500">{logoError}</p>
        ) : (
          <p className="mt-1 text-[11px] text-[#8b94a2]">
            PNG, JPEG yoki WebP, 1 MB gacha. Shaffof fonli PNG tavsiya etiladi.
          </p>
        )}
      </div>

      <div className="mt-4">
        <label
          htmlFor="companyType"
          className="text-xs font-semibold uppercase tracking-wider text-[#41383a]"
        >
          Kompaniya turi
        </label>

        <Controller
          name="type"
          control={control}
          rules={{ required: "Kompaniya turini tanlash shart" }}
          render={({ field, fieldState }) => (
            <>
              <AppSelect
                id="companyType"
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={COMPANY_TYPES}
                placeholder="Kompaniya turini tanlang"
                hasError={Boolean(fieldState.error)}
              />

              {fieldState.error && (
                <p className="mt-1 text-xs text-red-500">
                  {fieldState.error.message}
                </p>
              )}
            </>
          )}
        />
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#41383a]">
          MoySklad tashkilotlari
        </p>

        <Controller
          name="moyskladOrganizationIds"
          control={control}
          defaultValue={[]}
          render={({ field }) => (
            <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-[#e1e4e9] bg-[#f9fafb] p-3">
              {isOrganizationsLoading && (
                <p className="py-2 text-sm text-[#747d89]">
                  Tashkilotlar yuklanmoqda...
                </p>
              )}

              {!isOrganizationsLoading && organizations.length === 0 && (
                <p className="py-2 text-sm text-[#747d89]">
                  MoySklad tashkilotlari topilmadi.
                </p>
              )}

              {organizations.map((organization) => {
                const checked = field.value?.includes(organization.id);

                return (
                  <label
                    key={organization.id}
                    className="flex cursor-pointer items-center gap-2 py-2 text-sm text-[#30272a]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const current = field.value ?? [];

                        field.onChange(
                          checked
                            ? current.filter((id) => id !== organization.id)
                            : [...current, organization.id],
                        );
                      }}
                    />

                    <span>{organization.name}</span>
                  </label>
                );
              })}
            </div>
          )}
        />
      </div>

      {/* 3. Kompaniya brend rangi */}
      <div className="mt-4">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#41383a]">
          Brend rangi
        </label>

        <Controller
          name="brandColor"
          control={control}
          defaultValue="#e8622a"
          render={({ field }) => (
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              {/* Tayyor rang doirachalari */}

              {PRESET_COLORS.map((color) => {
                const isSelected =
                  field.value?.toLowerCase() === color.toLowerCase();
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => field.onChange(color)}
                    style={{ backgroundColor: color }}
                    className={`flex size-8 items-center justify-center rounded-full transition-transform active:scale-90 ${
                      isSelected
                        ? "scale-110 ring-2 ring-black/20 ring-offset-2"
                        : "hover:scale-105"
                    }`}
                  >
                    {isSelected && (
                      <Check className="size-4 text-white drop-shadow-sm" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-[#bbf7d0] bg-[#f0fdf4] px-4 text-sm font-semibold text-[#15803d] transition hover:border-[#4ade80] hover:bg-[#dcfce7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saqlanmoqda..." : submitLabel}
      </button>
    </form>
  );
}
