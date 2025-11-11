/**
 * 指标管理 API
 */

import { createSuccessResponse, mockDelay } from './client';
import {
  ApiResponse,
  Indicator,
  CreateIndicatorRequest,
  UpdateIndicatorRequest,
} from './types';
import { mockIndicators } from './mock/data';

// Mock数据存储
let indicatorsData = [...mockIndicators];

/**
 * 获取指标列表
 */
export const getIndicators = async (
  params?: { search?: string; type?: string }
): Promise<ApiResponse<Indicator[]>> => {
  await mockDelay();
  
  let filtered = [...indicatorsData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(i => 
      i.name.toLowerCase().includes(search) ||
      i.code.toLowerCase().includes(search)
    );
  }
  
  // 类型过滤
  if (params?.type && params.type !== 'all') {
    filtered = filtered.filter(i => i.type === params.type);
  }
  
  return createSuccessResponse(filtered);
};

/**
 * 获取单个指标详情
 */
export const getIndicator = async (id: string): Promise<ApiResponse<Indicator>> => {
  await mockDelay();
  
  const indicator = indicatorsData.find(i => i.id === id);
  
  if (!indicator) {
    return {
      code: 404,
      message: '指标不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(indicator);
};

/**
 * 创建指标
 */
export const createIndicator = async (
  data: CreateIndicatorRequest
): Promise<ApiResponse<Indicator>> => {
  await mockDelay();
  
  // 验证代码是否重复
  if (indicatorsData.some(i => i.code === data.code)) {
    return {
      code: 400,
      message: '指标代码已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 验证名称是否重复
  if (indicatorsData.some(i => i.name === data.name)) {
    return {
      code: 400,
      message: '指标名称已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newIndicator: Indicator = {
    id: `i${Date.now()}`,
    ...data,
    createdAt: new Date().toISOString().split('T')[0],
  };
  
  indicatorsData.unshift(newIndicator);
  
  return createSuccessResponse(newIndicator, '指标添加成功');
};

/**
 * 更新指标
 */
export const updateIndicator = async (
  data: UpdateIndicatorRequest
): Promise<ApiResponse<Indicator>> => {
  await mockDelay();
  
  const index = indicatorsData.findIndex(i => i.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '指标不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 验证代码是否重复（排除自己）
  if (data.code && indicatorsData.some(i => i.code === data.code && i.id !== data.id)) {
    return {
      code: 400,
      message: '指标代码已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 验证名称是否重复（排除自己）
  if (data.name && indicatorsData.some(i => i.name === data.name && i.id !== data.id)) {
    return {
      code: 400,
      message: '指标名称已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  indicatorsData[index] = {
    ...indicatorsData[index],
    ...data,
  };
  
  return createSuccessResponse(indicatorsData[index], '指标更新成功');
};

/**
 * 删除指标
 */
export const deleteIndicator = async (id: string): Promise<ApiResponse<null>> => {
  await mockDelay();
  
  const index = indicatorsData.findIndex(i => i.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '指标不存在',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  // 检查是否被使用
  const isUsed = false;
  
  if (isUsed) {
    return {
      code: 400,
      message: '指标正在使用中，无法删除',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  indicatorsData.splice(index, 1);
  
  return createSuccessResponse(null, '指标已删除');
};

/**
 * 批量导入指标
 */
export const importIndicators = async (
  indicators: CreateIndicatorRequest[]
): Promise<ApiResponse<{ success: number; failed: number }>> => {
  await mockDelay(1000);
  
  let success = 0;
  let failed = 0;
  
  for (const indicator of indicators) {
    // 验证代码和名称是否重复
    if (
      indicatorsData.some(i => i.code === indicator.code) ||
      indicatorsData.some(i => i.name === indicator.name)
    ) {
      failed++;
      continue;
    }
    
    const newIndicator: Indicator = {
      id: `i${Date.now()}-${success}`,
      ...indicator,
      createdAt: new Date().toISOString().split('T')[0],
    };
    
    indicatorsData.unshift(newIndicator);
    success++;
  }
  
  return createSuccessResponse(
    { success, failed },
    `成功导入${success}个指标，失败${failed}个`
  );
};

// 重置Mock数据（用于测试）
export const resetIndicatorsMockData = () => {
  indicatorsData = [...mockIndicators];
};
