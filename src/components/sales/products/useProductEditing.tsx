"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useHasPermission } from "src/hooks/useHasPermission";
import { ArchiveProductModal } from "./ArchiveProductModal";
import { ProductFormModal } from "./ProductFormModal";

type EditableProduct = { id: string; name: string };

/**
 * Mahsulot jadvallari uchun CRUD: ruxsatga qarab tugmalar va oynalar.
 * `dialogs` sahifada bir marta chiziladi.
 */
export function useProductEditing() {
  const canCreate = useHasPermission("books.create");
  const canUpdate = useHasPermission("books.update");
  const canDelete = useHasPermission("books.delete");
  const [form, setForm] = useState<{ open: boolean; productId?: string }>({
    open: false,
  });
  const [archiveTarget, setArchiveTarget] = useState<EditableProduct | null>(
    null,
  );

  const createButton = canCreate ? (
    <button
      type="button"
      onClick={() => setForm({ open: true })}
      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#e8622a] px-3.5 text-sm font-semibold text-white hover:bg-[#cf5422]"
    >
      <Plus className="size-4" />
      Mahsulot qo‘shish
    </button>
  ) : null;

  return {
    createButton,
    onEdit: canUpdate
      ? (product: EditableProduct) =>
          setForm({ open: true, productId: product.id })
      : undefined,
    onArchive: canDelete
      ? (product: EditableProduct) =>
          setArchiveTarget({ id: product.id, name: product.name })
      : undefined,
    dialogs: (
      <>
        <ProductFormModal
          open={form.open}
          productId={form.productId}
          onOpenChange={(open) =>
            setForm((current) => ({ ...current, open }))
          }
        />
        <ArchiveProductModal
          product={archiveTarget}
          onClose={() => setArchiveTarget(null)}
        />
      </>
    ),
  };
}
