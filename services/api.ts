import {
  Product,
  Sale,
  DashboardStats,
  CreateProductData,
  CreateSaleData,
} from "../types";

// Configuração da API base
// Para dispositivos móveis, use o IP da sua máquina ao invés de localhost
const API_BASE_URL = "https://stockly-taupe.vercel.app/api";
// Alternativas se o IP acima não funcionar:
// const API_BASE_URL = 'http://10.0.2.2:3000/api'; // Para emulador Android
// const API_BASE_URL = 'http://localhost:3000/api'; // Para desenvolvimento web

console.log("API Base URL:", API_BASE_URL);

// Função auxiliar para fazer requisições HTTP
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log("Fazendo requisição para:", url);

  const config: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    console.log("Status da resposta:", response.status);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("Dados da resposta:", data);
    return data;
  } catch (error) {
    console.error("API request failed:", error);
    throw error;
  }
};

export const api = {
  // Produtos
  async getProducts(): Promise<Product[]> {
    return apiRequest("/products");
  },

  async createProduct(data: CreateProductData): Promise<Product> {
    return apiRequest("/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateProduct(
    id: string,
    data: Partial<CreateProductData>
  ): Promise<Product> {
    return apiRequest(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteProduct(id: string): Promise<void> {
    await apiRequest(`/products/${id}`, {
      method: "DELETE",
    });
  },

  // Vendas
  async getSales(): Promise<Sale[]> {
    return apiRequest("/sales");
  },

  async createSale(data: CreateSaleData): Promise<Sale> {
    return apiRequest("/sales", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async deleteSale(id: string): Promise<void> {
    await apiRequest(`/sales/${id}`, {
      method: "DELETE",
    });
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    console.log("Fazendo requisição para /dashboard");
    // Adicionar timestamp para evitar cache
    const timestamp = new Date().getTime();
    const data = await apiRequest(`/dashboard?t=${timestamp}`);
    console.log("Resposta da API dashboard:", data);
    return data;
  },
};
