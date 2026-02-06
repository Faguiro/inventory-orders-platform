// services/api.ts
import axios from "axios";
import type { Produto, Pedido } from "../types";

// Configuração base da API Django
const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// ✅ INTERCEPTOR CORRIGIDO - NÃO envia token no login
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // ✅ Lista de rotas públicas (NÃO precisam de token)
    const publicRoutes = ['/auth/login/', '/auth/register/'];
    const isPublicRoute = publicRoutes.some(route => config.url?.includes(route));

    console.log("🔍 Request:", config.url, "| Token:", token ? "SIM" : "NÃO", "| Público:", isPublicRoute);

    // ✅ Só adiciona token se NÃO for rota pública
    if (token && !isPublicRoute) {
      config.headers.Authorization = `Token ${token}`;
      console.log("✅ Token adicionado ao header");
    } else if (isPublicRoute) {
      console.log("🔓 Rota pública - SEM token");
      delete config.headers.Authorization;
    } else {
      console.warn("⚠️ Token não encontrado");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ✅ Interceptor de resposta - trata erros globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Se receber 401 (não autorizado), limpa token inválido
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      // Só limpa token se NÃO for tentativa de login
      if (!url.includes('/auth/login/')) {
        console.error("❌ Token inválido - limpando localStorage");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        // Redireciona para login se não estiver nela
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Interface para autenticação
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  is_active: boolean;
  is_staff?: boolean;
  is_superuser?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

// Serviço de autenticação
export const authService = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    console.log("📤 [AUTH] Enviando login para:", username);
    
    const response = await api.post<AuthResponse>("/auth/login/", {
      username,
      password,
    });

    console.log("✅ [AUTH] Resposta recebida:", response.data);

    // Armazena o token no localStorage
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      console.log("✅ [AUTH] Token salvo:", response.data.token);
    }

    return response.data;
  },

  logout: async () => {
    try {
      // Chama endpoint de logout do backend (se existir)
      await api.post("/auth/logout/");
    } catch (error) {
      console.error("Erro ao fazer logout no backend:", error);
    } finally {
      // Sempre limpa localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      console.log("✅ [AUTH] Logout realizado");
    }
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("token");
  },

  getToken: (): string | null => {
    return localStorage.getItem("token");
  },
};

// Interface para resposta com paginação (Django REST Framework)
interface ApiResponse<T> {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: T[];
}

// ✅ Produtos - Alinhado com backend Django
export const produtoService = {
  getAll: () => api.get<ApiResponse<Produto>>("/produtos/"),
  
  getById: (id: number) => api.get<Produto>(`/produtos/${id}/`),
  
  create: (data: Omit<Produto, "id" | "criado_em" | "atualizado_em" | "usuario">) =>
    api.post<Produto>("/produtos/", data),
  
  update: (id: number, data: Partial<Produto>) =>
    api.put<Produto>(`/produtos/${id}/`, data),
  
  delete: (id: number) => api.delete(`/produtos/${id}/`),
};




// ✅ Pedidos - Alinhado com backend Django



export const pedidoService = {
  getAll: () => api.get<ApiResponse<Pedido>>("/pedidos/"),
  getById: (id: number) => api.get<Pedido>(`/pedidos/${id}/`),
  create: (data: { produto_id: number; quantidade: number; status?: string }) =>
    api.post<Pedido>("/pedidos/", data),
  updateStatus: (id: number, status: Pedido["status"]) =>
    api.patch<Pedido>(`/pedidos/${id}/`, { status }),
  baixar: (id: number) => api.post<Pedido>(`/pedidos/${id}/baixar/`),
  delete: (id: number) => api.delete(`/pedidos/${id}/`),
};



// Exportando tudo
export { api };
export default {
  auth: authService,
  produtos: produtoService,
  pedidos: pedidoService,
  api,
};