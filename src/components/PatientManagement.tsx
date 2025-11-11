import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Search, User, Phone, Calendar, FileText, Activity, 
  MessageSquare, TrendingUp, Heart, Pill, AlertCircle,
  CheckCircle, Clock, Image as ImageIcon, Plus, Trash2, 
  Edit, GripVertical, Settings, Droplets, Thermometer
} from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { toast } from 'sonner@2.0.3';

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  diagnosis: string;
  status: 'active' | 'followup' | 'alert';
  admissionDate: string;
  doctor: string;
  unreadMessages: number;
}

interface FollowUpTask {
  id: string;
  // 时间节点配置
  day: string;
  timeType: string;
  timeValue: number;
  timeUnit: string;
  // 任务配置
  taskType: string;
  taskSubtype: string;
  taskTitle: string;
  taskContent: string;
  methods: string[];
  executionTimeStart: string;
  executionTimeEnd: string;
  // 推送模板
  smsTemplate?: string;
  phoneTemplate?: string;
  miniappTemplate?: string;
  // 状态
  status: 'completed' | 'pending' | 'scheduled';
}

interface HealthIndicator {
  id: string;
  name: string;
  unit: string;
  normalRange: {
    min: number;
    max: number;
  };
  currentValue?: string;
  lastUpdate?: string;
  status?: 'normal' | 'high' | 'low';
  frequency: string;
  alertThreshold: {
    high: number;
    low: number;
  };
  icon: string;
  color: string;
}

const initialPatients: Patient[] = [
  { 
    id: 1, 
    name: '张三', 
    age: 65, 
    gender: '男',
    phone: '138****1234',
    diagnosis: '高血压、糖尿病', 
    status: 'active',
    admissionDate: '2024-10-15',
    doctor: '李医生',
    unreadMessages: 2
  },
  { 
    id: 2, 
    name: '李四', 
    age: 58, 
    gender: '女',
    phone: '139****5678',
    diagnosis: '冠心病', 
    status: 'followup',
    admissionDate: '2024-09-20',
    doctor: '王医生',
    unreadMessages: 0
  },
  { 
    id: 3, 
    name: '王五', 
    age: 72, 
    gender: '男',
    phone: '136****9012',
    diagnosis: '心力衰竭', 
    status: 'alert',
    admissionDate: '2024-11-01',
    doctor: '李医生',
    unreadMessages: 5
  },
];

export default function PatientManagement() {
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [isPlanAdjustOpen, setIsPlanAdjustOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<FollowUpTask | null>(null);
  const [isEditTaskOpen, setIsEditTaskOpen] = useState(false);
  const [isIndicatorManageOpen, setIsIndicatorManageOpen] = useState(false);
  const [isEditIndicatorOpen, setIsEditIndicatorOpen] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [replyText, setReplyText] = useState('');
  
  // 随访任务状态
  const [followUpTasks, setFollowUpTasks] = useState<FollowUpTask[]>([
    { 
      id: '1', 
      day: '出院后1天',
      timeType: '相对时间',
      timeValue: 1,
      timeUnit: '天',
      taskType: '健康档案',
      taskSubtype: '档案建立',
      taskTitle: '健康档案推送',
      taskContent: '推送患者健康档案和出院指导',
      methods: ['小程序'],
      executionTimeStart: '09:00',
      executionTimeEnd: '10:00',
      miniappTemplate: 'template1',
      status: 'completed'
    },
    { 
      id: '2', 
      day: '出院后3天',
      timeType: '相对时间',
      timeValue: 3,
      timeUnit: '天',
      taskType: '复诊提醒',
      taskSubtype: '门诊复诊',
      taskTitle: '首次复诊提醒',
      taskContent: '提醒患者按时复诊',
      methods: ['短信', '小程序'],
      executionTimeStart: '08:00',
      executionTimeEnd: '09:00',
      smsTemplate: 'template1',
      miniappTemplate: 'template2',
      status: 'completed'
    },
    { 
      id: '3', 
      day: '出院后7天',
      timeType: '相对时间',
      timeValue: 7,
      timeUnit: '天',
      taskType: '药事服务',
      taskSubtype: '用药指导',
      taskTitle: '用药指导',
      taskContent: '发送用药指导和注意事项',
      methods: ['小程序'],
      executionTimeStart: '10:00',
      executionTimeEnd: '11:00',
      miniappTemplate: 'template1',
      status: 'pending'
    },
    { 
      id: '4', 
      day: '出院后14天',
      timeType: '相对时间',
      timeValue: 14,
      timeUnit: '天',
      taskType: '随访',
      taskSubtype: '问卷随访',
      taskTitle: '随访问卷',
      taskContent: '完成随访问卷调查',
      methods: ['电话', '小程序'],
      executionTimeStart: '14:00',
      executionTimeEnd: '16:00',
      phoneTemplate: 'template1',
      miniappTemplate: 'template2',
      status: 'pending'
    },
    { 
      id: '5', 
      day: '出院后30天',
      timeType: '相对时间',
      timeValue: 30,
      timeUnit: '天',
      taskType: '复诊提醒',
      taskSubtype: '常规复诊',
      taskTitle: '30天复诊提醒',
      taskContent: '提醒患者30天复诊',
      methods: ['短信', '电话', '小程序'],
      executionTimeStart: '08:00',
      executionTimeEnd: '09:00',
      smsTemplate: 'template1',
      phoneTemplate: 'template2',
      miniappTemplate: 'template2',
      status: 'scheduled'
    },
  ]);
  
  const [editingTask, setEditingTask] = useState<FollowUpTask | null>(null);
  const [taskFormData, setTaskFormData] = useState({
    // 时间节点
    timeType: '相对时间',
    timeValue: 0,
    timeUnit: '天',
    day: '',
    // 任务信息
    taskType: '',
    taskSubtype: '',
    taskTitle: '',
    taskContent: '',
    methods: [] as string[],
    executionTimeStart: '',
    executionTimeEnd: '',
    // 推送模板
    smsTemplate: '',
    phoneTemplate: '',
    miniappTemplate: '',
    // 状态
    status: 'scheduled' as FollowUpTask['status']
  });

  // 健康指标状态
  const [healthIndicators, setHealthIndicators] = useState<HealthIndicator[]>([
    { 
      id: '1', 
      name: '血压', 
      unit: 'mmHg', 
      normalRange: { min: 90, max: 140 },
      currentValue: '145/92',
      lastUpdate: '今天 08:30',
      status: 'high',
      frequency: '每天2次',
      alertThreshold: { high: 150, low: 80 },
      icon: 'heart',
      color: 'red'
    },
    { 
      id: '2', 
      name: '血糖', 
      unit: 'mmol/L', 
      normalRange: { min: 3.9, max: 6.1 },
      currentValue: '6.8',
      lastUpdate: '今天 07:00',
      status: 'normal',
      frequency: '每天3次',
      alertThreshold: { high: 7.0, low: 3.5 },
      icon: 'activity',
      color: 'blue'
    },
    { 
      id: '3', 
      name: '心率', 
      unit: '次/分', 
      normalRange: { min: 60, max: 100 },
      currentValue: '72',
      lastUpdate: '今天 08:30',
      status: 'normal',
      frequency: '每天1次',
      alertThreshold: { high: 110, low: 50 },
      icon: 'trending-up',
      color: 'green'
    },
  ]);

  const [editingIndicator, setEditingIndicator] = useState<HealthIndicator | null>(null);
  const [indicatorFormData, setIndicatorFormData] = useState({
    name: '',
    unit: '',
    normalMin: '',
    normalMax: '',
    frequency: '',
    alertHigh: '',
    alertLow: '',
    icon: 'activity',
    color: 'blue'
  });

  const filteredPatients = patients.filter(p => 
    p.name.includes(searchTerm) || p.diagnosis.includes(searchTerm)
  );

  // 发送消息
  const handleSendMessage = () => {
    if (!messageText.trim()) {
      toast.error('请输入消息内容');
      return;
    }
    toast.success(`消息已发送给${selectedPatient?.name}`);
    setMessageText('');
    setIsMessageDialogOpen(false);
  };

  // 回复患者咨询
  const handleReplyMessage = () => {
    if (!replyText.trim()) {
      toast.error('请输入回复内容');
      return;
    }
    toast.success('回复已发送');
    setReplyText('');
  };

  // 编辑画像
  const handleEditProfile = () => {
    toast.success('画像信息已更新');
    setIsProfileEditOpen(false);
  };

  // 打开调整计划对话框
  const handleAdjustPlan = () => {
    setIsPlanAdjustOpen(true);
  };

  // 添加新任务
  const handleAddTask = () => {
    setTaskFormData({
      timeType: '相对时间',
      timeValue: 0,
      timeUnit: '天',
      day: '',
      taskType: '',
      taskSubtype: '',
      taskTitle: '',
      taskContent: '',
      methods: [],
      executionTimeStart: '',
      executionTimeEnd: '',
      smsTemplate: '',
      phoneTemplate: '',
      miniappTemplate: '',
      status: 'scheduled'
    });
    setEditingTask(null);
    setIsEditTaskOpen(true);
  };

  // 编辑任务
  const handleEditTask = (task: FollowUpTask) => {
    setEditingTask(task);
    setTaskFormData({
      timeType: task.timeType,
      timeValue: task.timeValue,
      timeUnit: task.timeUnit,
      day: task.day,
      taskType: task.taskType,
      taskSubtype: task.taskSubtype,
      taskTitle: task.taskTitle,
      taskContent: task.taskContent,
      methods: task.methods,
      executionTimeStart: task.executionTimeStart,
      executionTimeEnd: task.executionTimeEnd,
      smsTemplate: task.smsTemplate || '',
      phoneTemplate: task.phoneTemplate || '',
      miniappTemplate: task.miniappTemplate || '',
      status: task.status
    });
    setIsEditTaskOpen(true);
  };

  // 保存任务
  const handleSaveTask = () => {
    if (!taskFormData.taskTitle || !taskFormData.taskType || taskFormData.methods.length === 0) {
      toast.error('请填写任务标题、任务类型和推送方式');
      return;
    }

    // 计算显示天数
    const calculatedDay = calculateDay(taskFormData.timeValue, taskFormData.timeUnit);

    if (editingTask) {
      // 更新现有任务
      setFollowUpTasks(followUpTasks.map(t => 
        t.id === editingTask.id 
          ? { 
              ...t, 
              ...taskFormData,
              day: calculatedDay
            }
          : t
      ));
      toast.success('任务已更新');
    } else {
      // 添加新任务
      const newTask: FollowUpTask = {
        id: String(Date.now()),
        ...taskFormData,
        day: calculatedDay
      };
      setFollowUpTasks([...followUpTasks, newTask]);
      toast.success('任务已添加');
    }

    setIsEditTaskOpen(false);
    setEditingTask(null);
  };

  // 计算显示天数
  const calculateDay = (timeValue: number, timeUnit: string) => {
    if (timeUnit === '天') return `出院后${timeValue}天`;
    if (timeUnit === '周') return `出院后${timeValue}周`;
    if (timeUnit === '月') return `出院后${timeValue}月`;
    return '';
  };

  // 查看任务详情
  const handleViewTaskDetail = (task: FollowUpTask) => {
    setSelectedTask(task);
    setIsTaskDetailOpen(true);
  };

  // 删除任务
  const handleDeleteTask = (taskId: string) => {
    setFollowUpTasks(followUpTasks.filter(t => t.id !== taskId));
    toast.success('任务已删除');
  };

  // 保存整体计划
  const handleSavePlan = () => {
    setIsPlanAdjustOpen(false);
    toast.success('随访计划已更新');
  };

  // 打开指标管理
  const handleOpenIndicatorManage = () => {
    setIsIndicatorManageOpen(true);
  };

  // 添加新指标
  const handleAddIndicator = () => {
    setIndicatorFormData({
      name: '',
      unit: '',
      normalMin: '',
      normalMax: '',
      frequency: '',
      alertHigh: '',
      alertLow: '',
      icon: 'activity',
      color: 'blue'
    });
    setEditingIndicator(null);
    setIsEditIndicatorOpen(true);
  };

  // 编辑指标
  const handleEditIndicator = (indicator: HealthIndicator) => {
    setEditingIndicator(indicator);
    setIndicatorFormData({
      name: indicator.name,
      unit: indicator.unit,
      normalMin: String(indicator.normalRange.min),
      normalMax: String(indicator.normalRange.max),
      frequency: indicator.frequency,
      alertHigh: String(indicator.alertThreshold.high),
      alertLow: String(indicator.alertThreshold.low),
      icon: indicator.icon,
      color: indicator.color
    });
    setIsEditIndicatorOpen(true);
  };

  // 保存指标
  const handleSaveIndicator = () => {
    if (!indicatorFormData.name || !indicatorFormData.unit || 
        !indicatorFormData.normalMin || !indicatorFormData.normalMax ||
        !indicatorFormData.frequency || !indicatorFormData.alertHigh || 
        !indicatorFormData.alertLow) {
      toast.error('请填写所有必填字段');
      return;
    }

    if (editingIndicator) {
      // 更新现有指标
      setHealthIndicators(healthIndicators.map(ind => 
        ind.id === editingIndicator.id 
          ? {
              ...ind,
              name: indicatorFormData.name,
              unit: indicatorFormData.unit,
              normalRange: {
                min: parseFloat(indicatorFormData.normalMin),
                max: parseFloat(indicatorFormData.normalMax)
              },
              frequency: indicatorFormData.frequency,
              alertThreshold: {
                high: parseFloat(indicatorFormData.alertHigh),
                low: parseFloat(indicatorFormData.alertLow)
              },
              icon: indicatorFormData.icon,
              color: indicatorFormData.color
            }
          : ind
      ));
      toast.success('指标已更新');
    } else {
      // 添加新指标
      const newIndicator: HealthIndicator = {
        id: String(healthIndicators.length + 1),
        name: indicatorFormData.name,
        unit: indicatorFormData.unit,
        normalRange: {
          min: parseFloat(indicatorFormData.normalMin),
          max: parseFloat(indicatorFormData.normalMax)
        },
        frequency: indicatorFormData.frequency,
        alertThreshold: {
          high: parseFloat(indicatorFormData.alertHigh),
          low: parseFloat(indicatorFormData.alertLow)
        },
        icon: indicatorFormData.icon,
        color: indicatorFormData.color
      };
      setHealthIndicators([...healthIndicators, newIndicator]);
      toast.success('指标已添加');
    }

    setIsEditIndicatorOpen(false);
    setEditingIndicator(null);
  };

  // 删除指标
  const handleDeleteIndicator = (indicatorId: string) => {
    setHealthIndicators(healthIndicators.filter(ind => ind.id !== indicatorId));
    toast.success('指标已删除');
  };

  // 获取指标图标
  const getIndicatorIcon = (iconName: string) => {
    switch(iconName) {
      case 'heart': return Heart;
      case 'activity': return Activity;
      case 'trending-up': return TrendingUp;
      case 'droplets': return Droplets;
      case 'thermometer': return Thermometer;
      default: return Activity;
    }
  };

  // 查看病历
  const handleViewRecord = (type: string) => {
    toast.info(`正在查看${type}...`);
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* 患者列表 */}
      <div className="col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>患者列表</CardTitle>
            <div className="mt-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索患者姓名或诊断"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Badge variant="outline" className="cursor-pointer" onClick={() => setSearchTerm('')}>
                全部 ({patients.length})
              </Badge>
              <Badge className="bg-green-100 text-green-800 cursor-pointer" onClick={() => setSearchTerm('')}>
                服务中 ({patients.filter(p => p.status === 'active').length})
              </Badge>
              <Badge className="bg-red-100 text-red-800 cursor-pointer" onClick={() => setSearchTerm('')}>
                异常 ({patients.filter(p => p.status === 'alert').length})
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-2">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedPatient?.id === patient.id 
                        ? 'bg-blue-50 border-blue-300' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900">{patient.name}</span>
                          <span className="text-gray-500 text-sm">{patient.age}岁</span>
                          {patient.unreadMessages > 0 && (
                            <Badge className="bg-red-500 text-white h-5 px-2">
                              {patient.unreadMessages}
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mt-1">{patient.diagnosis}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {patient.status === 'active' && (
                            <Badge className="bg-green-100 text-green-800 text-xs">服务中</Badge>
                          )}
                          {patient.status === 'followup' && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">随访中</Badge>
                          )}
                          {patient.status === 'alert' && (
                            <Badge className="bg-red-100 text-red-800 text-xs flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              异常告警
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* 患者详情 */}
      <div className="col-span-2">
        {selectedPatient ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>患者详情</CardTitle>
                <div className="flex gap-2">
                  <Dialog open={isProfileEditOpen} onOpenChange={setIsProfileEditOpen}>
                    <Button variant="outline" size="sm" onClick={() => setIsProfileEditOpen(true)}>
                      编辑画像
                    </Button>
                    {isProfileEditOpen && (
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>编辑患者画像</DialogTitle>
                          <DialogDescription>更新患者的基本信息和诊疗信息</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm text-gray-600">主要诊断</label>
                            <Input defaultValue={selectedPatient.diagnosis} />
                          </div>
                          <div>
                            <label className="text-sm text-gray-600">既往史</label>
                            <Textarea defaultValue="高血压病史10年，糖尿病病史5年" />
                          </div>
                          <div>
                            <label className="text-sm text-gray-600">过敏史</label>
                            <Input defaultValue="青霉素过敏" />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setIsProfileEditOpen(false)}>
                              取消
                            </Button>
                            <Button onClick={handleEditProfile}>保存</Button>
                          </div>
                        </div>
                      </DialogContent>
                    )}
                  </Dialog>
                  <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
                    <Button size="sm" onClick={() => setIsMessageDialogOpen(true)}>
                      发送消息
                    </Button>
                    {isMessageDialogOpen && (
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>发送消息给 {selectedPatient.name}</DialogTitle>
                          <DialogDescription>通过微信、短信或APP推送消息</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <Textarea 
                            placeholder="请输入消息内容..."
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            rows={5}
                          />
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
                              取消
                            </Button>
                            <Button onClick={handleSendMessage}>发送</Button>
                          </div>
                        </div>
                      </DialogContent>
                    )}
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="profile">
                <TabsList className="grid grid-cols-5 w-full">
                  <TabsTrigger value="profile">患者画像</TabsTrigger>
                  <TabsTrigger value="pathway">随访计划</TabsTrigger>
                  <TabsTrigger value="records">就诊记录</TabsTrigger>
                  <TabsTrigger value="indicators">指标监测</TabsTrigger>
                  <TabsTrigger value="messages">咨询记录</TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-4">
                  {/* 基本信息 */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-gray-900 mb-3">基本信息</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-gray-600 text-sm">姓名：</span>
                        <span className="text-gray-900">{selectedPatient.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">年龄：</span>
                        <span className="text-gray-900">{selectedPatient.age}岁</span>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">性别：</span>
                        <span className="text-gray-900">{selectedPatient.gender}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">联系电话：</span>
                        <span className="text-gray-900">{selectedPatient.phone}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">入院日期：</span>
                        <span className="text-gray-900">{selectedPatient.admissionDate}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">主治医生：</span>
                        <span className="text-gray-900">{selectedPatient.doctor}</span>
                      </div>
                    </div>
                  </div>

                  {/* 诊疗信息 */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-gray-900 mb-3">诊疗信息</h4>
                    <div className="space-y-2">
                      <div>
                        <span className="text-gray-600 text-sm">主要诊断：</span>
                        <p className="text-gray-900 mt-1">{selectedPatient.diagnosis}</p>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">既往史：</span>
                        <p className="text-gray-900 mt-1">高血压病史10年，糖尿病病史5年</p>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">过敏史：</span>
                        <p className="text-gray-900 mt-1">青霉素过敏</p>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">当前用药：</span>
                        <div className="mt-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <Pill className="w-4 h-4 text-blue-600" />
                            <span className="text-gray-900">硝苯地平缓释片 20mg bid</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Pill className="w-4 h-4 text-blue-600" />
                            <span className="text-gray-900">二甲双胍 500mg tid</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 手术记录 */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-gray-900 mb-3">手术记录</h4>
                    <div className="space-y-2">
                      <div className="p-3 bg-white rounded border cursor-pointer hover:bg-gray-50" onClick={() => toast.info('查看手术详情')}>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-900">冠状动脉支架植入术</span>
                          <span className="text-gray-500 text-sm">2024-09-20</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="pathway" className="space-y-3">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-gray-900">随访计划日历视图</h4>
                    <Button size="sm" variant="outline" onClick={handleAdjustPlan}>
                      调整计划
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {followUpTasks.map((item) => (
                      <div 
                        key={item.id} 
                        className="p-4 border rounded-lg hover:border-blue-400 hover:shadow-sm cursor-pointer transition-all" 
                        onClick={() => handleViewTaskDetail(item)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="p-2 bg-blue-50 rounded-lg">
                              <Calendar className="w-5 h-5 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h5 className="text-gray-900">{item.taskTitle}</h5>
                                {item.taskType && (
                                  <Badge variant="outline" className="text-xs">
                                    {item.taskType}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {item.day}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="w-3 h-3" />
                                  {item.methods.join('+')}
                                </span>
                                {item.executionTimeStart && item.executionTimeEnd && (
                                  <span className="text-xs">
                                    {item.executionTimeStart}-{item.executionTimeEnd}
                                  </span>
                                )}
                              </div>
                              {item.taskContent && (
                                <p className="text-sm text-gray-500 mt-2 line-clamp-1">
                                  {item.taskContent}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            {item.status === 'completed' && (
                              <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                已完成
                              </Badge>
                            )}
                            {item.status === 'pending' && (
                              <Badge className="bg-orange-100 text-orange-800 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                进行中
                              </Badge>
                            )}
                            {item.status === 'scheduled' && (
                              <Badge variant="outline" className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                已计划
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="records" className="space-y-3">
                  <div className="space-y-2">
                    {[
                      { type: '出院小结', date: '2024-10-20', doctor: '李医生' },
                      { type: '门诊病历', date: '2024-09-15', doctor: '王医生' },
                      { type: '住院病历', date: '2024-09-20', doctor: '李医生' },
                    ].map((record, index) => (
                      <div key={index} className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer" onClick={() => handleViewRecord(record.type)}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                            <div>
                              <div className="text-gray-900">{record.type}</div>
                              <div className="text-gray-500 text-sm">{record.date} · {record.doctor}</div>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">查看</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="indicators" className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-gray-900">健康指标监测</h4>
                    <Button size="sm" variant="outline" onClick={handleOpenIndicatorManage}>
                      <Settings className="w-4 h-4 mr-2" />
                      指标管理
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {healthIndicators.map((indicator) => {
                      const IconComponent = getIndicatorIcon(indicator.icon);
                      const bgColor = indicator.status === 'high' ? 'bg-red-50 hover:bg-red-100' : 
                                     indicator.status === 'low' ? 'bg-yellow-50 hover:bg-yellow-100' : 
                                     `bg-${indicator.color}-50 hover:bg-${indicator.color}-100`;
                      const textColor = indicator.status === 'high' ? 'text-red-600' : 
                                       indicator.status === 'low' ? 'text-yellow-600' : 
                                       `text-${indicator.color}-600`;
                      
                      return (
                        <div 
                          key={indicator.id}
                          className={`p-4 ${bgColor} rounded-lg cursor-pointer transition-colors`}
                          onClick={() => toast.info(`查看${indicator.name}详细趋势`)}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <IconComponent className={`w-5 h-5 ${textColor}`} />
                            <span className="text-gray-700">{indicator.name}</span>
                          </div>
                          {indicator.currentValue && (
                            <>
                              <div className={textColor}>
                                {indicator.currentValue} {indicator.unit}
                              </div>
                              <p className={`${textColor} text-xs mt-1`}>
                                {indicator.status === 'high' ? '偏高' : indicator.status === 'low' ? '偏低' : '正常'} · {indicator.lastUpdate}
                              </p>
                            </>
                          )}
                          {!indicator.currentValue && (
                            <p className="text-gray-500 text-sm mt-1">暂无数据</p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h4 className="text-gray-900 mb-3">最近上传记录</h4>
                    <div className="space-y-2">
                      {[
                        { indicator: '血压', value: '145/92 mmHg', status: 'high', time: '今天 08:30' },
                        { indicator: '血糖', value: '6.8 mmol/L', status: 'normal', time: '今天 07:00' },
                        { indicator: '血压', value: '138/88 mmHg', status: 'normal', time: '昨天 08:30' },
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-3">
                            <span className="text-gray-700">{item.indicator}</span>
                            <span className={`${
                              item.status === 'high' ? 'text-red-600' : 'text-gray-900'
                            }`}>{item.value}</span>
                          </div>
                          <span className="text-gray-500 text-sm">{item.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="messages" className="space-y-3">
                  <div className="space-y-3">
                    {[
                      { 
                        message: '医生您好，我最近血压有点高，该怎么办？', 
                        reply: '请按时服药，注意饮食清淡，避免情绪激动。如持续升高请及时就诊。',
                        time: '2小时前',
                        status: 'replied'
                      },
                      { 
                        message: '我的药快吃完了，需要复诊开药吗？', 
                        reply: '',
                        time: '30分钟前',
                        status: 'pending'
                      },
                    ].map((msg, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-start gap-3">
                          <MessageSquare className="w-5 h-5 text-blue-600 mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-gray-900">患者咨询</span>
                              <span className="text-gray-500 text-sm">{msg.time}</span>
                            </div>
                            <p className="text-gray-700 mb-2">{msg.message}</p>
                            {msg.status === 'replied' ? (
                              <div className="mt-2 p-3 bg-blue-50 rounded">
                                <div className="text-blue-900 text-sm mb-1">医生回复：</div>
                                <p className="text-blue-700">{msg.reply}</p>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <Textarea 
                                  placeholder="输入回复内容..."
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  rows={3}
                                />
                                <Button size="sm" onClick={handleReplyMessage}>
                                  立即回复
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex items-center justify-center h-96">
              <div className="text-center text-gray-400">
                <User className="w-16 h-16 mx-auto mb-3" />
                <p>请选择一个患者查看详情</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* 调整随访计划对话框 */}
      <Dialog open={isPlanAdjustOpen} onOpenChange={setIsPlanAdjustOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>调整随访计划</DialogTitle>
            <DialogDescription>
              管理 {selectedPatient?.name} 的随访计划，可以添加、编辑或删除随访任务
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">
              共 {followUpTasks.length} 个随访任务
            </div>
            <Button size="sm" onClick={handleAddTask}>
              <Plus className="w-4 h-4 mr-2" />
              添加任务
            </Button>
          </div>

          <ScrollArea className="max-h-96 pr-4">
            <div className="space-y-3">
              {followUpTasks.map((task, index) => (
                <Card key={task.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center gap-2 text-gray-400 cursor-move">
                        <GripVertical className="w-4 h-4" />
                        <span className="text-sm">{index + 1}</span>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="text-gray-900">{task.taskTitle}</h4>
                            <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {task.day}
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {task.methods.join('+')}
                              </span>
                              {task.taskType && (
                                <Badge variant="outline" className="text-xs">
                                  {task.taskType}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {task.status === 'completed' && (
                              <Badge className="bg-green-100 text-green-800">已完成</Badge>
                            )}
                            {task.status === 'pending' && (
                              <Badge className="bg-orange-100 text-orange-800">进行中</Badge>
                            )}
                            {task.status === 'scheduled' && (
                              <Badge variant="outline">已计划</Badge>
                            )}
                          </div>
                        </div>
                        
                        {task.taskContent && (
                          <p className="text-sm text-gray-600 mb-3">{task.taskContent}</p>
                        )}
                        
                        {task.executionTimeStart && task.executionTimeEnd && (
                          <p className="text-xs text-gray-500 mb-3">
                            执行时间：{task.executionTimeStart} - {task.executionTimeEnd}
                          </p>
                        )}
                        
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleEditTask(task)}
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            编辑
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteTask(task.id)}
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            删除
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPlanAdjustOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSavePlan}>
              保存计划
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑/添加任务对话框 */}
      <Dialog open={isEditTaskOpen} onOpenChange={setIsEditTaskOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTask ? '编辑随访任务' : '添加随访任务'}</DialogTitle>
            <DialogDescription>
              配置随访任务的时间节点、任务类型和推送方式，与路径管理配置保持一致
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              {/* 时间节点配置 */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm mb-3 text-gray-900">时间节点配置</h4>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <Label>时间类型</Label>
                    <Select 
                      value={taskFormData.timeType}
                      onValueChange={(value) => setTaskFormData({ ...taskFormData, timeType: value })}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="相对时间">相对时间</SelectItem>
                        <SelectItem value="绝对时间">绝对时间</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>时间值 *</Label>
                    <Input
                      type="number"
                      value={taskFormData.timeValue}
                      onChange={(e) => setTaskFormData({ ...taskFormData, timeValue: parseInt(e.target.value) || 0 })}
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <Label>时间单位</Label>
                    <Select 
                      value={taskFormData.timeUnit}
                      onValueChange={(value) => setTaskFormData({ ...taskFormData, timeUnit: value })}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="天">天</SelectItem>
                        <SelectItem value="周">周</SelectItem>
                        <SelectItem value="月">月</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>任务状态</Label>
                    <Select 
                      value={taskFormData.status}
                      onValueChange={(value: FollowUpTask['status']) => 
                        setTaskFormData({ ...taskFormData, status: value })
                      }
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scheduled">已计划</SelectItem>
                        <SelectItem value="pending">进行中</SelectItem>
                        <SelectItem value="completed">已完成</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  预览：出院后{taskFormData.timeValue}{taskFormData.timeUnit}
                </p>
              </div>

              {/* 任务配置 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>任务类型 *</Label>
                  <Select 
                    value={taskFormData.taskType}
                    onValueChange={(value) => setTaskFormData({ ...taskFormData, taskType: value })}
                  >
                    <SelectTrigger className="bg-gray-50">
                      <SelectValue placeholder="选择任务类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="复诊提醒">复诊提醒</SelectItem>
                      <SelectItem value="药事服务">药事服务</SelectItem>
                      <SelectItem value="治疗指导">治疗指导</SelectItem>
                      <SelectItem value="随访">随访</SelectItem>
                      <SelectItem value="健康档案">健康档案</SelectItem>
                      <SelectItem value="生活方式干预">生活方式干预</SelectItem>
                      <SelectItem value="健康知识">健康知识</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>细分类型</Label>
                  <Input
                    placeholder="如：首次复诊、常规复诊等"
                    value={taskFormData.taskSubtype}
                    onChange={(e) => setTaskFormData({ ...taskFormData, taskSubtype: e.target.value })}
                    className="bg-gray-50"
                  />
                </div>
              </div>

              <div>
                <Label>任务标题 *</Label>
                <Input
                  placeholder="如：出院后首次复诊提醒"
                  value={taskFormData.taskTitle}
                  onChange={(e) => setTaskFormData({ ...taskFormData, taskTitle: e.target.value })}
                  className="bg-gray-50"
                />
              </div>

              <div>
                <Label>任务内容</Label>
                <Textarea
                  placeholder="输入任务的详细描述和注意事项，支持患者画像变量填充"
                  value={taskFormData.taskContent}
                  onChange={(e) => setTaskFormData({ ...taskFormData, taskContent: e.target.value })}
                  className="bg-gray-50"
                  rows={4}
                />
              </div>

              {/* 推送方式配置 */}
              <div>
                <Label>推送方式 * (可多选)</Label>
                <div className="flex items-center gap-4 mt-2">
                  {['短信', '小程序'].map(method => (
                    <label key={method} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={taskFormData.methods.includes(method)}
                        onChange={(e) => {
                          const newMethods = e.target.checked
                            ? [...taskFormData.methods, method]
                            : taskFormData.methods.filter(m => m !== method);
                          setTaskFormData({ ...taskFormData, methods: newMethods });
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">{method}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>执行时间开始</Label>
                  <Input
                    type="time"
                    value={taskFormData.executionTimeStart}
                    onChange={(e) => setTaskFormData({ ...taskFormData, executionTimeStart: e.target.value })}
                    className="bg-gray-50"
                  />
                </div>
                <div>
                  <Label>执行时间结束</Label>
                  <Input
                    type="time"
                    value={taskFormData.executionTimeEnd}
                    onChange={(e) => setTaskFormData({ ...taskFormData, executionTimeEnd: e.target.value })}
                    className="bg-gray-50"
                  />
                </div>
              </div>

              {/* 推送模板配置 */}
              {taskFormData.methods.length > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                  <Label>推送模板配置</Label>
                  {taskFormData.methods.includes('短信') && (
                    <div>
                      <Label className="text-sm text-gray-600">短信模板</Label>
                      <Select 
                        value={taskFormData.smsTemplate}
                        onValueChange={(value) => setTaskFormData({ ...taskFormData, smsTemplate: value })}
                      >
                        <SelectTrigger className="bg-white mt-1">
                          <SelectValue placeholder="选择短信模板" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="template1">复诊提醒模板</SelectItem>
                          <SelectItem value="template2">用药提醒模板</SelectItem>
                          <SelectItem value="template3">健康提示模板</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {taskFormData.methods.includes('小程序') && (
                    <div>
                      <Label className="text-sm text-gray-600">小程序推送模板</Label>
                      <Select 
                        value={taskFormData.miniappTemplate}
                        onValueChange={(value) => setTaskFormData({ ...taskFormData, miniappTemplate: value })}
                      >
                        <SelectTrigger className="bg-white mt-1">
                          <SelectValue placeholder="选择小程序模板" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="template1">健康提醒模板</SelectItem>
                          <SelectItem value="template2">复诊通知模板</SelectItem>
                          <SelectItem value="template3">服务提醒模板</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditTaskOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveTask}>
              {editingTask ? '保存修改' : '添加任务'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 指标管理对话框 */}
      <Dialog open={isIndicatorManageOpen} onOpenChange={setIsIndicatorManageOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>健康指标管理</DialogTitle>
            <DialogDescription>
              管理 {selectedPatient?.name} 的健康监测指标，可以添加、编辑或删除监测项目
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">
              共 {healthIndicators.length} 个监测指标
            </div>
            <Button size="sm" onClick={handleAddIndicator}>
              <Plus className="w-4 h-4 mr-2" />
              添加指标
            </Button>
          </div>

          <ScrollArea className="max-h-96 pr-4">
            <div className="space-y-3">
              {healthIndicators.map((indicator, index) => {
                const IconComponent = getIndicatorIcon(indicator.icon);
                return (
                  <Card key={indicator.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex items-center gap-2 text-gray-400">
                          <span className="text-sm">{index + 1}</span>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 bg-${indicator.color}-50 rounded-lg`}>
                                <IconComponent className={`w-5 h-5 text-${indicator.color}-600`} />
                              </div>
                              <div>
                                <h4 className="text-gray-900">{indicator.name}</h4>
                                <p className="text-sm text-gray-600 mt-1">
                                  单位: {indicator.unit} · 监测频率: {indicator.frequency}
                                </p>
                              </div>
                            </div>
                            {indicator.currentValue && (
                              <Badge className={
                                indicator.status === 'high' ? 'bg-red-100 text-red-800' :
                                indicator.status === 'low' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }>
                                {indicator.status === 'high' ? '偏高' : indicator.status === 'low' ? '偏低' : '正常'}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                            <div className="p-2 bg-gray-50 rounded">
                              <span className="text-gray-600">正常范围：</span>
                              <span className="text-gray-900 ml-2">
                                {indicator.normalRange.min} - {indicator.normalRange.max} {indicator.unit}
                              </span>
                            </div>
                            <div className="p-2 bg-gray-50 rounded">
                              <span className="text-gray-600">预警阈值：</span>
                              <span className="text-gray-900 ml-2">
                                {indicator.alertThreshold.low} - {indicator.alertThreshold.high} {indicator.unit}
                              </span>
                            </div>
                          </div>
                          
                          {indicator.currentValue && (
                            <div className="p-2 bg-blue-50 rounded mb-3 text-sm">
                              <span className="text-gray-600">当前值：</span>
                              <span className="text-blue-900 ml-2">
                                {indicator.currentValue} {indicator.unit}
                              </span>
                              <span className="text-gray-500 ml-2">
                                ({indicator.lastUpdate})
                              </span>
                            </div>
                          )}
                          
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleEditIndicator(indicator)}
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              编辑
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteIndicator(indicator.id)}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              删除
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsIndicatorManageOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑/添加指标对话框 */}
      <Dialog open={isEditIndicatorOpen} onOpenChange={setIsEditIndicatorOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingIndicator ? '编辑健康指标' : '添加健康指标'}</DialogTitle>
            <DialogDescription>
              设置健康指标的监测参数和预警规则
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>指标名称 *</Label>
                <Input
                  value={indicatorFormData.name}
                  onChange={(e) => setIndicatorFormData({ ...indicatorFormData, name: e.target.value })}
                  placeholder="例如：血压、血糖"
                />
              </div>
              <div>
                <Label>单位 *</Label>
                <Input
                  value={indicatorFormData.unit}
                  onChange={(e) => setIndicatorFormData({ ...indicatorFormData, unit: e.target.value })}
                  placeholder="例如：mmHg、mmol/L"
                />
              </div>
            </div>

            <div>
              <Label>监测频率 *</Label>
              <Select 
                value={indicatorFormData.frequency} 
                onValueChange={(value) => setIndicatorFormData({ ...indicatorFormData, frequency: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择监测频率" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="每天1次">每天1次</SelectItem>
                  <SelectItem value="每天2次">每天2次</SelectItem>
                  <SelectItem value="每天3次">每天3次</SelectItem>
                  <SelectItem value="每周1次">每周1次</SelectItem>
                  <SelectItem value="每周2次">每周2次</SelectItem>
                  <SelectItem value="每月1次">每月1次</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block">正常范围 *</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    type="number"
                    step="0.1"
                    value={indicatorFormData.normalMin}
                    onChange={(e) => setIndicatorFormData({ ...indicatorFormData, normalMin: e.target.value })}
                    placeholder="最小值"
                  />
                </div>
                <div>
                  <Input
                    type="number"
                    step="0.1"
                    value={indicatorFormData.normalMax}
                    onChange={(e) => setIndicatorFormData({ ...indicatorFormData, normalMax: e.target.value })}
                    placeholder="最大值"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="mb-2 block">预警阈值 *</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-gray-600">低于此值预警</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={indicatorFormData.alertLow}
                    onChange={(e) => setIndicatorFormData({ ...indicatorFormData, alertLow: e.target.value })}
                    placeholder="最低阈值"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600">高于此值预警</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={indicatorFormData.alertHigh}
                    onChange={(e) => setIndicatorFormData({ ...indicatorFormData, alertHigh: e.target.value })}
                    placeholder="最高阈值"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>图标</Label>
                <Select 
                  value={indicatorFormData.icon} 
                  onValueChange={(value) => setIndicatorFormData({ ...indicatorFormData, icon: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="heart">心形 (适合血压)</SelectItem>
                    <SelectItem value="activity">活动 (适合血糖)</SelectItem>
                    <SelectItem value="trending-up">趋势 (适合心率)</SelectItem>
                    <SelectItem value="droplets">水滴 (适合血脂)</SelectItem>
                    <SelectItem value="thermometer">温度计 (适合体温)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>颜色主题</Label>
                <Select 
                  value={indicatorFormData.color} 
                  onValueChange={(value) => setIndicatorFormData({ ...indicatorFormData, color: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="red">红色</SelectItem>
                    <SelectItem value="blue">蓝色</SelectItem>
                    <SelectItem value="green">绿色</SelectItem>
                    <SelectItem value="purple">紫色</SelectItem>
                    <SelectItem value="orange">橙色</SelectItem>
                    <SelectItem value="indigo">靛蓝色</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditIndicatorOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveIndicator}>
              {editingIndicator ? '保存修改' : '添加指标'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 任务详情对话框 */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>随访任务详情</DialogTitle>
            <DialogDescription>
              查看随访任务的完整配置信息
            </DialogDescription>
          </DialogHeader>

          {selectedTask && (
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-4">
                {/* 任务状态 */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="text-gray-900 mb-1">{selectedTask.taskTitle}</h4>
                    <p className="text-sm text-gray-600">任务ID: {selectedTask.id}</p>
                  </div>
                  <div>
                    {selectedTask.status === 'completed' && (
                      <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        已完成
                      </Badge>
                    )}
                    {selectedTask.status === 'pending' && (
                      <Badge className="bg-orange-100 text-orange-800 flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        进行中
                      </Badge>
                    )}
                    {selectedTask.status === 'scheduled' && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        已计划
                      </Badge>
                    )}
                  </div>
                </div>

                {/* 时间节点配置 */}
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <h5 className="text-sm mb-3 text-gray-900">时间节点配置</h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-xs text-gray-600">时间类型</span>
                        <p className="text-sm text-gray-900 mt-1">{selectedTask.timeType}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-xs text-gray-600">时间节点</span>
                        <p className="text-sm text-gray-900 mt-1">{selectedTask.day}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-xs text-gray-600">时间值</span>
                        <p className="text-sm text-gray-900 mt-1">{selectedTask.timeValue} {selectedTask.timeUnit}</p>
                      </div>
                      {selectedTask.executionTimeStart && selectedTask.executionTimeEnd && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <span className="text-xs text-gray-600">执行时间</span>
                          <p className="text-sm text-gray-900 mt-1">
                            {selectedTask.executionTimeStart} - {selectedTask.executionTimeEnd}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 任务配置 */}
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <h5 className="text-sm mb-3 text-gray-900">任务配置</h5>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-xs text-gray-600">任务类型</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{selectedTask.taskType}</Badge>
                          {selectedTask.taskSubtype && (
                            <>
                              <span className="text-gray-400">·</span>
                              <span className="text-sm text-gray-700">{selectedTask.taskSubtype}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-xs text-gray-600">任务标题</span>
                        <p className="text-sm text-gray-900 mt-1">{selectedTask.taskTitle}</p>
                      </div>
                      {selectedTask.taskContent && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <span className="text-xs text-gray-600">任务内容</span>
                          <p className="text-sm text-gray-900 mt-1 whitespace-pre-wrap">{selectedTask.taskContent}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 推送配置 */}
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <h5 className="text-sm mb-3 text-gray-900">推送配置</h5>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-xs text-gray-600">推送方式</span>
                        <div className="flex items-center gap-2 mt-2">
                          {selectedTask.methods.map(method => (
                            <Badge key={method} className="bg-blue-100 text-blue-800">
                              {method}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {/* 推送模板 */}
                      {(selectedTask.smsTemplate || selectedTask.phoneTemplate || selectedTask.miniappTemplate) && (
                        <div className="space-y-2">
                          {selectedTask.smsTemplate && selectedTask.methods.includes('短信') && (
                            <div className="p-3 bg-blue-50 rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <MessageSquare className="w-4 h-4 text-blue-600" />
                                <span className="text-xs text-blue-900">短信模板</span>
                              </div>
                              <p className="text-sm text-gray-900">{selectedTask.smsTemplate}</p>
                            </div>
                          )}
                          {selectedTask.phoneTemplate && selectedTask.methods.includes('电话') && (
                            <div className="p-3 bg-green-50 rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <Phone className="w-4 h-4 text-green-600" />
                                <span className="text-xs text-green-900">电话话术模板</span>
                              </div>
                              <p className="text-sm text-gray-900">{selectedTask.phoneTemplate}</p>
                            </div>
                          )}
                          {selectedTask.miniappTemplate && selectedTask.methods.includes('小程序') && (
                            <div className="p-3 bg-purple-50 rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <MessageSquare className="w-4 h-4 text-purple-600" />
                                <span className="text-xs text-purple-900">小程序推送模板</span>
                              </div>
                              <p className="text-sm text-gray-900">{selectedTask.miniappTemplate}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 任务历史记录 */}
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <h5 className="text-sm mb-3 text-gray-900">执行记录</h5>
                    <div className="space-y-2">
                      {selectedTask.status === 'completed' && (
                        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-2 mb-1">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm text-green-900">任务已完成</span>
                          </div>
                          <p className="text-xs text-green-700 ml-6">
                            完成时间：2024-10-22 14:30
                          </p>
                        </div>
                      )}
                      {selectedTask.status === 'pending' && (
                        <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-orange-600" />
                            <span className="text-sm text-orange-900">任务进行中</span>
                          </div>
                          <p className="text-xs text-orange-700 ml-6">
                            开始时间：2024-10-25 09:00
                          </p>
                        </div>
                      )}
                      {selectedTask.status === 'scheduled' && (
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-gray-600" />
                            <span className="text-sm text-gray-900">等待执行</span>
                          </div>
                          <p className="text-xs text-gray-600 ml-6">
                            计划执行时间：根据患者出院时间自动计算
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTaskDetailOpen(false)}>
              关闭
            </Button>
            <Button onClick={() => {
              setIsTaskDetailOpen(false);
              if (selectedTask) {
                handleEditTask(selectedTask);
              }
            }}>
              <Edit className="w-4 h-4 mr-2" />
              编辑任务
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
