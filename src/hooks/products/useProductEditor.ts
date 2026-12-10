import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProductFormOptions } from "src/types/product-editor.type";
import {
  archiveProduct,
  createGenre,
  createProduct,
  getProduct,
  getProductFormOptions,
  removeProductImage,
  updateProduct,
  uploadProductImage,
} from "src/service/product.service";

const PRODUCT_EDITOR_KEY = ["product-editor"] as const;

/** Janrlar va guruhlar kam o'zgaradi — 10 daqiqa yangi hisoblanadi. */
export const useProductFormOptions = (enabled = true) =>
  useQuery({
    queryKey: [...PRODUCT_EDITOR_KEY, "options"],
    queryFn: getProductFormOptions,
    staleTime: 10 * 60 * 1000,
    enabled,
  });

/** Tahrirlash formasi uchun MoySklad'dagi joriy holat (har ochilganda yangi). */
export const useProductDetails = (id: string | undefined) =>
  useQuery({
    queryKey: [...PRODUCT_EDITOR_KEY, "detail", id],
    queryFn: () => getProduct(id!),
    enabled: Boolean(id),
    staleTime: 0,
  });

/** Muvaffaqiyatdan so'ng mahsulot jadvallari, ABC va sklad qayta yuklanadi. */
const useProductMutation = <TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["moysklad"] }),
        queryClient.invalidateQueries({ queryKey: PRODUCT_EDITOR_KEY }),
      ]),
  });
};

export const useCreateProduct = () => useProductMutation(createProduct);
export const useUpdateProduct = () => useProductMutation(updateProduct);
export const useArchiveProduct = () => useProductMutation(archiveProduct);
export const useUploadProductImage = () =>
  useProductMutation(uploadProductImage);
export const useRemoveProductImage = () =>
  useProductMutation(removeProductImage);

/** Yangi janr darhol forma ro'yxatiga qo'shiladi (qayta yuklamasdan). */
export const useCreateGenre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGenre,
    onSuccess: (genre) =>
      queryClient.setQueryData<ProductFormOptions>(
        [...PRODUCT_EDITOR_KEY, "options"],
        (current) =>
          current && !current.genres.some((item) => item.id === genre.id)
            ? {
                ...current,
                genres: [...current.genres, genre].sort((left, right) =>
                  left.name.localeCompare(right.name, "uz"),
                ),
              }
            : current,
      ),
  });
};
