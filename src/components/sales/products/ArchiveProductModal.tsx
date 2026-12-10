"use client";

import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import CustomModal from "src/components/header/CustomModal";
import { useArchiveProduct } from "src/hooks/products/useProductEditor";
import { getErrorMessage } from "src/lib/error";

type ArchiveProductModalProps = {
  product: { id: string; name: string } | null;
  onClose: () => void;
};

/** "O'chirish" — MoySklad'da arxivlash: savdo tarixi va hujjatlar saqlanadi. */
export function ArchiveProductModal({
  product,
  onClose,
}: ArchiveProductModalProps) {
  const archiveMutation = useArchiveProduct();

  const handleArchive = () => {
    if (!product) return;
    archiveMutation.mutate(product.id, {
      onSuccess: () => {
        toast.success("Mahsulot MoySklad’da arxivlandi");
        onClose();
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  return (
    <CustomModal
      open={Boolean(product)}
      onOpenChange={(open) => {
        if (!open && !archiveMutation.isPending) onClose();
      }}
      widthClassName="max-w-md"
      title="Mahsulotni o‘chirish"
      description="Mahsulot MoySklad’da arxivga o‘tkaziladi va barcha ro‘yxatlardan yo‘qoladi. Savdo tarixi saqlanadi, kerak bo‘lsa MoySklad’da arxivdan qaytarish mumkin."
    >
      <p className="mt-4 rounded-[10px] bg-[#fafbfc] px-3 py-2.5 text-sm font-medium text-[#2a2e34]">
        {product?.name}
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={archiveMutation.isPending}
          className="h-10 rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4b5360] hover:bg-[#f4f5f7] disabled:opacity-60"
        >
          Bekor qilish
        </button>
        <button
          type="button"
          onClick={handleArchive}
          disabled={archiveMutation.isPending}
          className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {archiveMutation.isPending && (
            <LoaderCircle className="size-4 animate-spin" />
          )}
          O‘chirish (arxivlash)
        </button>
      </div>
    </CustomModal>
  );
}
