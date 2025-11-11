/**
 * HIV管理分组 API
 */

import { apiClient, createSuccessResponse, mockDelay, paginate } from './client';
import {
  ApiResponse,
  HIVGroup,
  HIVSubject,
  CreateHIVGroupRequest,
  UpdateHIVGroupRequest,
  CreateHIVSubjectRequest,
  RecordShippingRequest,
  ReviewResultRequest,
  AddContactRecordRequest,
  ContactRecord,
  PaginationParams,
  PaginationResponse,
} from './types';
import { mockHIVGroups, mockHIVSubjects } from './mock/data';
import { incrementStudyGroupCount, decrementStudyGroupCount } from './study';

// Mock数据存储
let groupsData = [...mockHIVGroups];
let subjectsData = [...mockHIVSubjects];
let nextGroupId = Math.max(...groupsData.map(g => g.id)) + 1;
let nextSubjectId = Math.max(...subjectsData.map(s => s.id)) + 1;

/**
 * 获取分组列表
 */
export const getHIVGroups = async (): Promise<ApiResponse<HIVGroup[]>> => {
  await mockDelay();
  return createSuccessResponse(groupsData);
};

/**
 * 获取单个分组详情
 */
export const getHIVGroup = async (id: number): Promise<ApiResponse<HIVGroup>> => {
  await mockDelay();
  
  const group = groupsData.find(g => g.id === id);
  
  if (!group) {
    return {
      code: 404,
      message: '分组不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(group);
};

/**
 * 创建分组
 */
export const createHIVGroup = async (
  data: CreateHIVGroupRequest
): Promise<ApiResponse<HIVGroup>> => {
  await mockDelay();
  
  const newGroup: HIVGroup = {
    id: nextGroupId++,
    studyId: data.studyId,
    name: data.name,
    description: data.description,
    startDate: data.startDate,
    endDate: data.endDate,
    targetCount: data.targetCount,
    currentCount: 0,
    status: 'active',
    consentForm: {
      title: data.consentTitle,
      content: data.consentContent,
      version: data.consentVersion,
      uploadedFile: data.uploadedFileName ? {
        name: data.uploadedFileName,
        url: data.uploadedFileUrl || '#',
        uploadDate: new Date().toISOString().split('T')[0],
      } : undefined,
    },
    questionnaires: [],
    stats: {
      totalSubjects: 0,
      consentSigned: 0,
      questionnaireCompleted: 0,
      kitShipped: 0,
      resultUploaded: 0,
    },
  };
  
  groupsData.unshift(newGroup);
  
  // 更新研究的分组计数
  incrementStudyGroupCount(data.studyId);
  
  return createSuccessResponse(newGroup, '研究分组创建成功');
};

/**
 * 更新分组
 */
export const updateHIVGroup = async (
  data: UpdateHIVGroupRequest
): Promise<ApiResponse<HIVGroup>> => {
  await mockDelay();
  
  const index = groupsData.findIndex(g => g.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '分组不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const group = groupsData[index];
  
  groupsData[index] = {
    ...group,
    name: data.name || group.name,
    description: data.description || group.description,
    startDate: data.startDate || group.startDate,
    endDate: data.endDate || group.endDate,
    targetCount: data.targetCount || group.targetCount,
    consentForm: data.consentTitle ? {
      title: data.consentTitle,
      content: data.consentContent || group.consentForm.content,
      version: data.consentVersion || group.consentForm.version,
      uploadedFile: data.uploadedFileName ? {
        name: data.uploadedFileName,
        url: data.uploadedFileUrl || '#',
        uploadDate: group.consentForm.uploadedFile?.uploadDate || new Date().toISOString().split('T')[0],
      } : group.consentForm.uploadedFile,
    } : group.consentForm,
  };
  
  return createSuccessResponse(groupsData[index], '分组信息已更新');
};

/**
 * 获取研究对象列表
 */
export const getHIVSubjects = async (
  params?: { groupId?: number; search?: string; status?: string }
): Promise<ApiResponse<HIVSubject[]>> => {
  await mockDelay();
  
  let filtered = [...subjectsData];
  
  // 分组过滤
  if (params?.groupId) {
    filtered = filtered.filter(s => s.groupId === params.groupId);
  }
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(
      s => s.subjectNumber.toLowerCase().includes(search) || 
           s.name.includes(search) ||
           s.phone.includes(search)
    );
  }
  
  // 状态过滤
  if (params?.status && params.status !== 'all') {
    filtered = filtered.filter(s => s.status === params.status);
  }
  
  return createSuccessResponse(filtered);
};

/**
 * 获取单个研究对象详情
 */
export const getHIVSubject = async (id: number): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  const subject = subjectsData.find(s => s.id === id);
  
  if (!subject) {
    return {
      code: 404,
      message: '研究对象不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  return createSuccessResponse(subject);
};

/**
 * 新增入组
 */
export const createHIVSubject = async (
  data: CreateHIVSubjectRequest
): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  // 验证编号是否重复
  if (subjectsData.some(s => s.subjectNumber === data.subjectNumber)) {
    return {
      code: 400,
      message: '研究对象编号已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newSubject: HIVSubject = {
    id: nextSubjectId++,
    groupId: data.groupId,
    subjectNumber: data.subjectNumber,
    name: data.name,
    phone: data.phone,
    status: 'enrolled-pending-consent',
    enrollmentDate: new Date().toISOString().split('T')[0],
    consentSigned: false,
    baselineQuestionnaire: false,
    kitRequested: false,
    kitShipped: false,
    resultUploaded: false,
    contactHistory: [
      {
        id: '1',
        date: new Date().toLocaleString('zh-CN'),
        type: 'system',
        content: '研究对象成功入组',
        operator: '系统',
      },
    ],
  };
  
  subjectsData.unshift(newSubject);
  
  // 更新分组统计
  const group = groupsData.find(g => g.id === data.groupId);
  if (group) {
    group.currentCount++;
    group.stats.totalSubjects++;
  }
  
  return createSuccessResponse(newSubject, `研究对象 ${data.subjectNumber} 已成功入组`);
};

/**
 * 录入快递信息
 */
export const recordShipping = async (
  data: RecordShippingRequest
): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  const subject = subjectsData.find(s => s.id === data.subjectId);
  
  if (!subject) {
    return {
      code: 404,
      message: '研究对象不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  subject.kitShipped = true;
  subject.kitShippedDate = data.shippingDate;
  subject.trackingNumber = data.trackingNumber;
  subject.status = 'kit-shipped';
  subject.daysSinceShip = 0;
  
  // 添加联系记录
  if (!subject.contactHistory) {
    subject.contactHistory = [];
  }
  subject.contactHistory.push({
    id: Date.now().toString(),
    date: new Date().toLocaleString('zh-CN'),
    type: 'system',
    content: `试剂已寄出，快递单号：${data.trackingNumber}`,
    operator: '系统',
  });
  
  // 更新分组统计
  const group = groupsData.find(g => g.id === subject.groupId);
  if (group) {
    group.stats.kitShipped++;
  }
  
  return createSuccessResponse(subject, '快递信息已录入');
};

/**
 * 审核结果
 */
export const reviewResult = async (
  data: ReviewResultRequest
): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  const subject = subjectsData.find(s => s.id === data.subjectId);
  
  if (!subject) {
    return {
      code: 404,
      message: '研究对象不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  subject.testResult = data.result;
  subject.resultNote = data.note;
  subject.resultReviewedBy = '张医生';
  subject.resultReviewedDate = new Date().toLocaleString('zh-CN');
  
  // 根据结果设置状态
  if (data.result === 'positive') {
    subject.status = 'high-risk-urgent';
    subject.urgent = true;
  } else if (data.result === 'negative') {
    subject.status = 'result-reviewed';
    subject.urgent = false;
  } else {
    subject.status = 'needs-contact';
    subject.urgent = false;
  }
  
  // 添加联系记录
  if (!subject.contactHistory) {
    subject.contactHistory = [];
  }
  subject.contactHistory.push({
    id: Date.now().toString(),
    date: new Date().toLocaleString('zh-CN'),
    type: 'system',
    content: `自检结果已审核，判定为：${data.result === 'positive' ? '阳性' : data.result === 'negative' ? '阴性' : data.result === 'invalid' ? '无效' : '需重测'}`,
    operator: '系统',
  });
  
  const message = data.result === 'positive' 
    ? '检测结果为阳性，已自动标记为高危需紧急联系' 
    : '审核完成';
  
  return createSuccessResponse(subject, message);
};

/**
 * 添加联系记录
 */
export const addContactRecord = async (
  data: AddContactRecordRequest
): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  const subject = subjectsData.find(s => s.id === data.subjectId);
  
  if (!subject) {
    return {
      code: 404,
      message: '研究对象不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  if (!subject.contactHistory) {
    subject.contactHistory = [];
  }
  
  const newRecord: ContactRecord = {
    id: Date.now().toString(),
    date: new Date().toLocaleString('zh-CN'),
    type: data.type,
    content: data.content,
    operator: '当前用户',
  };
  
  subject.contactHistory.push(newRecord);
  
  return createSuccessResponse(subject, '联系记录已添加');
};

/**
 * 签署知情同意书（模拟患者端操作）
 */
export const signConsent = async (subjectId: number): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  const subject = subjectsData.find(s => s.id === subjectId);
  
  if (!subject) {
    return {
      code: 404,
      message: '研究对象不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  subject.consentSigned = true;
  subject.consentSignedTime = new Date().toLocaleString('zh-CN');
  subject.consentIP = '192.168.1.' + Math.floor(Math.random() * 255);
  subject.consentHash = 'SHA256:' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  subject.status = 'enrolled-pending-questionnaire';
  
  // 更新分组统计
  const group = groupsData.find(g => g.id === subject.groupId);
  if (group) {
    group.stats.consentSigned++;
  }
  
  return createSuccessResponse(subject, '知情同意书签署成功');
};

/**
 * 完成基线问卷（模拟患者端操作）
 */
export const completeBaselineQuestionnaire = async (
  subjectId: number
): Promise<ApiResponse<HIVSubject>> => {
  await mockDelay();
  
  const subject = subjectsData.find(s => s.id === subjectId);
  
  if (!subject) {
    return {
      code: 404,
      message: '研究对象不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  subject.baselineQuestionnaire = true;
  subject.baselineQuestionnaireTime = new Date().toLocaleString('zh-CN');
  subject.status = 'kit-to-ship';
  
  // 更新分组统计
  const group = groupsData.find(g => g.id === subject.groupId);
  if (group) {
    group.stats.questionnaireCompleted++;
  }
  
  return createSuccessResponse(subject, '基线问卷完成');
};

// 重置Mock数据（用于测试）
export const resetHIVMockData = () => {
  groupsData = [...mockHIVGroups];
  subjectsData = [...mockHIVSubjects];
  nextGroupId = Math.max(...groupsData.map(g => g.id)) + 1;
  nextSubjectId = Math.max(...subjectsData.map(s => s.id)) + 1;
};