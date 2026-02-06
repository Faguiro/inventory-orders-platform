// types.ts - Alinhado com backend Django

// ✅ Interface para Usuário (do Django)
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

// ✅ Interface para Produto (alinhado com models.py do Django)
export interface Produto {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  quantidade: number;
  usuario?: number; // ID do usuário dono
  criado_em: string; // Django usa snake_case
  atualizado_em: string;
}

// ✅ Interface para Pedido (alinhado com models.py do Django)
export interface Pedido {
  id: number;
  usuario: number; // ID do usuário
  produto: ProdutoSimplificado | number; // Pode vir como objeto ou ID
  produto_id?: number; // Para criação
  quantidade: number;
  status: 'pendente' | 'processando' | 'enviado' | 'entregue' | 'cancelado';
  data_pedido: string;
}

// ✅ Produto simplificado (quando vem dentro de Pedido)
export interface ProdutoSimplificado {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  quantidade: number;
}

// ✅ Interface para criação de Produto (sem id, timestamps e usuario)
export interface ProdutoCreate {
  nome: string;
  descricao?: string;
  preco: number;
  quantidade: number;
}

// ✅ Interface para atualização de Produto (campos opcionais)
export interface ProdutoUpdate {
  nome?: string;
  descricao?: string;
  preco?: number;
  quantidade?: number;
}

// ✅ Interface para criação de Pedido
export interface PedidoCreate {
  produto_id: number; // Django espera produto_id
  quantidade: number;
  status?: 'pendente' | 'processando' | 'enviado' | 'entregue' | 'cancelado';
}

// ✅ Interface para atualização de Pedido
export interface PedidoUpdate {
  quantidade?: number;
  status?: 'pendente' | 'processando' | 'enviado' | 'entregue' | 'cancelado';
}

// ✅ Interface para resposta de API com paginação (Django REST Framework)
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ✅ Resposta de autenticação
export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

// ✅ Credenciais de login
export interface LoginCredentials {
  username: string;
  password: string;
}

// ✅ Status de pedido (para select/dropdown)
export const PEDIDO_STATUS = [
  { value: 'pendente', label: 'Pendente', color: 'yellow' },
  { value: 'processando', label: 'Processando', color: 'blue' },
  { value: 'enviado', label: 'Enviado', color: 'purple' },
  { value: 'entregue', label: 'Entregue', color: 'green' },
  { value: 'cancelado', label: 'Cancelado', color: 'red' },
] as const;

// ✅ Helper para formatar preço
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
};

// ✅ Helper para formatar data
export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ✅ Helper para obter cor do status
export const getStatusColor = (status: Pedido['status']): string => {
  const statusObj = PEDIDO_STATUS.find(s => s.value === status);
  return statusObj?.color || 'gray';
};