/**
 * 研究管理 API
 */

import { apiClient, createSuccessResponse, mockDelay } from './client';
import {
  ApiResponse,
  Study,
  CreateStudyRequest,
  UpdateStudyRequest,
} from './types';

// Mock数据存储
const mockStudies: Study[] = [
  {
    id: 1,
    name: 'HIV预防研究',
    description: '针对高风险人群的HIV预防干预研究',
    status: 'active',
    createdAt: '2024-01-15',
    createdBy: '系统管理员',
    groupCount: 2,
  },
  {
    id: 2,
    name: '慢性病管理研究',
    description: '糖尿病和高血压患者的综合管理研究',
    status: 'active',
    createdAt: '2024-02-01',
    createdBy: '系统管理员',
    groupCount: 1,
  },
];

let studiesData = [...mockStudies];
let nextStudyId = Math.max(...studiesData.map(s => s.id)) + 1;

/**
 * 获取研究列表
 */
export const getStudies = async (): Promise<ApiResponse<Study[]>> => {
  await mockDelay();
  return createSuccessResponse(studiesData);
};

/**
 * 获取单个研究详情
 */
export const getStudy = async (id: number): Promise<ApiResponse<Study>> => {
  await mockDelay();
  
  const study = studiesData.find(s => s.id === id);
  
  if (!study) {
    return {
      code: 404,
      message: '研究不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(study);
};

/**
 * 创建研究
 */
export const createStudy = async (
  data: CreateStudyRequest
): Promise<ApiResponse<Study>> => {
  await mockDelay();
  
  const newStudy: Study = {
    id: nextStudyId++,
    name: data.name,
    description: data.description,
    status: 'active',
    createdAt: new Date().toISOString().split('T')[0],
    createdBy: '当前用户',
    groupCount: 0,
  };
  
  studiesData.unshift(newStudy);
  
  return createSuccessResponse(newStudy, '研究创建成功');
};

/**
 * 更新研究
 */
export const updateStudy = async (
  data: UpdateStudyRequest
): Promise<ApiResponse<Study>> => {
  await mockDelay();
  
  const index = studiesData.findIndex(s => s.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '研究不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const study = studiesData[index];
  
  studiesData[index] = {
    ...study,
    name: data.name || study.name,
    description: data.description || study.description,
  };
  
  return createSuccessResponse(studiesData[index], '研究信息已更新');
};

/**
 * 删除研究
 */
export const deleteStudy = async (id: number): Promise<ApiResponse<void>> => {
  await mockDelay();
  
  const index = studiesData.findIndex(s => s.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '研究不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 检查是否有关联的分组
  if (studiesData[index].groupCount > 0) {
    return {
      code: 400,
      message: '该研究下还有分组，无法删除',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  studiesData.splice(index, 1);
  
  return createSuccessResponse(undefined, '研究已删除');
};

/**
 * 增加研究的分组计数
 */
export const incrementStudyGroupCount = (studyId: number): void => {
  const study = studiesData.find(s => s.id === studyId);
  if (study) {
    study.groupCount++;
  }
};

/**
 * 减少研究的分组计数
 */
export const decrementStudyGroupCount = (studyId: number): void => {
  const study = studiesData.find(s => s.id === studyId);
  if (study && study.groupCount > 0) {
    study.groupCount--;
  }
};

// 重置Mock数据（用于测试）
export const resetStudyMockData = () => {
  studiesData = [...mockStudies];
  nextStudyId = Math.max(...studiesData.map(s => s.id)) + 1;
};
