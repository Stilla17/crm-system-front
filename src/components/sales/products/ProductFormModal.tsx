"use client";

import { ImageOff, ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { toast } from "sonner";
import CustomModal from "src/components/header/CustomModal";
import { SearchableSelect } from "src/components/others/SearchableSelect";
import { useHasPermission } from "src/hooks/useHasPermission";
import {
  useCreateGenre,
  useCreateProduct,
  useProductDetails,
  useProductFormOptions,
  useRemoveProductImage,
  useUpdateProduct,
  useUploadProductImage,
} from "src/hooks/products/useProductEditor";
import { getErrorMessage } from "src/lib/error";
import { getProductImageUrl } from "src/service/product.service";
import type {
  ProductDetails,
  ProductFormPayload,
} from "src/types/product-editor.type";

type FormValues = {
  name: string;
  barcode: string;
  /** Faqat raqamlar (so'm). */
  retailPrice: string;
  genreId: string;
  folderId: string;
};

const toFormValues = (product?: ProductDetails): FormValues => ({
  name: product?.name ?? "",
  barcode: product?.barcode ?? "",
  retailPrice:
    product?.retailPrice === null || product?.retailPrice === undefined
      ? ""
      : String(Math.round(product.retailPrice)),
  genreId: product?.genreId ?? "",
  folderId: product?.folderId ?? "",
});

/** Formadagi qiymat -> API qiymati (bo'sh — null, ya'ni tozalash). */
const toPayload = (values: FormValues): Required<ProductFormPayload> => ({
  name: values.name.trim(),
  barcode: values.barcode.trim() || null,
  retailPrice: values.retailPrice ? Number(values.retailPrice) : null,
  genreId: values.genreId || null,
  folderId: values.folderId || null,
});

const priceFormatter = new Intl.NumberFormat("ru-RU");

/** EAN-13 nazorat raqami (ISBN-13 ham EAN-13). */
const isValidEan13 = (code: string) => {
  if (!/^\d{13}$/.test(code)) return false;
  const digits = [...code].map(Number);
  const sum = digits
    .slice(0, 12)
    .reduce((total, digit, index) => total + digit * (index % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === digits[12];
};

const IMAGE_TYPES = ["image/jpeg", "image/png"];
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

const inputClassName =
  "h-10 w-full rounded-[10px] border border-[#d9dee7] bg-white px-3 text-sm text-[#2a2e34] outline-none transition focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10";

type ProductFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Berilsa — tahrirlash (MoySklad'dagi joriy holat yuklanadi). */
  productId?: string;
};

export function ProductFormModal({
  open,
  onOpenChange,
  productId,
}: ProductFormModalProps) {
  return (
    <CustomModal
      open={open}
      onOpenChange={onOpenChange}
      widthClassName="max-w-xl"
      title={productId ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}
      description={
        productId
          ? "O‘zgarishlar MoySklad’dagi mahsulotga ham yoziladi."
          : "Mahsulot MoySklad’da yaratiladi. Qoldiq kirim hujjati orqali qo‘shiladi."
      }
    >
      {open && (
        <ProductFormLoader
          productId={productId}
          onDone={() => onOpenChange(false)}
        />
      )}
    </CustomModal>
  );
}

/** Tahrirlashda avval MoySklad'dagi joriy qiymatlarni yuklaydi. */
function ProductFormLoader({
  productId,
  onDone,
}: {
  productId?: string;
  onDone: () => void;
}) {
  const detailsQuery = useProductDetails(productId);

  if (productId && detailsQuery.isLoading) {
    return (
      <div className="flex min-h-48 items-center justify-center text-sm text-[#747d89]">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        MoySklad’dan yuklanmoqda...
      </div>
    );
  }

  if (productId && (detailsQuery.isError || !detailsQuery.data)) {
    return (
      <p className="mt-5 rounded-[10px] bg-red-50 p-4 text-sm text-red-700">
        {getErrorMessage(detailsQuery.error)}
      </p>
    );
  }

  return (
    // key: har ochilganda forma joriy qiymatlar bilan qayta boshlanadi.
    <ProductForm
      key={productId ?? "new"}
      product={detailsQuery.data}
      imageVersion={detailsQuery.dataUpdatedAt}
      onDone={onDone}
    />
  );
}

function ProductForm({
  product,
  imageVersion,
  onDone,
}: {
  product?: ProductDetails;
  /** Rasm almashtirilgach brauzer eski rasmni ko'rsatmasin. */
  imageVersion: number;
  onDone: () => void;
}) {
  const [values, setValues] = useState(() => toFormValues(product));
  /** Yangi tanlangan rasm (saqlashda yuklanadi). */
  const [imageFile, setImageFile] = useState<File | null>(null);
  /** Mavjud rasmni o'chirish belgilandi. */
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const optionsQuery = useProductFormOptions();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const uploadImageMutation = useUploadProductImage();
  const removeImageMutation = useRemoveProductImage();
  const createGenreMutation = useCreateGenre();
  const canCreateGenre = useHasPermission("books.create");

  /** Janr MoySklad'dagi "Жанр" ma'lumotnomasiga yoziladi va darhol tanlanadi. */
  const handleCreateGenre = async (name: string) => {
    try {
      const genre = await createGenreMutation.mutateAsync(name);
      toast.success(`«${genre.name}» janri MoySklad’ga qo‘shildi`);
      return genre.id;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const filePreviewUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile],
  );
  useEffect(
    () => () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    },
    [filePreviewUrl],
  );
  const imagePreviewUrl =
    filePreviewUrl ??
    (product?.hasImage && !isImageRemoved
      ? getProductImageUrl(product.id, imageVersion)
      : null);

  const genreOptions = (optionsQuery.data?.genres ?? []).map((genre) => ({
    value: genre.id,
    label: genre.name,
  }));
  const folderOptions = (optionsQuery.data?.folders ?? []).map((folder) => ({
    value: folder.id,
    label: folder.name,
  }));
  // Ro'yxat yuklanmaguncha ham joriy qiymat ko'rinib tursin.
  if (product?.genreId && product.genreName && !genreOptions.some((o) => o.value === product.genreId)) {
    genreOptions.push({ value: product.genreId, label: product.genreName });
  }
  if (product?.folderId && product.folderName && !folderOptions.some((o) => o.value === product.folderId)) {
    folderOptions.push({ value: product.folderId, label: product.folderName });
  }

  const setField = (field: keyof FormValues) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Bir xil faylni qayta tanlash ham onChange chaqirsin.
    event.target.value = "";
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      toast.error("Faqat JPG yoki PNG rasm yuklash mumkin");
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      toast.error("Rasm hajmi 5 MB dan oshmasligi kerak");
      return;
    }
    setImageFile(file);
  };

  const handleImageRemove = () => {
    setImageFile(null);
    setIsImageRemoved(true);
  };

  /** Mahsulot saqlangach rasm alohida yuklanadi/o'chiriladi. */
  const saveImage = async (id: string) => {
    if (imageFile) {
      await uploadImageMutation.mutateAsync({ id, file: imageFile });
    } else if (isImageRemoved && product?.hasImage) {
      await removeImageMutation.mutateAsync(id);
    }
  };
  const hasImageChange =
    Boolean(imageFile) || (isImageRemoved && Boolean(product?.hasImage));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = toPayload(values);

    if (!payload.name) {
      toast.error("Mahsulot nomini kiriting");
      return;
    }
    if (payload.barcode && !isValidEan13(payload.barcode)) {
      toast.error(
        "Shtrix-kod (ISBN) 13 ta raqam bo‘lishi va nazorat raqami to‘g‘ri bo‘lishi kerak",
      );
      return;
    }

    let savedId: string;
    setIsSaving(true);
    try {
      if (product) {
        // Faqat o'zgargan maydonlar yuboriladi.
        const initial = toPayload(toFormValues(product));
        const changed = Object.fromEntries(
          Object.entries(payload).filter(
            ([key, value]) => value !== initial[key as keyof ProductFormPayload],
          ),
        ) as ProductFormPayload;

        if (Object.keys(changed).length === 0 && !hasImageChange) {
          onDone();
          return;
        }
        if (Object.keys(changed).length > 0) {
          await updateMutation.mutateAsync({ id: product.id, values: changed });
        }
        savedId = product.id;
      } else {
        // Yangi mahsulotda bo'sh maydonlar yuborilmaydi.
        const createPayload = Object.fromEntries(
          Object.entries(payload).filter(([, value]) => value !== null),
        ) as ProductFormPayload;
        savedId = (await createMutation.mutateAsync(createPayload)).id;
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setIsSaving(false);
      return;
    }

    try {
      await saveImage(savedId);
      toast.success(
        product
          ? "Mahsulot MoySklad’da yangilandi"
          : "Mahsulot MoySklad’da yaratildi",
      );
    } catch (error) {
      // Mahsulot saqlangan: forma yopiladi, aks holda qayta yaratilardi.
      toast.error(
        `Mahsulot saqlandi, lekin rasm saqlanmadi: ${getErrorMessage(error)}`,
      );
    } finally {
      setIsSaving(false);
    }
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
      <ImageField
        previewUrl={imagePreviewUrl}
        disabled={isSaving}
        onChange={handleImageChange}
        onRemove={handleImageRemove}
      />

      <Field label="Mahsulot nomi" required>
        <input
          value={values.name}
          onChange={(event) => setField("name")(event.target.value)}
          placeholder="Masalan: Имом Шофеъий девони"
          maxLength={255}
          autoFocus
          required
          className={inputClassName}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Shtrix-kod (ISBN)" hint="13 ta raqam, masalan 9789943...">
          <input
            value={values.barcode}
            onChange={(event) =>
              setField("barcode")(event.target.value.replace(/\D/g, "").slice(0, 13))
            }
            inputMode="numeric"
            placeholder="9789943000000"
            className={`${inputClassName} tabular-nums`}
          />
        </Field>

        <Field label="Chakana narx (so‘m)">
          <input
            value={
              values.retailPrice
                ? priceFormatter.format(Number(values.retailPrice))
                : ""
            }
            onChange={(event) =>
              setField("retailPrice")(
                event.target.value.replace(/\D/g, "").slice(0, 10),
              )
            }
            inputMode="numeric"
            placeholder="0"
            className={`${inputClassName} tabular-nums`}
          />
        </Field>

        <Field label="Janr">
          <SearchableSelect
            value={values.genreId}
            onChange={setField("genreId")}
            options={genreOptions}
            placeholder={optionsQuery.isLoading ? "Yuklanmoqda..." : "Janrni tanlang"}
            searchPlaceholder="Janrni qidirish yoki yangisini yozish..."
            clearable
            onCreate={canCreateGenre ? handleCreateGenre : undefined}
            createLabel={(name) => `«${name}» janrini qo‘shish`}
          />
        </Field>

        <Field label="Guruh">
          <SearchableSelect
            value={values.folderId}
            onChange={setField("folderId")}
            options={folderOptions}
            placeholder={optionsQuery.isLoading ? "Yuklanmoqda..." : "Guruhni tanlang"}
            searchPlaceholder="Guruhni qidirish..."
            clearable
          />
        </Field>
      </div>

      {optionsQuery.isError && (
        <p className="text-xs text-red-600">
          Janr va guruhlarni MoySklad’dan olib bo‘lmadi:{" "}
          {getErrorMessage(optionsQuery.error)}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onDone}
          disabled={isSaving}
          className="h-10 rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4b5360] hover:bg-[#f4f5f7] disabled:opacity-60"
        >
          Bekor qilish
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#e8622a] px-4 text-sm font-semibold text-white hover:bg-[#cf5422] disabled:opacity-60"
        >
          {isSaving && <LoaderCircle className="size-4 animate-spin" />}
          {product ? "Saqlash" : "Yaratish"}
        </button>
      </div>
    </form>
  );
}

/** Rasm ko'rinishi, tanlash va o'chirish (saqlashda MoySklad'ga yoziladi). */
function ImageField({
  previewUrl,
  disabled,
  onChange,
  onRemove,
}: {
  previewUrl: string | null;
  disabled: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  /** Server rasmni bera olmasa (masalan, o'chirilgan) — bo'sh holat. */
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const visibleUrl = previewUrl && previewUrl !== failedUrl ? previewUrl : null;

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-label="Rasm tanlash"
        className="flex h-28 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-dashed border-[#d9dee7] bg-[#f7f8fa] text-[#8b94a2] transition hover:border-[#e8622a] hover:text-[#e8622a] disabled:opacity-60"
      >
        {visibleUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob: va autentifikatsiyali backend rasmi
          <img
            src={visibleUrl}
            alt="Mahsulot rasmi"
            onError={() => setFailedUrl(visibleUrl)}
            className="size-full object-cover"
          />
        ) : (
          <ImageOff className="size-6" />
        )}
      </button>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-[#4b5360]">
          Mahsulot rasmi
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d9dee7] px-3 text-sm font-medium text-[#4b5360] hover:bg-[#f4f5f7] disabled:opacity-60"
          >
            <ImagePlus className="size-4" />
            {visibleUrl ? "Almashtirish" : "Rasm yuklash"}
          </button>
          {visibleUrl && (
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              <Trash2 className="size-4" />
              O‘chirish
            </button>
          )}
        </div>
        <span className="block text-[11px] text-[#8b94a2]">
          JPG yoki PNG, 5 MB gacha. MoySklad’dagi rasm o‘rniga qo‘yiladi.
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        onChange={onChange}
        className="hidden"
      />
    </div>
  );
}

function Field({
  label,
  required = false,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-[#4b5360]">
        {label}
        {required && <span className="text-[#e8622a]"> *</span>}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-[#8b94a2]">{hint}</span>}
    </label>
  );
}
