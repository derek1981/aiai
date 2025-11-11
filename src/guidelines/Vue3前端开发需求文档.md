# Vue3前端开发需求文档

## 文档信息

| 项目名称 | 智能患者管理小程序系统 |
|---------|---------------------|
| 技术栈 | Vue 3 + TypeScript + Ant Design Vue + Vite |
| 版本号 | v1.0 |
| 编写日期 | 2024-11-09 |
| 文档类型 | 前端开发需求规格说明书 |

---

## 一、技术架构说明

### 1.1 核心技术栈

```typescript
{
  "framework": "Vue 3.3+",
  "language": "TypeScript 5.0+",
  "ui": "Ant Design Vue 4.x",
  "router": "Vue Router 4.x",
  "state": "Composition API + Pinia（可选）",
  "build": "Vite 4.x",
  "charts": "ECharts 5.x",
  "http": "Axios"
}
```

### 1.2 项目结构

```
vue-version/
├── src/
│   ├── api/                    # API接口层
│   │   ├── modules/            # 分模块API
│   │   ├── mock/               # Mock数据
│   │   ├── types.ts            # 类型定义
│   │   └── utils/              # HTTP工具
│   ├── views/                  # 页面组件
│   │   ├── dashboard/          # 数据概览
│   │   ├── patients/           # 患者管理
│   │   ├── pathways/           # 路径管理
│   │   ├── patient-pathway-match/  # 路径匹配
│   │   ├── approval/           # 审批管理
│   │   ├── tasktypes/          # 任务类型
│   │   ├── indicators/         # 指标管理
│   │   ├── knowledge/          # 知识库
│   │   ├── questionnaire/      # 问卷管理
│   │   ├── hiv/                # HIV管理
│   │   └── doctor/             # 医生端
│   ├── components/             # 公共组件
│   ├── router/                 # 路由配置
│   ├── hooks/                  # 组合式函数
│   ├── layouts/                # 布局组件
│   ├── styles/                 # 全局样式
│   └── utils/                  # 工具函数
```

### 1.3 编码规范

**Vue组件规范：**
```vue
<template>
  <!-- 使用kebab-case命名自定义组件 -->
  <custom-component />
</template>

<script setup lang="ts">
// 使用Composition API
import { ref, computed, onMounted } from 'vue';

// 类型定义
interface Props {
  title: string;
  items: Item[];
}

// 使用defineProps
const props = defineProps<Props>();

// 响应式数据
const count = ref(0);

// 计算属性
const doubleCount = computed(() => count.value * 2);

// 生命周期
onMounted(() => {
  // 初始化逻辑
});
</script>

<style scoped>
/* 组件样式 */
</style>
```

**TypeScript规范：**
```typescript
// 接口定义使用PascalCase
interface UserInfo {
  id: number;
  name: string;
}

// 类型别名使用PascalCase
type Status = 'active' | 'inactive';

// 常量使用UPPER_SNAKE_CASE
const API_BASE_URL = '/api';

// 函数使用camelCase
function fetchUserData(): Promise<UserInfo> {
  // ...
}
```

---

## 二、模块功能需求

### 2.1 数据概览（Dashboard）

#### 2.1.1 页面路径
```
/dashboard
```

#### 2.1.2 页面初始化数据来源

| 数据项 | API接口 | 返回类型 | Mock数据位置 |
|-------|---------|---------|-------------|
| 统计数据 | `GET /api/dashboard/stats` | `DashboardStats` | `/api/mock/data/dashboard.ts` |
| 服务中患者数 | - | `number` | 硬编码：289 |
| 累计管理患者 | - | `number` | 硬编码：1247 |
| 待回复咨询 | - | `number` | 硬编码：23 |
| 今日随访任务 | - | `number` | 硬编码：45 |
| 患者数趋势图 | - | `Array<{month: string, patients: number}>` | 组件内Mock |
| 随访覆盖率图 | - | `Array<{month: string, rate: number}>` | 组件内Mock |

#### 2.1.3 组件说明

**统计卡片（a-statistic）：**
```vue
<a-statistic
  title="服务中患者"
  :value="289"
  :value-style="{ color: '#1890ff' }"
>
  <template #prefix>
    <UserOutlined />
  </template>
</a-statistic>
```

**属性：**
- `title`: 统计项标题
- `value`: 统计值
- `value-style`: 数值样式（包含颜色配置）
- `prefix`: 前缀图标插槽

#### 2.1.4 图表初始化

**ECharts图表生命周期：**
```typescript
const trendChartRef = ref<HTMLDivElement>();
let trendChart: echarts.ECharts | null = null;

// 组件挂载时初始化
onMounted(() => {
  initCharts();
  window.addEventListener('resize', handleResize);
});

// 组件卸载时销毁
onUnmounted(() => {
  if (trendChart) {
    trendChart.dispose();
  }
  window.removeEventListener('resize', handleResize);
});

// 初始化图表
const initCharts = () => {
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value);
    trendChart.setOption({
      // 图表配置
    });
  }
};

// 窗口resize处理
const handleResize = () => {
  trendChart?.resize();
  coverageChart?.resize();
};
```

#### 2.1.5 业务说明

1. **页面功能**：展示患者管理系统的整体数据概况
2. **数据刷新**：页面进入时自动加载，无自动刷新
3. **图表展示**：
   - 患者数趋势图：显示近6个月服务患者数变化
   - 随访覆盖率图：显示近6个月随访覆盖率变化
4. **响应式适配**：使用Ant Design Vue栅格系统适配不同屏幕

---

### 2.2 患者管理（Patient Management）

#### 2.2.1 页面路径
```
/patients
```

#### 2.2.2 页面初始化数据来源

| 数据项 | API接口 | 请求方法 | 参数 | 返回类型 |
|-------|---------|---------|------|---------|
| 患者列表 | `/api/patients` | GET | `{page, pageSize}` | `PaginationResponse<Patient>` |
| 患者详情 | `/api/patients/:id` | GET | `{id}` | `PatientDetail` |
| 随访任务 | `/api/patients/:id/tasks` | GET | `{id}` | `Array<Task>` |
| 健康指标 | `/api/patients/:id/indicators` | GET | `{id}` | `Array<Indicator>` |
| 就诊记录 | `/api/patients/:id/records` | GET | `{id}` | `Array<Record>` |
| 咨询记录 | `/api/patients/:id/messages` | GET | `{id}` | `Array<Message>` |

**初始化流程：**
```typescript
const patients = ref<Patient[]>([]);
const selectedPatient = ref<Patient | null>(null);

onMounted(async () => {
  // 1. 加载患者列表
  await loadPatients();
  
  // 2. 如果有患者，默认选中第一个
  if (patients.value.length > 0) {
    await selectPatient(patients.value[0]);
  }
});

const loadPatients = async () => {
  try {
    const response = await patientApi.getPatientList({
      page: 1,
      pageSize: 100
    });
    patients.value = response.data.list;
  } catch (error) {
    message.error('加载患者列表失败');
  }
};

const selectPatient = async (patient: Patient) => {
  selectedPatient.value = patient;
  
  // 加载患者详细数据
  await Promise.all([
    loadFollowUpTasks(patient.id),
    loadHealthIndicators(patient.id),
    loadMedicalRecords(patient.id),
    loadMessages(patient.id)
  ]);
};
```

#### 2.2.3 Form组件事件说明

**1. 搜索框（a-input）：**
```vue
<a-input
  v-model:value="searchTerm"
  placeholder="搜索患者姓名或诊断"
  allow-clear
  @change="handleSearch"
>
  <template #prefix>
    <SearchOutlined />
  </template>
</a-input>
```

**事件：**
- `@change`: 输入变化时触发
- `@pressEnter`: 回车时触发（可选）

**Action：**
```typescript
const handleSearch = () => {
  // 实时过滤患者列表
  filteredPatients.value = patients.value.filter(p => 
    p.name.includes(searchTerm.value) || 
    p.diagnosis.includes(searchTerm.value)
  );
};
```

**2. 状态筛选标签（a-tag）：**
```vue
<a-tag 
  @click="setStatusFilter('active')" 
  :color="statusFilter === 'active' ? 'green' : ''"
>
  服务中 ({{ activeCount }})
</a-tag>
```

**事件：**
- `@click`: 点击标签时触发

**Action：**
```typescript
const setStatusFilter = (status: string) => {
  statusFilter.value = status;
  // 过滤列表
  applyFilters();
};
```

**3. 患者列表项点击：**
```vue
<a-list-item
  class="patient-item"
  :class="{ 'selected': selectedPatient?.id === item.id }"
  @click="selectPatient(item)"
>
```

**事件：**
- `@click`: 点击列表项时触发

**Action：**
```typescript
const selectPatient = async (patient: Patient) => {
  selectedPatient.value = patient;
  activeTab.value = 'profile'; // 重置到患者画像tab
  
  // 加载该患者的详细数据
  await loadPatientDetails(patient.id);
};
```

**4. Tab切换（a-tabs）：**
```vue
<a-tabs v-model:activeKey="activeTab">
  <a-tab-pane key="profile" tab="患者画像">
    <patient-profile :patient="selectedPatient" />
  </a-tab-pane>
  <a-tab-pane key="pathway" tab="随访计划">
    <!-- 随访计划内容 -->
  </a-tab-pane>
</a-tabs>
```

**事件：**
- `v-model:activeKey`: 双向绑定当前激活的tab

**Action：**
```typescript
const activeTab = ref('profile');

// Tab切换时自动触发对应数据加载（如果需要）
watch(activeTab, (newTab) => {
  if (newTab === 'indicators' && !healthIndicators.value.length) {
    loadHealthIndicators(selectedPatient.value!.id);
  }
});
```

**5. 编辑患者画像按钮：**
```vue
<a-button size="small" @click="showEditProfile">
  编辑画像
</a-button>
```

**事件：**
- `@click`: 点击按钮触发

**Action：**
```typescript
const editProfileVisible = ref(false);

const showEditProfile = () => {
  editProfileVisible.value = true;
};
```

**6. 发送消息按钮：**
```vue
<a-button type="primary" size="small" @click="showSendMessage">
  发送消息
</a-button>
```

**Action：**
```typescript
const sendMessageVisible = ref(false);

const showSendMessage = () => {
  sendMessageVisible.value = true;
};
```

**7. 调整计划按钮：**
```vue
<a-button size="small" @click="showAdjustPlan">
  调整计划
</a-button>
```

**Action：**
```typescript
const adjustPlanVisible = ref(false);

const showAdjustPlan = () => {
  adjustPlanVisible.value = true;
};
```

**8. 指标管理按钮：**
```vue
<a-button size="small" @click="showIndicatorManage">
  <template #icon><SettingOutlined /></template>
  指标管理
</a-button>
```

**Action：**
```typescript
const indicatorManageVisible = ref(false);

const showIndicatorManage = () => {
  indicatorManageVisible.value = true;
};
```

#### 2.2.4 对话框组件事件说明

**1. EditProfileDialog（编辑患者画像）：**
```vue
<edit-profile-dialog
  v-model:visible="editProfileVisible"
  :patient="selectedPatient"
  @submit="handleProfileUpdate"
/>
```

**事件：**
- `v-model:visible`: 控制对话框显示/隐藏
- `@submit`: 提交表单时触发

**Action：**
```typescript
const handleProfileUpdate = async (formData: PatientProfileForm) => {
  try {
    await patientApi.updatePatient(selectedPatient.value!.id, formData);
    message.success('患者画像更新成功');
    editProfileVisible.value = false;
    
    // 重新加载患者详情
    await loadPatientDetails(selectedPatient.value!.id);
  } catch (error) {
    message.error('更新失败');
  }
};
```

**Form字段：**
```typescript
interface PatientProfileForm {
  name: string;              // 姓名
  gender: 'male' | 'female'; // 性别
  age: number;               // 年龄
  phone: string;             // 手机号
  diagnosis: string;         // 诊断
  riskLevel: string;         // 风险等级
  tags: string[];            // 患者标签
  remark?: string;           // 备注
}
```

**2. SendMessageDialog（发送消息）：**
```vue
<send-message-dialog
  v-model:visible="sendMessageVisible"
  :patient="selectedPatient"
  @send="handleSendMessage"
/>
```

**事件：**
- `@send`: 发送消息时触发

**Action：**
```typescript
const handleSendMessage = async (messageData: MessageForm) => {
  try {
    await patientApi.sendMessage(selectedPatient.value!.id, messageData);
    message.success('消息发送成功');
    sendMessageVisible.value = false;
    
    // 刷新咨询记录
    await loadMessages(selectedPatient.value!.id);
  } catch (error) {
    message.error('发送失败');
  }
};
```

**Form字段：**
```typescript
interface MessageForm {
  messageType: 'sms' | 'miniapp' | 'phone'; // 消息类型
  content: string;                          // 消息内容
  scheduled?: boolean;                      // 是否定时发送
  scheduledTime?: string;                   // 定时发送时间
}
```

**3. AdjustPlanDialog（调整随访计划）：**
```vue
<adjust-plan-dialog
  v-model:visible="adjustPlanVisible"
  :patient="selectedPatient"
  :tasks="followUpTasks"
  @adjust="handlePlanAdjust"
/>
```

**事件：**
- `@adjust`: 调整计划时触发

**Action：**
```typescript
const handlePlanAdjust = async (adjustData: PlanAdjustForm) => {
  try {
    await patientApi.adjustFollowupPlan(
      selectedPatient.value!.id, 
      adjustData
    );
    message.success('随访计划调整成功');
    adjustPlanVisible.value = false;
    
    // 刷新随访任务
    await loadFollowUpTasks(selectedPatient.value!.id);
  } catch (error) {
    message.error('调整失败');
  }
};
```

**Form字段：**
```typescript
interface PlanAdjustForm {
  taskId: number;          // 任务ID
  adjustType: 'delay' | 'advance' | 'cancel'; // 调整类型
  newDate?: string;        // 新日期
  reason: string;          // 调整原因
}
```

**4. TaskDetailDialog（任务详情）：**
```vue
<task-detail-dialog
  v-model:visible="taskDetailVisible"
  :task="currentTask"
  @edit="handleTaskEdit"
  @complete="handleTaskComplete"
/>
```

**事件：**
- `@edit`: 编辑任务时触发
- `@complete`: 完成任务时触发

**Action：**
```typescript
const handleTaskComplete = async (taskData: TaskCompleteForm) => {
  try {
    await patientApi.completeTask(currentTask.value!.id, taskData);
    message.success('任务已完成');
    taskDetailVisible.value = false;
    
    // 刷新任务列表
    await loadFollowUpTasks(selectedPatient.value!.id);
  } catch (error) {
    message.error('操作失败');
  }
};
```

**5. IndicatorManageDialog（指标管理）：**
```vue
<indicator-manage-dialog
  v-model:visible="indicatorManageVisible"
  :patient="selectedPatient"
  :indicators="healthIndicators"
  @add="handleAddIndicator"
  @remove="handleRemoveIndicator"
/>
```

**事件：**
- `@add`: 添加指标时触发
- `@remove`: 移除指标时触发

**Action：**
```typescript
const handleAddIndicator = async (indicator: IndicatorForm) => {
  try {
    await patientApi.addIndicator(selectedPatient.value!.id, indicator);
    message.success('指标添加成功');
    
    // 刷新指标列表
    await loadHealthIndicators(selectedPatient.value!.id);
  } catch (error) {
    message.error('添加失败');
  }
};
```

#### 2.2.5 属性联动业务说明

**1. 患者列表 ↔ 患者详情联动：**
```typescript
// 选中患者时，自动加载详情数据
watch(
  () => selectedPatient.value,
  async (newPatient) => {
    if (newPatient) {
      await Promise.all([
        loadFollowUpTasks(newPatient.id),
        loadHealthIndicators(newPatient.id),
        loadMedicalRecords(newPatient.id),
        loadMessages(newPatient.id)
      ]);
    }
  }
);
```

**2. 搜索框 ↔ 患者列表联动：**
```typescript
const filteredPatients = computed(() => {
  let result = patients.value;
  
  // 搜索过滤
  if (searchTerm.value) {
    result = result.filter(p => 
      p.name.includes(searchTerm.value) || 
      p.diagnosis.includes(searchTerm.value)
    );
  }
  
  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(p => p.status === statusFilter.value);
  }
  
  return result;
});
```

**3. Tab切换 ↔ 数据加载联动：**
```typescript
watch(activeTab, async (newTab) => {
  if (!selectedPatient.value) return;
  
  switch (newTab) {
    case 'pathway':
      if (!followUpTasks.value.length) {
        await loadFollowUpTasks(selectedPatient.value.id);
      }
      break;
    case 'indicators':
      if (!healthIndicators.value.length) {
        await loadHealthIndicators(selectedPatient.value.id);
      }
      break;
    case 'records':
      if (!medicalRecords.value.length) {
        await loadMedicalRecords(selectedPatient.value.id);
      }
      break;
    case 'messages':
      if (!messages.value.length) {
        await loadMessages(selectedPatient.value.id);
      }
      break;
  }
});
```

**4. 指标卡片状态联动：**
```typescript
// 指标卡片根据最新值和正常范围自动显示状态
const getIndicatorStatus = (indicator: Indicator) => {
  const latest = indicator.latestValue;
  const range = indicator.normalRange;
  
  if (latest < range.min || latest > range.max) {
    return {
      status: 'warning',
      color: 'red',
      icon: 'ExclamationCircleOutlined'
    };
  }
  
  return {
    status: 'normal',
    color: 'green',
    icon: 'CheckCircleOutlined'
  };
};
```

**5. 未读消息徽章联动：**
```typescript
// 患者列表项显示未读消息数
<a-badge 
  v-if="item.unreadMessages > 0" 
  :count="item.unreadMessages" 
/>

// 查看消息后自动清零
const viewMessages = async (patientId: number) => {
  activeTab.value = 'messages';
  
  // 标记已读
  await patientApi.markMessagesAsRead(patientId);
  
  // 更新未读数
  const patient = patients.value.find(p => p.id === patientId);
  if (patient) {
    patient.unreadMessages = 0;
  }
};
```

#### 2.2.6 业务规则说明

**1. 患者状态定义：**
```typescript
type PatientStatus = 
  | 'active'      // 服务中
  | 'followup'    // 随访中
  | 'alert'       // 异常告警
  | 'paused'      // 已暂停
  | 'completed';  // 已完成

const getStatusTag = (status: PatientStatus) => {
  const statusMap = {
    active: { color: 'green', text: '服务中' },
    followup: { color: 'blue', text: '随访中' },
    alert: { color: 'red', text: '异常告警' },
    paused: { color: 'orange', text: '已暂停' },
    completed: { color: 'default', text: '已完成' }
  };
  return statusMap[status];
};
```

**2. 风险等级定义：**
```typescript
type RiskLevel = 'low' | 'medium' | 'high';

const getRiskLevelColor = (level: RiskLevel) => {
  return {
    low: 'green',
    medium: 'orange',
    high: 'red'
  }[level];
};
```

**3. 任务状态定义：**
```typescript
type TaskStatus = 'completed' | 'pending' | 'scheduled';

const getTaskStatusTag = (status: TaskStatus) => {
  return {
    completed: { color: 'green', icon: 'CheckCircleOutlined', text: '已完成' },
    pending: { color: 'orange', icon: 'ClockCircleOutlined', text: '进行中' },
    scheduled: { color: 'default', icon: 'ClockCircleOutlined', text: '已计划' }
  }[status];
};
```

**4. 数据刷新机制：**
```typescript
// 操作成功后刷新相关数据
const refreshPatientData = async (patientId: number) => {
  const refreshTasks = [];
  
  // 根据当前激活的Tab刷新对应数据
  if (activeTab.value === 'pathway') {
    refreshTasks.push(loadFollowUpTasks(patientId));
  } else if (activeTab.value === 'indicators') {
    refreshTasks.push(loadHealthIndicators(patientId));
  }
  // ... 其他Tab
  
  await Promise.all(refreshTasks);
};
```

---

### 2.3 路径管理（Pathway Management）

#### 2.3.1 页面路径
```
/pathways
```

#### 2.3.2 页面初始化数据来源

| 数据项 | API接口 | 请求方法 | 参数 | 返回类型 |
|-------|---------|---------|------|---------|
| 路径列表 | `/api/pathways` | GET | `{page, pageSize}` | `PaginationResponse<Pathway>` |
| 路径详情 | `/api/pathways/:id` | GET | `{id}` | `PathwayDetail` |
| 任务类型列表 | `/api/task-types` | GET | - | `Array<TaskType>` |
| 患者画像字段 | `/api/patient-profile-fields` | GET | - | `Array<ProfileField>` |

**初始化流程：**
```typescript
const pathways = ref<Pathway[]>([]);
const taskTypes = ref<TaskType[]>([]);
const viewMode = ref<'list' | 'detail'>('list');

onMounted(async () => {
  // 1. 加载路径列表
  await loadPathways();
  
  // 2. 加载任务类型（用于配置）
  await loadTaskTypes();
  
  // 3. 加载患者画像字段
  await loadProfileFields();
});
```

#### 2.3.3 视图模式切换

**列表视图 ↔ 详情视图：**
```typescript
const viewMode = ref<'list' | 'detail'>('list');
const currentPathwayId = ref<number | null>(null);

// 新建路径
const handleNewPathway = () => {
  currentPathwayId.value = null;
  viewMode.value = 'detail';
  initializePathwayForm();
};

// 编辑路径
const handleEditPathway = async (pathway: Pathway) => {
  currentPathwayId.value = pathway.id;
  viewMode.value = 'detail';
  await loadPathwayDetail(pathway.id);
};

// 返回列表
const backToList = () => {
  viewMode.value = 'list';
  currentPathwayId.value = null;
};
```

#### 2.3.4 Form组件事件说明（列表视图）

**1. 搜索框：**
```vue
<a-input-search
  v-model:value="searchTerm"
  placeholder="搜索路径名称或病种..."
  style="max-width: 300px"
  allow-clear
>
  <template #prefix>
    <SearchOutlined />
  </template>
</a-input-search>
```

**事件：**
- `v-model:value`: 双向绑定搜索关键词
- `allow-clear`: 允许一键清空

**Action：**
```typescript
// 使用computed自动过滤
const filteredPathways = computed(() => {
  let result = pathways.value;
  
  if (searchTerm.value) {
    result = result.filter(p => 
      p.name.includes(searchTerm.value) || 
      p.disease.includes(searchTerm.value)
    );
  }
  
  if (diseaseFilter.value && diseaseFilter.value !== 'all') {
    result = result.filter(p => p.disease === diseaseFilter.value);
  }
  
  if (statusFilter.value && statusFilter.value !== 'all') {
    result = result.filter(p => p.status === statusFilter.value);
  }
  
  return result;
});
```

**2. 病种筛选下拉框：**
```vue
<a-select
  v-model:value="diseaseFilter"
  style="width: 180px"
  placeholder="全部病种"
>
  <a-select-option value="all">全部病种</a-select-option>
  <a-select-option value="2型糖尿病">2型糖尿病</a-select-option>
  <a-select-option value="高血压">高血压</a-select-option>
  <!-- 更多选项 -->
</a-select>
```

**事件：**
- `v-model:value`: 双向绑定筛选值

**Action：**
```typescript
const diseaseFilter = ref('all');

// 通过computed的filteredPathways自动响应变化
```

**3. 状态筛选下拉框：**
```vue
<a-select
  v-model:value="statusFilter"
  style="width: 180px"
  placeholder="全部状态"
>
  <a-select-option value="all">全部状态</a-select-option>
  <a-select-option value="draft">草稿</a-select-option>
  <a-select-option value="pending">待审核</a-select-option>
  <a-select-option value="approved">已通过</a-select-option>
  <a-select-option value="rejected">已驳回</a-select-option>
</a-select>
```

**状态值定义：**
```typescript
type PathwayStatus = 'draft' | 'pending' | 'approved' | 'rejected';

const getStatusColor = (status: PathwayStatus) => {
  return {
    draft: 'default',
    pending: 'processing',
    approved: 'success',
    rejected: 'error'
  }[status];
};

const getStatusText = (status: PathwayStatus) => {
  return {
    draft: '草稿',
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回'
  }[status];
};
```

**4. 新建路径按钮：**
```vue
<a-button type="primary" @click="handleNewPathway">
  <template #icon><PlusOutlined /></template>
  新建路径
</a-button>
```

**Action：**
```typescript
const handleNewPathway = () => {
  currentPathwayId.value = null;
  viewMode.value = 'detail';
  
  // 初始化空表单
  pathwayForm.value = {
    name: '',
    version: 'v1.0',
    disease: '',
    description: '',
    patientProfile: {
      ageMin: undefined,
      ageMax: undefined,
      gender: [],
      diagnoses: []
    },
    mainPathways: [],
    triggerConditions: []
  };
  
  currentPathwayStatus.value = 'draft';
};
```

**5. 编辑按钮：**
```vue
<a-button @click="handleEditPathway(pathway)">
  <template #icon><EditOutlined /></template>
  编辑
</a-button>
```

**Action：**
```typescript
const handleEditPathway = async (pathway: Pathway) => {
  try {
    currentPathwayId.value = pathway.id;
    viewMode.value = 'detail';
    
    // 加载路径详情
    const detail = await pathwayApi.getPathwayDetail(pathway.id);
    
    // 填充表单
    pathwayForm.value = {
      ...detail,
      // 确保数据结构正确
      mainPathways: detail.mainPathways || [],
      triggerConditions: detail.triggerConditions || []
    };
    
    currentPathwayStatus.value = detail.status;
  } catch (error) {
    message.error('加载路径详情失败');
  }
};
```

**6. 删除按钮：**
```vue
<a-popconfirm
  title="确定删除此路径吗？"
  ok-text="确定"
  cancel-text="取消"
  @confirm="handleDeletePathway(pathway.id)"
>
  <a-button danger ghost>
    <template #icon><DeleteOutlined /></template>
  </a-button>
</a-popconfirm>
```

**Action：**
```typescript
const handleDeletePathway = async (id: number) => {
  try {
    await pathwayApi.deletePathway(id);
    message.success('路径删除成功');
    
    // 刷新列表
    await loadPathways();
  } catch (error) {
    message.error('删除失败');
  }
};
```

#### 2.3.5 Form组件事件说明（详情视图 - 基础信息）

**1. 路径名称输入框：**
```vue
<a-input
  v-model:value="pathwayForm.name"
  placeholder="如：2型糖尿病精细化管理路径"
/>
```

**验证规则：**
```typescript
const validatePathwayName = () => {
  if (!pathwayForm.value.name) {
    message.error('请输入路径名称');
    return false;
  }
  if (pathwayForm.value.name.length < 5) {
    message.error('路径名称至少5个字符');
    return false;
  }
  return true;
};
```

**2. 版本号输入框：**
```vue
<a-input v-model:value="pathwayForm.version" />
```

**默认值：**`v1.0`

**3. 病种下拉框：**
```vue
<a-select v-model:value="pathwayForm.disease" placeholder="选择病种">
  <a-select-option value="2型糖尿病">2型糖尿病</a-select-option>
  <a-select-option value="高血压">高血压</a-select-option>
  <a-select-option value="冠心病">冠心病</a-select-option>
  <a-select-option value="慢性肾病">慢性肾病</a-select-option>
  <a-select-option value="COPD">COPD</a-select-option>
</a-select>
```

**必填校验：**
```typescript
if (!pathwayForm.value.disease) {
  message.error('请选择病种');
  return false;
}
```

**4. 路径描述文本域：**
```vue
<a-textarea
  v-model:value="pathwayForm.description"
  placeholder="描述该路径的适用场景和目标..."
  :rows="3"
/>
```

**5. 患者画像配置 - 年龄范围：**
```vue
<a-input-number
  v-model:value="pathwayForm.patientProfile.ageMin"
  placeholder="最小"
  style="flex: 1"
/>
<span>-</span>
<a-input-number
  v-model:value="pathwayForm.patientProfile.ageMax"
  placeholder="最大"
  style="flex: 1"
/>
```

**验证规则：**
```typescript
const validateAgeRange = () => {
  const { ageMin, ageMax } = pathwayForm.value.patientProfile;
  
  if (ageMin && ageMax && ageMin > ageMax) {
    message.error('最小年龄不能大于最大年龄');
    return false;
  }
  
  if (ageMin && (ageMin < 0 || ageMin > 150)) {
    message.error('年龄范围不合法');
    return false;
  }
  
  return true;
};
```

**6. 性别多选框：**
```vue
<a-checkbox-group v-model:value="pathwayForm.patientProfile.gender">
  <a-checkbox value="male">男性</a-checkbox>
  <a-checkbox value="female">女性</a-checkbox>
</a-checkbox-group>
```

**数据结构：**
```typescript
gender: string[];  // ['male', 'female'] 或 ['male'] 或 ['female'] 或 []
```

**7. 诊断条件多选下拉框：**
```vue
<a-select
  v-model:value="pathwayForm.patientProfile.diagnoses"
  mode="multiple"
  placeholder="选择诊断条件"
  style="width: 100%"
>
  <a-select-option value="初诊">初诊</a-select-option>
  <a-select-option value="复诊">复诊</a-select-option>
  <a-select-option value="住院">住院</a-select-option>
  <a-select-option value="出院">出院</a-select-option>
</a-select>
```

**数据结构：**
```typescript
diagnoses: string[];  // ['初诊', '复诊']
```

#### 2.3.6 主路径配置

**1. 添加主路径按钮：**
```vue
<a-button type="dashed" block @click="handleAddMainPathway">
  <template #icon><PlusOutlined /></template>
  添加主路径
</a-button>
```

**Action：**
```typescript
const handleAddMainPathway = () => {
  pathwayForm.value.mainPathways.push({
    id: Date.now(),
    name: `主路径${pathwayForm.value.mainPathways.length + 1}`,
    type: 'scheduled',  // 默认按时执行
    nodes: []
  });
};
```

**2. 主路径类型选择：**
```vue
<a-radio-group v-model:value="mainPath.type">
  <a-radio value="scheduled">按时执行</a-radio>
  <a-radio value="recurring">循环执行</a-radio>
</a-radio-group>
```

**类型定义：**
```typescript
type MainPathwayType = 'scheduled' | 'recurring';

interface MainPathway {
  id: number;
  name: string;
  type: MainPathwayType;
  cycleValue?: number;      // 循环周期值（仅循环执行时）
  cycleUnit?: 'day' | 'week' | 'month';  // 循环周期单位
  nodes: PathwayNode[];
}
```

**3. 循环周期配置（条件显示）：**
```vue
<div v-if="mainPath.type === 'recurring'" class="flex items-center gap-2">
  <span>每</span>
  <a-input-number
    v-model:value="mainPath.cycleValue"
    :min="1"
    style="width: 80px"
  />
  <a-select v-model:value="mainPath.cycleUnit" style="width: 100px">
    <a-select-option value="day">天</a-select-option>
    <a-select-option value="week">周</a-select-option>
    <a-select-option value="month">月</a-select-option>
  </a-select>
</div>
```

**属性联动：**
```typescript
// 当type改变时，重置循环周期配置
watch(() => mainPath.type, (newType) => {
  if (newType === 'scheduled') {
    mainPath.cycleValue = undefined;
    mainPath.cycleUnit = undefined;
  } else if (newType === 'recurring') {
    mainPath.cycleValue = 1;
    mainPath.cycleUnit = 'day';
  }
});
```

**4. 添加节点按钮：**
```vue
<a-button size="small" @click="handleAddNode(mainPath)">
  <template #icon><PlusOutlined /></template>
  添加节点
</a-button>
```

**Action：**
```typescript
const handleAddNode = (mainPath: MainPathway) => {
  const newNode: PathwayNode = {
    id: Date.now(),
    day: '',
    timeType: 'fixed',
    timeValue: 0,
    timeUnit: 'day',
    tasks: []
  };
  
  mainPath.nodes.push(newNode);
};
```

**5. 节点时间配置：**

**时间类型选择：**
```vue
<a-select v-model:value="node.timeType" style="width: 120px">
  <a-select-option value="fixed">固定时间</a-select-option>
  <a-select-option value="relative">相对时间</a-select-option>
</a-select>
```

**固定时间配置：**
```vue
<div v-if="node.timeType === 'fixed'">
  <a-input
    v-model:value="node.day"
    placeholder="如：出院当天、出院后第3天"
  />
</div>
```

**相对时间配置：**
```vue
<div v-if="node.timeType === 'relative'" class="flex items-center gap-2">
  <a-input-number
    v-model:value="node.timeValue"
    :min="0"
    style="width: 80px"
  />
  <a-select v-model:value="node.timeUnit" style="width: 100px">
    <a-select-option value="day">天后</a-select-option>
    <a-select-option value="week">周后</a-select-option>
    <a-select-option value="month">月后</a-select-option>
  </a-select>
</div>
```

**6. 添加任务按钮：**
```vue
<a-button size="small" @click="handleAddTask(node)">
  <template #icon><PlusOutlined /></template>
  添加任务
</a-button>
```

**Action：**
```typescript
const handleAddTask = (node: PathwayNode) => {
  const newTask: PathwayTask = {
    id: Date.now(),
    taskType: '',
    taskSubtype: '',
    taskTitle: '',
    taskContent: '',
    methods: [],
    executionTimeStart: '',
    executionTimeEnd: ''
  };
  
  node.tasks.push(newTask);
};
```

#### 2.3.7 任务配置组件（TaskConfig.vue）

**组件引用：**
```vue
<task-config
  v-for="(task, taskIndex) in node.tasks"
  :key="task.id"
  :task="task"
  @update="(updates) => handleTaskUpdate(node, taskIndex, updates)"
  @delete="handleTaskDelete(node, taskIndex)"
/>
```

**组件Props：**
```typescript
interface Props {
  task: PathwayTask;
}

interface Emits {
  (e: 'update', updates: Partial<PathwayTask>): void;
  (e: 'delete'): void;
}
```

**任务类型选择：**
```vue
<a-select
  :value="task.taskType"
  placeholder="选择任务类型"
  @change="handleTaskTypeChange"
>
  <a-select-opt-group v-for="type in availableTaskTypes" :key="type.id">
    <template #label>
      <span class="font-medium">{{ type.name }}</span>
    </template>
    <a-select-option
      v-for="child in type.children"
      :key="child.id"
      :value="child.name"
    >
      {{ child.name }}
    </a-select-option>
  </a-select-opt-group>
</a-select>
```

**Action：**
```typescript
const handleTaskTypeChange = (value: string) => {
  emit('update', { 
    taskType: value,
    // 切换类型时清空细分类型
    taskSubtype: ''
  });
};
```

**细分类型输入：**
```vue
<a-input
  :value="task.taskSubtype"
  placeholder="如：首次复诊、常规复诊等"
  @change="(e) => emit('update', { taskSubtype: e.target.value })"
/>
```

**任务标题输入：**
```vue
<a-input
  :value="task.taskTitle"
  placeholder="如：出院后首次复诊提醒"
  @change="(e) => emit('update', { taskTitle: e.target.value })"
/>
```

**任务内容编辑器：**
```vue
<div class="flex items-center justify-between mb-2">
  <div class="text-sm text-gray-600">任务内容</div>
  <div class="flex items-center gap-2">
    <span class="text-xs text-gray-500">插入变量：</span>
    <a-select
      style="width: 200px"
      placeholder="选择患者画像变量"
      @change="handleVariableChange"
    >
      <a-select-option v-for="variable in patientVariables" :key="variable" :value="variable">
        {{ variable }}
      </a-select-option>
    </a-select>
  </div>
</div>
<a-textarea
  :value="task.taskContent"
  placeholder="支持患者画像变量填充，如：尊敬的{{患者姓名}}，您于{{出院日期}}出院..."
  :rows="4"
  @change="(e) => emit('update', { taskContent: e.target.value })"
/>
```

**患者画像变量列表：**
```typescript
const patientVariables = [
  '{{患者姓名}}',
  '{{患者性别}}',
  '{{患者年龄}}',
  '{{出院日期}}',
  '{{入院日期}}',
  '{{诊断}}',
  '{{主管医生}}',
  '{{床号}}',
  '{{病历号}}'
];
```

**变量插入Action：**
```typescript
const handleVariableChange = (variable: string) => {
  const textarea = textareaRef.value;
  const cursorPos = textarea.selectionStart;
  const currentContent = task.taskContent || '';
  
  const newContent = 
    currentContent.substring(0, cursorPos) +
    variable +
    currentContent.substring(cursorPos);
  
  emit('update', { taskContent: newContent });
  
  // 清空选择器
  nextTick(() => {
    // 重新聚焦到文本域
  });
};
```

**推送方式多选：**
```vue
<a-checkbox-group
  :value="task.methods"
  @change="(value) => emit('update', { methods: value })"
>
  <a-checkbox v-for="method in availableMethods" :key="method" :value="method">
    {{ method }}
  </a-checkbox>
</a-checkbox-group>
```

**可选推送方式：**
```typescript
const availableMethods = ['短信', '小程序', '电话'];
```

**执行时间配置：**
```vue
<div class="flex items-center gap-2">
  <a-time-picker
    :value="task.executionTimeStart"
    format="HH:mm"
    placeholder="开始时间"
    @change="(time, timeString) => emit('update', { executionTimeStart: timeString })"
  />
  <span>-</span>
  <a-time-picker
    :value="task.executionTimeEnd"
    format="HH:mm"
    placeholder="结束时间"
    @change="(time, timeString) => emit('update', { executionTimeEnd: timeString })"
  />
</div>
```

**知识库调用：**
```vue
<div>
  <div class="mb-2 text-sm text-gray-600">调用专病知识库（可选）</div>
  <div class="grid grid-cols-2 gap-2">
    <a-button
      v-for="type in knowledgeTypes"
      :key="type.value"
      size="small"
      @click="handleAddKnowledge(type.label)"
    >
      <template #icon><FileTextOutlined /></template>
      {{ type.label }}
    </a-button>
  </div>
</div>
```

**知识库类型：**
```typescript
const knowledgeTypes = [
  { value: 'discharge', label: '出院指导' },
  { value: 'medication', label: '用药指导' },
  { value: 'diet', label: '饮食建议' },
  { value: 'exercise', label: '运动指导' },
  { value: 'monitoring', label: '监测提醒' },
  { value: 'emergency', label: '紧急处理' }
];
```

**Action：**
```typescript
const handleAddKnowledge = (label: string) => {
  message.success(`已添加${label}内容`);
  // 实际应该从知识库选择内容插入到taskContent中
};
```

#### 2.3.8 触发条件配置

**添加触发条件：**
```vue
<a-button type="dashed" block @click="handleAddTriggerCondition">
  <template #icon><PlusOutlined /></template>
  添加触发条件
</a-button>
```

**Action：**
```typescript
const handleAddTriggerCondition = () => {
  pathwayForm.value.triggerConditions.push({
    id: Date.now(),
    name: `触发条件${pathwayForm.value.triggerConditions.length + 1}`,
    field: '',
    operator: '',
    value: '',
    scope: [],
    tasks: []
  });
};
```

**触发条件数据结构：**
```typescript
interface TriggerCondition {
  id: number;
  name: string;              // 条件名称
  field: string;             // 触发字段（如：血糖值、血压值）
  operator: string;          // 操作符（>、<、=、>=、<=）
  value: string;             // 触发值
  scope: string[];           // 适用范围（出院、住院、门诊）
  tasks: PathwayTask[];      // 触发后执行的任务
}
```

**条件名称：**
```vue
<a-input
  v-model:value="condition.name"
  placeholder="如：血糖异常干预"
/>
```

**触发字段选择：**
```vue
<a-select v-model:value="condition.field" placeholder="选择触发字段">
  <a-select-option value="blood_glucose">血糖值</a-select-option>
  <a-select-option value="blood_pressure_high">收缩压</a-select-option>
  <a-select-option value="blood_pressure_low">舒张压</a-select-option>
  <a-select-option value="heart_rate">心率</a-select-option>
  <a-select-option value="weight">体重</a-select-option>
</a-select>
```

**操作符选择：**
```vue
<a-select v-model:value="condition.operator" style="width: 80px">
  <a-select-option value=">">></a-select-option>
  <a-select-option value="<"><</a-select-option>
  <a-select-option value="=">=</a-select-option>
  <a-select-option value=">=">=</a-select-option>
  <a-select-option value="<="><=</a-select-option>
</a-select>
```

**触发值输入：**
```vue
<a-input
  v-model:value="condition.value"
  placeholder="如：7.0"
  style="width: 100px"
/>
```

**适用范围多选：**
```vue
<a-checkbox-group v-model:value="condition.scope">
  <a-checkbox value="discharge">出院患者</a-checkbox>
  <a-checkbox value="inpatient">住院患者</a-checkbox>
  <a-checkbox value="outpatient">门诊患者</a-checkbox>
</a-checkbox-group>
```

**条件任务配置：**
```vue
<div v-for="(task, taskIndex) in condition.tasks" :key="task.id">
  <task-config
    :task="task"
    @update="(updates) => handleConditionTaskUpdate(condition, taskIndex, updates)"
    @delete="handleConditionTaskDelete(condition, taskIndex)"
  />
</div>
```

#### 2.3.9 顶部操作按钮

**1. 返回列表：**
```vue
<a-button @click="viewMode = 'list'">
  <template #icon><ArrowLeftOutlined /></template>
  返回列表
</a-button>
```

**Action：**
```typescript
// 如果有未保存的更改，提示用户
const backToList = () => {
  if (hasUnsavedChanges.value) {
    Modal.confirm({
      title: '确认返回',
      content: '您有未保存的更改，确定要返回吗？',
      onOk: () => {
        viewMode.value = 'list';
      }
    });
  } else {
    viewMode.value = 'list';
  }
};
```

**2. 预览路径：**
```vue
<a-button>
  <template #icon><EyeOutlined /></template>
  预览路径
</a-button>
```

**Action：**
```typescript
const handlePreview = () => {
  previewVisible.value = true;
  // 生成路径预览数据
  previewData.value = generatePreviewData(pathwayForm.value);
};
```

**3. 暂存草稿：**
```vue
<a-button @click="handleSaveDraft">
  <template #icon><SaveOutlined /></template>
  暂存
</a-button>
```

**Action：**
```typescript
const handleSaveDraft = async () => {
  try {
    if (currentPathwayId.value) {
      // 更新现有路径
      await pathwayApi.updatePathway(currentPathwayId.value, {
        ...pathwayForm.value,
        status: 'draft'
      });
    } else {
      // 创建新路径
      const result = await pathwayApi.createPathway({
        ...pathwayForm.value,
        status: 'draft'
      });
      currentPathwayId.value = result.data.id;
    }
    
    message.success('保存成功');
    hasUnsavedChanges.value = false;
  } catch (error) {
    message.error('保存失败');
  }
};
```

**4. 提交审核：**
```vue
<a-button
  type="primary"
  @click="handleSubmitForApproval"
  :disabled="currentPathwayStatus === 'pending' || currentPathwayStatus === 'approved'"
>
  <template #icon><SendOutlined /></template>
  提交审核
</a-button>
```

**Action：**
```typescript
const handleSubmitForApproval = async () => {
  // 1. 表单验证
  if (!validatePathwayForm()) {
    return;
  }
  
  // 2. 确认提交
  Modal.confirm({
    title: '确认提交审核',
    content: '提交后将无法修改，确定要提交审核吗？',
    onOk: async () => {
      try {
        // 3. 先保存
        if (!currentPathwayId.value) {
          const result = await pathwayApi.createPathway({
            ...pathwayForm.value,
            status: 'draft'
          });
          currentPathwayId.value = result.data.id;
        }
        
        // 4. 提交审核
        await pathwayApi.submitForApproval(currentPathwayId.value);
        
        message.success('提交成功');
        currentPathwayStatus.value = 'pending';
      } catch (error) {
        message.error('提交失败');
      }
    }
  });
};
```

**表单验证：**
```typescript
const validatePathwayForm = () => {
  // 基础信息验证
  if (!pathwayForm.value.name) {
    message.error('请输入路径名称');
    return false;
  }
  
  if (!pathwayForm.value.disease) {
    message.error('请选择病种');
    return false;
  }
  
  // 患者画像验证
  if (!validateAgeRange()) {
    return false;
  }
  
  // 主路径验证
  if (pathwayForm.value.mainPathways.length === 0) {
    message.error('请至少配置一个主路径');
    return false;
  }
  
  for (const mainPath of pathwayForm.value.mainPathways) {
    // 验证循环执行配置
    if (mainPath.type === 'recurring') {
      if (!mainPath.cycleValue || !mainPath.cycleUnit) {
        message.error(`${mainPath.name}：请配置循环周期`);
        return false;
      }
    }
    
    // 验证节点
    if (mainPath.nodes.length === 0) {
      message.error(`${mainPath.name}：请至少添加一个节点`);
      return false;
    }
    
    for (const node of mainPath.nodes) {
      // 验证时间配置
      if (node.timeType === 'fixed' && !node.day) {
        message.error(`${mainPath.name}：请配置节点时间`);
        return false;
      }
      
      if (node.timeType === 'relative' && (!node.timeValue || !node.timeUnit)) {
        message.error(`${mainPath.name}：请配置节点相对时间`);
        return false;
      }
      
      // 验证任务
      if (node.tasks.length === 0) {
        message.error(`${mainPath.name}：每个节点至少需要一个任务`);
        return false;
      }
      
      for (const task of node.tasks) {
        if (!task.taskType) {
          message.error('请选择任务类型');
          return false;
        }
        if (!task.taskTitle) {
          message.error('请输入任务标题');
          return false;
        }
        if (!task.taskContent) {
          message.error('请输入任务内容');
          return false;
        }
        if (task.methods.length === 0) {
          message.error('请选择至少一种推送方式');
          return false;
        }
        if (!task.executionTimeStart || !task.executionTimeEnd) {
          message.error('请配置任务执行时间');
          return false;
        }
      }
    }
  }
  
  return true;
};
```

#### 2.3.10 属性联动业务说明

**1. 主路径类型 ↔ 循环周期配置联动：**
```typescript
watch(
  () => mainPath.type,
  (newType) => {
    if (newType === 'scheduled') {
      // 切换到按时执行，清空循环配置
      mainPath.cycleValue = undefined;
      mainPath.cycleUnit = undefined;
    } else if (newType === 'recurring') {
      // 切换到循环执行，设置默认值
      mainPath.cycleValue = mainPath.cycleValue || 1;
      mainPath.cycleUnit = mainPath.cycleUnit || 'day';
    }
  }
);
```

**2. 节点时间类型 ↔ 时间配置联动：**
```typescript
watch(
  () => node.timeType,
  (newType) => {
    if (newType === 'fixed') {
      // 切换到固定时间，清空相对时间配置
      node.timeValue = 0;
      node.timeUnit = 'day';
    } else if (newType === 'relative') {
      // 切换到相对时间，清空固定时间
      node.day = '';
    }
  }
);
```

**3. 任务类型 ↔ 细分类型联动：**
```typescript
const handleTaskTypeChange = (value: string) => {
  emit('update', { 
    taskType: value,
    taskSubtype: ''  // 切换任务类型时清空细分类型
  });
};
```

**4. 表单修改 ↔ 未保存状态联动：**
```typescript
const hasUnsavedChanges = ref(false);

watch(
  () => pathwayForm.value,
  () => {
    hasUnsavedChanges.value = true;
  },
  { deep: true }
);

// 保存成功后重置
const handleSaveDraft = async () => {
  // ...保存逻辑
  hasUnsavedChanges.value = false;
};
```

**5. 路径状态 ↔ 按钮禁用联动：**
```typescript
const isFormDisabled = computed(() => {
  // 待审核和已通过的路径不允许编辑
  return currentPathwayStatus.value === 'pending' || 
         currentPathwayStatus.value === 'approved';
});

const canSubmit = computed(() => {
  // 只有草稿和已驳回的路径可以提交审核
  return currentPathwayStatus.value === 'draft' || 
         currentPathwayStatus.value === 'rejected';
});
```

**6. 搜索+筛选 ↔ 列表联动：**
```typescript
const filteredPathways = computed(() => {
  let result = pathways.value;
  
  // 搜索过滤
  if (searchTerm.value) {
    result = result.filter(p => 
      p.name.includes(searchTerm.value) || 
      p.disease.includes(searchTerm.value)
    );
  }
  
  // 病种过滤
  if (diseaseFilter.value && diseaseFilter.value !== 'all') {
    result = result.filter(p => p.disease === diseaseFilter.value);
  }
  
  // 状态过滤
  if (statusFilter.value && statusFilter.value !== 'all') {
    result = result.filter(p => p.status === statusFilter.value);
  }
  
  return result;
});
```

---

### 2.4 患者路径匹配（Patient Pathway Match）

#### 2.4.1 页面路径
```
/patient-pathway-match
```

#### 2.4.2 页面初始化数据来源

| 数据项 | API接口 | 请求方法 | 返回类型 |
|-------|---------|---------|---------|
| 待匹配患者列表 | `/api/patients/unmatched` | GET | `Array<Patient>` |
| 可用路径列表 | `/api/pathways/published` | GET | `Array<Pathway>` |
| 匹配结果 | `/api/patients/match` | POST | `MatchResult` |

**初始化流程：**
```typescript
const unmatchedPatients = ref<Patient[]>([]);
const availablePathways = ref<Pathway[]>([]);

onMounted(async () => {
  await Promise.all([
    loadUnmatchedPatients(),
    loadAvailablePathways()
  ]);
});
```

#### 2.4.3 Form组件事件说明

**1. 搜索框：**
```vue
<a-input
  v-model:value="searchTerm"
  placeholder="搜索患者姓名或诊断"
  allow-clear
>
  <template #prefix>
    <SearchOutlined />
  </template>
</a-input>
```

**2. 病种筛选：**
```vue
<a-select
  v-model:value="diseaseFilter"
  placeholder="全部病种"
  style="width: 180px"
  allow-clear
>
  <a-select-option value="">全部病种</a-select-option>
  <a-select-option value="2型糖尿病">2型糖尿病</a-select-option>
  <!-- 更多选项 -->
</a-select>
```

**3. 风险等级筛选：**
```vue
<a-select
  v-model:value="riskFilter"
  placeholder="全部风险等级"
  style="width: 180px"
  allow-clear
>
  <a-select-option value="">全部风险等级</a-select-option>
  <a-select-option value="high">高风险</a-select-option>
  <a-select-option value="medium">中风险</a-select-option>
  <a-select-option value="low">低风险</a-select-option>
</a-select>
```

**4. 患者选择表格：**
```vue
<a-table
  :columns="patientColumns"
  :data-source="filteredPatients"
  :row-selection="rowSelection"
  :row-key="record => record.id"
  :pagination="paginationConfig"
>
  <!-- 列定义 -->
</a-table>
```

**行选择配置：**
```typescript
const selectedPatientIds = ref<number[]>([]);

const rowSelection = computed(() => ({
  selectedRowKeys: selectedPatientIds.value,
  onChange: (selectedKeys: number[]) => {
    selectedPatientIds.value = selectedKeys;
  },
  getCheckboxProps: (record: Patient) => ({
    disabled: record.assignedPathway !== undefined, // 已匹配的不可选
  }),
}));
```

**5. 批量匹配按钮：**
```vue
<a-button 
  type="primary"
  :disabled="selectedPatientIds.length === 0"
  @click="showBatchMatch"
>
  <template #icon><LinkOutlined /></template>
  批量匹配路径 ({{ selectedPatientIds.length }})
</a-button>
```

**Action：**
```typescript
const batchMatchVisible = ref(false);

const showBatchMatch = () => {
  if (selectedPatientIds.value.length === 0) {
    message.warning('请先选择患者');
    return;
  }
  batchMatchVisible.value = true;
};
```

**6. 智能匹配按钮：**
```vue
<a-button @click="handleAutoMatch">
  <template #icon><ThunderboltOutlined /></template>
  智能匹配
</a-button>
```

**Action：**
```typescript
const handleAutoMatch = async () => {
  if (selectedPatientIds.value.length === 0) {
    message.warning('请先选择患者');
    return;
  }
  
  try {
    loading.value = true;
    
    // 调用智能匹配API
    const result = await patientApi.autoMatch({
      patientIds: selectedPatientIds.value
    });
    
    // 显示匹配结果
    matchResults.value = result.data;
    matchResultVisible.value = true;
    
    message.success(`成功为${result.data.length}位患者匹配路径`);
  } catch (error) {
    message.error('智能匹配失败');
  } finally {
    loading.value = false;
  }
};
```

**7. 单个患者匹配：**
```vue
<a-button size="small" @click="handleSingleMatch(record)">
  匹配路径
</a-button>
```

**Action：**
```typescript
const handleSingleMatch = (patient: Patient) => {
  selectedPatientIds.value = [patient.id];
  batchMatchVisible.value = true;
};
```

#### 2.4.4 批量匹配对话框

**对话框组件：**
```vue
<a-modal
  v-model:visible="batchMatchVisible"
  title="批量匹配路径"
  width="600px"
  @ok="handleConfirmMatch"
>
  <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
    <a-form-item label="选择路径">
      <a-select
        v-model:value="selectedPathwayId"
        placeholder="请选择路径"
        show-search
        :filter-option="filterPathway"
      >
        <a-select-option 
          v-for="pathway in availablePathways"
          :key="pathway.id"
          :value="pathway.id"
        >
          {{ pathway.name }} ({{ pathway.disease }})
        </a-select-option>
      </a-select>
    </a-form-item>
    
    <a-form-item label="开始日期">
      <a-date-picker
        v-model:value="startDate"
        placeholder="选择开始日期"
        style="width: 100%"
      />
    </a-form-item>
    
    <a-form-item label="备注">
      <a-textarea
        v-model:value="matchRemark"
        placeholder="选填"
        :rows="3"
      />
    </a-form-item>
  </a-form>
  
  <div class="mt-4">
    <div class="text-gray-600 mb-2">将为以下患者匹配路径：</div>
    <a-tag v-for="id in selectedPatientIds" :key="id" class="mb-2">
      {{ getPatientName(id) }}
    </a-tag>
  </div>
</a-modal>
```

**确认匹配Action：**
```typescript
const handleConfirmMatch = async () => {
  if (!selectedPathwayId.value) {
    message.error('请选择路径');
    return;
  }
  
  if (!startDate.value) {
    message.error('请选择开始日期');
    return;
  }
  
  try {
    await patientApi.batchAssignPathway({
      patientIds: selectedPatientIds.value,
      pathwayId: selectedPathwayId.value,
      startDate: startDate.value.format('YYYY-MM-DD'),
      remark: matchRemark.value
    });
    
    message.success(`成功为${selectedPatientIds.value.length}位患者匹配路径`);
    
    // 关闭对话框
    batchMatchVisible.value = false;
    
    // 清空选择
    selectedPatientIds.value = [];
    
    // 刷新列表
    await loadUnmatchedPatients();
  } catch (error) {
    message.error('匹配失败');
  }
};
```

#### 2.4.5 智能匹配结果展示

**匹配结果对话框：**
```vue
<a-modal
  v-model:visible="matchResultVisible"
  title="智能匹配结果"
  width="800px"
  :footer="null"
>
  <a-table
    :columns="resultColumns"
    :data-source="matchResults"
    :pagination="false"
  >
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'matchScore'">
        <a-progress
          :percent="record.matchScore"
          :stroke-color="getScoreColor(record.matchScore)"
          size="small"
        />
      </template>
      <template v-if="column.key === 'action'">
        <a-space>
          <a-button size="small" type="link" @click="viewMatchDetail(record)">
            查看详情
          </a-button>
          <a-button 
            size="small" 
            type="primary" 
            @click="confirmMatch(record)"
          >
            确认匹配
          </a-button>
          <a-button size="small" @click="rejectMatch(record)">
            不匹配
          </a-button>
        </a-space>
      </template>
    </template>
  </a-table>
</a-modal>
```

**匹配分数颜色：**
```typescript
const getScoreColor = (score: number) => {
  if (score >= 80) return '#52c41a';  // 绿色：高匹配
  if (score >= 60) return '#faad14';  // 橙色：中匹配
  return '#ff4d4f';                   // 红色：低匹配
};
```

**匹配详情：**
```typescript
interface MatchResult {
  patientId: number;
  patientName: string;
  pathwayId: number;
  pathwayName: string;
  matchScore: number;        // 匹配分数 0-100
  matchReasons: string[];    // 匹配理由
}
```

#### 2.4.6 属性联动业务说明

**1. 搜索+筛选 ↔ 患者列表联动：**
```typescript
const filteredPatients = computed(() => {
  let result = unmatchedPatients.value;
  
  // 搜索过滤
  if (searchTerm.value) {
    result = result.filter(p =>
      p.name.includes(searchTerm.value) ||
      p.diagnosis.includes(searchTerm.value)
    );
  }
  
  // 病种过滤
  if (diseaseFilter.value) {
    result = result.filter(p => p.diagnosis.includes(diseaseFilter.value));
  }
  
  // 风险等级过滤
  if (riskFilter.value) {
    result = result.filter(p => p.riskLevel === riskFilter.value);
  }
  
  return result;
});
```

**2. 患者选择 ↔ 按钮状态联动：**
```typescript
const batchMatchButtonDisabled = computed(() => {
  return selectedPatientIds.value.length === 0;
});

const batchMatchButtonText = computed(() => {
  const count = selectedPatientIds.value.length;
  return count > 0 ? `批量匹配路径 (${count})` : '批量匹配路径';
});
```

**3. 已匹配患者 ↔ 选择框禁用联动：**
```typescript
const rowSelection = computed(() => ({
  selectedRowKeys: selectedPatientIds.value,
  onChange: (selectedKeys: number[]) => {
    selectedPatientIds.value = selectedKeys;
  },
  getCheckboxProps: (record: Patient) => ({
    disabled: record.assignedPathway !== undefined,
    title: record.assignedPathway ? '该患者已匹配路径' : undefined
  }),
}));
```

**4. 路径选择 ↔ 路径信息展示联动：**
```typescript
const selectedPathwayInfo = computed(() => {
  if (!selectedPathwayId.value) return null;
  
  return availablePathways.value.find(p => p.id === selectedPathwayId.value);
});

// 在模板中显示路径详情
watch(selectedPathwayInfo, (pathway) => {
  if (pathway) {
    // 显示路径的详细信息，帮助用户确认选择
  }
});
```

---

### 2.5 审批管理（Approval Management）

#### 2.5.1 页面路径
```
/approval
```

#### 2.5.2 页面初始化数据来源

| 数据项 | API接口 | 请求方法 | 返回类型 |
|-------|---------|---------|---------|
| 待审批列表 | `/api/approvals/pending` | GET | `Array<ApprovalItem>` |
| 审批历史 | `/api/approvals/history` | GET | `PaginationResponse<ApprovalItem>` |
| 路径详情 | `/api/pathways/:id` | GET | `PathwayDetail` |

#### 2.5.3 Tab切换

```vue
<a-tabs v-model:activeKey="activeTab">
  <a-tab-pane key="pending" tab="待审批">
    <a-badge :count="pendingCount" :offset="[10, 0]">
      待审批
    </a-badge>
  </a-tab-pane>
  <a-tab-pane key="history" tab="审批历史">
    审批历史
  </a-tab-pane>
</a-tabs>
```

**Tab切换联动：**
```typescript
const activeTab = ref('pending');

watch(activeTab, async (newTab) => {
  if (newTab === 'pending' && !pendingApprovals.value.length) {
    await loadPendingApprovals();
  } else if (newTab === 'history' && !approvalHistory.value.length) {
    await loadApprovalHistory();
  }
});
```

#### 2.5.4 Form组件事件说明

**1. 审批记录列表：**
```vue
<a-list
  :data-source="pendingApprovals"
  :loading="loading"
>
  <template #renderItem="{ item }">
    <a-list-item>
      <!-- 审批项内容 -->
      <template #actions>
        <a-button size="small" @click="viewDetail(item)">
          查看详情
        </a-button>
        <a-button type="primary" size="small" @click="handleApprove(item)">
          通过
        </a-button>
        <a-button danger size="small" @click="handleReject(item)">
          驳回
        </a-button>
      </template>
    </a-list-item>
  </template>
</a-list>
```

**2. 查看详情：**
```vue
<a-button size="small" @click="viewDetail(item)">
  查看详情
</a-button>
```

**Action：**
```typescript
const viewDetail = async (item: ApprovalItem) => {
  try {
    const detail = await pathwayApi.getPathwayDetail(item.pathwayId);
    currentApprovalItem.value = item;
    pathwayDetail.value = detail.data;
    detailVisible.value = true;
  } catch (error) {
    message.error('加载详情失败');
  }
};
```

**3. 通过按钮：**
```vue
<a-button type="primary" size="small" @click="handleApprove(item)">
  通过
</a-button>
```

**Action：**
```typescript
const handleApprove = (item: ApprovalItem) => {
  Modal.confirm({
    title: '确认通过',
    content: `确定通过"${item.pathwayName}"的审批吗？`,
    onOk: async () => {
      try {
        await approvalApi.approve({
          id: item.id,
          result: 'approved',
          comment: ''
        });
        
        message.success('审批通过');
        
        // 刷新列表
        await loadPendingApprovals();
      } catch (error) {
        message.error('审批失败');
      }
    }
  });
};
```

**4. 驳回按钮：**
```vue
<a-button danger size="small" @click="handleReject(item)">
  驳回
</a-button>
```

**Action：**
```typescript
const handleReject = (item: ApprovalItem) => {
  currentApprovalItem.value = item;
  rejectModalVisible.value = true;
};
```

**5. 驳回理由对话框：**
```vue
<a-modal
  v-model:visible="rejectModalVisible"
  title="驳回审批"
  @ok="confirmReject"
>
  <a-form :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
    <a-form-item label="驳回理由" required>
      <a-textarea
        v-model:value="rejectReason"
        placeholder="请输入驳回理由..."
        :rows="4"
      />
    </a-form-item>
  </a-form>
</a-modal>
```

**Action：**
```typescript
const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    message.error('请输入驳回理由');
    return;
  }
  
  try {
    await approvalApi.approve({
      id: currentApprovalItem.value!.id,
      result: 'rejected',
      comment: rejectReason.value
    });
    
    message.success('已驳回');
    rejectModalVisible.value = false;
    rejectReason.value = '';
    
    // 刷新列表
    await loadPendingApprovals();
  } catch (error) {
    message.error('操作失败');
  }
};
```

#### 2.5.5 审批历史筛选

**筛选表单：**
```vue
<a-form layout="inline" class="mb-4">
  <a-form-item label="审批状态">
    <a-select
      v-model:value="historyStatusFilter"
      style="width: 120px"
      placeholder="全部"
    >
      <a-select-option value="">全部</a-select-option>
      <a-select-option value="approved">已通过</a-select-option>
      <a-select-option value="rejected">已驳回</a-select-option>
    </a-select>
  </a-form-item>
  
  <a-form-item label="时间范围">
    <a-range-picker
      v-model:value="dateRange"
      format="YYYY-MM-DD"
    />
  </a-form-item>
  
  <a-form-item>
    <a-button type="primary" @click="searchHistory">
      搜索
    </a-button>
  </a-form-item>
</a-form>
```

**搜索Action：**
```typescript
const searchHistory = async () => {
  try {
    const result = await approvalApi.getApprovalHistory({
      status: historyStatusFilter.value,
      startDate: dateRange.value?.[0]?.format('YYYY-MM-DD'),
      endDate: dateRange.value?.[1]?.format('YYYY-MM-DD'),
      page: 1,
      pageSize: 10
    });
    
    approvalHistory.value = result.data.list;
  } catch (error) {
    message.error('查询失败');
  }
};
```

---

### 2.6 任务类型管理（Task Type Management）

#### 2.6.1 页面路径
```
/tasktypes
```

#### 2.6.2 页面初始化数据来源

| 数据项 | API接口 | 请求方法 | 返回类型 |
|-------|---------|---------|---------|
| 任务类型树 | `/api/task-types/tree` | GET | `Array<TaskType>` |

**数据结构：**
```typescript
interface TaskType {
  id: string;
  name: string;
  description?: string;
  children?: TaskType[];
  order: number;
}
```

#### 2.6.3 树形组件

**树形展示：**
```vue
<a-tree
  :tree-data="taskTypes"
  :field-names="{ title: 'name', key: 'id', children: 'children' }"
  :show-line="{ showLeafIcon: false }"
  default-expand-all
>
  <template #title="{ dataRef }">
    <task-tree-node
      :node="dataRef"
      @edit="handleEdit"
      @delete="handleDelete"
      @add-child="handleAddChild"
    />
  </template>
</a-tree>
```

#### 2.6.4 Form组件事件说明

**1. 新增顶级分类按钮：**
```vue
<a-button type="primary" @click="handleAddRoot">
  <template #icon><PlusOutlined /></template>
  新增顶级分类
</a-button>
```

**Action：**
```typescript
const handleAddRoot = () => {
  editingNode.value = null;
  editModalVisible.value = true;
  editForm.value = {
    name: '',
    description: '',
    parentId: null
  };
};
```

**2. 编辑节点：**
```vue
<a-button size="small" type="link" @click="handleEdit(node)">
  编辑
</a-button>
```

**Action：**
```typescript
const handleEdit = (node: TaskType) => {
  editingNode.value = node;
  editModalVisible.value = true;
  editForm.value = {
    name: node.name,
    description: node.description || '',
    parentId: node.parentId
  };
};
```

**3. 删除节点：**
```vue
<a-button size="small" danger type="link" @click="handleDelete(node)">
  删除
</a-button>
```

**Action：**
```typescript
const handleDelete = (node: TaskType) => {
  // 检查是否有子节点
  if (node.children && node.children.length > 0) {
    message.error('请先删除所有子分类');
    return;
  }
  
  Modal.confirm({
    title: '确认删除',
    content: `确定删除"${node.name}"吗？`,
    onOk: async () => {
      try {
        await taskTypeApi.deleteTaskType(node.id);
        message.success('删除成功');
        await loadTaskTypes();
      } catch (error) {
        message.error('删除失败');
      }
    }
  });
};
```

**4. 添加子分类：**
```vue
<a-button size="small" type="link" @click="handleAddChild(node)">
  添加子分类
</a-button>
```

**Action：**
```typescript
const handleAddChild = (node: TaskType) => {
  editingNode.value = null;
  editModalVisible.value = true;
  editForm.value = {
    name: '',
    description: '',
    parentId: node.id
  };
};
```

**5. 编辑对话框：**
```vue
<a-modal
  v-model:visible="editModalVisible"
  :title="editingNode ? '编辑分类' : '新增分类'"
  @ok="handleSaveTaskType"
>
  <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
    <a-form-item label="分类名称" required>
      <a-input
        v-model:value="editForm.name"
        placeholder="如：复诊提醒"
      />
    </a-form-item>
    
    <a-form-item label="描述">
      <a-textarea
        v-model:value="editForm.description"
        placeholder="选填"
        :rows="3"
      />
    </a-form-item>
  </a-form>
</a-modal>
```

**保存Action：**
```typescript
const handleSaveTaskType = async () => {
  if (!editForm.value.name.trim()) {
    message.error('请输入分类名称');
    return;
  }
  
  try {
    if (editingNode.value) {
      // 更新
      await taskTypeApi.updateTaskType(editingNode.value.id, editForm.value);
      message.success('更新成功');
    } else {
      // 新增
      await taskTypeApi.createTaskType(editForm.value);
      message.success('添加成功');
    }
    
    editModalVisible.value = false;
    await loadTaskTypes();
  } catch (error) {
    message.error('保存失败');
  }
};
```

#### 2.6.5 拖拽排序

**启用拖拽：**
```vue
<a-tree
  draggable
  @drop="handleDrop"
>
  <!-- ... -->
</a-tree>
```

**拖拽Action：**
```typescript
const handleDrop = async (info: any) => {
  const dropKey = info.node.key;
  const dragKey = info.dragNode.key;
  const dropPosition = info.dropPosition;
  
  try {
    await taskTypeApi.reorderTaskTypes({
      dragId: dragKey,
      dropId: dropKey,
      position: dropPosition
    });
    
    message.success('排序成功');
    await loadTaskTypes();
  } catch (error) {
    message.error('排序失败');
  }
};
```

---

## 三、通用业务规则

### 3.1 数据加载规则

**1. 页面初始化加载：**
```typescript
onMounted(async () => {
  try {
    loading.value = true;
    await loadInitialData();
  } catch (error) {
    message.error('数据加载失败');
  } finally {
    loading.value = false;
  }
});
```

**2. 懒加载：**
```typescript
// Tab切换时按需加载
watch(activeTab, async (newTab) => {
  if (!dataLoaded[newTab]) {
    await loadTabData(newTab);
    dataLoaded[newTab] = true;
  }
});
```

**3. 分页加载：**
```typescript
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`
});

const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  loadData();
};
```

### 3.2 表单验证规则

**1. 必填验证：**
```typescript
const validateRequired = (value: any, fieldName: string) => {
  if (!value || (typeof value === 'string' && !value.trim())) {
    message.error(`${fieldName}不能为空`);
    return false;
  }
  return true;
};
```

**2. 格式验证：**
```typescript
// 手机号验证
const validatePhone = (phone: string) => {
  const phoneReg = /^1[3-9]\d{9}$/;
  if (!phoneReg.test(phone)) {
    message.error('请输入正确的手机号');
    return false;
  }
  return true;
};

// 邮箱验证
const validateEmail = (email: string) => {
  const emailReg = /^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/;
  if (!emailReg.test(email)) {
    message.error('请输入正确的邮箱地址');
    return false;
  }
  return true;
};
```

**3. 范围验证：**
```typescript
const validateRange = (min: number, max: number, fieldName: string) => {
  if (min > max) {
    message.error(`${fieldName}最小值不能大于最大值`);
    return false;
  }
  return true;
};
```

### 3.3 错误处理规则

**1. API错误处理：**
```typescript
const handleApiError = (error: any) => {
  if (error.response) {
    // 服务器响应错误
    const { status, data } = error.response;
    if (status === 401) {
      message.error('登录已过期，请重新登录');
      // 跳转到登录页
    } else if (status === 403) {
      message.error('没有权限');
    } else if (status === 404) {
      message.error('请求的资源不存在');
    } else {
      message.error(data.message || '操作失败');
    }
  } else if (error.request) {
    // 请求发送失败
    message.error('网络错误，请检查网络连接');
  } else {
    // 其他错误
    message.error('操作失败');
  }
};
```

**2. 组件错误边界：**
```typescript
// 在关键操作中使用try-catch
const handleCriticalOperation = async () => {
  try {
    // 操作逻辑
  } catch (error) {
    handleApiError(error);
    // 记录错误日志
    console.error('Critical operation failed:', error);
  }
};
```

### 3.4 消息提示规则

**1. 成功提示：**
```typescript
message.success('操作成功');
```

**2. 警告提示：**
```typescript
message.warning('请先选择数据');
```

**3. 错误提示：**
```typescript
message.error('操作失败');
```

**4. 加载提示：**
```typescript
const hide = message.loading('加载中...', 0);
// 执行操作
hide();
```

**5. 确认对话框：**
```typescript
Modal.confirm({
  title: '确认操作',
  content: '此操作不可撤销，确定继续吗？',
  onOk: async () => {
    // 确认后的操作
  }
});
```

### 3.5 权限控制规则

**1. 按钮权限：**
```vue
<a-button
  v-if="hasPermission('pathway:create')"
  @click="handleCreate"
>
  新建
</a-button>
```

**2. 路由权限：**
```typescript
router.beforeEach((to, from, next) => {
  const requiredPermission = to.meta.permission;
  if (requiredPermission && !hasPermission(requiredPermission)) {
    message.error('没有访问权限');
    next(false);
  } else {
    next();
  }
});
```

---

## 四、性能优化建议

### 4.1 组件懒加载

```typescript
// 路由懒加载
const routes = [
  {
    path: '/pathways',
    component: () => import('@/views/pathways/index.vue')
  }
];

// 组件懒加载
const HeavyComponent = defineAsyncComponent(
  () => import('./components/HeavyComponent.vue')
);
```

### 4.2 计算属性缓存

```typescript
// 使用computed缓存计算结果
const filteredList = computed(() => {
  return list.value.filter(item => item.status === 'active');
});

// 避免在模板中直接使用函数
// ❌ 不推荐
<div>{{ getFilteredList() }}</div>

// ✅ 推荐
<div>{{ filteredList }}</div>
```

### 4.3 防抖和节流

```typescript
import { debounce } from 'lodash-es';

// 搜索防抖
const handleSearch = debounce(() => {
  // 搜索逻辑
}, 300);

// 滚动节流
const handleScroll = throttle(() => {
  // 滚动逻辑
}, 200);
```

### 4.4 虚拟滚动

```vue
<!-- 大列表使用虚拟滚动 -->
<a-virtual-list
  :data="longList"
  :height="500"
  :item-height="50"
>
  <template #item="{ item }">
    <div>{{ item.name }}</div>
  </template>
</a-virtual-list>
```

---

## 五、附录

### 5.1 常用API接口清单

详见 `/vue-version/src/api/modules/` 目录下各模块API定义文件。

### 5.2 类型定义清单

详见 `/vue-version/src/api/types.ts` 文件。

### 5.3 组件清单

详见各模块的 `components/` 目录。

### 5.4 相关文档

- [Vue3版本完整功能实现总结.md](../vue-version/Vue3版本完整功能实现总结.md)
- [API使用文档.md](../vue-version/API使用文档.md)
- [快速启动指南.md](../vue-version/快速启动指南.md)

---

**文档结束**
