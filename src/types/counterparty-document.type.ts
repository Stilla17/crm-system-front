export type CounterpartyDocumentType =
  "demand" | "salesreturn" | "paymentin" | "cashin";

export type CounterpartyDocument = {
  id: string;
  type: CounterpartyDocumentType;
  /** Hujjat raqami. */
  number: string;
  /** MoySklad vaqti: "YYYY-MM-DD HH:mm:ss.SSS". */
  moment: string;
  organization?: string;
  /** So'm. */
  sum: number;
  currency?: string;
  /** Faqat otgruzka: to'langan summa. */
  payedSum?: number;
  status?: { name: string; color?: string };
  /** Проведен. */
  applicable: boolean;
};

export type CounterpartyDocumentLink = {
  id: string;
  type: CounterpartyDocumentType;
  number: string;
  moment: string;
  sum: number;
  /** To'lov shu hujjatga bog'lagan summa. */
  linkedSum?: number;
};

export type CounterpartyDocumentPosition = {
  id: string;
  productId?: string;
  name: string;
  code?: string;
  article?: string;
  quantity: number;
  price: number;
  /** Foiz. */
  discount: number;
  sum: number;
};

export type CounterpartyDocumentDetail = CounterpartyDocument & {
  description?: string;
  store?: string;
  vatSum?: number;
  paymentPurpose?: string;
  positions: CounterpartyDocumentPosition[];
  /** Otgruzka → to'lovlar; to'lov → yopilgan otgruzkalar. */
  linked: CounterpartyDocumentLink[];
};

export type CounterpartyDocumentsResponse = {
  items: CounterpartyDocument[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CounterpartyDocumentsParams = {
  type?: CounterpartyDocumentType;
  page?: number;
  limit?: number;
};
