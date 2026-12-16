import api from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import {
  type ApiResponse,
  type ChangePasswordRequest,
  type LoginRequest,
  type LoginResponse,
  type User,
} from '@/lib/types';

export const authApi = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await api.post<ApiResponse<LoginResponse>>(API_ENDPOINTS.AUTH.LOGIN, {
      ...payload,
      client: 'pos',
    });
    return data.data;
  },
  async me(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>(API_ENDPOINTS.AUTH.ME);
    return data.data;
  },
  async logout(): Promise<void> {
    await api.post(API_ENDPOINTS.AUTH.LOGOUT);
  },
  async changePassword(payload: ChangePasswordRequest): Promise<string> {
    const { data } = await api.post<ApiResponse<{ message: string }>>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      payload,
    );
    return data.data.message;
  },
};
