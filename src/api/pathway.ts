/**
 * 路径管理 API
 */

import { apiClient, createSuccessResponse, mockDelay, paginate } from './client';
import {
  ApiResponse,
  Pathway,
  CreatePathwayRequest,
  UpdatePathwayRequest,
  CreateNodeRequest,
  CreateTaskRequest,
  PaginationParams,
  PaginationResponse,
} from './types';
import { mockPathways } from './mock/data';

// Mock数据存储
let pathwaysData = [...mockPathways];
let nextPathwayId = Math.max(...pathwaysData.map(p => p.id)) + 1;
let nextNodeId = 100;
let nextTaskId = 1000;

/**
 * 获取路径列表（分页）
 */
export const getPathways = async (
  params?: PaginationParams & { search?: string; status?: string }
): Promise<ApiResponse<PaginationResponse<Pathway>>> => {
  await mockDelay();
  
  let filtered = [...pathwaysData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(
      p => p.name.toLowerCase().includes(search) || 
           p.diseaseType.toLowerCase().includes(search)
    );
  }
  
  // 状态过滤
  if (params?.status && params.status !== 'all') {
    filtered = filtered.filter(p => p.status === params.status);
  }
  
  // 分页
  const result = params?.page 
    ? paginate(filtered, params.page, params.pageSize)
    : { list: filtered, total: filtered.length, page: 1, pageSize: filtered.length };
  
  return createSuccessResponse(result);
};

/**
 * 获取单个路径详情
 */
export const getPathway = async (id: number): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => p.id === id);
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(pathway);
};

/**
 * 创建路径
 */
export const createPathway = async (
  data: CreatePathwayRequest
): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const newPathway: Pathway = {
    id: nextPathwayId++,
    ...data,
    status: 'draft',
    createdAt: new Date().toISOString().split('T')[0],
    createdBy: '当前用户',
    nodes: [],
  };
  
  pathwaysData.unshift(newPathway);
  
  return createSuccessResponse(newPathway, '路径创建成功');
};

/**
 * 更新路径
 */
export const updatePathway = async (
  data: UpdatePathwayRequest
): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const index = pathwaysData.findIndex(p => p.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  pathwaysData[index] = {
    ...pathwaysData[index],
    ...data,
  };
  
  return createSuccessResponse(pathwaysData[index], '路径更新成功');
};

/**
 * 删除路径
 */
export const deletePathway = async (id: number): Promise<ApiResponse<null>> => {
  await mockDelay();
  
  const index = pathwaysData.findIndex(p => p.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '路径不存在',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  pathwaysData.splice(index, 1);
  
  return createSuccessResponse(null, '路径删除成功');
};

/**
 * 添加节点
 */
export const createNode = async (
  data: CreateNodeRequest
): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => p.id === data.pathwayId);
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newNode = {
    id: nextNodeId++,
    nodeNumber: pathway.nodes.length + 1,
    nodeName: data.nodeName,
    executeTime: data.executeTime,
    description: data.description,
    triggerType: data.triggerType,
    triggerCondition: data.triggerCondition,
    tasks: [],
  };
  
  pathway.nodes.push(newNode);
  
  return createSuccessResponse(pathway, '节点添加成功');
};

/**
 * 删除节点
 */
export const deleteNode = async (
  pathwayId: number,
  nodeId: number
): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => p.id === pathwayId);
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const nodeIndex = pathway.nodes.findIndex(n => n.id === nodeId);
  
  if (nodeIndex === -1) {
    return {
      code: 404,
      message: '节点不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 检查节点是否有任务
  if (pathway.nodes[nodeIndex].tasks.length > 0) {
    return {
      code: 400,
      message: '请先删除节点下的所有任务',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  pathway.nodes.splice(nodeIndex, 1);
  
  // 重新排序
  pathway.nodes.forEach((node, index) => {
    node.nodeNumber = index + 1;
  });
  
  return createSuccessResponse(pathway, '节点删除成功');
};

/**
 * 添加任务
 */
export const createTask = async (
  data: CreateTaskRequest
): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => 
    p.nodes.some(n => n.id === data.nodeId)
  );
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const node = pathway.nodes.find(n => n.id === data.nodeId);
  
  if (!node) {
    return {
      code: 404,
      message: '节点不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newTask = {
    id: nextTaskId++,
    ...data,
  };
  
  node.tasks.push(newTask);
  
  return createSuccessResponse(pathway, '任务添加成功');
};

/**
 * 删除任务
 */
export const deleteTask = async (
  pathwayId: number,
  nodeId: number,
  taskId: number
): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => p.id === pathwayId);
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const node = pathway.nodes.find(n => n.id === nodeId);
  
  if (!node) {
    return {
      code: 404,
      message: '节点不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const taskIndex = node.tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return {
      code: 404,
      message: '任务不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  node.tasks.splice(taskIndex, 1);
  
  return createSuccessResponse(pathway, '任务删除成功');
};

/**
 * 发布路径
 */
export const publishPathway = async (id: number): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => p.id === id);
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  if (pathway.nodes.length === 0) {
    return {
      code: 400,
      message: '路径至少需要一个节点才能发布',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  pathway.status = 'published';
  
  return createSuccessResponse(pathway, '路径发布成功');
};

/**
 * 归档路径
 */
export const archivePathway = async (id: number): Promise<ApiResponse<Pathway>> => {
  await mockDelay();
  
  const pathway = pathwaysData.find(p => p.id === id);
  
  if (!pathway) {
    return {
      code: 404,
      message: '路径不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  pathway.status = 'archived';
  
  return createSuccessResponse(pathway, '路径归档成功');
};

// 重置Mock数据（用于测试）
export const resetPathwaysMockData = () => {
  pathwaysData = [...mockPathways];
  nextPathwayId = Math.max(...pathwaysData.map(p => p.id)) + 1;
};
