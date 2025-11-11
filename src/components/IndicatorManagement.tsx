import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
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
  Activity, TrendingUp, AlertCircle, BarChart3,
  Plus, Edit, Trash2, Search, Tag, Ruler
} from 'lucide-react';
import { toast } from 'sonner';

interface HealthIndicator {
  id: string;
  name: string;
  unit: string;
  normalRange: {
    min: number;
    max: number;
  };
  alertThreshold: {
    high: number;
    low: number;
  };
  category: string;
  status: 'active' | 'inactive';
  patientCount: number;
  alertCount: number;
  description?: string;
}

interface Category {
  id: string;
  name: string;
  code: string;
  description?: string;
  indicatorCount: number;
}

interface Unit {
  id: string;
  name: string;
  symbol: string;
  type: string;
  description?: string;
  usageCount: number;
}

export default function IndicatorManagement() {
  const [activeTab, setActiveTab] = useState('indicators');
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<HealthIndicator | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // 分类管理状态
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categorySearchTerm, setCategorySearchTerm] = useState('');

  // 单位管理状态
  const [isUnitDialogOpen, setIsUnitDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [unitSearchTerm, setUnitSearchTerm] = useState('');

  // 指标分类数据
  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: '心血管', code: 'CVD', description: '心血管相关指标', indicatorCount: 3 },
    { id: '2', name: '代谢', code: 'MET', description: '代谢相关指标', indicatorCount: 2 },
    { id: '3', name: '血脂', code: 'LIP', description: '血脂相关指标', indicatorCount: 2 },
    { id: '4', name: '基础', code: 'BAS', description: '基础生命体征', indicatorCount: 2 },
    { id: '5', name: '呼吸', code: 'RES', description: '呼吸系统相关', indicatorCount: 0 },
    { id: '6', name: '肝功能', code: 'LIV', description: '肝功能相关', indicatorCount: 0 },
    { id: '7', name: '肾功能', code: 'KID', description: '肾功能相关', indicatorCount: 0 },
  ]);

  // 指标单位数据
  const [units, setUnits] = useState<Unit[]>([
    { id: '1', name: '毫米汞柱', symbol: 'mmHg', type: '压力', description: '血压测量单位', usageCount: 2 },
    { id: '2', name: '毫摩尔每升', symbol: 'mmol/L', type: '浓度', description: '血糖、血脂测量单位', usageCount: 4 },
    { id: '3', name: '次每分钟', symbol: '次/分', type: '频率', description: '心率测量单位', usageCount: 1 },
    { id: '4', name: '摄氏度', symbol: '°C', type: '温度', description: '体温测量单位', usageCount: 1 },
    { id: '5', name: '千克', symbol: 'kg', type: '重量', description: '体重测量单位', usageCount: 1 },
    { id: '6', name: '米', symbol: 'm', type: '长度', description: '身高测量单位', usageCount: 0 },
    { id: '7', name: '百分比', symbol: '%', type: '比率', description: '百分比数值', usageCount: 0 },
  ]);

  const [indicators, setIndicators] = useState<HealthIndicator[]>([
    {
      id: '1',
      name: '收缩压',
      unit: 'mmHg',
      normalRange: { min: 90, max: 140 },
      alertThreshold: { high: 150, low: 80 },
      category: '心血管',
      status: 'active',
      patientCount: 235,
      alertCount: 12,
      description: '收缩压（高压）监测，正常范围90-140mmHg'
    },
    {
      id: '2',
      name: '舒张压',
      unit: 'mmHg',
      normalRange: { min: 60, max: 90 },
      alertThreshold: { high: 95, low: 55 },
      category: '心血管',
      status: 'active',
      patientCount: 235,
      alertCount: 8,
      description: '舒张压（低压）监测，正常范围60-90mmHg'
    },
    {
      id: '3',
      name: '空腹血糖',
      unit: 'mmol/L',
      normalRange: { min: 3.9, max: 6.1 },
      alertThreshold: { high: 7.0, low: 3.5 },
      category: '代谢',
      status: 'active',
      patientCount: 189,
      alertCount: 15,
      description: '空腹血糖监测，正常范围3.9-6.1mmol/L'
    },
    {
      id: '4',
      name: '餐后2小时血糖',
      unit: 'mmol/L',
      normalRange: { min: 3.9, max: 7.8 },
      alertThreshold: { high: 10.0, low: 3.5 },
      category: '代谢',
      status: 'active',
      patientCount: 189,
      alertCount: 18,
      description: '餐后2小时血糖监测'
    },
    {
      id: '5',
      name: '心率',
      unit: '次/分',
      normalRange: { min: 60, max: 100 },
      alertThreshold: { high: 110, low: 50 },
      category: '心血管',
      status: 'active',
      patientCount: 298,
      alertCount: 5,
      description: '静息心率监测'
    },
    {
      id: '6',
      name: '总胆固醇',
      unit: 'mmol/L',
      normalRange: { min: 2.8, max: 5.7 },
      alertThreshold: { high: 6.2, low: 2.5 },
      category: '血脂',
      status: 'active',
      patientCount: 156,
      alertCount: 22,
      description: '总胆固醇水平监测'
    },
    {
      id: '7',
      name: '甘油三酯',
      unit: 'mmol/L',
      normalRange: { min: 0.4, max: 1.7 },
      alertThreshold: { high: 2.3, low: 0.3 },
      category: '血脂',
      status: 'active',
      patientCount: 156,
      alertCount: 19,
      description: '甘油三酯水平监测'
    },
    {
      id: '8',
      name: '体温',
      unit: '°C',
      normalRange: { min: 36.0, max: 37.3 },
      alertThreshold: { high: 37.5, low: 35.5 },
      category: '基础',
      status: 'active',
      patientCount: 412,
      alertCount: 7,
      description: '体温监测'
    },
    {
      id: '9',
      name: '体重',
      unit: 'kg',
      normalRange: { min: 45, max: 90 },
      alertThreshold: { high: 95, low: 40 },
      category: '基础',
      status: 'active',
      patientCount: 345,
      alertCount: 3,
      description: '体重监测'
    }
  ]);

  const [indicatorFormData, setIndicatorFormData] = useState({
    name: '',
    unit: '',
    normalMin: '',
    normalMax: '',
    alertHigh: '',
    alertLow: '',
    category: '',
    status: 'active' as HealthIndicator['status'],
    description: ''
  });

  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    code: '',
    description: ''
  });

  const [unitFormData, setUnitFormData] = useState({
    name: '',
    symbol: '',
    type: '',
    description: ''
  });

  // ==================== 指标管理 ====================
  
  // 过滤指标
  const filteredIndicators = indicators.filter(indicator => {
    const matchSearch = indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       indicator.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'all' || indicator.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  // 统计数据
  const stats = {
    total: indicators.length,
    active: indicators.filter(i => i.status === 'active').length,
    totalPatients: Array.from(new Set(indicators.flatMap(i => Array(i.patientCount).fill(i.id)))).length,
    totalAlerts: indicators.reduce((sum, i) => sum + i.alertCount, 0)
  };

  // 添加指标
  const handleAddIndicator = () => {
    setEditingIndicator(null);
    setIndicatorFormData({
      name: '',
      unit: '',
      normalMin: '',
      normalMax: '',
      alertHigh: '',
      alertLow: '',
      category: '',
      status: 'active',
      description: ''
    });
    setIsEditDialogOpen(true);
  };

  // 编辑指标
  const handleEditIndicator = (indicator: HealthIndicator) => {
    setEditingIndicator(indicator);
    setIndicatorFormData({
      name: indicator.name,
      unit: indicator.unit,
      normalMin: String(indicator.normalRange.min),
      normalMax: String(indicator.normalRange.max),
      alertHigh: String(indicator.alertThreshold.high),
      alertLow: String(indicator.alertThreshold.low),
      category: indicator.category,
      status: indicator.status,
      description: indicator.description || ''
    });
    setIsEditDialogOpen(true);
  };

  // 保存指标
  const handleSaveIndicator = () => {
    if (!indicatorFormData.name || !indicatorFormData.unit || 
        !indicatorFormData.normalMin || !indicatorFormData.normalMax ||
        !indicatorFormData.category ||
        !indicatorFormData.alertHigh || !indicatorFormData.alertLow) {
      toast.error('请填写所有必填字段');
      return;
    }

    if (editingIndicator) {
      setIndicators(indicators.map(ind => 
        ind.id === editingIndicator.id 
          ? {
              ...ind,
              name: indicatorFormData.name,
              unit: indicatorFormData.unit,
              normalRange: {
                min: parseFloat(indicatorFormData.normalMin),
                max: parseFloat(indicatorFormData.normalMax)
              },
              alertThreshold: {
                high: parseFloat(indicatorFormData.alertHigh),
                low: parseFloat(indicatorFormData.alertLow)
              },
              category: indicatorFormData.category,
              status: indicatorFormData.status,
              description: indicatorFormData.description
            }
          : ind
      ));
      toast.success('指标已更新');
    } else {
      const newIndicator: HealthIndicator = {
        id: String(indicators.length + 1),
        name: indicatorFormData.name,
        unit: indicatorFormData.unit,
        normalRange: {
          min: parseFloat(indicatorFormData.normalMin),
          max: parseFloat(indicatorFormData.normalMax)
        },
        alertThreshold: {
          high: parseFloat(indicatorFormData.alertHigh),
          low: parseFloat(indicatorFormData.alertLow)
        },
        category: indicatorFormData.category,
        status: indicatorFormData.status,
        description: indicatorFormData.description,
        patientCount: 0,
        alertCount: 0
      };
      setIndicators([...indicators, newIndicator]);
      toast.success('指标已添加');
    }

    setIsEditDialogOpen(false);
  };

  // 删除指标
  const handleDeleteIndicator = (indicatorId: string) => {
    setIndicators(indicators.filter(ind => ind.id !== indicatorId));
    toast.success('指标已删除');
  };

  // 切换状态
  const handleToggleStatus = (indicatorId: string) => {
    setIndicators(indicators.map(ind => 
      ind.id === indicatorId 
        ? { ...ind, status: ind.status === 'active' ? 'inactive' : 'active' }
        : ind
    ));
    toast.success('状态已更新');
  };

  // ==================== 分类管理 ====================

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(categorySearchTerm.toLowerCase()) ||
    cat.code.toLowerCase().includes(categorySearchTerm.toLowerCase())
  );

  const handleAddCategory = () => {
    setEditingCategory(null);
    setCategoryFormData({ name: '', code: '', description: '' });
    setIsCategoryDialogOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryFormData({
      name: category.name,
      code: category.code,
      description: category.description || ''
    });
    setIsCategoryDialogOpen(true);
  };

  const handleSaveCategory = () => {
    if (!categoryFormData.name || !categoryFormData.code) {
      toast.error('请填写分类名称和代码');
      return;
    }

    if (editingCategory) {
      setCategories(categories.map(cat =>
        cat.id === editingCategory.id
          ? { ...cat, ...categoryFormData }
          : cat
      ));
      toast.success('分类已更新');
    } else {
      const newCategory: Category = {
        id: String(categories.length + 1),
        ...categoryFormData,
        indicatorCount: 0
      };
      setCategories([...categories, newCategory]);
      toast.success('分类已添加');
    }

    setIsCategoryDialogOpen(false);
  };

  const handleDeleteCategory = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (category && category.indicatorCount > 0) {
      toast.error('该分类下还有指标，无法删除');
      return;
    }
    setCategories(categories.filter(cat => cat.id !== categoryId));
    toast.success('分类已删除');
  };

  // ==================== 单位管理 ====================

  const filteredUnits = units.filter(unit =>
    unit.name.toLowerCase().includes(unitSearchTerm.toLowerCase()) ||
    unit.symbol.toLowerCase().includes(unitSearchTerm.toLowerCase()) ||
    unit.type.toLowerCase().includes(unitSearchTerm.toLowerCase())
  );

  const handleAddUnit = () => {
    setEditingUnit(null);
    setUnitFormData({ name: '', symbol: '', type: '', description: '' });
    setIsUnitDialogOpen(true);
  };

  const handleEditUnit = (unit: Unit) => {
    setEditingUnit(unit);
    setUnitFormData({
      name: unit.name,
      symbol: unit.symbol,
      type: unit.type,
      description: unit.description || ''
    });
    setIsUnitDialogOpen(true);
  };

  const handleSaveUnit = () => {
    if (!unitFormData.name || !unitFormData.symbol || !unitFormData.type) {
      toast.error('请填写单位名称、符号和类型');
      return;
    }

    if (editingUnit) {
      setUnits(units.map(u =>
        u.id === editingUnit.id
          ? { ...u, ...unitFormData }
          : u
      ));
      toast.success('单位已更新');
    } else {
      const newUnit: Unit = {
        id: String(units.length + 1),
        ...unitFormData,
        usageCount: 0
      };
      setUnits([...units, newUnit]);
      toast.success('单位已添加');
    }

    setIsUnitDialogOpen(false);
  };

  const handleDeleteUnit = (unitId: string) => {
    const unit = units.find(u => u.id === unitId);
    if (unit && unit.usageCount > 0) {
      toast.error('该单位正在使用中，无法删除');
      return;
    }
    setUnits(units.filter(u => u.id !== unitId));
    toast.success('单位已删除');
  };

  return (
    <div className="p-6 space-y-6">
      {/* 头部 */}
      <div>
        <h2 className="text-gray-900 mb-2">健康指标管理</h2>
        <p className="text-gray-600">管理系统中所有健康监测指标、指标分类和计量单位</p>
      </div>

      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="indicators">
            <BarChart3 className="w-4 h-4 mr-2" />
            健康指标
          </TabsTrigger>
          <TabsTrigger value="categories">
            <Tag className="w-4 h-4 mr-2" />
            指标分类
          </TabsTrigger>
          <TabsTrigger value="units">
            <Ruler className="w-4 h-4 mr-2" />
            指标单位
          </TabsTrigger>
        </TabsList>

        {/* ==================== 健康指标 ==================== */}
        <TabsContent value="indicators" className="space-y-6">
          {/* 统计卡片 */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">总指标数</span>
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl text-gray-900">{stats.total}</div>
                <p className="text-xs text-gray-500 mt-1">涵盖多个健康维度</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">启用指标</span>
                  <Activity className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-2xl text-gray-900">{stats.active}</div>
                <p className="text-xs text-gray-500 mt-1">正在使用中的指标</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">监测患者</span>
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl text-gray-900">{stats.totalPatients}</div>
                <p className="text-xs text-gray-500 mt-1">正在监测的患者</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">异常预警</span>
                  <AlertCircle className="w-4 h-4 text-red-600" />
                </div>
                <div className="text-2xl text-gray-900">{stats.totalAlerts}</div>
                <p className="text-xs text-gray-500 mt-1">待处理的预警</p>
              </CardContent>
            </Card>
          </div>

          {/* 工具栏 */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="搜索指标名称或分类..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="所有分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有分类</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.name}>{category.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAddIndicator}>
              <Plus className="w-4 h-4 mr-2" />
              添加指标
            </Button>
          </div>

          {/* 指标列表 */}
          <div className="grid grid-cols-1 gap-3">
            {filteredIndicators.map((indicator) => (
              <Card key={indicator.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <Activity className="w-6 h-6 text-blue-600" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-gray-900">{indicator.name}</h4>
                            <Badge variant="outline" className="text-xs">
                              {indicator.category}
                            </Badge>
                            <Badge className={
                              indicator.status === 'active' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }>
                              {indicator.status === 'active' ? '启用中' : '已停用'}
                            </Badge>
                          </div>
                          {indicator.description && (
                            <p className="text-sm text-gray-600 mb-2">{indicator.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>单位：{indicator.unit}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="text-center">
                            <div className="text-gray-900">{indicator.patientCount}</div>
                            <div className="text-xs text-gray-500">监测患者</div>
                          </div>
                          {indicator.alertCount > 0 && (
                            <div className="text-center">
                              <div className="text-red-600">{indicator.alertCount}</div>
                              <div className="text-xs text-gray-500">异常预警</div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="p-2 bg-green-50 rounded text-sm">
                          <span className="text-gray-600">正常范围：</span>
                          <span className="text-green-900 ml-2">
                            {indicator.normalRange.min} - {indicator.normalRange.max} {indicator.unit}
                          </span>
                        </div>
                        <div className="p-2 bg-red-50 rounded text-sm">
                          <span className="text-gray-600">预警阈值：</span>
                          <span className="text-red-900 ml-2">
                            低于{indicator.alertThreshold.low} 或 高于{indicator.alertThreshold.high} {indicator.unit}
                          </span>
                        </div>
                      </div>
                      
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
                          onClick={() => handleToggleStatus(indicator.id)}
                        >
                          {indicator.status === 'active' ? '停用' : '启用'}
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
            ))}
          </div>
        </TabsContent>

        {/* ==================== 指标分类 ==================== */}
        <TabsContent value="categories" className="space-y-6">
          {/* 工具栏 */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="搜索分类名称或代码..."
                value={categorySearchTerm}
                onChange={(e) => setCategorySearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={handleAddCategory}>
              <Plus className="w-4 h-4 mr-2" />
              添加分类
            </Button>
          </div>

          {/* 分类列表 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((category) => (
              <Card key={category.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-purple-50 rounded">
                        <Tag className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="text-gray-900">{category.name}</h4>
                        <p className="text-xs text-gray-500">代码：{category.code}</p>
                      </div>
                    </div>
                    <Badge variant="outline">{category.indicatorCount} 个指标</Badge>
                  </div>
                  
                  {category.description && (
                    <p className="text-sm text-gray-600 mb-3">{category.description}</p>
                  )}
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleEditCategory(category)}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      编辑
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteCategory(category.id)}
                      disabled={category.indicatorCount > 0}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ==================== 指标单位 ==================== */}
        <TabsContent value="units" className="space-y-6">
          {/* 工具栏 */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="搜索单位名称、符号或类型..."
                value={unitSearchTerm}
                onChange={(e) => setUnitSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={handleAddUnit}>
              <Plus className="w-4 h-4 mr-2" />
              添加单位
            </Button>
          </div>

          {/* 单位列表 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUnits.map((unit) => (
              <Card key={unit.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-50 rounded">
                        <Ruler className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div>
                        <h4 className="text-gray-900">{unit.name}</h4>
                        <p className="text-xs text-gray-500">符号：{unit.symbol}</p>
                      </div>
                    </div>
                    <Badge variant="outline">{unit.type}</Badge>
                  </div>
                  
                  {unit.description && (
                    <p className="text-sm text-gray-600 mb-2">{unit.description}</p>
                  )}
                  
                  <div className="text-sm text-gray-600 mb-3">
                    使用次数：{unit.usageCount}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleEditUnit(unit)}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      编辑
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteUnit(unit.id)}
                      disabled={unit.usageCount > 0}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* ==================== 编辑/添加指标对话框 ==================== */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingIndicator ? '编辑健康指标' : '添加健康指标'}</DialogTitle>
            <DialogDescription>
              设置健康指标的监测参数和预警规则
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>指标名称 *</Label>
                  <Input
                    value={indicatorFormData.name}
                    onChange={(e) => setIndicatorFormData({ ...indicatorFormData, name: e.target.value })}
                    placeholder="例如：收缩压、空腹血糖"
                  />
                </div>
                <div>
                  <Label>单位 *</Label>
                  <Select 
                    value={indicatorFormData.unit} 
                    onValueChange={(value) => setIndicatorFormData({ ...indicatorFormData, unit: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择单位" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map(unit => (
                        <SelectItem key={unit.id} value={unit.symbol}>
                          {unit.name} ({unit.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>指标分类 *</Label>
                  <Select 
                    value={indicatorFormData.category} 
                    onValueChange={(value) => setIndicatorFormData({ ...indicatorFormData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择分类" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>状态</Label>
                  <Select 
                    value={indicatorFormData.status} 
                    onValueChange={(value: HealthIndicator['status']) => setIndicatorFormData({ ...indicatorFormData, status: value })}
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

              <div>
                <Label>指标描述</Label>
                <Input
                  value={indicatorFormData.description}
                  onChange={(e) => setIndicatorFormData({ ...indicatorFormData, description: e.target.value })}
                  placeholder="简要描述该指标的用途"
                />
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
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveIndicator}>
              {editingIndicator ? '保存修改' : '添加指标'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ==================== 编辑/添加分类对话框 ==================== */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? '编辑指标分类' : '添加指标分类'}</DialogTitle>
            <DialogDescription>
              设置指标分类的基本信息
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>分类名称 *</Label>
              <Input
                value={categoryFormData.name}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                placeholder="例如：心血管、代谢"
              />
            </div>
            <div>
              <Label>分类代码 *</Label>
              <Input
                value={categoryFormData.code}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, code: e.target.value })}
                placeholder="例如：CVD、MET"
              />
            </div>
            <div>
              <Label>分类描述</Label>
              <Input
                value={categoryFormData.description}
                onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                placeholder="简要描述该分类的用途"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveCategory}>
              {editingCategory ? '保存修改' : '添加分类'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ==================== 编辑/添加单位对话框 ==================== */}
      <Dialog open={isUnitDialogOpen} onOpenChange={setIsUnitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUnit ? '编辑指标单位' : '添加指标单位'}</DialogTitle>
            <DialogDescription>
              设置指标单位的基本信息
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>单位名称 *</Label>
              <Input
                value={unitFormData.name}
                onChange={(e) => setUnitFormData({ ...unitFormData, name: e.target.value })}
                placeholder="例如：毫米汞柱、摄氏度"
              />
            </div>
            <div>
              <Label>单位符号 *</Label>
              <Input
                value={unitFormData.symbol}
                onChange={(e) => setUnitFormData({ ...unitFormData, symbol: e.target.value })}
                placeholder="例如：mmHg、°C"
              />
            </div>
            <div>
              <Label>单位类型 *</Label>
              <Select 
                value={unitFormData.type} 
                onValueChange={(value) => setUnitFormData({ ...unitFormData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="压力">压力</SelectItem>
                  <SelectItem value="浓度">浓度</SelectItem>
                  <SelectItem value="频率">频率</SelectItem>
                  <SelectItem value="温度">温度</SelectItem>
                  <SelectItem value="重量">重量</SelectItem>
                  <SelectItem value="长度">长度</SelectItem>
                  <SelectItem value="比率">比率</SelectItem>
                  <SelectItem value="其他">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>单位描述</Label>
              <Input
                value={unitFormData.description}
                onChange={(e) => setUnitFormData({ ...unitFormData, description: e.target.value })}
                placeholder="简要描述该单位的用途"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUnitDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveUnit}>
              {editingUnit ? '保存修改' : '添加单位'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
