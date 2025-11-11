/**
 * API 类型定义
 * 所有接口的请求和响应类型定义
 */

// ==================== 通用类型 ====================

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginationResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ==================== 路径管理 ====================

export interface Pathway {
  id: number;
  name: string;
  diseaseType: string;
  description: string;
  estimatedDuration: number;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  createdBy: string;
  nodes: PathwayNode[];
}

export interface PathwayNode {
  id: number;
  nodeNumber: number;
  nodeName: string;
  executeTime: number;
  description: string;
  triggerType: 'time' | 'condition';
  triggerCondition?: string;
  tasks: PathwayTask[];
}

export interface PathwayTask {
  id: number;
  taskType: string;
  taskName: string;
  description: string;
  executor: 'doctor' | 'nurse' | 'patient' | 'system';
  required: boolean;
  reminderEnabled: boolean;
  reminderDays?: number;
}

export interface CreatePathwayRequest {
  name: string;
  diseaseType: string;
  description: string;
  estimatedDuration: number;
}

export interface UpdatePathwayRequest extends Partial<CreatePathwayRequest> {
  id: number;
}

export interface CreateNodeRequest {
  pathwayId: number;
  nodeName: string;
  executeTime: number;
  description: string;
  triggerType: 'time' | 'condition';
  triggerCondition?: string;
}

export interface CreateTaskRequest {
  nodeId: number;
  taskType: string;
  taskName: string;
  description: string;
  executor: 'doctor' | 'nurse' | 'patient' | 'system';
  required: boolean;
  reminderEnabled: boolean;
  reminderDays?: number;
}

// ==================== 患者管理 ====================

export interface Patient {
  id: number;
  patientId: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  phone: string;
  idCard?: string;
  diagnosis: string;
  diagnosisDate: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'completed' | 'paused' | 'archived';
  assignedPathway?: number;
  assignedPathwayName?: string;
  createdAt: string;
  remark?: string;
}

export interface CreatePatientRequest {
  name: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  phone: string;
  idCard?: string;
  diagnosis: string;
  diagnosisDate: string;
  riskLevel: 'low' | 'medium' | 'high';
  remark?: string;
}

export interface UpdatePatientRequest extends Partial<CreatePatientRequest> {
  id: number;
}

export interface AssignPathwayRequest {
  patientId: number;
  pathwayId: number;
}

export interface PatientDetail extends Patient {
  pathwayProgress?: PathwayProgress;
  healthRecords?: HealthRecord[];
  followupRecords?: FollowupRecord[];
  questionnaireResults?: QuestionnaireResult[];
}

export interface PathwayProgress {
  pathwayId: number;
  pathwayName: string;
  currentNode: number;
  currentNodeName: string;
  completedNodes: number;
  totalNodes: number;
  startDate: string;
  expectedEndDate: string;
  progress: number;
}

export interface HealthRecord {
  id: number;
  recordDate: string;
  recordType: string;
  indicators: {
    indicatorCode: string;
    indicatorName: string;
    value: number;
    unit: string;
    isNormal: boolean;
  }[];
  remark?: string;
}

export interface FollowupRecord {
  id: number;
  followupDate: string;
  followupType: string;
  content: string;
  doctor: string;
  nextFollowupDate?: string;
}

// ==================== HIV管理分组 ====================

// 研究（Study）类型定义
export interface Study {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'archived';
  createdAt: string;
  createdBy: string;
  groupCount: number; // 关联的分组数量
}

export interface CreateStudyRequest {
  name: string;
  description: string;
}

export interface UpdateStudyRequest extends Partial<CreateStudyRequest> {
  id: number;
}

export interface HIVGroup {
  id: number;
  studyId: number; // 关联的研究ID
  studyName?: string; // 研究名称（便于显示）
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  targetCount: number;
  currentCount: number;
  status: 'active' | 'completed' | 'archived';
  consentForm: {
    title: string;
    content: string;
    version: string;
    uploadedFile?: {
      name: string;
      url: string;
      uploadDate: string;
    };
  };
  questionnaires: Questionnaire[];
  stats: {
    totalSubjects: number;
    consentSigned: number;
    questionnaireCompleted: number;
    kitShipped: number;
    resultUploaded: number;
  };
}

export interface CreateHIVGroupRequest {
  studyId: number; // 所属研究ID
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  targetCount: number;
  consentTitle: string;
  consentContent: string;
  consentVersion: string;
  uploadedFileName?: string;
  uploadedFileUrl?: string;
}

export interface UpdateHIVGroupRequest extends Partial<CreateHIVGroupRequest> {
  id: number;
}

export interface HIVSubject {
  id: number;
  groupId: number;
  subjectNumber: string;
  name: string;
  phone: string;
  status: 'enrolled-pending-consent' | 'enrolled-pending-questionnaire' | 'kit-to-ship' | 
          'kit-shipped' | 'result-uploaded' | 'needs-contact' | 'high-risk-urgent' | 'result-reviewed';
  enrollmentDate: string;
  consentSigned: boolean;
  consentSignedTime?: string;
  consentIP?: string;
  consentHash?: string;
  baselineQuestionnaire: boolean;
  baselineQuestionnaireTime?: string;
  followupQuestionnaires?: {
    id: string;
    type: string;
    sentDate: string;
    completedDate?: string;
    status: 'pending' | 'completed';
  }[];
  kitRequested: boolean;
  kitRequestedDate?: string;
  shippingAddress?: string;
  kitShipped: boolean;
  kitShippedDate?: string;
  trackingNumber?: string;
  resultUploaded: boolean;
  resultUploadedDate?: string;
  testResult?: 'positive' | 'negative' | 'invalid' | 'retest';
  resultNote?: string;
  resultReviewedBy?: string;
  resultReviewedDate?: string;
  contactHistory?: ContactRecord[];
  urgent?: boolean;
  daysSinceShip?: number;
}

export interface CreateHIVSubjectRequest {
  groupId: number;
  subjectNumber: string;
  name: string;
  phone: string;
}

export interface UpdateHIVSubjectRequest extends Partial<CreateHIVSubjectRequest> {
  id: number;
}

export interface RecordShippingRequest {
  subjectId: number;
  trackingNumber: string;
  shippingDate: string;
  courier: string;
}

export interface ReviewResultRequest {
  subjectId: number;
  result: 'positive' | 'negative' | 'invalid' | 'retest';
  note?: string;
}

export interface AddContactRecordRequest {
  subjectId: number;
  type: 'phone' | 'message';
  content: string;
}

export interface ContactRecord {
  id: string;
  date: string;
  type: 'phone' | 'message' | 'system';
  content: string;
  operator: string;
}

// ==================== 问卷管理 ====================

export interface Questionnaire {
  id: string;
  title: string;
  type: 'baseline' | 'followup' | 'assessment';
  description: string;
  questions: Question[];
  createdAt: string;
  createdBy: string;
  status: 'draft' | 'published';
}

export interface Question {
  id: string;
  type: 'single' | 'multiple' | 'text' | 'scale';
  title: string;
  options?: string[];
  required: boolean;
  score?: number;
}

export interface CreateQuestionnaireRequest {
  title: string;
  type: 'baseline' | 'followup' | 'assessment';
  description: string;
  questions: Omit<Question, 'id'>[];
}

export interface UpdateQuestionnaireRequest extends Partial<CreateQuestionnaireRequest> {
  id: string;
}

export interface QuestionnaireResult {
  id: string;
  questionnaireId: string;
  questionnaireTitle: string;
  patientId: number;
  completedDate: string;
  answers: {
    questionId: string;
    questionTitle: string;
    answer: string | string[];
  }[];
  totalScore?: number;
}

// ==================== 知识库管理 ====================

export interface Knowledge {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  content: string;
  attachments?: {
    name: string;
    url: string;
    size: number;
  }[];
  createdAt: string;
  createdBy: string;
  viewCount: number;
  status: 'draft' | 'published';
}

export interface CreateKnowledgeRequest {
  title: string;
  category: string;
  keywords: string[];
  content: string;
  attachments?: {
    name: string;
    url: string;
    size: number;
  }[];
}

export interface UpdateKnowledgeRequest extends Partial<CreateKnowledgeRequest> {
  id: string;
}

// ==================== 指标管理 ====================

export interface Indicator {
  id: string;
  name: string;
  code: string;
  type: 'exam' | 'vital' | 'symptom';
  unit: string;
  normalMin: number;
  normalMax: number;
  alertThreshold?: number;
  alertLevel?: 'normal' | 'warning' | 'critical';
  createdAt: string;
}

export interface CreateIndicatorRequest {
  name: string;
  code: string;
  type: 'exam' | 'vital' | 'symptom';
  unit: string;
  normalMin: number;
  normalMax: number;
  alertThreshold?: number;
  alertLevel?: 'normal' | 'warning' | 'critical';
}

export interface UpdateIndicatorRequest extends Partial<CreateIndicatorRequest> {
  id: string;
}

// ==================== 任务类型管理 ====================

export interface TaskType {
  id: string;
  name: string;
  category: 'exam' | 'medication' | 'education' | 'questionnaire' | 'followup' | 'other';
  defaultExecutor: 'doctor' | 'nurse' | 'patient' | 'system';
  description?: string;
  defaultInstruction?: string;
  createdAt: string;
  usageCount: number;
}

export interface CreateTaskTypeRequest {
  name: string;
  category: 'exam' | 'medication' | 'education' | 'questionnaire' | 'followup' | 'other';
  defaultExecutor: 'doctor' | 'nurse' | 'patient' | 'system';
  description?: string;
  defaultInstruction?: string;
}

export interface UpdateTaskTypeRequest extends Partial<CreateTaskTypeRequest> {
  id: string;
}

// ==================== 医生移动端 ====================

export interface DoctorPatient {
  id: number;
  patientId: string;
  name: string;
  age: number;
  gender: string;
  diagnosis: string;
  riskLevel: string;
  hasPendingTasks: boolean;
  hasAlerts: boolean;
  lastFollowupDate?: string;
  nextFollowupDate?: string;
  pendingTaskCount: number;
  alertCount: number;
}

export interface PatientTask {
  id: string;
  taskName: string;
  taskType: string;
  dueDate: string;
  status: 'pending' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
}

export interface CompleteTaskRequest {
  taskId: string;
  patientId: number;
  completedDate: string;
  note?: string;
}

export interface AddFollowupRecordRequest {
  patientId: number;
  followupDate: string;
  followupType: string;
  content: string;
  nextFollowupDate?: string;
}

// ==================== 文件上传 ====================

export interface UploadFileRequest {
  file: File;
  category: 'consent' | 'attachment' | 'result' | 'other';
}

export interface UploadFileResponse {
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadDate: string;
}