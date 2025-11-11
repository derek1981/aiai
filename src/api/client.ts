/**
 * API 客户端配置
 * 统一的HTTP请求封装
 */

import { ApiResponse } from './types';

// API基础URL配置
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

// 是否使用Mock数据
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true' || true;

/**
 * HTTP客户端类
 */
class ApiClient {
  private baseURL: string;
  private useMock: boolean;

  constructor(baseURL: string, useMock: boolean) {
    this.baseURL = baseURL;
    this.useMock = useMock;
  }

  /**
   * 通用请求方法
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.getToken()}`,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  /**
   * GET请求
   */
  async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<T>(`${endpoint}${queryString}`, {
      method: 'GET',
    });
  }

  /**
   * POST请求
   */
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT请求
   */
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE请求
   */
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }

  /**
   * 文件上传
   */
  async upload<T>(endpoint: string, file: File): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.getToken()}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('File upload failed:', error);
      throw error;
    }
  }

  /**
   * 获取Token
   */
  private getToken(): string {
    // 从localStorage或其他存储中获取token
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken') || '';
    }
    return '';
  }

  /**
   * 设置Token
   */
  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
    }
  }

  /**
   * 清除Token
   */
  clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
    }
  }
}

// 创建API客户端实例
export const apiClient = new ApiClient(API_BASE_URL, USE_MOCK);

/**
 * Mock数据延迟函数
 */
export const mockDelay = (ms: number = 500): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 创建成功响应
 */
export const createSuccessResponse = <T>(data: T, message = 'Success'): ApiResponse<T> => {
  return {
    code: 200,
    message,
    data,
    timestamp: Date.now(),
  };
};

/**
 * 创建错误响应
 */
export const createErrorResponse = (message: string, code = 500): ApiResponse<null> => {
  return {
    code,
    message,
    data: null,
    timestamp: Date.now(),
  };
};

/**
 * 分页辅助函数
 */
export const paginate = <T>(
  data: T[],
  page: number,
  pageSize: number
): { list: T[]; total: number; page: number; pageSize: number } => {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    list: data.slice(start, end),
    total: data.length,
    page,
    pageSize,
  };
};

export default apiClient;
