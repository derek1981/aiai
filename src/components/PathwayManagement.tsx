import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import {
  ArrowLeft,
  Eye,
  Save,
  Send,
  Plus,
  Trash2,
  Search,
  Edit,
  Package,
  CheckCircle,
  Clock,
  FileText,
  AlertCircle,
  ChevronRight,
  X,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface Pathway {
  id: number;
  name: string;
  version: string;
  disease: string;
  hasPackage: boolean;
  status: "draft" | "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

interface PathwayTask {
  id: number;
  taskType: string;
  taskSubtype: string;
  taskTitle: string;
  taskContent: string;
  methods: string[];
  executionTimeStart: string;
  executionTimeEnd: string;
}

interface PathwayNode {
  id: number;
  day: string;
  timeType: string;
  timeValue: number;
  timeUnit: string;
  tasks: PathwayTask[];
}

interface TriggerCondition {
  id: number;
  name: string;
  field: string;
  operator: string;
  value: string;
  scope: string[];
  tasks: PathwayTask[];
}

interface MainPathway {
  id: number;
  name: string;
  type: "scheduled" | "recurring"; // 按时执行 | 循环执行
  scope?: "discharge" | "inpatient" | "outpatient"; // 保留兼容性
  cycleValue?: number; // 循环周期值（仅循环执行时使用）
  cycleUnit?: "day" | "week" | "month"; // 循环周期单位（仅循环执行时使用）
  nodes: PathwayNode[];
}

export default function PathwayManagement() {
  const [viewMode, setViewMode] = useState<"list" | "detail">(
    "list",
  );
  const [currentPathwayId, setCurrentPathwayId] = useState<
    number | null
  >(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [diseaseFilter, setDiseaseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPathwayStatus, setCurrentPathwayStatus] =
    useState<"draft" | "pending" | "approved" | "rejected">(
      "draft",
    );

  // 路径列表
  const [pathways, setPathways] = useState<Pathway[]>([
    {
      id: 1,
      name: "2型糖尿病精细化管理路径",
      version: "v2.1",
      disease: "2型糖尿病",
      hasPackage: true,
      status: "approved",
      createdAt: "2025-10-15",
      updatedAt: "2025-10-28",
    },
    {
      id: 2,
      name: "高血压精细化管理路径",
      version: "v3.0",
      disease: "高血压",
      hasPackage: false,
      status: "pending",
      createdAt: "2025-10-20",
      updatedAt: "2025-10-29",
    },
    {
      id: 3,
      name: "冠心病精细化管理路径",
      version: "v1.5",
      disease: "冠心病",
      hasPackage: true,
      status: "draft",
      createdAt: "2025-10-25",
      updatedAt: "2025-10-30",
    },
  ]);

  // 路径基础信息
  const [pathwayForm, setPathwayForm] = useState({
    name: "",
    version: "v1.0",
    disease: "",
    servicePackage: "",
    description: "",
    patientProfile: {
      ageMin: "",
      ageMax: "",
      gender: "",
      complications: "",
    },
  });

  // 主路径列表（可增删改）
  const [mainPathways, setMainPathways] = useState<
    MainPathway[]
  >([]);

  // 触发条件
  const [triggerConditions, setTriggerConditions] = useState<
    TriggerCondition[]
  >([]);

  const [activeMainPathwayId, setActiveMainPathwayId] =
    useState<number | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<
    number | null
  >(null);

  // 任务类型
  const availableTaskTypes = [
    {
      id: "1",
      name: "复诊提醒",
      children: [
        { id: "1-1", name: "门诊复诊" },
        { id: "1-2", name: "检查复查" },
        { id: "1-3", name: "专科复诊" },
      ],
    },
    {
      id: "2",
      name: "药事服务",
      children: [
        { id: "2-1", name: "用药提醒" },
        { id: "2-2", name: "用药指导" },
        { id: "2-3", name: "药物调整" },
        { id: "2-4", name: "药品不良反应" },
      ],
    },
    {
      id: "3",
      name: "治疗指导",
      children: [
        { id: "3-1", name: "康复指导" },
        { id: "3-2", name: "症状管理" },
        { id: "3-3", name: "并发症预防" },
      ],
    },
    {
      id: "4",
      name: "随访",
      children: [
        { id: "4-1", name: "电话随访" },
        { id: "4-2", name: "问卷随访" },
        { id: "4-3", name: "视频随访" },
      ],
    },
    {
      id: "5",
      name: "健康档案",
      children: [
        { id: "5-1", name: "档案建立" },
        { id: "5-2", name: "档案更新" },
        { id: "5-3", name: "健康评估" },
      ],
    },
    {
      id: "6",
      name: "生活方式干预",
      children: [
        { id: "6-1", name: "饮食指导" },
        { id: "6-2", name: "运动指导" },
        { id: "6-3", name: "戒烟限酒" },
        { id: "6-4", name: "睡眠管理" },
      ],
    },
    {
      id: "7",
      name: "健康知识",
      children: [
        { id: "7-1", name: "疾病知识" },
        { id: "7-2", name: "预防保健" },
        { id: "7-3", name: "康复知识" },
      ],
    },
  ];

  const availableMethods = ["短信", "小程序"];

  // 触发条件字段从指标管理获取
  const [triggerFields, setTriggerFields] = useState<
    { value: string; label: string }[]
  >([]);

  // 加载指标列表作为触发字段
  useEffect(() => {
    const loadIndicators = async () => {
      try {
        // 模拟从指标管理API获取数据（与mockIndicators保持一致）
        const mockIndicators = [
          { code: "FPG", name: "空腹血糖" },
          { code: "PG2H", name: "餐后2小时血糖" },
          { code: "HbA1c", name: "糖化血红蛋白" },
          { code: "SBP", name: "收缩压" },
          { code: "DBP", name: "舒张压" },
        ];

        setTriggerFields(
          mockIndicators.map((indicator) => ({
            value: indicator.code,
            label: indicator.name,
          })),
        );
      } catch (error) {
        console.error("加载指标失败:", error);
        toast.error("加载指标失败");
      }
    };

    loadIndicators();
  }, []);

  // 触发条件操作符
  const triggerOperators = [
    { value: "contains", label: "包含" },
    { value: "notContains", label: "不包含" },
    { value: "equals", label: "等于" },
    { value: "notEquals", label: "不等于" },
    { value: "greaterThan", label: "大于" },
    { value: "lessThan", label: "小于" },
  ];

  // 知识库类型
  const knowledgeTypes = [
    { value: "nursing", label: "护理知识" },
    { value: "exercise", label: "运动知识" },
    { value: "diet", label: "饮食知识" },
    { value: "medication", label: "药品知识" },
    { value: "disease", label: "疾病知识" },
  ];

  // 患者画像变量
  const patientVariables = [
    "{{患者姓名}}",
    "{{患者年龄}}",
    "{{患者性别}}",
    "{{出院日期}}",
    "{{入院日期}}",
    "{{诊断名称}}",
    "{{用药名称}}",
    "{{既往史}}",
    "{{过敏史}}",
    "{{手术名称}}",
    "{{主治医生}}",
    "{{联系电话}}",
  ];

  // 筛选路径
  const filteredPathways = pathways.filter((pathway) => {
    const matchSearch =
      pathway.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      pathway.disease
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchDisease =
      diseaseFilter === "all" ||
      pathway.disease === diseaseFilter;
    const matchStatus =
      statusFilter === "all" || pathway.status === statusFilter;
    return matchSearch && matchDisease && matchStatus;
  });

  // 检查是否已有指定类型的主路径
  const hasMainPathwayType = (type: "scheduled" | "recurring") => {
    return mainPathways.some((mp) => mp.type === type);
  };

  // 通过类型添加主路径
  const handleAddMainPathwayByType = (type: "scheduled" | "recurring") => {
    if (hasMainPathwayType(type)) {
      toast.warning(
        `${type === "scheduled" ? "按时执行" : "循环执行"}路径已存在，每类路径只能添加一个`
      );
      return;
    }

    const newMainPathway: MainPathway = {
      id: Date.now(),
      name: type === "scheduled" ? "按时执行路径" : "循环执行路径",
      type: type,
      nodes: [],
    };

    // 如果是循环执行，添加默认循环周期
    if (type === "recurring") {
      newMainPathway.cycleValue = 1;
      newMainPathway.cycleUnit = "month";
    }

    setMainPathways([...mainPathways, newMainPathway]);
    setActiveMainPathwayId(newMainPathway.id);
    toast.success(
      `${type === "scheduled" ? "按时执行" : "循环执行"}路径已添加`
    );
  };

  // 更新主路径
  const updateMainPathway = (
    id: number,
    updates: Partial<MainPathway>,
  ) => {
    setMainPathways(
      mainPathways.map((mp) =>
        mp.id === id ? { ...mp, ...updates } : mp,
      ),
    );
  };

  // 删除主路径
  const handleDeleteMainPathway = (id: number) => {
    setMainPathways(mainPathways.filter((mp) => mp.id !== id));
    if (activeMainPathwayId === id) {
      setActiveMainPathwayId(mainPathways[0]?.id || null);
    }
    toast.success("主路径已删除");
  };

  // 获取当前主路径
  const getCurrentMainPathway = () => {
    return mainPathways.find(
      (mp) => mp.id === activeMainPathwayId,
    );
  };

  // 添加主路径节点
  const handleAddMainPathwayNode = (mainPathwayId: number) => {
    // 直接通过ID查找主路径，避免依赖activeMainPathwayId状态
    const mainPathway = mainPathways.find((mp) => mp.id === mainPathwayId);
    if (!mainPathway) return;

    const newNode: PathwayNode = {
      id: Date.now(),
      day: "",
      timeType: "相对时间",
      timeValue: 0,
      timeUnit: "天",
      tasks: [],
    };

    updateMainPathway(mainPathway.id, {
      nodes: [...mainPathway.nodes, newNode],
    });
    setActiveMainPathwayId(mainPathwayId);
    setSelectedNodeId(newNode.id);
    toast.success("节点已添加");
  };

  // 更新主路径节点
  const updateMainPathwayNode = (
    nodeId: number,
    updates: Partial<PathwayNode>,
  ) => {
    const currentMainPathway = getCurrentMainPathway();
    if (!currentMainPathway) return;

    updateMainPathway(currentMainPathway.id, {
      nodes: currentMainPathway.nodes.map((node) =>
        node.id === nodeId ? { ...node, ...updates } : node,
      ),
    });
  };

  // 删除主路径节点
  const handleDeleteMainPathwayNode = (nodeId: number) => {
    const currentMainPathway = getCurrentMainPathway();
    if (!currentMainPathway) return;

    updateMainPathway(currentMainPathway.id, {
      nodes: currentMainPathway.nodes.filter(
        (node) => node.id !== nodeId,
      ),
    });

    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
    toast.success("节点已删除");
  };

  // 添加节点任务
  const handleAddNodeTask = (nodeId: number) => {
    const currentMainPathway = getCurrentMainPathway();
    if (!currentMainPathway) return;

    const node = currentMainPathway.nodes.find(
      (n) => n.id === nodeId,
    );
    if (!node) return;

    const newTask: PathwayTask = {
      id: Date.now(),
      taskType: "",
      taskSubtype: "",
      taskTitle: "",
      taskContent: "",
      methods: [],
      executionTimeStart: "",
      executionTimeEnd: "",
    };

    updateMainPathwayNode(nodeId, {
      tasks: [...node.tasks, newTask],
    });
    toast.success("任务已添加");
  };

  // 更新节点任务
  const updateNodeTask = (
    nodeId: number,
    taskId: number,
    updates: Partial<PathwayTask>,
  ) => {
    const currentMainPathway = getCurrentMainPathway();
    if (!currentMainPathway) return;

    const node = currentMainPathway.nodes.find(
      (n) => n.id === nodeId,
    );
    if (!node) return;

    updateMainPathwayNode(nodeId, {
      tasks: node.tasks.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task,
      ),
    });
  };

  // 删除节点任务
  const handleDeleteNodeTask = (
    nodeId: number,
    taskId: number,
  ) => {
    const currentMainPathway = getCurrentMainPathway();
    if (!currentMainPathway) return;

    const node = currentMainPathway.nodes.find(
      (n) => n.id === nodeId,
    );
    if (!node) return;

    if (node.tasks.length === 1) {
      toast.error("至少保留一个任务");
      return;
    }

    updateMainPathwayNode(nodeId, {
      tasks: node.tasks.filter((task) => task.id !== taskId),
    });
    toast.success("任务已删除");
  };

  // 添加触发条件
  const handleAddTriggerCondition = () => {
    const newCondition: TriggerCondition = {
      id: Date.now(),
      name: "",
      field: "",
      operator: "",
      value: "",
      scope: [],
      tasks: [],
    };
    setTriggerConditions([...triggerConditions, newCondition]);
    toast.success("触发条件已添加");
  };

  // 更新触发条件
  const updateTriggerCondition = (
    id: number,
    updates: Partial<TriggerCondition>,
  ) => {
    setTriggerConditions(
      triggerConditions.map((tc) =>
        tc.id === id ? { ...tc, ...updates } : tc,
      ),
    );
  };

  // 删除触发条件
  const handleDeleteTriggerCondition = (id: number) => {
    setTriggerConditions(
      triggerConditions.filter((tc) => tc.id !== id),
    );
    toast.success("触发条件已删除");
  };

  // 添加触发条件任务
  const handleAddTriggerTask = (conditionId: number) => {
    const newTask: PathwayTask = {
      id: Date.now(),
      taskType: "",
      taskSubtype: "",
      taskTitle: "",
      taskContent: "",
      methods: [],
      executionTimeStart: "",
      executionTimeEnd: "",
    };

    const condition = triggerConditions.find(
      (tc) => tc.id === conditionId,
    );
    if (condition) {
      updateTriggerCondition(conditionId, {
        tasks: [...condition.tasks, newTask],
      });
      toast.success("任务已添加");
    }
  };

  // 更新触发条件任务
  const updateTriggerTask = (
    conditionId: number,
    taskId: number,
    updates: Partial<PathwayTask>,
  ) => {
    const condition = triggerConditions.find(
      (tc) => tc.id === conditionId,
    );
    if (!condition) return;

    updateTriggerCondition(conditionId, {
      tasks: condition.tasks.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task,
      ),
    });
  };

  // 删除触发条件任务
  const handleDeleteTriggerTask = (
    conditionId: number,
    taskId: number,
  ) => {
    const condition = triggerConditions.find(
      (tc) => tc.id === conditionId,
    );
    if (!condition) return;

    if (condition.tasks.length === 1) {
      toast.error("至少保留一个任务");
      return;
    }

    updateTriggerCondition(conditionId, {
      tasks: condition.tasks.filter(
        (task) => task.id !== taskId,
      ),
    });
    toast.success("任务已删除");
  };

  // 计算显示天数
  const calculateDay = (
    timeValue: number,
    timeUnit: string,
    pathwayType: "scheduled" | "recurring",
  ) => {
    const prefix = pathwayType === "scheduled" ? "第" : "每";
    if (timeUnit === "天") return `${prefix}${timeValue}天`;
    if (timeUnit === "周") return `${prefix}${timeValue}周`;
    if (timeUnit === "月") return `${prefix}${timeValue}月`;
    return "";
  };

  // 提交审核（审核整个路径）
  const handleSubmitForApproval = () => {
    // 验证必填信息
    if (!pathwayForm.name) {
      toast.error("请填写路径名称");
      return;
    }
    if (!pathwayForm.disease) {
      toast.error("请选择病种");
      return;
    }

    // 检查是否至少配置了一个主路径
    if (mainPathways.length === 0) {
      toast.error("请至少添加一个主路径");
      return;
    }

    // 更新路径状态
    setCurrentPathwayStatus("pending");

    // 如果是编辑现有路径，更新列表中的状态
    if (currentPathwayId) {
      setPathways(
        pathways.map((p) =>
          p.id === currentPathwayId
            ? { ...p, status: "pending" }
            : p,
        ),
      );
    }

    toast.success("路径已提交审核，等待管理员审核");
  };

  // 暂存
  const handleSaveDraft = () => {
    if (!pathwayForm.name) {
      toast.error("请至少填写路径名称");
      return;
    }
    toast.success("已暂存草稿");
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return (
          <Badge variant="outline" className="text-gray-600">
            草稿
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-orange-100 text-orange-900">
            待审核
          </Badge>
        );
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-900">
            已通过
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-900">
            已驳回
          </Badge>
        );
      default:
        return null;
    }
  };

  // 获取范围标签
  const getScopeLabel = (scope: string) => {
    switch (scope) {
      case "discharge":
        return "出院";
      case "inpatient":
        return "在院";
      case "outpatient":
        return "门诊";
      default:
        return scope;
    }
  };

  // 渲染任务配置
  const renderTaskConfig = (
    task: PathwayTask,
    onUpdate: (updates: Partial<PathwayTask>) => void,
    onDelete: () => void,
  ) => (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h5 className="text-sm text-gray-900">任务配置</h5>
        <Button variant="ghost" size="sm" onClick={onDelete}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>任务类型</Label>
          <Select
            value={task.taskType}
            onValueChange={(value) => {
              // 查找选中项的父级分类
              let parentType = "";
              let childType = "";
              availableTaskTypes.forEach((type) => {
                const foundChild = type.children.find(
                  (child) => child.name === value
                );
                if (foundChild) {
                  parentType = type.name;
                  childType = foundChild.name;
                }
              });
              onUpdate({ 
                taskType: parentType || value, 
                taskSubtype: childType 
              });
            }}
          >
            <SelectTrigger className="bg-gray-50">
              <SelectValue placeholder="选择任务类型" />
            </SelectTrigger>
            <SelectContent>
              {availableTaskTypes.map((type) => (
                <div key={type.id}>
                  <div className="px-2 py-1.5 text-sm font-semibold text-gray-500">
                    {type.name}
                  </div>
                  {type.children.map((child) => (
                    <SelectItem
                      key={child.id}
                      value={child.name}
                      className="pl-6"
                    >
                      {child.name}
                    </SelectItem>
                  ))}
                </div>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>细分类型</Label>
          <Input
            placeholder="如：首次复诊、常规复诊等"
            value={task.taskSubtype}
            onChange={(e) =>
              onUpdate({ taskSubtype: e.target.value })
            }
            className="bg-gray-50"
          />
        </div>
      </div>

      <div>
        <Label>任务标题</Label>
        <Input
          placeholder="如：出院后首次复诊提醒"
          value={task.taskTitle}
          onChange={(e) =>
            onUpdate({ taskTitle: e.target.value })
          }
          className="bg-gray-50"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label>任务内容</Label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">
              插入变量：
            </span>
            <Select
              onValueChange={(value) => {
                onUpdate({
                  taskContent: (task.taskContent || "") + value,
                });
              }}
            >
              <SelectTrigger className="w-48 h-8 text-xs">
                <SelectValue placeholder="选择患者画像变量" />
              </SelectTrigger>
              <SelectContent>
                {patientVariables.map((variable) => (
                  <SelectItem
                    key={variable}
                    value={variable}
                    className="text-xs"
                  >
                    {variable}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Textarea
          placeholder="支持患者画像变量填充，如：尊敬的{{患者姓名}}，您于{{出院日期}}出院..."
          value={task.taskContent}
          onChange={(e) =>
            onUpdate({ taskContent: e.target.value })
          }
          className="bg-gray-50"
          rows={4}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>推送方式（可多选）</Label>
          <div className="flex items-center gap-4 mt-2">
            {availableMethods.map((method) => (
              <label
                key={method}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={task.methods.includes(method)}
                  onChange={(e) => {
                    const newMethods = e.target.checked
                      ? [...task.methods, method]
                      : task.methods.filter(
                          (m) => m !== method,
                        );
                    onUpdate({ methods: newMethods });
                  }}
                  className="w-4 h-4"
                />
                <span className="text-sm">{method}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <Label>执行时间</Label>
          <div className="flex items-center gap-2 mt-2">
            <Input
              type="time"
              value={task.executionTimeStart}
              onChange={(e) =>
                onUpdate({ executionTimeStart: e.target.value })
              }
              className="bg-gray-50"
            />
            <span>-</span>
            <Input
              type="time"
              value={task.executionTimeEnd}
              onChange={(e) =>
                onUpdate({ executionTimeEnd: e.target.value })
              }
              className="bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* 调用知识库 */}
      <div>
        <Label>调用专病知识库（可选）</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {knowledgeTypes.map((type) => (
            <Button
              key={type.value}
              variant="outline"
              size="sm"
              onClick={() => {
                toast.success(`已添加${type.label}内容`);
              }}
            >
              <FileText className="w-3 h-3 mr-1" />
              {type.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );

  // 渲染列表视图
  const renderListView = () => (
    <div className="h-full bg-gray-50 overflow-auto">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-gray-900 mb-2">
              专病精细化路径管理
            </h2>
            <p className="text-gray-600">
              管理所有专病精细化随访路径，配置主路径和触发条件
            </p>
          </div>
          <Button
            onClick={() => {
              setViewMode("detail");
              setCurrentPathwayId(null);
              setCurrentPathwayStatus("draft");
              setMainPathways([]);
              setTriggerConditions([]);
            }}
            className="bg-gray-900 text-white hover:bg-gray-800"
          >
            <Plus className="w-4 h-4 mr-2" />
            新建路径
          </Button>
        </div>

        {/* 搜索和筛选 */}
        <Card className="border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索路径名称或病种..."
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(e.target.value)
                  }
                  className="pl-10 bg-gray-50"
                />
              </div>

              <Select
                value={diseaseFilter}
                onValueChange={setDiseaseFilter}
              >
                <SelectTrigger className="w-44 bg-gray-50">
                  <SelectValue placeholder="全部病种" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部病种</SelectItem>
                  <SelectItem value="2型糖尿病">
                    2型糖尿病
                  </SelectItem>
                  <SelectItem value="高血压">高血压</SelectItem>
                  <SelectItem value="冠心病">冠心病</SelectItem>
                  <SelectItem value="慢性肾病">
                    慢性肾病
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="w-44 bg-gray-50">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="draft">草稿</SelectItem>
                  <SelectItem value="pending">
                    待审核
                  </SelectItem>
                  <SelectItem value="approved">
                    已通过
                  </SelectItem>
                  <SelectItem value="rejected">
                    已驳回
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 路径列表 */}
        <div className="grid gap-4">
          {filteredPathways.map((pathway) => (
            <Card
              key={pathway.id}
              className="border-gray-200 hover:border-gray-400 transition-colors"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-gray-900">
                        {pathway.name}
                      </h4>
                      {getStatusBadge(pathway.status)}
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <span>病种：{pathway.disease}</span>
                      <span>版本：{pathway.version}</span>
                      <span>创建时间：{pathway.createdAt}</span>
                      <span>更新时间：{pathway.updatedAt}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentPathwayId(pathway.id);
                        setCurrentPathwayStatus(pathway.status);
                        setViewMode("detail");
                      }}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (confirm("确定删除此路径吗？")) {
                          setPathways(
                            pathways.filter(
                              (p) => p.id !== pathway.id,
                            ),
                          );
                          toast.success("路径已删除");
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  // 渲染详情视图
  const renderDetailView = () => {
    const currentMainPathway = getCurrentMainPathway();

    return (
      <div className="h-full bg-gray-50 overflow-auto">
        <div className="p-6 space-y-6">
          {/* 头部 */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setViewMode("list")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回列表
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                预览路径
              </Button>
              <Button
                variant="outline"
                onClick={handleSaveDraft}
              >
                <Save className="w-4 h-4 mr-2" />
                暂存
              </Button>
              <Button
                className="bg-gray-900 text-white hover:bg-gray-800"
                onClick={handleSubmitForApproval}
                disabled={
                  currentPathwayStatus === "pending" ||
                  currentPathwayStatus === "approved"
                }
              >
                <Send className="w-4 h-4 mr-2" />
                提交审核
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <h3 className="text-gray-900">
              {currentPathwayId
                ? "编辑路径"
                : "新建专病精细化路径"}
            </h3>
            {getStatusBadge(currentPathwayStatus)}
          </div>

          {/* 基础信息 */}
          <Card className="border-gray-200">
            <CardHeader>
              <h4 className="text-gray-900">路径基础信息</h4>
              <CardDescription>
                配置路径的基本信息和患者画像条件
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>路径名称</Label>
                  <Input
                    placeholder="如：2型糖尿病精细化管理路径"
                    value={pathwayForm.name}
                    onChange={(e) =>
                      setPathwayForm({
                        ...pathwayForm,
                        name: e.target.value,
                      })
                    }
                    className="bg-gray-50"
                  />
                </div>
                <div>
                  <Label>版本号</Label>
                  <Input
                    value={pathwayForm.version}
                    onChange={(e) =>
                      setPathwayForm({
                        ...pathwayForm,
                        version: e.target.value,
                      })
                    }
                    className="bg-gray-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>病种</Label>
                  <Select
                    value={pathwayForm.disease}
                    onValueChange={(value) =>
                      setPathwayForm({
                        ...pathwayForm,
                        disease: value,
                      })
                    }
                  >
                    <SelectTrigger className="bg-gray-50">
                      <SelectValue placeholder="选择病种" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2型糖尿病">
                        2型糖尿病
                      </SelectItem>
                      <SelectItem value="高血压">
                        高血压
                      </SelectItem>
                      <SelectItem value="冠心病">
                        冠心病
                      </SelectItem>
                      <SelectItem value="慢性肾病">
                        慢性肾病
                      </SelectItem>
                      <SelectItem value="COPD">COPD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>路径描述</Label>
                <Textarea
                  placeholder="描述该路径的适用场景和目标..."
                  value={pathwayForm.description}
                  onChange={(e) =>
                    setPathwayForm({
                      ...pathwayForm,
                      description: e.target.value,
                    })
                  }
                  className="bg-gray-50"
                  rows={3}
                />
              </div>

              <div>
                <Label>患者画像配置（可选）</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label className="text-sm text-gray-600">
                      年龄范围（可选）
                    </Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        type="number"
                        placeholder="最小"
                        value={
                          pathwayForm.patientProfile.ageMin
                        }
                        onChange={(e) =>
                          setPathwayForm({
                            ...pathwayForm,
                            patientProfile: {
                              ...pathwayForm.patientProfile,
                              ageMin: e.target.value,
                            },
                          })
                        }
                        className="bg-gray-50"
                      />
                      <span>-</span>
                      <Input
                        type="number"
                        placeholder="最大"
                        value={
                          pathwayForm.patientProfile.ageMax
                        }
                        onChange={(e) =>
                          setPathwayForm({
                            ...pathwayForm,
                            patientProfile: {
                              ...pathwayForm.patientProfile,
                              ageMax: e.target.value,
                            },
                          })
                        }
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-600">
                      性别（可选）
                    </Label>
                    <Select
                      value={pathwayForm.patientProfile.gender}
                      onValueChange={(value) =>
                        setPathwayForm({
                          ...pathwayForm,
                          patientProfile: {
                            ...pathwayForm.patientProfile,
                            gender: value,
                          },
                        })
                      }
                    >
                      <SelectTrigger className="bg-gray-50 mt-1">
                        <SelectValue placeholder="不限" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">
                          不限
                        </SelectItem>
                        <SelectItem value="male">男</SelectItem>
                        <SelectItem value="female">
                          女
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-sm text-gray-600">
                      并发症（可选）
                    </Label>
                    <Input
                      placeholder="如：视网膜病变、肾病、周围神经病变等"
                      value={
                        pathwayForm.patientProfile.complications
                      }
                      onChange={(e) =>
                        setPathwayForm({
                          ...pathwayForm,
                          patientProfile: {
                            ...pathwayForm.patientProfile,
                            complications: e.target.value,
                          },
                        })
                      }
                      className="bg-gray-50 mt-1"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 主路径配置 */}
          <Card className="border-gray-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-gray-900">主路径配置</h4>
                  <CardDescription>
                    配置按时执行和循环执行两类主路径，每类最多1个，每个主路径可配置多个节点和任务
                  </CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      disabled={mainPathways.length >= 2}
                      className="bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      添加主路径
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      disabled={hasMainPathwayType("scheduled")}
                      onClick={() => handleAddMainPathwayByType("scheduled")}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      <span>按时执行路径</span>
                      {hasMainPathwayType("scheduled") && (
                        <span className="ml-2 text-xs text-gray-400">（已添加）</span>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={hasMainPathwayType("recurring")}
                      onClick={() => handleAddMainPathwayByType("recurring")}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      <span>循环执行路径</span>
                      {hasMainPathwayType("recurring") && (
                        <span className="ml-2 text-xs text-gray-400">（已添加）</span>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              {mainPathways.length > 0 ? (
                <div className="space-y-4">
                  {mainPathways.map((mainPathway, mpIndex) => (
                    <Card
                      key={mainPathway.id}
                      className="border-gray-200"
                    >
                      <CardContent className="p-4">
                        <div className="space-y-4">
                          {/* 主路径头部 */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                              <Badge 
                                variant="outline"
                                className={
                                  mainPathway.type === "scheduled"
                                    ? "text-blue-600 border-blue-600"
                                    : "text-green-600 border-green-600"
                                }
                              >
                                {mainPathway.type === "scheduled" ? "按时执行" : "循环执行"}
                              </Badge>
                              <Input
                                placeholder={
                                  mainPathway.type === "scheduled"
                                    ? "路径名称（如：出院随访路径）"
                                    : "路径名称（如：每月随访路径）"
                                }
                                value={mainPathway.name}
                                onChange={(e) =>
                                  updateMainPathway(
                                    mainPathway.id,
                                    { name: e.target.value },
                                  )
                                }
                                className="max-w-xs bg-gray-50"
                              />
                              <Badge
                                variant="outline"
                                className="text-blue-600"
                              >
                                {mainPathway.nodes.length}{" "}
                                个节点
                              </Badge>
                              {mainPathway.type === "recurring" && (
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-gray-600">循环周期：</span>
                                  <Input
                                    type="number"
                                    min={1}
                                    max={365}
                                    value={mainPathway.cycleValue || 1}
                                    onChange={(e) =>
                                      updateMainPathway(mainPathway.id, {
                                        cycleValue: parseInt(e.target.value) || 1,
                                      })
                                    }
                                    className="w-20 bg-gray-50"
                                  />
                                  <Select
                                    value={mainPathway.cycleUnit || "month"}
                                    onValueChange={(value: any) =>
                                      updateMainPathway(mainPathway.id, {
                                        cycleUnit: value,
                                      })
                                    }
                                  >
                                    <SelectTrigger className="w-24 bg-gray-50">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="day">天</SelectItem>
                                      <SelectItem value="week">周</SelectItem>
                                      <SelectItem value="month">月</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  handleAddMainPathwayNode(mainPathway.id);
                                }}
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                添加节点
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleDeleteMainPathway(
                                    mainPathway.id,
                                  )
                                }
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {/* 节点列表 */}
                          {mainPathway.nodes.length > 0 && (
                            <div className="space-y-3 pl-4 border-l-2 border-gray-200">
                              {mainPathway.nodes.map(
                                (node, nodeIndex) => (
                                  <Card
                                    key={node.id}
                                    className={`border-2 ${selectedNodeId === node.id ? "border-blue-600" : "border-gray-200"} cursor-pointer`}
                                    onClick={() => {
                                      setActiveMainPathwayId(
                                        mainPathway.id,
                                      );
                                      setSelectedNodeId(
                                        node.id,
                                      );
                                    }}
                                  >
                                    <CardContent className="p-4">
                                      <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                          <Badge variant="outline">
                                            节点 {nodeIndex + 1}
                                          </Badge>
                                          <div className="flex items-center gap-2">
                                            <span className="text-sm text-gray-600">时间：</span>
                                            <Input
                                              type="number"
                                              value={
                                                node.timeValue
                                              }
                                              onChange={(e) => {
                                                const value =
                                                  parseInt(
                                                    e.target
                                                      .value,
                                                  ) || 0;
                                                setActiveMainPathwayId(
                                                  mainPathway.id,
                                                );
                                                updateMainPathwayNode(
                                                  node.id,
                                                  {
                                                    timeValue:
                                                      value,
                                                    day: calculateDay(
                                                      value,
                                                      node.timeUnit,
                                                      mainPathway.type,
                                                    ),
                                                  },
                                                );
                                              }}
                                              className="w-20 bg-gray-50"
                                            />
                                            <Select
                                              value={
                                                node.timeUnit
                                              }
                                              onValueChange={(
                                                value,
                                              ) => {
                                                setActiveMainPathwayId(
                                                  mainPathway.id,
                                                );
                                                updateMainPathwayNode(
                                                  node.id,
                                                  {
                                                    timeUnit:
                                                      value,
                                                    day: calculateDay(
                                                      node.timeValue,
                                                      value,
                                                      mainPathway.type,
                                                    ),
                                                  },
                                                );
                                              }}
                                            >
                                              <SelectTrigger className="w-24 bg-gray-50">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="天">
                                                  天
                                                </SelectItem>
                                                <SelectItem value="周">
                                                  周
                                                </SelectItem>
                                                <SelectItem value="月">
                                                  月
                                                </SelectItem>
                                              </SelectContent>
                                            </Select>
                                            <span className="text-sm text-gray-500">
                                              (
                                              {node.day ||
                                                calculateDay(
                                                  node.timeValue,
                                                  node.timeUnit,
                                                  mainPathway.type,
                                                )}
                                              )
                                            </span>
                                          </div>
                                          <Badge
                                            variant="outline"
                                            className="text-green-600"
                                          >
                                            {node.tasks.length}{" "}
                                            个任务
                                          </Badge>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMainPathwayId(
                                              mainPathway.id,
                                            );
                                            handleDeleteMainPathwayNode(
                                              node.id,
                                            );
                                          }}
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      </div>

                                      {selectedNodeId ===
                                        node.id &&
                                        activeMainPathwayId ===
                                          mainPathway.id && (
                                          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                                            <div className="flex items-center justify-between">
                                              <Label>
                                                任务列表
                                              </Label>
                                              <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                  handleAddNodeTask(
                                                    node.id,
                                                  )
                                                }
                                              >
                                                <Plus className="w-3 h-3 mr-1" />
                                                添加任务
                                              </Button>
                                            </div>

                                            {node.tasks.length >
                                            0 ? (
                                              <div className="space-y-3">
                                                {node.tasks.map(
                                                  (
                                                    task,
                                                    taskIndex,
                                                  ) => (
                                                    <div
                                                      key={
                                                        task.id
                                                      }
                                                      className="space-y-2"
                                                    >
                                                      <div className="flex items-center gap-2">
                                                        <Badge
                                                          variant="outline"
                                                          className="text-xs"
                                                        >
                                                          任务{" "}
                                                          {taskIndex +
                                                            1}
                                                        </Badge>
                                                        {task.taskType && (
                                                          <span className="text-xs text-gray-600">
                                                            {
                                                              task.taskType
                                                            }
                                                          </span>
                                                        )}
                                                      </div>
                                                      {renderTaskConfig(
                                                        task,
                                                        (
                                                          updates,
                                                        ) =>
                                                          updateNodeTask(
                                                            node.id,
                                                            task.id,
                                                            updates,
                                                          ),
                                                        () =>
                                                          handleDeleteNodeTask(
                                                            node.id,
                                                            task.id,
                                                          ),
                                                      )}
                                                    </div>
                                                  ),
                                                )}
                                              </div>
                                            ) : (
                                              <div className="text-center py-6 text-sm text-gray-500 bg-white rounded-lg border border-gray-200">
                                                暂无任务，点击"添加任务"开始配置
                                              </div>
                                            )}
                                          </div>
                                        )}
                                    </CardContent>
                                  </Card>
                                ),
                              )}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  暂无主路径，点击"添加主路径"开始配置
                </div>
              )}
            </CardContent>
          </Card>

          {/* 触发条件配置 */}
          <Card className="border-gray-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-gray-900">
                    触发条件配��
                  </h4>
                  <CardDescription>
                    设置特殊触发条件，满足条件时执行对应任务
                  </CardDescription>
                </div>
                <Button
                  onClick={handleAddTriggerCondition}
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  添加触发条件
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {triggerConditions.length > 0 ? (
                <div className="space-y-6">
                  {triggerConditions.map((condition, index) => (
                    <Card
                      key={condition.id}
                      className="border-gray-200"
                    >
                      <CardContent className="p-4">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">
                              触发条件 {index + 1}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleDeleteTriggerCondition(
                                  condition.id,
                                )
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-4 gap-4">
                            <div>
                              <Label>条件名称</Label>
                              <Input
                                placeholder="如：胰岛素治疗"
                                value={condition.name}
                                onChange={(e) =>
                                  updateTriggerCondition(
                                    condition.id,
                                    { name: e.target.value },
                                  )
                                }
                                className="bg-gray-50"
                              />
                            </div>
                            <div>
                              <Label>触发字段</Label>
                              <Select
                                value={condition.field}
                                onValueChange={(value) =>
                                  updateTriggerCondition(
                                    condition.id,
                                    { field: value },
                                  )
                                }
                              >
                                <SelectTrigger className="bg-gray-50">
                                  <SelectValue placeholder="选择字段" />
                                </SelectTrigger>
                                <SelectContent>
                                  {triggerFields.map(
                                    (field) => (
                                      <SelectItem
                                        key={field.value}
                                        value={field.value}
                                      >
                                        {field.label}
                                      </SelectItem>
                                    ),
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>条件关系</Label>
                              <Select
                                value={condition.operator}
                                onValueChange={(value) =>
                                  updateTriggerCondition(
                                    condition.id,
                                    { operator: value },
                                  )
                                }
                              >
                                <SelectTrigger className="bg-gray-50">
                                  <SelectValue placeholder="选择关系" />
                                </SelectTrigger>
                                <SelectContent>
                                  {triggerOperators.map(
                                    (op) => (
                                      <SelectItem
                                        key={op.value}
                                        value={op.value}
                                      >
                                        {op.label}
                                      </SelectItem>
                                    ),
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>条件值</Label>
                              <Input
                                placeholder="输入条件值"
                                value={condition.value}
                                onChange={(e) =>
                                  updateTriggerCondition(
                                    condition.id,
                                    { value: e.target.value },
                                  )
                                }
                                className="bg-gray-50"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <Label>触发任务</Label>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleAddTriggerTask(
                                    condition.id,
                                  )
                                }
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                添加任务
                              </Button>
                            </div>
                            {condition.tasks.length > 0 ? (
                              <div className="space-y-3">
                                {condition.tasks.map(
                                  (task, taskIndex) => (
                                    <div
                                      key={task.id}
                                      className="space-y-2"
                                    >
                                      <Badge
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        任务 {taskIndex + 1}
                                      </Badge>
                                      {renderTaskConfig(
                                        task,
                                        (updates) =>
                                          updateTriggerTask(
                                            condition.id,
                                            task.id,
                                            updates,
                                          ),
                                        () =>
                                          handleDeleteTriggerTask(
                                            condition.id,
                                            task.id,
                                          ),
                                      )}
                                    </div>
                                  ),
                                )}
                              </div>
                            ) : (
                              <div className="text-center py-6 text-sm text-gray-500 bg-gray-50 rounded-lg">
                                暂无触发任务，点击"添加任务"配置
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  暂无触发条件，点击"添加触发条件"开始配置
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return viewMode === "list"
    ? renderListView()
    : renderDetailView();
}