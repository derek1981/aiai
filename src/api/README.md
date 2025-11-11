# API 接口文档

本目录包含系统所有的API接口定义和Mock数据实现。

## 📁 目录结构

```
/api
├── types.ts              # 所有类型定义
├── client.ts             # API客户端配置
├── index.ts              # 统一导出
├── pathway.ts            # 路径管理API
├── patient.ts            # 患者管理API
├── hiv.ts                # HIV管理分组API
├── questionnaire.ts      # 问卷管理API
├── knowledge.ts          # 知识库管理API
├── indicator.ts          # 指标管理API
├── task-type.ts          # 任务类型管理API
├── doctor.ts             # 医生移动端API
└── mock/
    └── data.ts           # Mock数据
```

## 🚀 快速开始

### 1. 基本使用

```typescript
import { getPatients, createPatient } from '@/api';

// 获取患者列表
const fetchPatients = async () => {
  const response = await getPatients({ page: 1, pageSize: 10 });
  if (response.code === 200) {
    console.log(response.data);
  }
};

// 创建患者
const addPatient = async () => {
  const response = await createPatient({
    name: '张三',
    gender: 'male',
    age: 58,
    phone: '13812345678',
    diagnosis: '2型糖尿病',
    diagnosisDate: '2024-08-15',
    riskLevel: 'medium',
  });
  
  if (response.code === 200) {
    console.log('患者创建成功:', response.message);
  } else {
    console.error('创建失败:', response.message);
  }
};
```

### 2. 在React组件中使用

```typescript
import { useState, useEffect } from 'react';
import { getPatients, Patient, ApiResponse, PaginationResponse } from '@/api';
import { toast } from 'sonner';

function PatientList() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const response = await getPatients({ page: 1, pageSize: 20 });
      if (response.code === 200) {
        setPatients(response.data.list);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {loading ? '加载中...' : patients.map(p => <div key={p.id}>{p.name}</div>)}
    </div>
  );
}
```

## 📋 API 模块说明

### 1. 路径管理 (pathway.ts)

**功能：** 管理疾病管理路径、节点和任务

**主要接口：**
- `getPathways(params)` - 获取路径列表（分页）
- `getPathway(id)` - 获取路径详情
- `createPathway(data)` - 创建路径
- `updatePathway(data)` - 更新路径
- `deletePathway(id)` - 删除路径
- `createNode(data)` - 添加节点
- `deleteNode(pathwayId, nodeId)` - 删除节点
- `createTask(data)` - 添加任务
- `deleteTask(pathwayId, nodeId, taskId)` - 删除任务
- `publishPathway(id)` - 发布路径
- `archivePathway(id)` - 归档路径

**使用示例：**
```typescript
// 创建路径
const response = await createPathway({
  name: '糖尿病综合管理路径',
  diseaseType: '糖尿病',
  description: '针对2型糖尿病患者的全周期管理',
  estimatedDuration: 90,
});

// 添加节点
if (response.code === 200) {
  await createNode({
    pathwayId: response.data.id,
    nodeName: '入组评估',
    executeTime: 0,
    description: '患者入组时的初始评估',
    triggerType: 'time',
  });
}
```

### 2. 患者管理 (patient.ts)

**功能：** 管理患者档案、路径分配、随访记录

**主要接口：**
- `getPatients(params)` - 获取患者列表
- `getPatient(id)` - 获取患者详情
- `createPatient(data)` - 创建患者
- `updatePatient(data)` - 更新患者
- `deletePatient(id)` - 删除患者
- `assignPathway(data)` - 分配路径（单个）
- `batchAssignPathway(data)` - 批量分配路径 ⭐ 新增
- `addFollowupRecord(data)` - 添加随访记录
- `exportPatients(filters)` - 导出患者列表

**使用示例：**
```typescript
// 创建患者
const patient = await createPatient({
  name: '张三',
  gender: 'male',
  age: 58,
  phone: '13812345678',
  diagnosis: '2型糖尿病',
  diagnosisDate: '2024-08-15',
  riskLevel: 'medium',
});

// 分配路径（单个）
await assignPathway({
  patientId: patient.data.id,
  pathwayId: 1,
});

// 批量分配路径
await batchAssignPathway({
  patientIds: [1, 2, 3, 4],
  pathwayId: 1,
  pathwayName: '糖尿病综合管理路径',
});

// 添加随访记录
await addFollowupRecord({
  patientId: patient.data.id,
  followupDate: '2024-11-02',
  followupType: '电话随访',
  content: '患者血糖控制良好',
  nextFollowupDate: '2024-11-17',
});
```

### 3. HIV管理分组 (hiv.ts)

**功能：** 管理HIV研究分组和研究对象

**主要接口：**
- `getHIVGroups()` - 获取分组列表
- `getHIVGroup(id)` - 获取分组详情
- `createHIVGroup(data)` - 创建分组
- `updateHIVGroup(data)` - 更新分组
- `getHIVSubjects(params)` - 获取研究对象列表
- `getHIVSubject(id)` - 获取研究对象详情
- `createHIVSubject(data)` - 新增入组
- `recordShipping(data)` - 录入快递信息
- `reviewResult(data)` - 审核结果
- `addContactRecord(data)` - 添加联系记录
- `signConsent(subjectId)` - 签署知情同意书（模拟）
- `completeBaselineQuestionnaire(subjectId)` - 完成基线问卷（模拟）

**使用示例：**
```typescript
// 创建分组
const group = await createHIVGroup({
  name: 'HIV预防研究第一期',
  description: '针对高危人群的HIV预防干预研究',
  startDate: '2024-09-01',
  targetCount: 100,
  consentTitle: 'HIV阴性人群随访研究知情同意书',
  consentContent: '（完整内容）',
  consentVersion: 'v1.0',
});

// 新增入组
const subject = await createHIVSubject({
  groupId: group.data.id,
  subjectNumber: 'HIV2024001',
  name: '张某某',
  phone: '138****1234',
});

// 录入快递信息
await recordShipping({
  subjectId: subject.data.id,
  trackingNumber: 'SF1234567890',
  shippingDate: '2024-11-02',
  courier: 'SF',
});

// 审核结果
await reviewResult({
  subjectId: subject.data.id,
  result: 'negative',
  note: '检测结果正常',
});
```

### 4. 问卷管理 (questionnaire.ts)

**功能：** 管理问卷、问题和答题结果

**主要接口：**
- `getQuestionnaires(params)` - 获取问卷列表
- `getQuestionnaire(id)` - 获取问卷详情
- `createQuestionnaire(data)` - 创建问卷
- `updateQuestionnaire(data)` - 更新问卷
- `deleteQuestionnaire(id)` - 删除问卷
- `publishQuestionnaire(id)` - 发布问卷
- `duplicateQuestionnaire(id)` - 复制问卷
- `getQuestionnaireResults(params)` - 获取问卷结果

**使用示例：**
```typescript
// 创建问卷
const questionnaire = await createQuestionnaire({
  title: '糖尿病基线问卷',
  type: 'baseline',
  description: '用于评估糖尿病患者的基本情况',
  questions: [
    {
      type: 'single',
      title: '您的性别',
      options: ['男', '女'],
      required: true,
    },
    {
      type: 'text',
      title: '您的年龄',
      required: true,
    },
  ],
});

// 发布问卷
await publishQuestionnaire(questionnaire.data.id);
```

### 5. 知识库管理 (knowledge.ts)

**功能：** 管理健康知识内容

**主要接口：**
- `getKnowledge(params)` - 获取知识列表
- `getKnowledgeDetail(id)` - 获取知识详情
- `createKnowledge(data)` - 创建知识
- `updateKnowledge(data)` - 更新知识
- `deleteKnowledge(id)` - 删除知识
- `publishKnowledge(id)` - 发布知识
- `getKnowledgeCategories()` - 获取知识分类

**使用示例：**
```typescript
// 创建知识
const knowledge = await createKnowledge({
  title: '糖尿病饮食指南',
  category: '健康宣教',
  keywords: ['糖尿病', '饮食', '营养'],
  content: '# 糖尿病饮食指南\n\n...',
  attachments: [
    {
      name: '糖尿病饮食金字塔.pdf',
      url: '/uploads/diet-pyramid.pdf',
      size: 1024000,
    },
  ],
});
```

### 6. 指标管理 (indicator.ts)

**功能：** 管理健康指标和阈值配置

**主要接口：**
- `getIndicators(params)` - 获取指标列表
- `getIndicator(id)` - 获取指标详情
- `createIndicator(data)` - 创建指标
- `updateIndicator(data)` - 更新指标
- `deleteIndicator(id)` - 删除指标
- `importIndicators(indicators)` - 批量导入指标

**使用示例：**
```typescript
// 创建指标
const indicator = await createIndicator({
  name: '空腹血糖',
  code: 'FPG',
  type: 'exam',
  unit: 'mmol/L',
  normalMin: 3.9,
  normalMax: 6.1,
  alertThreshold: 7.0,
  alertLevel: 'warning',
});
```

### 7. 任务类型管理 (task-type.ts)

**功能：** 管理路径任务类型

**主要接口：**
- `getTaskTypes(params)` - 获取任务类型列表
- `getTaskType(id)` - 获取任务类型详情
- `createTaskType(data)` - 创建任务类型
- `updateTaskType(data)` - 更新任务类型
- `deleteTaskType(id)` - 删除任务类型
- `incrementTaskTypeUsage(id)` - 增加使用次数
- `decrementTaskTypeUsage(id)` - 减少使用次数

**使用示例：**
```typescript
// 创建任务类型
const taskType = await createTaskType({
  name: '血糖监测',
  category: 'exam',
  defaultExecutor: 'patient',
  description: '定期监测血糖值',
  defaultInstruction: '每天早晨空腹测量血糖，记录数值',
});
```

### 8. 医生移动端 (doctor.ts)

**功能：** 医生端患者管理和任务处理

**主要接口：**
- `getDoctorPatients(params)` - 获取医生的患者列表
- `getPatientTasks(patientId)` - 获取患者任务列表
- `completeTask(data)` - 完成任务
- `getPatientAlerts(patientId)` - 获取患者预警
- `getPatientHealthRecords(patientId)` - 获取健康档案

**使用示例：**
```typescript
// 获取待办患者
const patients = await getDoctorPatients({ filter: 'pending' });

// 完成任务
await completeTask({
  taskId: 't1',
  patientId: 1,
  completedDate: '2024-11-02',
  note: '血糖监测完成，数值正常',
});
```

## 🔧 高级用法

### 错误处理

```typescript
try {
  const response = await createPatient(data);
  
  if (response.code === 200) {
    toast.success(response.message);
  } else if (response.code === 400) {
    toast.error('请求参数错误: ' + response.message);
  } else if (response.code === 404) {
    toast.error('资源不存在');
  } else {
    toast.error('操作失败: ' + response.message);
  }
} catch (error) {
  console.error('网络错误:', error);
  toast.error('网络请求失败，请稍后重试');
}
```

### 并发请求

```typescript
const [pathways, patients, questionnaires] = await Promise.all([
  getPathways({ page: 1, pageSize: 10 }),
  getPatients({ page: 1, pageSize: 10 }),
  getQuestionnaires({ status: 'published' }),
]);
```

### 自定义Hook

```typescript
function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (params?: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getPatients(params);
      if (response.code === 200) {
        setPatients(response.data.list);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const create = async (data: CreatePatientRequest) => {
    const response = await createPatient(data);
    if (response.code === 200) {
      await load();
      toast.success(response.message);
      return true;
    } else {
      toast.error(response.message);
      return false;
    }
  };

  return { patients, loading, error, load, create };
}

// 使用
function PatientList() {
  const { patients, loading, load, create } = usePatients();

  useEffect(() => {
    load();
  }, []);

  return <div>...</div>;
}
```

## 🎯 Mock数据说明

当前所有API都使用Mock数据，数据存储在内存中，刷新页面后会重置。

### 切换到真实API

修改 `/api/client.ts` 中的配置：

```typescript
// 设置为false使用真实API
const USE_MOCK = false;

// 配置真实API地址
const API_BASE_URL = 'https://api.yourserver.com';
```

### Mock数据重置

每个模块都提供了重置函数：

```typescript
import { 
  resetPathwaysMockData,
  resetPatientsMockData,
  resetHIVMockData,
} from '@/api';

// 重置所有Mock数据
resetPathwaysMockData();
resetPatientsMockData();
resetHIVMockData();
```

## 📝 响应格式

所有API响应都遵循统一格式：

```typescript
{
  code: 200,              // 状态码：200成功，400参数错误，404不存在，500服务器错误
  message: "Success",     // 提示信息
  data: { ... },          // 响应数据
  timestamp: 1699012345678 // 时间戳
}
```

分页响应格式：

```typescript
{
  code: 200,
  message: "Success",
  data: {
    list: [...],        // 数据列表
    total: 100,         // 总记录数
    page: 1,            // 当前页
    pageSize: 20        // 每页大小
  },
  timestamp: 1699012345678
}
```

## 🔒 认证说明

API客户端支持Token认证：

```typescript
import { apiClient } from '@/api';

// 设置Token
apiClient.setToken('your-auth-token');

// 清除Token
apiClient.clearToken();
```

Token会自动添加到请求头：
```
Authorization: Bearer your-auth-token
```

## 📊 API调用示例汇总

```typescript
// 1. 路径管理流程
const pathway = await createPathway({...});
const node = await createNode({...});
const task = await createTask({...});
await publishPathway(pathway.data.id);

// 2. 患者管理流程
const patient = await createPatient({...});
await assignPathway({ patientId, pathwayId });
await addFollowupRecord({...});

// 3. HIV研究流程
const group = await createHIVGroup({...});
const subject = await createHIVSubject({...});
await signConsent(subject.data.id);
await completeBaselineQuestionnaire(subject.data.id);
await recordShipping({...});
await reviewResult({...});

// 4. 问卷管理流程
const questionnaire = await createQuestionnaire({...});
await publishQuestionnaire(questionnaire.data.id);

// 5. 医生端流程
const patients = await getDoctorPatients({ filter: 'pending' });
const tasks = await getPatientTasks(patientId);
await completeTask({...});
```

## 🐛 调试技巧

```typescript
// 1. 查看Mock延迟
import { mockDelay } from '@/api';
await mockDelay(2000); // 延迟2秒

// 2. 查看请求响应
const response = await getPatients();
console.log('Response:', response);

// 3. 查看Mock数据
import { mockPatients } from '@/api/mock/data';
console.log('Mock Patients:', mockPatients);
```

---

**注意事项：**
- 所有日期格式使用 `YYYY-MM-DD`
- 所有日期时间格式使用 `YYYY-MM-DD HH:mm:ss`
- 手机号必须是11位数字
- 身份证号必须是18位或15位
- Mock数据在页面刷新后会重置
