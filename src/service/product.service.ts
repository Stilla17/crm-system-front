import { api } from "src/lib/api";
import type {
  ProductDetails,
  ProductFormOption,
  ProductFormOptions,
  ProductFormPayload,
} from "src/types/product-editor.type";

/** Har bir amal MoySklad'ga yoziladi (o'chirish — arxivlash). */
export const getProductFormOptions = async (): Promise<ProductFormOptions> => {
  const { data } = await api.get<ProductFormOptions>("/products/form-options");
  return data;
};

export const getProduct = async (id: string): Promise<ProductDetails> => {
  const { data } = await api.get<ProductDetails>(
    `/products/${encodeURIComponent(id)}`,
  );
  return data;
};

export const createProduct = async (
  values: ProductFormPayload,
): Promise<ProductDetails> => {
  const { data } = await api.post<ProductDetails>("/products", values);
  return data;
};

export const updateProduct = async ({
  id,
  values,
}: {
  id: string;
  values: ProductFormPayload;
}): Promise<ProductDetails> => {
  const { data } = await api.patch<ProductDetails>(
    `/products/${encodeURIComponent(id)}`,
    values,
  );
  return data;
};

export const archiveProduct = async (id: string) => {
  const { data } = await api.delete<{ success: true }>(
    `/products/${encodeURIComponent(id)}`,
  );
  return data;
};

/** Mahsulot rasmi (forma ko'rinishi uchun; v — brauzer keshini chetlash). */
export const getProductImageUrl = (id: string, version?: number) =>
  `${api.defaults.baseURL ?? "/api/backend"}/products/${encodeURIComponent(id)}/image${
    version ? `?v=${version}` : ""
  }`;

/** Yuklangan rasm MoySklad'dagi mavjud rasm(lar) o'rnini egallaydi. */
export const uploadProductImage = async ({
  id,
  file,
}: {
  id: string;
  file: File;
}) => {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await api.post<{ success: true }>(
    `/products/${encodeURIComponent(id)}/image`,
    formData,
    // Standart JSON sarlavhasi FormData'ni JSON'ga aylantirib yubormasin.
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return data;
};

export const removeProductImage = async (id: string) => {
  const { data } = await api.delete<{ success: true }>(
    `/products/${encodeURIComponent(id)}/image`,
  );
  return data;
};

/** Janr MoySklad'dagi "Жанр" ma'lumotnomasiga qo'shiladi (bor bo'lsa o'shasi qaytadi). */
export const createGenre = async (name: string): Promise<ProductFormOption> => {
  const { data } = await api.post<ProductFormOption>("/products/genres", {
    name,
  });
  return data;
};
