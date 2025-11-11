/**
 * 问卷管理 API
 */

import { createSuccessResponse, mockDelay } from './client';
import {
  ApiResponse,
  Questionnaire,
  CreateQuestionnaireRequest,
  UpdateQuestionnaireRequest,
  QuestionnaireResult,
} from './types';
import { mockQuestionnaires } from './mock/data';

// Mock数据存储
let questionnairesData = [...mockQuestionnaires];

/**
 * 获取问卷列表
 */
export const getQuestionnaires = async (
  params?: { search?: string; type?: string; status?: string }
): Promise<ApiResponse<Questionnaire[]>> => {
  await mockDelay();
  
  let filtered = [...questionnairesData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(q => 
      q.title.toLowerCase().includes(search) ||
      q.description.toLowerCase().includes(search)
    );
  }
  
  // 类型过滤
  if (params?.type && params.type !== 'all') {
    filtered = filtered.filter(q => q.type === params.type);
  }
  
  // 状态过滤
  if (params?.status && params.status !== 'all') {
    filtered = filtered.filter(q => q.status === params.status);
  }
  
  return createSuccessResponse(filtered);
};

/**
 * 获取单个问卷详情
 */
export const getQuestionnaire = async (id: string): Promise<ApiResponse<Questionnaire>> => {
  await mockDelay();
  
  const questionnaire = questionnairesData.find(q => q.id === id);
  
  if (!questionnaire) {
    return {
      code: 404,
      message: '问卷不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(questionnaire);
};

/**
 * 创建问卷
 */
export const createQuestionnaire = async (
  data: CreateQuestionnaireRequest
): Promise<ApiResponse<Questionnaire>> => {
  await mockDelay();
  
  const newQuestionnaire: Questionnaire = {
    id: `q${Date.now()}`,
    ...data,
    questions: data.questions.map((q, index) => ({
      ...q,
      id: `q${Date.now()}-${index}`,
    })),
    createdAt: new Date().toISOString().split('T')[0],
    createdBy: '当前用户',
    status: 'draft',
  };
  
  questionnairesData.unshift(newQuestionnaire);
  
  return createSuccessResponse(newQuestionnaire, '问卷创建成功');
};

/**
 * 更新问卷
 */
export const updateQuestionnaire = async (
  data: UpdateQuestionnaireRequest
): Promise<ApiResponse<Questionnaire>> => {
  await mockDelay();
  
  const index = questionnairesData.findIndex(q => q.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '问卷不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  questionnairesData[index] = {
    ...questionnairesData[index],
    ...data,
    questions: data.questions ? data.questions.map((q, i) => ({
      ...q,
      id: q.id || `q${Date.now()}-${i}`,
    })) : questionnairesData[index].questions,
  };
  
  return createSuccessResponse(questionnairesData[index], '问卷更新成功');
};

/**
 * 删除问卷
 */
export const deleteQuestionnaire = async (id: string): Promise<ApiResponse<null>> => {
  await mockDelay();
  
  const index = questionnairesData.findIndex(q => q.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '问卷不存在',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  // 检查是否被使用
  // 实际应该查询路径任务中是否引用了该问卷
  const isUsed = false;
  
  if (isUsed) {
    return {
      code: 400,
      message: '问卷正在使用中，无法删除',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  questionnairesData.splice(index, 1);
  
  return createSuccessResponse(null, '问卷已删除');
};

/**
 * 发布问卷
 */
export const publishQuestionnaire = async (id: string): Promise<ApiResponse<Questionnaire>> => {
  await mockDelay();
  
  const questionnaire = questionnairesData.find(q => q.id === id);
  
  if (!questionnaire) {
    return {
      code: 404,
      message: '问卷不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  if (questionnaire.questions.length === 0) {
    return {
      code: 400,
      message: '问卷至少需要一个问题才能发布',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  questionnaire.status = 'published';
  
  return createSuccessResponse(questionnaire, '问卷发布成功');
};

/**
 * 复制问卷
 */
export const duplicateQuestionnaire = async (id: string): Promise<ApiResponse<Questionnaire>> => {
  await mockDelay();
  
  const questionnaire = questionnairesData.find(q => q.id === id);
  
  if (!questionnaire) {
    return {
      code: 404,
      message: '问卷不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const duplicated: Questionnaire = {
    ...questionnaire,
    id: `q${Date.now()}`,
    title: questionnaire.title + ' (副本)',
    status: 'draft',
    createdAt: new Date().toISOString().split('T')[0],
    createdBy: '当前用户',
    questions: questionnaire.questions.map((q, index) => ({
      ...q,
      id: `q${Date.now()}-${index}`,
    })),
  };
  
  questionnairesData.unshift(duplicated);
  
  return createSuccessResponse(duplicated, '问卷复制成功');
};

/**
 * 获取问卷结果列表
 */
export const getQuestionnaireResults = async (
  params?: { questionnaireId?: string; patientId?: number }
): Promise<ApiResponse<QuestionnaireResult[]>> => {
  await mockDelay();
  
  // Mock数据
  const results: QuestionnaireResult[] = [
    {
      id: 'r1',
      questionnaireId: 'q1',
      questionnaireTitle: '糖尿病基线问卷',
      patientId: 1,
      completedDate: '2024-09-05',
      answers: [
        {
          questionId: 'q1-1',
          questionTitle: '您的性别',
          answer: '男',
        },
        {
          questionId: 'q1-2',
          questionTitle: '您的年龄',
          answer: '58',
        },
      ],
      totalScore: 85,
    },
  ];
  
  let filtered = results;
  
  if (params?.questionnaireId) {
    filtered = filtered.filter(r => r.questionnaireId === params.questionnaireId);
  }
  
  if (params?.patientId) {
    filtered = filtered.filter(r => r.patientId === params.patientId);
  }
  
  return createSuccessResponse(filtered);
};

// 重置Mock数据（用于测试）
export const resetQuestionnairesMockData = () => {
  questionnairesData = [...mockQuestionnaires];
};
