/**
 * 任务类型管理 API
 */

import { createSuccessResponse, mockDelay } from './client';
import {
  ApiResponse,
  TaskType,
  CreateTaskTypeRequest,
  UpdateTaskTypeRequest,
} from './types';
import { mockTaskTypes } from './mock/data';

// Mock数据存储
let taskTypesData = [...mockTaskTypes];

/**
 * 获取任务类型列表
 */
export const getTaskTypes = async (
  params?: { search?: string; category?: string }
): Promise<ApiResponse<TaskType[]>> => {
  await mockDelay();
  
  let filtered = [...taskTypesData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(t => 
      t.name.toLowerCase().includes(search) ||
      (t.description && t.description.toLowerCase().includes(search))
    );
  }
  
  // 分类过滤
  if (params?.category && params.category !== 'all') {
    filtered = filtered.filter(t => t.category === params.category);
  }
  
  return createSuccessResponse(filtered);
};

/**
 * 获取单个任务类型详情
 */
export const getTaskType = async (id: string): Promise<ApiResponse<TaskType>> => {
  await mockDelay();
  
  const taskType = taskTypesData.find(t => t.id === id);
  
  if (!taskType) {
    return {
      code: 404,
      message: '任务类型不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(taskType);
};

/**
 * 创建任务类型
 */
export const createTaskType = async (
  data: CreateTaskTypeRequest
): Promise<ApiResponse<TaskType>> => {
  await mockDelay();
  
  // 验证名称是否重复
  if (taskTypesData.some(t => t.name === data.name)) {
    return {
      code: 400,
      message: '任务类型名称已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newTaskType: TaskType = {
    id: `t${Date.now()}`,
    ...data,
    createdAt: new Date().toISOString().split('T')[0],
    usageCount: 0,
  };
  
  taskTypesData.unshift(newTaskType);
  
  return createSuccessResponse(newTaskType, '任务类型添加成功');
};

/**
 * 更新任务类型
 */
export const updateTaskType = async (
  data: UpdateTaskTypeRequest
): Promise<ApiResponse<TaskType>> => {
  await mockDelay();
  
  const index = taskTypesData.findIndex(t => t.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '任务类型不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 验证名称是否重复（排除自己）
  if (data.name && taskTypesData.some(t => t.name === data.name && t.id !== data.id)) {
    return {
      code: 400,
      message: '任务类型名称已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  taskTypesData[index] = {
    ...taskTypesData[index],
    ...data,
  };
  
  return createSuccessResponse(taskTypesData[index], '任务类型更新成功');
};

/**
 * 删除任务类型
 */
export const deleteTaskType = async (id: string): Promise<ApiResponse<null>> => {
  await mockDelay();
  
  const index = taskTypesData.findIndex(t => t.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '任务类型不存在',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  const taskType = taskTypesData[index];
  
  // 检查是否被使用
  if (taskType.usageCount > 0) {
    return {
      code: 400,
      message: '该任务类型正在使用中，无法删除',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  taskTypesData.splice(index, 1);
  
  return createSuccessResponse(null, '任务类型已删除');
};

/**
 * 增加任务类型使用次数
 */
export const incrementTaskTypeUsage = async (id: string): Promise<ApiResponse<TaskType>> => {
  await mockDelay(100);
  
  const taskType = taskTypesData.find(t => t.id === id);
  
  if (!taskType) {
    return {
      code: 404,
      message: '任务类型不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  taskType.usageCount++;
  
  return createSuccessResponse(taskType);
};

/**
 * 减少任务类型使用次数
 */
export const decrementTaskTypeUsage = async (id: string): Promise<ApiResponse<TaskType>> => {
  await mockDelay(100);
  
  const taskType = taskTypesData.find(t => t.id === id);
  
  if (!taskType) {
    return {
      code: 404,
      message: '任务类型不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  if (taskType.usageCount > 0) {
    taskType.usageCount--;
  }
  
  return createSuccessResponse(taskType);
};

// 重置Mock数据（用于测试）
export const resetTaskTypesMockData = () => {
  taskTypesData = [...mockTaskTypes];
};
