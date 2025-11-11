/**
 * 患者管理 API
 */

import { apiClient, createSuccessResponse, mockDelay, paginate } from './client';
import {
  ApiResponse,
  Patient,
  PatientDetail,
  CreatePatientRequest,
  UpdatePatientRequest,
  AssignPathwayRequest,
  FollowupRecord,
  AddFollowupRecordRequest,
  PaginationParams,
  PaginationResponse,
} from './types';
import { mockPatients } from './mock/data';

// Mock数据存储
let patientsData = [...mockPatients];
let nextPatientId = Math.max(...patientsData.map(p => p.id)) + 1;
let patientIdCounter = parseInt(mockPatients[mockPatients.length - 1].patientId.substring(1)) + 1;

/**
 * 生成患者编号
 */
const generatePatientId = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const serial = String(patientIdCounter++).padStart(3, '0');
  return `P${year}${month}${day}${serial}`;
};

/**
 * 获取患者列表（分页）
 */
export const getPatients = async (
  params?: PaginationParams & { 
    search?: string; 
    status?: string;
    riskLevel?: string;
  }
): Promise<ApiResponse<PaginationResponse<Patient>>> => {
  await mockDelay();
  
  let filtered = [...patientsData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(
      p => p.name.toLowerCase().includes(search) || 
           p.patientId.toLowerCase().includes(search) ||
           p.phone.includes(search)
    );
  }
  
  // 状态过滤
  if (params?.status && params.status !== 'all') {
    filtered = filtered.filter(p => p.status === params.status);
  }
  
  // 风险等级过滤
  if (params?.riskLevel && params.riskLevel !== 'all') {
    filtered = filtered.filter(p => p.riskLevel === params.riskLevel);
  }
  
  // 分页
  const result = params?.page 
    ? paginate(filtered, params.page, params.pageSize)
    : { list: filtered, total: filtered.length, page: 1, pageSize: filtered.length };
  
  return createSuccessResponse(result);
};

/**
 * 获取单个患者详情
 */
export const getPatient = async (id: number): Promise<ApiResponse<PatientDetail>> => {
  await mockDelay();
  
  const patient = patientsData.find(p => p.id === id);
  
  if (!patient) {
    return {
      code: 404,
      message: '患者不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 构建详情数据
  const patientDetail: PatientDetail = {
    ...patient,
    pathwayProgress: patient.assignedPathway ? {
      pathwayId: patient.assignedPathway,
      pathwayName: patient.assignedPathwayName || '',
      currentNode: 2,
      currentNodeName: '30天随访',
      completedNodes: 1,
      totalNodes: 5,
      startDate: '2024-09-01',
      expectedEndDate: '2024-11-30',
      progress: 20,
    } : undefined,
    healthRecords: [
      {
        id: 1,
        recordDate: '2024-10-25',
        recordType: '检验检查',
        indicators: [
          {
            indicatorCode: 'FPG',
            indicatorName: '空腹血糖',
            value: 7.2,
            unit: 'mmol/L',
            isNormal: false,
          },
          {
            indicatorCode: 'HbA1c',
            indicatorName: '糖化血红蛋白',
            value: 6.5,
            unit: '%',
            isNormal: true,
          },
        ],
      },
    ],
    followupRecords: [
      {
        id: 1,
        followupDate: '2024-10-25',
        followupType: '电话随访',
        content: '患者血糖控制良好，继续按医嘱用药',
        doctor: '张医生',
        nextFollowupDate: '2024-11-10',
      },
    ],
    questionnaireResults: [],
  };
  
  return createSuccessResponse(patientDetail);
};

/**
 * 创建患者
 */
export const createPatient = async (
  data: CreatePatientRequest
): Promise<ApiResponse<Patient>> => {
  await mockDelay();
  
  // 验证手机号是否重复
  if (patientsData.some(p => p.phone === data.phone)) {
    return {
      code: 400,
      message: '该手机号已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newPatient: Patient = {
    id: nextPatientId++,
    patientId: generatePatientId(),
    ...data,
    status: 'pending',
    createdAt: new Date().toISOString().split('T')[0],
  };
  
  patientsData.unshift(newPatient);
  
  return createSuccessResponse(newPatient, `患者添加成功，编号：${newPatient.patientId}`);
};

/**
 * 更新患者
 */
export const updatePatient = async (
  data: UpdatePatientRequest
): Promise<ApiResponse<Patient>> => {
  await mockDelay();
  
  const index = patientsData.findIndex(p => p.id === data.id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '患者不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  // 验证手机号是否重复（排除自己）
  if (data.phone && patientsData.some(p => p.phone === data.phone && p.id !== data.id)) {
    return {
      code: 400,
      message: '该手机号已存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  patientsData[index] = {
    ...patientsData[index],
    ...data,
  };
  
  return createSuccessResponse(patientsData[index], '患者信息已更新');
};

/**
 * 删除患者
 */
export const deletePatient = async (id: number): Promise<ApiResponse<null>> => {
  await mockDelay();
  
  const index = patientsData.findIndex(p => p.id === id);
  
  if (index === -1) {
    return {
      code: 404,
      message: '患者不存在',
      data: null,
      timestamp: Date.now(),
    };
  }
  
  patientsData.splice(index, 1);
  
  return createSuccessResponse(null, '患者已删除');
};

/**
 * 分配路径
 */
export const assignPathway = async (
  data: AssignPathwayRequest
): Promise<ApiResponse<Patient>> => {
  await mockDelay();
  
  const patient = patientsData.find(p => p.id === data.patientId);
  
  if (!patient) {
    return {
      code: 404,
      message: '患者不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  patient.assignedPathway = data.pathwayId;
  patient.assignedPathwayName = '糖尿病综合管理路径'; // 应该从路径列表获取
  patient.status = 'in-progress';
  
  return createSuccessResponse(patient, '路径分配成功');
};

/**
 * 批量分配路径
 */
export const batchAssignPathway = async (
  data: {
    patientIds: number[];
    pathwayId: number;
    pathwayName: string;
  }
): Promise<ApiResponse<{ success: number; failed: number }>> => {
  await mockDelay();
  
  let success = 0;
  let failed = 0;
  
  for (const patientId of data.patientIds) {
    const patient = patientsData.find(p => p.id === patientId);
    
    if (!patient) {
      failed++;
      continue;
    }
    
    patient.assignedPathway = data.pathwayId;
    patient.assignedPathwayName = data.pathwayName;
    patient.status = 'in-progress';
    success++;
  }
  
  return createSuccessResponse(
    { success, failed },
    `成功为 ${success} 位患者分配路径${failed > 0 ? `，${failed} 位失败` : ''}`
  );
};

/**
 * 添加随访记录
 */
export const addFollowupRecord = async (
  data: AddFollowupRecordRequest
): Promise<ApiResponse<FollowupRecord>> => {
  await mockDelay();
  
  const patient = patientsData.find(p => p.id === data.patientId);
  
  if (!patient) {
    return {
      code: 404,
      message: '患者不存在',
      data: null as any,
      timestamp: Date.now(),
    };
  }
  
  const newRecord: FollowupRecord = {
    id: Date.now(),
    followupDate: data.followupDate,
    followupType: data.followupType,
    content: data.content,
    doctor: '当前用户',
    nextFollowupDate: data.nextFollowupDate,
  };
  
  return createSuccessResponse(newRecord, '随访记录已添加');
};

/**
 * 导出患者列表
 */
export const exportPatients = async (
  filters?: { status?: string; riskLevel?: string }
): Promise<ApiResponse<{ fileUrl: string }>> => {
  await mockDelay(1000);
  
  return createSuccessResponse(
    { fileUrl: '/exports/patients_' + Date.now() + '.xlsx' },
    '导出成功'
  );
};

// 重置Mock数据（用于测试）
export const resetPatientsMockData = () => {
  patientsData = [...mockPatients];
  nextPatientId = Math.max(...patientsData.map(p => p.id)) + 1;
};
