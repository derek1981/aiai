/**
 * 医生移动端 API
 */

import { createSuccessResponse, mockDelay } from './client';
import {
  ApiResponse,
  DoctorPatient,
  PatientTask,
  CompleteTaskRequest,
} from './types';
import { mockDoctorPatients } from './mock/data';

// Mock数据存储
let doctorPatientsData = [...mockDoctorPatients];

/**
 * 获取医生的患者列表
 */
export const getDoctorPatients = async (
  params?: { 
    search?: string;
    filter?: 'all' | 'pending' | 'alert';
  }
): Promise<ApiResponse<DoctorPatient[]>> => {
  await mockDelay();
  
  let filtered = [...doctorPatientsData];
  
  // 搜索过滤
  if (params?.search) {
    const search = params.search.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(search) ||
      p.patientId.toLowerCase().includes(search)
    );
  }
  
  // 筛选过滤
  if (params?.filter === 'pending') {
    filtered = filtered.filter(p => p.hasPendingTasks);
  } else if (params?.filter === 'alert') {
    filtered = filtered.filter(p => p.hasAlerts);
  }
  
  return createSuccessResponse(filtered);
};

/**
 * 获取患者任务列表
 */
export const getPatientTasks = async (
  patientId: number
): Promise<ApiResponse<PatientTask[]>> => {
  await mockDelay();
  
  // Mock任务数据
  const tasks: PatientTask[] = [
    {
      id: 't1',
      taskName: '血糖监测',
      taskType: '检查类',
      dueDate: '2024-11-05',
      status: 'pending',
      priority: 'high',
    },
    {
      id: 't2',
      taskName: '用药提醒',
      taskType: '用药类',
      dueDate: '2024-11-03',
      status: 'overdue',
      priority: 'high',
    },
    {
      id: 't3',
      taskName: '健康宣教',
      taskType: '宣教类',
      dueDate: '2024-11-10',
      status: 'pending',
      priority: 'medium',
    },
  ];
  
  return createSuccessResponse(tasks);
};

/**
 * 完成任务
 */
export const completeTask = async (
  data: CompleteTaskRequest
): Promise<ApiResponse<PatientTask>> => {
  await mockDelay();
  
  // 更新患者的待办任务数
  const patient = doctorPatientsData.find(p => p.id === data.patientId);
  if (patient && patient.pendingTaskCount > 0) {
    patient.pendingTaskCount--;
    if (patient.pendingTaskCount === 0) {
      patient.hasPendingTasks = false;
    }
  }
  
  const completedTask: PatientTask = {
    id: data.taskId,
    taskName: '血糖监测',
    taskType: '检查类',
    dueDate: '2024-11-05',
    status: 'completed',
    priority: 'high',
  };
  
  return createSuccessResponse(completedTask, '任务已完成');
};

/**
 * 获取患者预警列表
 */
export const getPatientAlerts = async (
  patientId: number
): Promise<ApiResponse<any[]>> => {
  await mockDelay();
  
  // Mock预警数据
  const alerts = [
    {
      id: 'a1',
      alertType: 'indicator',
      alertLevel: 'warning',
      indicatorName: '空腹血糖',
      value: 7.2,
      normalRange: '3.9-6.1',
      unit: 'mmol/L',
      recordDate: '2024-10-25',
      message: '空腹血糖偏高，请注意饮食控制',
    },
  ];
  
  return createSuccessResponse(alerts);
};

/**
 * 获取患者健康档案
 */
export const getPatientHealthRecords = async (
  patientId: number
): Promise<ApiResponse<any[]>> => {
  await mockDelay();
  
  const records = [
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
      ],
    },
  ];
  
  return createSuccessResponse(records);
};

// 重置Mock数据（用于测试）
export const resetDoctorMockData = () => {
  doctorPatientsData = [...mockDoctorPatients];
};
