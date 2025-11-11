/**
 * 知识库管理 API
 */

import { createSuccessResponse, mockDelay } from './client';
import {
  ApiResponse,
  Knowledge,
  CreateKnowledgeRequest,
  UpdateKnowledgeRequest,
} from './types';
import { mockKnowledge } from './mock/data';

// Mock数据存储
let knowledgeData = [...mockKnowledge];

/**
 * 获取知识列表
 */
export const getKnowledge = async (
  params?: { search?: string; category?: string; status?: string }
): Promise<ApiResponse<Knowledge[]>> => {
  await mockDelay();
  
  let filtered = [...knowledgeData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(k => 
      k.title.toLowerCase().includes(search) ||
      k.content.toLowerCase().includes(search) ||
      k.keywords.some(kw => kw.toLowerCase().includes(search))
    );
  }
  
  // 分类过滤
  if (params?.category && params.category !== 'all') {
    filtered = filtered.filter(k => k.category === params.category);
  }
  
  // 状态过滤
  if (params?.status && params.status !== 'all') {
    filtered = filtered.filter(k => k.status === params.status);
  }
  
  return createSuccessResponse(filtered);
};

/**
 * 获取单个知识详情
 */
export const getKnowledgeDetail = async (id: string): Promise<ApiResponse<Knowledge>> => {
  await mockDelay();
  
  const knowledge = knowledgeData.find(k => k.id === id);
  
  if (!knowledge) {
    return {
      code: 404,
      message: '知识不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 增加浏览次数
  knowledge.viewCount++;
  
  return createSuccessResponse(knowledge);
};

/**
 * 创建知识
 */
export const createKnowledge = async (
  data: CreateKnowledgeRequest
): Promise<ApiResponse<Knowledge>> => {
  await mockDelay();
  
  const newKnowledge: Knowledge = {
    id: `k${Date.now()}`,
    ...data,
    createdAt: new Date().toISOString().split('T')[0],
    createdBy: '当前用户',
    viewCount: 0,
    status: 'draft',
  };
  
  knowledgeData.unshift(newKnowledge);
  
  return createSuccessResponse(newKnowledge, '知识添加成功');
};

/**
 * 更新知识
 */
export const updateKnowledge = async (
  data: UpdateKnowledgeRequest
): Promise<ApiResponse<Knowledge>> => {
  await mockDelay();
  
  const index = knowledgeData.findIndex(k => k.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '知识不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  knowledgeData[index] = {
    ...knowledgeData[index],
    ...data,
  };
  
  return createSuccessResponse(knowledgeData[index], '知识更新成功');
};

/**
 * 删除知识
 */
export const deleteKnowledge = async (id: string): Promise<ApiResponse<null>> => {
  await mockDelay();
  
  const index = knowledgeData.findIndex(k => k.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '知识不存在',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  // 检查是否被引用
  const isUsed = false;
  
  if (isUsed) {
    return {
      code: 400,
      message: '知识正在使用中，无法删除',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  knowledgeData.splice(index, 1);
  
  return createSuccessResponse(null, '知识已删除');
};

/**
 * 发布知识
 */
export const publishKnowledge = async (id: string): Promise<ApiResponse<Knowledge>> => {
  await mockDelay();
  
  const knowledge = knowledgeData.find(k => k.id === id);
  
  if (!knowledge) {
    return {
      code: 404,
      message: '知识不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  knowledge.status = 'published';
  
  return createSuccessResponse(knowledge, '知识发布成功');
};

/**
 * 获取知识分类列表
 */
export const getKnowledgeCategories = async (): Promise<ApiResponse<string[]>> => {
  await mockDelay();
  
  const categories = Array.from(new Set(knowledgeData.map(k => k.category)));
  
  return createSuccessResponse(categories);
};

// 重置Mock数据（用于测试）
export const resetKnowledgeMockData = () => {
  knowledgeData = [...mockKnowledge];
};
