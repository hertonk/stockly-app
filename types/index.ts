export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  saleProducts: SaleProduct[];
}

export interface SaleProduct {
  id: string;
  saleId: string;
  productId: string;
  unitPrice: number;
  quantity: number;
  createdAt: string;
  product?: Product;
}

export interface DashboardStats {
  totalRevenue: number;
  todayRevenue: number;
  totalSales: number;
  totalInStock: number;
  totalProducts: number;
  last14DaysRevenue: Array<{
    date: string;
    revenue: number;
  }>;
  mostSoldProducts: Array<{
    productId: string;
    productName: string;
    totalQuantity: number;
    totalRevenue: number;
  }>;
}

export interface CreateProductData {
  name: string;
  price: number;
  stock: number;
}

export interface CreateSaleData {
  date: string;
  products: Array<{
    productId: string;
    unitPrice: number;
    quantity: number;
  }>;
}
