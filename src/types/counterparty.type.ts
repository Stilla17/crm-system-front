export type CounterpartyCompanyType = "legal" | "entrepreneur" | "individual";

export type Counterparty = {
  /** MoySklad kontragent ID si. */
  id: string;
  name: string;
  companyType?: CounterpartyCompanyType;
  legalTitle?: string;
  phone?: string;
  email?: string;
  inn?: string;
  actualAddress?: string;
  legalAddress?: string;
  description?: string;
  tags: string[];
  archived: boolean;
  /** Владелец-отдел. */
  groupId?: string;
  groupName?: string;
  /** Средний чек (so'm). */
  averageReceipt: number;
  /** Баланс (so'm). Manfiy — mijoz qarzdor, musbat — avans. */
  balance: number;
  /** Количество продаж. */
  salesCount: number;
  /** Сумма продаж (so'm). */
  salesSum: number;
  lastSaleDate?: string;
  /** Oxirgi kiruvchi to'lov (bank yoki kassa), "YYYY-MM-DD HH:mm:ss.SSS". */
  lastPaymentDate?: string;
  /** Oxirgi 3 oydagi to'lovlar soni. */
  recentPaymentsCount: number;
  /** Oxirgi 3 oydagi to'lovlar summasi (so'm). */
  recentPaymentsSum: number;
  /** Создан (MoySklad, "YYYY-MM-DD HH:mm:ss.SSS"). */
  created?: string;
  moyskladUpdated?: string;
  lastSyncedAt?: string;
};

export type CounterpartyFormValues = {
  name: string;
  companyType: CounterpartyCompanyType;
  /** Владелец-отдел; yangi mijozda bo‘sh — "Менежер и касса". */
  groupId: string;
  legalTitle: string;
  phone: string;
  inn: string;
  actualAddress: string;
  legalAddress: string;
  description: string;
};

export type CounterpartiesResponse = {
  items: Counterparty[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/** MoySklad otdeli (Владелец-отдел). */
export type CounterpartyGroup = {
  id: string;
  name: string;
};

/** Necha marta ishlangan (sotuvlar soni). */
export type SalesFrequency = "1" | "2" | "3+";

export type CounterpartiesParams = {
  search?: string;
  groupId?: string;
  salesFrequency?: SalesFrequency;
  page?: number;
  limit?: number;
};

export type CounterpartiesSyncResult = {
  success: boolean;
  totalSynced: number;
  /** O'rtacha chek, qarz va sotuvi 0 bo'lgani uchun olib kelinmaganlar. */
  skippedEmptyCount: number;
  removedCount: number;
  syncedAt: string;
};
