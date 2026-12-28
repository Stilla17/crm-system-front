export type SalesSummaryResponse = {
  period: {
    from: string;
    to: string;
    timezone: string;
  };
  summary: {
    grossSales: number;
    returns: number;
    netSales: number;
    salesDocumentCount: number;
    returnDocumentCount: number;
  };
  breakdown: {
    wholesale: {
      sales: number;
      returns: number;
      netSales: number;
      salesDocumentCount: number;
      returnDocumentCount: number;
    };
    retail: {
      sales: number;
      returns: number;
      netSales: number;
      salesDocumentCount: number;
      returnDocumentCount: number;
    };
  };
  currency: {
    code: string;
    precision: number;
  };
  source: "moysklad";
};

export type MoyskladBranch = {
  id: string;
  name: string;
  entityType: "retailStore" | "organization";
  hasProductDetails: boolean;
  organization: MoyskladOrganization;
  monthlyPlan: number;
  result: number;
  checkCount?: number;
  averageCheck?: number;
};

export type MoyskladOrganization = {
  id: string;
  name: string;
};

export type MoyskladSalesType = "all" | "shipment" | "retail";

export type BranchProductSort =
  | "stock_desc"
  | "stock_asc"
  | "name_asc"
  | "sales_desc"
  | "last_sold_asc";

export type BranchProductFilter = "all" | "stale" | "never_sold";

export type BranchProductAbcFilter = "all" | AbcGroupCode;

export type BranchProduct = {
  id: string;
  name: string;
  code?: string;
  article?: string;
  /** MoySklad "Жанр" maydoni (kiritilmagan bo'lsa null). */
  genre?: string | null;
  stock: number;
  available: number;
  inTransit: number;
  /** MoySklad себестоимость: bir dona tannarxi, so'mda (hali sync bo'lmagan bo'lsa null). */
  costPrice?: number | null;
  lastSoldAt: string | null;
  lastReceivedAt: string | null;
  soldQuantity30Days: number;
  soldQuantity90Days: number;
  /** Har bir tugagan kalendar oyda alohida sotilgan dona (salesMonths tartibida). */
  monthlySales: MonthlySale[];
  abcClass: AbcGroupCode;
};

export type MonthlySale = {
  /** YYYY-MM */
  month: string;
  quantity: number;
};

export type BranchProductsResponse = {
  branch: {
    id: string;
    name: string;
  };
  hasInventory?: boolean;
  /** Nashriyot firma (Yangi Asr Avlodi, Yoshlar matbuoti, Mitti Olam). */
  isPublisher?: boolean;
  /** Jadvaldagi oy ustunlari (YYYY-MM), eskisidan yangisiga. */
  salesMonths: string[];
  /** Janr filtri variantlari (alifbo tartibida). */
  genres?: string[];
  summary: {
    productCount: number;
    totalAvailable: number | null;
    noSales90DaysCount: number;
    totalRetailValue: number | null;
  };
  syncedAt: string | null;
  items: BranchProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type AbcGroupCode = "A" | "B" | "C";

export type BranchAbcGroup = {
  code: AbcGroupCode;
  title: string;
  description: string;
  targetFromPercent: number;
  targetToPercent: number;
  productCount: number;
  /** Davrdagi jami sotilgan dona. */
  soldQuantity: number;
  /** Guruh mahsulotlarining oylik o'rtacha sotuvi yig'indisi. */
  monthlySoldQuantity: number;
  turnover: number;
  /** Oylik o'rtacha sotuvdagi ulush (guruhlash shu asosda). */
  sharePercent: number;
};

export type BranchAbcAnalysisResponse = {
  branch: {
    id: string;
    name: string;
  };
  /** Hisob davri: tugagan oylar (YYYY-MM), jadval ustunlari bilan bir xil. */
  months: string[];
  calculationBasis: "monthly_average_quantity";
  totalSoldQuantity: number;
  /** Barcha mahsulotlarning oylik o'rtacha sotuvi yig'indisi. */
  totalMonthlySoldQuantity: number;
  /** Ma'lumot uchun: dona × joriy chakana narx. Guruhga ta'sir qilmaydi. */
  totalTurnover: number;
  productCount: number;
  groups: BranchAbcGroup[];
};

export type ProductBranchPerformance = {
  id: string;
  name: string;
  available: number;
  inTransit: number;
  soldQuantity30Days: number;
  soldQuantity90Days: number;
  dailyVelocity: number;
  syncedAt: string;
  rank: number;
  isCurrentBranch: boolean;
};

export type ProductBranchAnalysisResponse = {
  mode: "read_only";
  analyzedAt: string;
  product: {
    id: string;
    name: string;
    code?: string;
    article?: string;
  };
  currentBranch: ProductBranchPerformance;
  bestSellingBranch: ProductBranchPerformance | null;
  recommendation: {
    branch: ProductBranchPerformance;
    velocityRatio: number | null;
    reason: string;
  } | null;
  branchRanking: ProductBranchPerformance[];
  analyzedBranchCount: number;
  excludedBranches: {
    id: string;
    name: string;
    syncedAt: string | null;
    reason: string;
  }[];
};

export type AllBranchProduct = BranchProduct & {
  branch: {
    id: string;
    name: string;
    /** organization — do'koni yo'q firmaning o'zi (ombor qoldig'i yo'q). */
    entityType?: "retailStore" | "organization";
    /** Nashriyot firma: "Do'konga kelgan" ma'lumoti ko'rsatilmaydi. */
    isPublisher?: boolean;
  };
};

export type AllProductsResponse = {
  /** Jadvaldagi oy ustunlari (YYYY-MM), eskisidan yangisiga. */
  salesMonths: string[];
  /** Janr filtri variantlari (alifbo tartibida). */
  genres?: string[];
  summary: {
    branchCount: number;
    productCount: number;
    totalAvailable: number;
  };
  items: AllBranchProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

/** Bir kunlik savdo (branch-summary "Jami" bilan bir xil hisob). */
export type DailySalesItem = {
  /** YYYY-MM-DD */
  date: string;
  /** So'mda. */
  result: number;
  checkCount: number;
};
