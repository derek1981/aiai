/**
 * Mock 数据
 * 所有模块的模拟数据
 */

import {
  Pathway,
  Patient,
  HIVGroup,
  HIVSubject,
  Questionnaire,
  Knowledge,
  Indicator,
  TaskType,
  DoctorPatient,
} from '../types';

// ==================== 路径管理 Mock数据 ====================

export const mockPathways: Pathway[] = [
  {
    id: 1,
    name: '糖尿病综合管理路径',
    diseaseType: '糖尿病',
    description: '针对2型糖尿病患者的全周期管理路径，包含血糖监测、用药管理、饮食指导等',
    estimatedDuration: 90,
    status: 'published',
    createdAt: '2024-09-01',
    createdBy: '张医生',
    nodes: [
      {
        id: 1,
        nodeNumber: 1,
        nodeName: '入组评估',
        executeTime: 0,
        description: '患者入组时的初始评估',
        triggerType: 'time',
        tasks: [
          {
            id: 1,
            taskType: '问卷填写',
            taskName: '糖尿病基线问卷',
            description: '收集患者基本信息和病史',
            executor: 'patient',
            required: true,
            reminderEnabled: true,
            reminderDays: 1,
          },
          {
            id: 2,
            taskType: '检验检查',
            taskName: '空腹血糖检测',
            description: '测量空腹血糖值',
            executor: 'patient',
            required: true,
            reminderEnabled: true,
            reminderDays: 1,
          },
        ],
      },
      {
        id: 2,
        nodeNumber: 2,
        nodeName: '30天随访',
        executeTime: 30,
        description: '入组后第30天的随访',
        triggerType: 'time',
        tasks: [
          {
            id: 3,
            taskType: '随访',
            taskName: '电话随访',
            description: '了解患者用药情况和血糖控制情况',
            executor: 'doctor',
            required: true,
            reminderEnabled: true,
            reminderDays: 2,
          },
        ],
      },
    ],
  },
  {
    id: 2,
    name: '高血压管理路径',
    diseaseType: '高血压',
    description: '高血压患者的血压监测和用药管理',
    estimatedDuration: 60,
    status: 'published',
    createdAt: '2024-09-15',
    createdBy: '李医生',
    nodes: [],
  },
  {
    id: 3,
    name: '冠心病康复路径',
    diseaseType: '冠心病',
    description: '冠心病患者的康复指导和定期监测',
    estimatedDuration: 180,
    status: 'draft',
    createdAt: '2024-10-01',
    createdBy: '王医生',
    nodes: [],
  },
];

// ==================== 患者管理 Mock数据 ====================

export const mockPatients: Patient[] = [
  {
    id: 1,
    patientId: 'P20241102001',
    name: '张三',
    gender: 'male',
    age: 58,
    phone: '13812345678',
    idCard: '110101196601011234',
    diagnosis: '2型糖尿病',
    diagnosisDate: '2024-08-15',
    riskLevel: 'medium',
    status: 'in-progress',
    assignedPathway: 1,
    assignedPathwayName: '糖尿病综合管理路径',
    createdAt: '2024-09-01',
    remark: '患者依从性良好',
  },
  {
    id: 2,
    patientId: 'P20241102002',
    name: '李四',
    gender: 'female',
    age: 65,
    phone: '13987654321',
    diagnosis: '高血压',
    diagnosisDate: '2024-07-20',
    riskLevel: 'high',
    status: 'in-progress',
    assignedPathway: 2,
    assignedPathwayName: '高血压管理路径',
    createdAt: '2024-09-10',
  },
  {
    id: 3,
    patientId: 'P20241102003',
    name: '王五',
    gender: 'male',
    age: 72,
    phone: '13611112222',
    diagnosis: '冠心病',
    diagnosisDate: '2024-09-01',
    riskLevel: 'high',
    status: 'pending',
    createdAt: '2024-10-15',
  },
  {
    id: 4,
    patientId: 'P20241102004',
    name: '赵六',
    gender: 'female',
    age: 45,
    phone: '13733334444',
    diagnosis: '2型糖尿病',
    diagnosisDate: '2024-09-20',
    riskLevel: 'low',
    status: 'in-progress',
    assignedPathway: 1,
    assignedPathwayName: '糖尿病综合管理路径',
    createdAt: '2024-10-01',
  },
];

// ==================== HIV管理分组 Mock数据 ====================

export const mockHIVGroups: HIVGroup[] = [
  {
    id: 1,
    studyId: 1, // HIV预防研究
    studyName: 'HIV预防研究',
    name: 'HIV预防研究第一期',
    description: '针对高危人群的HIV预防干预研究',
    startDate: '2024-09-01',
    targetCount: 100,
    currentCount: 45,
    status: 'active',
    consentForm: {
      title: 'HIV阴性人群随访研究知情同意书',
      content: `尊敬的研究参与者：

感谢您参与本研究。在决定是否参加之前，请仔细阅读以下内容：

一、研究目的
本研究旨在了解HIV阴性人群的健康状况变化，为相关预防措施提供科学依据。

二、研究流程
1. 签署电子知情同意书
2. 填写基线问卷
3. 接收并使用自检试剂
4. 上传自检结果
5. 定期填写随访问卷

三、权利与义务
您有权在任何时候退出本研究，这不会影响您的正常医疗服务。我们将严格保护您的个人隐私。

四、隐私保护
您的所有数据将被匿名化处理，仅用于科学研究目的。`,
      version: 'v1.0',
      uploadedFile: {
        name: 'HIV研究知情同意书v1.0.pdf',
        url: '#',
        uploadDate: '2024-09-01',
      },
    },
    questionnaires: [
      {
        id: 'q1',
        title: 'HIV研究基线问卷',
        type: 'baseline',
        description: '入组时必填的基线问卷',
        questions: [
          {
            id: 'q1-1',
            type: 'single',
            title: '您的性别',
            options: ['男', '女', '其他'],
            required: true,
          },
          {
            id: 'q1-2',
            type: 'text',
            title: '您的年龄',
            required: true,
          },
          {
            id: 'q1-3',
            type: 'multiple',
            title: '您是否有以下高危行为（多选）',
            options: ['无保护性行为', '共用针具', '输血史', '其他'],
            required: true,
          },
        ],
        createdAt: '2024-09-01',
        createdBy: '研究员A',
        status: 'published',
      },
    ],
    stats: {
      totalSubjects: 45,
      consentSigned: 42,
      questionnaireCompleted: 38,
      kitShipped: 35,
      resultUploaded: 30,
    },
  },
  {
    id: 2,
    studyId: 1, // HIV预防研究
    studyName: 'HIV预防研究',
    name: 'HIV预防研究第二期',
    description: '扩大样本量的二期研究',
    startDate: '2024-10-15',
    targetCount: 200,
    currentCount: 15,
    status: 'active',
    consentForm: {
      title: 'HIV阴性人群随访研究知情同意书（第二期）',
      content: '（知情同意书内容）',
      version: 'v2.0',
    },
    questionnaires: [],
    stats: {
      totalSubjects: 15,
      consentSigned: 15,
      questionnaireCompleted: 12,
      kitShipped: 10,
      resultUploaded: 5,
    },
  },
];

export const mockHIVSubjects: HIVSubject[] = [
  {
    id: 1,
    groupId: 1,
    subjectNumber: 'HIV2024001',
    name: '张某某',
    phone: '138****1234',
    status: 'enrolled-pending-consent',
    enrollmentDate: '2024-11-01',
    consentSigned: false,
    baselineQuestionnaire: false,
    kitRequested: false,
    kitShipped: false,
    resultUploaded: false,
    contactHistory: [
      {
        id: '1',
        date: '2024-11-01 10:30',
        type: 'system',
        content: '研究对象成功入组',
        operator: '系统',
      },
    ],
  },
  {
    id: 2,
    groupId: 1,
    subjectNumber: 'HIV2024002',
    name: '李某某',
    phone: '139****5678',
    status: 'enrolled-pending-questionnaire',
    enrollmentDate: '2024-10-28',
    consentSigned: true,
    consentSignedTime: '2024-10-28 14:20:15',
    consentIP: '192.168.1.100',
    consentHash: 'SHA256:a3b5c9d2e1f4g5h6i7j8k9l0m1n2o3p4',
    baselineQuestionnaire: false,
    kitRequested: false,
    kitShipped: false,
    resultUploaded: false,
    contactHistory: [
      {
        id: '1',
        date: '2024-10-28 14:20',
        type: 'system',
        content: '研究对象成功入组',
        operator: '系统',
      },
      {
        id: '2',
        date: '2024-10-28 14:30',
        type: 'system',
        content: '已签署知情同意书',
        operator: '系统',
      },
    ],
  },
  {
    id: 3,
    groupId: 1,
    subjectNumber: 'HIV2024003',
    name: '王某某',
    phone: '136****9012',
    status: 'kit-to-ship',
    enrollmentDate: '2024-10-25',
    consentSigned: true,
    consentSignedTime: '2024-10-25 09:15:30',
    consentIP: '192.168.1.101',
    consentHash: 'SHA256:b4c6d0e2f5g7h8i9j0k1l2m3n4o5p6q7',
    baselineQuestionnaire: true,
    baselineQuestionnaireTime: '2024-10-25 10:30:00',
    kitRequested: true,
    kitRequestedDate: '2024-10-26',
    shippingAddress: '北京市朝阳区建国路88号SOHO现代城A座1201室',
    kitShipped: false,
    resultUploaded: false,
    contactHistory: [],
  },
  {
    id: 4,
    groupId: 1,
    subjectNumber: 'HIV2024004',
    name: '刘某某',
    phone: '137****3456',
    status: 'kit-shipped',
    enrollmentDate: '2024-10-20',
    consentSigned: true,
    consentSignedTime: '2024-10-20 11:00:00',
    consentIP: '192.168.1.102',
    consentHash: 'SHA256:c5d7e1f3g6h9i0j2k4l5m7n8o0p1q3r4',
    baselineQuestionnaire: true,
    baselineQuestionnaireTime: '2024-10-20 15:30:00',
    kitRequested: true,
    kitRequestedDate: '2024-10-21',
    shippingAddress: '上海市浦东新区世纪大道100号环球金融中心',
    kitShipped: true,
    kitShippedDate: '2024-10-22',
    trackingNumber: 'SF1234567890',
    daysSinceShip: 11,
    resultUploaded: false,
    contactHistory: [],
  },
  {
    id: 5,
    groupId: 1,
    subjectNumber: 'HIV2024005',
    name: '陈某某',
    phone: '135****7890',
    status: 'result-uploaded',
    enrollmentDate: '2024-10-15',
    consentSigned: true,
    consentSignedTime: '2024-10-15 09:00:00',
    consentIP: '192.168.1.103',
    consentHash: 'SHA256:d6e8f2g4h7i1j3k5l6m8n9o1p2q4r5s6',
    baselineQuestionnaire: true,
    baselineQuestionnaireTime: '2024-10-15 14:00:00',
    kitRequested: true,
    kitRequestedDate: '2024-10-16',
    shippingAddress: '广州市天河区珠江新城花城大道1号',
    kitShipped: true,
    kitShippedDate: '2024-10-17',
    trackingNumber: 'SF0987654321',
    daysSinceShip: 16,
    resultUploaded: true,
    resultUploadedDate: '2024-10-25 18:30:00',
    contactHistory: [],
  },
];

// ==================== 问卷管理 Mock数据 ====================

export const mockQuestionnaires: Questionnaire[] = [
  {
    id: 'q1',
    title: '糖尿病基线问卷',
    type: 'baseline',
    description: '用于评估糖尿病患者的基本情况',
    questions: [
      {
        id: 'q1-1',
        type: 'single',
        title: '您的���别',
        options: ['男', '女'],
        required: true,
      },
      {
        id: 'q1-2',
        type: 'text',
        title: '您的年龄',
        required: true,
      },
      {
        id: 'q1-3',
        type: 'single',
        title: '您确诊糖尿病多久了？',
        options: ['1年以内', '1-3年', '3-5年', '5年以上'],
        required: true,
      },
      {
        id: 'q1-4',
        type: 'multiple',
        title: '您目前有哪些并发症？（多选）',
        options: ['视网膜病变', '肾病', '神经病变', '心血管疾病', '无'],
        required: true,
      },
      {
        id: 'q1-5',
        type: 'scale',
        title: '您对目前的血糖控制满意度（0-10分）',
        required: true,
        score: 10,
      },
    ],
    createdAt: '2024-09-01',
    createdBy: '张医生',
    status: 'published',
  },
  {
    id: 'q2',
    title: '高血压随访问卷',
    type: 'followup',
    description: '用于高血压患者的定期随访',
    questions: [
      {
        id: 'q2-1',
        type: 'text',
        title: '本次测量的收缩压（mmHg）',
        required: true,
      },
      {
        id: 'q2-2',
        type: 'text',
        title: '本次测量的舒张压（mmHg）',
        required: true,
      },
      {
        id: 'q2-3',
        type: 'single',
        title: '最近一周是否按时服药？',
        options: ['是', '否'],
        required: true,
      },
      {
        id: 'q2-4',
        type: 'multiple',
        title: '最近有哪些不适症状？（多选）',
        options: ['头晕', '头痛', '心悸', '胸闷', '无'],
        required: true,
      },
    ],
    createdAt: '2024-09-10',
    createdBy: '李医生',
    status: 'published',
  },
];

// ==================== 知识库管理 Mock数据 ====================

export const mockKnowledge: Knowledge[] = [
  {
    id: 'k1',
    title: '糖尿病饮食指南',
    category: '健康宣教',
    keywords: ['糖尿病', '饮食', '营养'],
    content: `
# 糖尿病饮食指南

## 饮食原则

1. **控制总热量**
   - 根据体重和活动量确定每日总热量
   - 避免暴饮暴食

2. **合理分配三大营养素**
   - 碳水化合物：50-60%
   - 蛋白质：15-20%
   - 脂肪：25-30%

3. **多吃高纤维食物**
   - 粗粮、蔬菜、豆类
   - 有助于控制血糖

## 推荐食物

- ✅ 全谷物：燕麦、糙米、全麦面包
- ✅ 蔬菜：绿叶菜、西兰花、番茄
- ✅ 优质蛋白：鱼、鸡胸肉、豆制品
- ✅ 坚果：核桃、杏仁（适量）

## 限制食物

- ❌ 精制糖：糖果、甜饮料
- ❌ 精白米面
- ❌ 高脂肪食物：肥肉、油炸食品
`,
    attachments: [
      {
        name: '糖尿病饮食金字塔.pdf',
        url: '#',
        size: 1024000,
      },
    ],
    createdAt: '2024-09-05',
    createdBy: '营养师王老师',
    viewCount: 156,
    status: 'published',
  },
  {
    id: 'k2',
    title: '高血压用药注意事项',
    category: '用药指导',
    keywords: ['高血压', '用药', '降压药'],
    content: `
# 高血压用药注意事项

## 用药原则

1. **按时服药**
   - 每天固定时间服药
   - 不可随意停药

2. **从小剂量开始**
   - 逐渐增加至有效剂量
   - 减少副作用

3. **联合用药**
   - 根据医生建议
   - 多种药物联合使用

## 常见副作用

- 头晕、乏力
- 咳嗽（ACEI类）
- 踝部水肿（CCB类）

## 注意事项

⚠️ 不要擅自停药或换药
⚠️ 定期监测血压
⚠️ 出现不适及时就医
`,
    createdAt: '2024-09-12',
    createdBy: '李医生',
    viewCount: 98,
    status: 'published',
  },
];

// ==================== 指标管理 Mock数据 ====================

export const mockIndicators: Indicator[] = [
  {
    id: 'i1',
    name: '空腹血糖',
    code: 'FPG',
    type: 'exam',
    unit: 'mmol/L',
    normalMin: 3.9,
    normalMax: 6.1,
    alertThreshold: 7.0,
    alertLevel: 'warning',
    createdAt: '2024-08-01',
  },
  {
    id: 'i2',
    name: '餐后2小时血糖',
    code: 'PG2H',
    type: 'exam',
    unit: 'mmol/L',
    normalMin: 3.9,
    normalMax: 7.8,
    alertThreshold: 11.1,
    alertLevel: 'critical',
    createdAt: '2024-08-01',
  },
  {
    id: 'i3',
    name: '糖化血红蛋白',
    code: 'HbA1c',
    type: 'exam',
    unit: '%',
    normalMin: 4.0,
    normalMax: 6.0,
    alertThreshold: 7.0,
    alertLevel: 'warning',
    createdAt: '2024-08-01',
  },
  {
    id: 'i4',
    name: '收缩压',
    code: 'SBP',
    type: 'vital',
    unit: 'mmHg',
    normalMin: 90,
    normalMax: 140,
    alertThreshold: 160,
    alertLevel: 'critical',
    createdAt: '2024-08-01',
  },
  {
    id: 'i5',
    name: '舒张压',
    code: 'DBP',
    type: 'vital',
    unit: 'mmHg',
    normalMin: 60,
    normalMax: 90,
    alertThreshold: 100,
    alertLevel: 'warning',
    createdAt: '2024-08-01',
  },
];

// ==================== 任务类型管理 Mock数据 ====================

export const mockTaskTypes: TaskType[] = [
  {
    id: 't1',
    name: '血糖监测',
    category: 'exam',
    defaultExecutor: 'patient',
    description: '定期监测血糖值',
    defaultInstruction: '每天早晨空腹测量血糖，记录数值',
    createdAt: '2024-08-01',
    usageCount: 15,
  },
  {
    id: 't2',
    name: '用药提醒',
    category: 'medication',
    defaultExecutor: 'patient',
    description: '提醒患者按时服药',
    defaultInstruction: '请按医嘱按时服药，不可漏服',
    createdAt: '2024-08-01',
    usageCount: 28,
  },
  {
    id: 't3',
    name: '电话随访',
    category: 'followup',
    defaultExecutor: 'doctor',
    description: '医生电话随访患者',
    defaultInstruction: '了解患者病情变化，解答疑问',
    createdAt: '2024-08-01',
    usageCount: 42,
  },
  {
    id: 't4',
    name: '健康宣教',
    category: 'education',
    defaultExecutor: 'system',
    description: '推送健康知识',
    defaultInstruction: '系统自动推送相关健康知识',
    createdAt: '2024-08-01',
    usageCount: 35,
  },
  {
    id: 't5',
    name: '问卷填写',
    category: 'questionnaire',
    defaultExecutor: 'patient',
    description: '患者填写评估问卷',
    defaultInstruction: '请认真填写问卷，如实反映您的情况',
    createdAt: '2024-08-01',
    usageCount: 22,
  },
];

// ==================== 医生移动端 Mock数据 ====================

export const mockDoctorPatients: DoctorPatient[] = [
  {
    id: 1,
    patientId: 'P20241102001',
    name: '张三',
    age: 58,
    gender: '男',
    diagnosis: '2型糖尿病',
    riskLevel: '中危',
    hasPendingTasks: true,
    hasAlerts: true,
    lastFollowupDate: '2024-10-25',
    nextFollowupDate: '2024-11-10',
    pendingTaskCount: 3,
    alertCount: 1,
  },
  {
    id: 2,
    patientId: 'P20241102002',
    name: '李四',
    age: 65,
    gender: '女',
    diagnosis: '高血压',
    riskLevel: '高危',
    hasPendingTasks: true,
    hasAlerts: true,
    lastFollowupDate: '2024-10-28',
    nextFollowupDate: '2024-11-05',
    pendingTaskCount: 2,
    alertCount: 2,
  },
  {
    id: 3,
    patientId: 'P20241102004',
    name: '赵六',
    age: 45,
    gender: '女',
    diagnosis: '2型糖尿病',
    riskLevel: '低危',
    hasPendingTasks: false,
    hasAlerts: false,
    lastFollowupDate: '2024-10-30',
    nextFollowupDate: '2024-11-15',
    pendingTaskCount: 0,
    alertCount: 0,
  },
];