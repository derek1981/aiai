import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { 
  FolderOpen, Plus, Edit, Trash2, Search, ChevronRight, 
  ChevronDown, FileText, Calendar, Pill, BookOpen, Activity,
  Heart, Smartphone, UserCheck
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface TaskType {
  id: string;
  name: string;
  code: string;
  icon: string;
  color: string;
  description?: string;
  parentId: string | null;
  children?: TaskType[];
  status: 'active' | 'inactive';
  usageCount: number;
  methods: string[];
}

export default function TaskTypeManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskType | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['1', '2', '3', '4', '5', '6', '7']));

  const [taskTypes, setTaskTypes] = useState<TaskType[]>([
    {
      id: '1',
      name: '复诊提醒',
      code: 'REVISIT',
      icon: 'calendar',
      color: 'blue',
      description: '提醒患者按时复诊，包括各类定期检查和随访',
      parentId: null,
      status: 'active',
      usageCount: 145,
      methods: ['短信', '微信', '电话', '小程序推送'],
      children: [
        {
          id: '1-1',
          name: '门诊复诊',
          code: 'REVISIT_OUTPATIENT',
          icon: 'calendar',
          color: 'blue',
          description: '门诊复诊提醒',
          parentId: '1',
          status: 'active',
          usageCount: 89,
          methods: ['短信', '微信']
        },
        {
          id: '1-2',
          name: '检查复查',
          code: 'REVISIT_EXAM',
          icon: 'calendar',
          color: 'blue',
          description: '各项检查复查提醒',
          parentId: '1',
          status: 'active',
          usageCount: 56,
          methods: ['短信', '微信', '电话']
        }
      ]
    },
    {
      id: '2',
      name: '药事服务',
      code: 'MEDICATION',
      icon: 'pill',
      color: 'green',
      description: '用药指导、提醒和管理相关服务',
      parentId: null,
      status: 'active',
      usageCount: 203,
      methods: ['短信', '微信', '小程序推送'],
      children: [
        {
          id: '2-1',
          name: '用药提醒',
          code: 'MEDICATION_REMINDER',
          icon: 'pill',
          color: 'green',
          description: '定时用药提醒',
          parentId: '2',
          status: 'active',
          usageCount: 112,
          methods: ['短信', '微信', '小程序推送']
        },
        {
          id: '2-2',
          name: '用药指导',
          code: 'MEDICATION_GUIDE',
          icon: 'pill',
          color: 'green',
          description: '药物使用方法和注意事项指导',
          parentId: '2',
          status: 'active',
          usageCount: 67,
          methods: ['微信', '电话']
        },
        {
          id: '2-3',
          name: '药物调整',
          code: 'MEDICATION_ADJUST',
          icon: 'pill',
          color: 'green',
          description: '根据病情调整用药方案',
          parentId: '2',
          status: 'active',
          usageCount: 24,
          methods: ['电话', '微信']
        }
      ]
    },
    {
      id: '3',
      name: '治疗指导',
      code: 'TREATMENT',
      icon: 'activity',
      color: 'purple',
      description: '疾病治疗相关的指导和建议',
      parentId: null,
      status: 'active',
      usageCount: 134,
      methods: ['电话', '微信', '视频'],
      children: [
        {
          id: '3-1',
          name: '康复指导',
          code: 'TREATMENT_REHAB',
          icon: 'activity',
          color: 'purple',
          description: '术后或病后康复指导',
          parentId: '3',
          status: 'active',
          usageCount: 78,
          methods: ['电话', '微信', '视频']
        },
        {
          id: '3-2',
          name: '症状管理',
          code: 'TREATMENT_SYMPTOM',
          icon: 'activity',
          color: 'purple',
          description: '症状识别和应对指导',
          parentId: '3',
          status: 'active',
          usageCount: 56,
          methods: ['电话', '微信']
        }
      ]
    },
    {
      id: '4',
      name: '随访',
      code: 'FOLLOWUP',
      icon: 'user-check',
      color: 'orange',
      description: '定期随访和健康状况跟踪',
      parentId: null,
      status: 'active',
      usageCount: 198,
      methods: ['电话', '微信', '问卷'],
      children: [
        {
          id: '4-1',
          name: '电话随访',
          code: 'FOLLOWUP_PHONE',
          icon: 'user-check',
          color: 'orange',
          description: '通过电话进行随访',
          parentId: '4',
          status: 'active',
          usageCount: 123,
          methods: ['电话']
        },
        {
          id: '4-2',
          name: '问卷随访',
          code: 'FOLLOWUP_SURVEY',
          icon: 'user-check',
          color: 'orange',
          description: '通过问卷收集健康信息',
          parentId: '4',
          status: 'active',
          usageCount: 75,
          methods: ['微信', '小程序推送']
        }
      ]
    },
    {
      id: '5',
      name: '健康档案',
      code: 'HEALTH_RECORD',
      icon: 'file-text',
      color: 'indigo',
      description: '健康档案建立和更新',
      parentId: null,
      status: 'active',
      usageCount: 167,
      methods: ['微信', '小程序推送'],
      children: [
        {
          id: '5-1',
          name: '档案建立',
          code: 'HEALTH_RECORD_CREATE',
          icon: 'file-text',
          color: 'indigo',
          description: '初次建立健康档案',
          parentId: '5',
          status: 'active',
          usageCount: 98,
          methods: ['微信', '小程序推送']
        },
        {
          id: '5-2',
          name: '档案更新',
          code: 'HEALTH_RECORD_UPDATE',
          icon: 'file-text',
          color: 'indigo',
          description: '定期更新健康档案信息',
          parentId: '5',
          status: 'active',
          usageCount: 69,
          methods: ['微信', '小程序推送']
        }
      ]
    },
    {
      id: '6',
      name: '生活方式干预',
      code: 'LIFESTYLE',
      icon: 'heart',
      color: 'red',
      description: '饮食、运动、作息等生活方式指导',
      parentId: null,
      status: 'active',
      usageCount: 156,
      methods: ['微信', '小程序推送', '短信'],
      children: [
        {
          id: '6-1',
          name: '饮食指导',
          code: 'LIFESTYLE_DIET',
          icon: 'heart',
          color: 'red',
          description: '营养和饮食建议',
          parentId: '6',
          status: 'active',
          usageCount: 87,
          methods: ['微信', '小程序推送']
        },
        {
          id: '6-2',
          name: '运动指导',
          code: 'LIFESTYLE_EXERCISE',
          icon: 'heart',
          color: 'red',
          description: '运动方案和建议',
          parentId: '6',
          status: 'active',
          usageCount: 69,
          methods: ['微信', '小程序推送']
        }
      ]
    },
    {
      id: '7',
      name: '健康知识',
      code: 'HEALTH_EDUCATION',
      icon: 'book-open',
      color: 'teal',
      description: '疾病知识和健康教育',
      parentId: null,
      status: 'active',
      usageCount: 189,
      methods: ['微信', '小程序推送'],
      children: [
        {
          id: '7-1',
          name: '疾病知识',
          code: 'HEALTH_EDUCATION_DISEASE',
          icon: 'book-open',
          color: 'teal',
          description: '疾病相关知识普及',
          parentId: '7',
          status: 'active',
          usageCount: 112,
          methods: ['微信', '小程序推送']
        },
        {
          id: '7-2',
          name: '预防保健',
          code: 'HEALTH_EDUCATION_PREVENTION',
          icon: 'book-open',
          color: 'teal',
          description: '疾病预防和保健知识',
          parentId: '7',
          status: 'active',
          usageCount: 77,
          methods: ['微信', '小程序推送']
        }
      ]
    }
  ]);

  const [taskFormData, setTaskFormData] = useState({
    name: '',
    code: '',
    icon: 'file-text',
    color: 'blue',
    description: '',
    parentId: '',
    status: 'active' as TaskType['status'],
    methods: [] as string[]
  });

  // 获取扁平化的任务列表（用于搜索）
  const getFlatTaskList = (tasks: TaskType[]): TaskType[] => {
    const result: TaskType[] = [];
    const flatten = (taskList: TaskType[]) => {
      taskList.forEach(task => {
        result.push(task);
        if (task.children && task.children.length > 0) {
          flatten(task.children);
        }
      });
    };
    flatten(tasks);
    return result;
  };

  // 过滤任务类型
  const filteredTasks = searchTerm
    ? getFlatTaskList(taskTypes).filter(task =>
        task.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : taskTypes;

  // 统计数据
  const stats = {
    total: getFlatTaskList(taskTypes).length,
    active: getFlatTaskList(taskTypes).filter(t => t.status === 'active').length,
    categories: taskTypes.length,
    totalUsage: getFlatTaskList(taskTypes).reduce((sum, t) => sum + t.usageCount, 0)
  };

  // 切换展开/收起
  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  // 添加任务类型
  const handleAddTask = (parentId: string | null = null) => {
    setEditingTask(null);
    setTaskFormData({
      name: '',
      code: '',
      icon: 'file-text',
      color: 'blue',
      description: '',
      parentId: parentId || '',
      status: 'active',
      methods: []
    });
    setIsEditDialogOpen(true);
  };

  // 编辑任务类型
  const handleEditTask = (task: TaskType) => {
    setEditingTask(task);
    setTaskFormData({
      name: task.name,
      code: task.code,
      icon: task.icon,
      color: task.color,
      description: task.description || '',
      parentId: task.parentId || '',
      status: task.status,
      methods: task.methods || []
    });
    setIsEditDialogOpen(true);
  };

  // 保存任务类型
  const handleSaveTask = () => {
    if (!taskFormData.name || !taskFormData.code) {
      toast.error('请填写任务名称和编码');
      return;
    }

    if (editingTask) {
      // 更新任务
      const updateTask = (tasks: TaskType[]): TaskType[] => {
        return tasks.map(task => {
          if (task.id === editingTask.id) {
            return {
              ...task,
              ...taskFormData,
              parentId: taskFormData.parentId || null
            };
          }
          if (task.children) {
            return {
              ...task,
              children: updateTask(task.children)
            };
          }
          return task;
        });
      };
      setTaskTypes(updateTask(taskTypes));
      toast.success('任务类型已更新');
    } else {
      // 添加新任务
      const newTask: TaskType = {
        id: `${Date.now()}`,
        ...taskFormData,
        parentId: taskFormData.parentId || null,
        usageCount: 0
      };

      if (taskFormData.parentId) {
        // 添加为子任务
        const addChild = (tasks: TaskType[]): TaskType[] => {
          return tasks.map(task => {
            if (task.id === taskFormData.parentId) {
              return {
                ...task,
                children: [...(task.children || []), newTask]
              };
            }
            if (task.children) {
              return {
                ...task,
                children: addChild(task.children)
              };
            }
            return task;
          });
        };
        setTaskTypes(addChild(taskTypes));
      } else {
        // 添加为顶级任务
        setTaskTypes([...taskTypes, newTask]);
      }
      toast.success('任务类型已添加');
    }

    setIsEditDialogOpen(false);
  };

  // 删除任务类型
  const handleDeleteTask = (taskId: string) => {
    const deleteTask = (tasks: TaskType[]): TaskType[] => {
      return tasks.filter(task => {
        if (task.id === taskId) return false;
        if (task.children) {
          task.children = deleteTask(task.children);
        }
        return true;
      });
    };
    setTaskTypes(deleteTask(taskTypes));
    toast.success('任务类型已删除');
  };

  // 切换状态
  const handleToggleStatus = (taskId: string) => {
    const toggleStatus = (tasks: TaskType[]): TaskType[] => {
      return tasks.map(task => {
        if (task.id === taskId) {
          return {
            ...task,
            status: task.status === 'active' ? 'inactive' : 'active'
          };
        }
        if (task.children) {
          return {
            ...task,
            children: toggleStatus(task.children)
          };
        }
        return task;
      });
    };
    setTaskTypes(toggleStatus(taskTypes));
    toast.success('状态已更新');
  };

  // 获取图标组件
  const getIcon = (iconName: string) => {
    const icons: { [key: string]: any } = {
      'calendar': Calendar,
      'pill': Pill,
      'activity': Activity,
      'user-check': UserCheck,
      'file-text': FileText,
      'heart': Heart,
      'book-open': BookOpen,
      'smartphone': Smartphone
    };
    return icons[iconName] || FileText;
  };

  // 渲染任务类型树
  const renderTaskTree = (tasks: TaskType[], level: number = 0) => {
    return tasks.map(task => {
      const Icon = getIcon(task.icon);
      const isExpanded = expandedIds.has(task.id);
      const hasChildren = task.children && task.children.length > 0;

      return (
        <div key={task.id}>
          <Card className="mb-2 hover:shadow-md transition-shadow">
            <CardContent className="p-4" style={{ paddingLeft: `${1 + level * 2}rem` }}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  {hasChildren && (
                    <button
                      onClick={() => toggleExpand(task.id)}
                      className="mt-1 text-gray-400 hover:text-gray-600"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  )}
                  {!hasChildren && <div className="w-4" />}
                  
                  <div className={`p-2 bg-${task.color}-50 rounded-lg mt-0.5`}>
                    <Icon className={`w-5 h-5 text-${task.color}-600`} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-gray-900">{task.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        {task.code}
                      </Badge>
                      <Badge className={
                        task.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }>
                        {task.status === 'active' ? '启用' : '停用'}
                      </Badge>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                      <span>使用 {task.usageCount} 次</span>
                      {task.methods && task.methods.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span>推送方式：</span>
                          {task.methods.map((method, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {method}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEditTask(task)}
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        编辑
                      </Button>
                      {!task.parentId && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleAddTask(task.id)}
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          添加子类型
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleToggleStatus(task.id)}
                      >
                        {task.status === 'active' ? '停用' : '启用'}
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
              </div>
            </CardContent>
          </Card>
          
          {hasChildren && isExpanded && renderTaskTree(task.children!, level + 1)}
        </div>
      );
    });
  };

  // 渲染搜索结果
  const renderSearchResults = () => {
    return filteredTasks.map(task => {
      const Icon = getIcon(task.icon);
      return (
        <Card key={task.id} className="mb-2 hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 bg-${task.color}-50 rounded-lg`}>
                <Icon className={`w-5 h-5 text-${task.color}-600`} />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-gray-900">{task.name}</h4>
                  <Badge variant="outline" className="text-xs">
                    {task.code}
                  </Badge>
                  <Badge className={
                    task.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }>
                    {task.status === 'active' ? '启用' : '停用'}
                  </Badge>
                </div>
                {task.description && (
                  <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                )}
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>使用 {task.usageCount} 次</span>
                  {task.parentId && <span>子类型</span>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* 头部 */}
      <div>
        <h2 className="text-gray-900 mb-2">任务类型管理</h2>
        <p className="text-gray-600">管理路径中的所有任务类型，支持分类和层级管理</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">任务类型总数</span>
              <FolderOpen className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl text-gray-900">{stats.total}</div>
            <p className="text-xs text-gray-500 mt-1">包含所有层级</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">一级分类</span>
              <FileText className="w-4 h-4 text-green-600" />
            </div>
            <div className="text-2xl text-gray-900">{stats.categories}</div>
            <p className="text-xs text-gray-500 mt-1">主要分类数量</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">启用类型</span>
              <Activity className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl text-gray-900">{stats.active}</div>
            <p className="text-xs text-gray-500 mt-1">正在使用中</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">总使用次数</span>
              <Activity className="w-4 h-4 text-orange-600" />
            </div>
            <div className="text-2xl text-gray-900">{stats.totalUsage}</div>
            <p className="text-xs text-gray-500 mt-1">在路径中的使用</p>
          </CardContent>
        </Card>
      </div>

      {/* 工具栏 */}
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="搜索任务类型名称、编码或描述..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setExpandedIds(new Set(taskTypes.map(t => t.id)))}>
            全部展开
          </Button>
          <Button variant="outline" onClick={() => setExpandedIds(new Set())}>
            全部收起
          </Button>
          <Button onClick={() => handleAddTask()}>
            <Plus className="w-4 h-4 mr-2" />
            添加任务类型
          </Button>
        </div>
      </div>

      {/* 任务类型列表 */}
      <ScrollArea className="h-[calc(100vh-450px)]">
        {searchTerm ? renderSearchResults() : renderTaskTree(taskTypes)}
      </ScrollArea>

      {/* 编辑/添加对话框 */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTask ? '编辑任务类型' : '添加任务类型'}</DialogTitle>
            <DialogDescription>
              配置任务类型的基本信息和推送方式
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>任务名称 *</Label>
                  <Input
                    value={taskFormData.name}
                    onChange={(e) => setTaskFormData({ ...taskFormData, name: e.target.value })}
                    placeholder="例如：复诊提醒"
                  />
                </div>
                <div>
                  <Label>任务编码 *</Label>
                  <Input
                    value={taskFormData.code}
                    onChange={(e) => setTaskFormData({ ...taskFormData, code: e.target.value.toUpperCase() })}
                    placeholder="例如：REVISIT"
                  />
                </div>
              </div>

              <div>
                <Label>任务描述</Label>
                <Textarea
                  value={taskFormData.description}
                  onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
                  placeholder="描述该任务类型的用途"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>上级分类</Label>
                  <Select 
                    value={taskFormData.parentId || 'none'} 
                    onValueChange={(value) => setTaskFormData({ ...taskFormData, parentId: value === 'none' ? '' : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择上级分类（可选）" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">无（一级分类）</SelectItem>
                      {taskTypes.map(task => (
                        <SelectItem key={task.id} value={task.id}>
                          {task.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>状态</Label>
                  <Select 
                    value={taskFormData.status} 
                    onValueChange={(value: TaskType['status']) => setTaskFormData({ ...taskFormData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">启用</SelectItem>
                      <SelectItem value="inactive">停用</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>图标</Label>
                  <Select 
                    value={taskFormData.icon} 
                    onValueChange={(value) => setTaskFormData({ ...taskFormData, icon: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="calendar">日历</SelectItem>
                      <SelectItem value="pill">药丸</SelectItem>
                      <SelectItem value="activity">活动</SelectItem>
                      <SelectItem value="user-check">用户检查</SelectItem>
                      <SelectItem value="file-text">文档</SelectItem>
                      <SelectItem value="heart">心形</SelectItem>
                      <SelectItem value="book-open">书籍</SelectItem>
                      <SelectItem value="smartphone">手机</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>颜色主题</Label>
                  <Select 
                    value={taskFormData.color} 
                    onValueChange={(value) => setTaskFormData({ ...taskFormData, color: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blue">蓝色</SelectItem>
                      <SelectItem value="green">绿色</SelectItem>
                      <SelectItem value="purple">紫色</SelectItem>
                      <SelectItem value="orange">橙色</SelectItem>
                      <SelectItem value="red">红色</SelectItem>
                      <SelectItem value="indigo">靛蓝色</SelectItem>
                      <SelectItem value="teal">青色</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>推送方式（多选）</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {['短信', '微信', '电话', '小程序推送', '问卷', '视频'].map(method => (
                    <label key={method} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={taskFormData.methods.includes(method)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTaskFormData({
                              ...taskFormData,
                              methods: [...taskFormData.methods, method]
                            });
                          } else {
                            setTaskFormData({
                              ...taskFormData,
                              methods: taskFormData.methods.filter(m => m !== method)
                            });
                          }
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">{method}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveTask}>
              {editingTask ? '保存修改' : '添加任务类型'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
