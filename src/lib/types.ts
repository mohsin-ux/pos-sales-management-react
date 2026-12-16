import type { InternalAxiosRequestConfig } from 'axios';

export interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export interface ApiError {
  status?: number;
  message: string | string[];
  errors?: Record<string, string[]>;
}

export interface ApiErrorResponse {
  message?: string | string[];
  errors?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type RoleName = 'ADMIN' | 'INVENTORY_MANAGER' | 'SALESMAN';

export interface Role {
  id: string;
  name: RoleName;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  roleId: string | null;
  role: Role | null;
  storeId: string | null;
  isSuperAdmin: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  sku: string;
  salePrice: string;
  stockQuantity: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  salePrice: string;
  stockQuantity: number;
}

export type UpdateProductRequest = Partial<CreateProductRequest>;

export interface SelectedProduct {
  product: Product;
  quantity: number;
}

export interface SaleItem {
  productId: string;
  quantity: number;
}

export interface CreateSaleRequest {
  items: SaleItem[];
}
