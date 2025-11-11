/**
 * 患者路径匹配模块
 * 支持批量为患者分配管理路径
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Search, 
  Users, 
  Route,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Filter,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

// Mock数据 - 患者列表
const mockPatients = [
  {
    id: 1,
    patientId: 'P20241102001',
    name: '张三',
    gender: '男',
    age: 58,
    diagnosis: '2型糖尿病',
    phone: '138****1234',
    riskLevel: '中危',
    status: 'assigned',
    assignedPathway: '糖尿病综合管理路径',
    assignedDate: '2024-09-01',
  },
  {
    id: 2,
    patientId: 'P20241102002',
    name: '李四',
    gender: '女',
    age: 65,
    diagnosis: '高血压',
    phone: '139****5678',
    riskLevel: '高危',
    status: 'assigned',
    assignedPathway: '高血压管理路径',
    assignedDate: '2024-09-10',
  },
  {
    id: 3,
    patientId: 'P20241102003',
    name: '王五',
    gender: '男',
    age: 72,
    diagnosis: '冠心病',
    phone: '136****9012',
    riskLevel: '高危',
    status: 'unassigned',
  },
  {
    id: 4,
    patientId: 'P20241102004',
    name: '赵六',
    gender: '女',
    age: 45,
    diagnosis: '2型糖尿病',
    phone: '137****3456',
    riskLevel: '低危',
    status: 'assigned',
    assignedPathway: '糖尿病综合管理路径',
    assignedDate: '2024-10-01',
  },
  {
    id: 5,
    patientId: 'P20241102005',
    name: '孙七',
    gender: '男',
    age: 68,
    diagnosis: '高血压',
    phone: '135****7890',
    riskLevel: '中危',
    status: 'unassigned',
  },
  {
    id: 6,
    patientId: 'P20241102006',
    name: '周八',
    gender: '女',
    age: 52,
    diagnosis: '2型糖尿病',
    phone: '133****2345',
    riskLevel: '低危',
    status: 'unassigned',
  },
  {
    id: 7,
    patientId: 'P20241102007',
    name: '吴九',
    gender: '男',
    age: 61,
    diagnosis: '冠心病',
    phone: '131****6789',
    riskLevel: '高危',
    status: 'unassigned',
  },
  {
    id: 8,
    patientId: 'P20241102008',
    name: '郑十',
    gender: '女',
    age: 55,
    diagnosis: '高血压',
    phone: '132****0123',
    riskLevel: '中危',
    status: 'unassigned',
  },
];

// Mock数据 - 路径列表
const mockPathways = [
  {
    id: 1,
    name: '糖尿病综合管理路径',
    diseaseType: '糖尿病',
    duration: 90,
    nodeCount: 5,
    taskCount: 12,
    status: 'published',
  },
  {
    id: 2,
    name: '高血压管理路径',
    diseaseType: '高血压',
    duration: 60,
    nodeCount: 4,
    taskCount: 8,
    status: 'published',
  },
  {
    id: 3,
    name: '冠心病康复路径',
    diseaseType: '冠心病',
    duration: 180,
    nodeCount: 8,
    taskCount: 20,
    status: 'published',
  },
  {
    id: 4,
    name: '慢阻肺管理路径',
    diseaseType: '慢阻肺',
    duration: 90,
    nodeCount: 6,
    taskCount: 15,
    status: 'published',
  },
];

export default function PatientPathwayMatch() {
  const [patients, setPatients] = useState(mockPatients);
  const [pathways] = useState(mockPathways);
  const [selectedPatients, setSelectedPatients] = useState<number[]>([]);
  const [selectedPathway, setSelectedPathway] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [reassignPatients, setReassignPatients] = useState<any[]>([]);

  // 统计数据
  const stats = {
    total: patients.length,
    assigned: patients.filter(p => p.status === 'assigned').length,
    unassigned: patients.filter(p => p.status === 'unassigned').length,
  };

  // 过滤患者
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      patient.name.includes(searchTerm) ||
      patient.patientId.includes(searchTerm) ||
      patient.diagnosis.includes(searchTerm);
    
    const matchesStatus = 
      statusFilter === 'all' || patient.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // 全选/取消全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPatients(filteredPatients.map(p => p.id));
    } else {
      setSelectedPatients([]);
    }
  };

  // 单选患者
  const handleSelectPatient = (patientId: number, checked: boolean) => {
    if (checked) {
      setSelectedPatients([...selectedPatients, patientId]);
    } else {
      setSelectedPatients(selectedPatients.filter(id => id !== patientId));
    }
  };

  // 分配路径按钮点击
  const handleAssignClick = () => {
    if (selectedPatients.length === 0) {
      toast.error('请至少选择一个患者');
      return;
    }
    
    if (!selectedPathway) {
      toast.error('请选择要分配的路径');
      return;
    }

    // 检查是否有已分配路径的患者
    const alreadyAssigned = patients.filter(p => 
      selectedPatients.includes(p.id) && p.status === 'assigned'
    );

    if (alreadyAssigned.length > 0) {
      setReassignPatients(alreadyAssigned);
      setShowReassignDialog(true);
    } else {
      setShowConfirmDialog(true);
    }
  };

  // 确认分配
  const confirmAssign = () => {
    const pathway = pathways.find(p => p.id === selectedPathway);
    
    if (!pathway) return;

    // 更新患者状态
    const updatedPatients = patients.map(patient => {
      if (selectedPatients.includes(patient.id)) {
        return {
          ...patient,
          status: 'assigned' as const,
          assignedPathway: pathway.name,
          assignedDate: new Date().toISOString().split('T')[0],
        };
      }
      return patient;
    });

    setPatients(updatedPatients);
    setSelectedPatients([]);
    setSelectedPathway(null);
    setShowConfirmDialog(false);
    setShowReassignDialog(false);
    
    toast.success(`成功为 ${selectedPatients.length} 位患者分配路径`);
  };

  // 获取选中患者的信息
  const selectedPatientsInfo = patients.filter(p => selectedPatients.includes(p.id));
  const selectedPathwayInfo = pathways.find(p => p.id === selectedPathway);

  return (
    <div className="space-y-6">
      {/* 页面标题和说明 */}
      <div>
        <h2 className="text-gray-900">患者路径匹配</h2>
        <p className="text-gray-500 mt-2">
          为患者批量分配管理路径，每个患者只能加入一个路径
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">患者总数</CardTitle>
            <Users className="w-5 h-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-blue-600">{stats.total}</div>
            <p className="text-gray-500 text-xs mt-1">系统中所有患者</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">已分配路径</CardTitle>
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-600">{stats.assigned}</div>
            <p className="text-gray-500 text-xs mt-1">
              占比 {((stats.assigned / stats.total) * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">待分配路径</CardTitle>
            <AlertCircle className="w-5 h-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-orange-600">{stats.unassigned}</div>
            <p className="text-gray-500 text-xs mt-1">
              占比 {((stats.unassigned / stats.total) * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 主要内容区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧 - 患者列表 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <CardTitle>患者列表</CardTitle>
              
              <div className="flex flex-col sm:flex-row gap-2">
                {/* 搜索框 */}
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="搜索患者姓名、编号、诊断"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>

                {/* 状态筛选 */}
                <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                  <SelectTrigger className="w-full sm:w-32">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="assigned">已分配</SelectItem>
                    <SelectItem value="unassigned">未分配</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 已选择提示 */}
            {selectedPatients.length > 0 && (
              <Alert className="mt-4 bg-blue-50 border-blue-200">
                <AlertDescription className="text-blue-800">
                  已选择 <span className="font-semibold">{selectedPatients.length}</span> 位患者
                  {selectedPatients.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-2 h-6 text-blue-600 hover:text-blue-700"
                      onClick={() => setSelectedPatients([])}
                    >
                      清空选择
                    </Button>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </CardHeader>

          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-12">
                      <Checkbox
                        checked={
                          filteredPatients.length > 0 &&
                          selectedPatients.length === filteredPatients.length
                        }
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>患者编号</TableHead>
                    <TableHead>姓名</TableHead>
                    <TableHead>性别</TableHead>
                    <TableHead>年龄</TableHead>
                    <TableHead>诊断</TableHead>
                    <TableHead>风险等级</TableHead>
                    <TableHead>路径状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                        {searchTerm || statusFilter !== 'all' 
                          ? '没有找到符合条件的患者' 
                          : '暂无患者数据'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPatients.map((patient) => (
                      <TableRow key={patient.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedPatients.includes(patient.id)}
                            onCheckedChange={(checked) =>
                              handleSelectPatient(patient.id, checked as boolean)
                            }
                          />
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {patient.patientId}
                        </TableCell>
                        <TableCell>{patient.name}</TableCell>
                        <TableCell>{patient.gender}</TableCell>
                        <TableCell>{patient.age}岁</TableCell>
                        <TableCell>{patient.diagnosis}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              patient.riskLevel === '高危'
                                ? 'destructive'
                                : patient.riskLevel === '中危'
                                ? 'default'
                                : 'secondary'
                            }
                          >
                            {patient.riskLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {patient.status === 'assigned' ? (
                            <div>
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                已分配
                              </Badge>
                              <div className="text-xs text-gray-500 mt-1">
                                {patient.assignedPathway}
                              </div>
                            </div>
                          ) : (
                            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                              <XCircle className="w-3 h-3 mr-1" />
                              未分配
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* 分页信息 */}
            <div className="mt-4 text-sm text-gray-500 text-center">
              共 {filteredPatients.length} 位患者
            </div>
          </CardContent>
        </Card>

        {/* 右侧 - 路径选择和操作 */}
        <Card>
          <CardHeader>
            <CardTitle>分配路径</CardTitle>
            <p className="text-sm text-gray-500 mt-2">
              选择一个路径为患者分配管理计划
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* 路径选择 */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                选择管理路径 <span className="text-red-500">*</span>
              </label>
              <Select 
                value={selectedPathway?.toString()} 
                onValueChange={(value) => setSelectedPathway(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择路径" />
                </SelectTrigger>
                <SelectContent>
                  {pathways.map((pathway) => (
                    <SelectItem key={pathway.id} value={pathway.id.toString()}>
                      <div className="flex flex-col">
                        <span>{pathway.name}</span>
                        <span className="text-xs text-gray-500">
                          {pathway.duration}天 · {pathway.nodeCount}个节点 · {pathway.taskCount}个任务
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 已选路径详情 */}
            {selectedPathwayInfo && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <Route className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-blue-900">
                    {selectedPathwayInfo.name}
                  </span>
                </div>
                <div className="text-sm text-blue-700 space-y-1">
                  <div>疾病类型：{selectedPathwayInfo.diseaseType}</div>
                  <div>预计周期：{selectedPathwayInfo.duration}天</div>
                  <div>包含节点：{selectedPathwayInfo.nodeCount}个</div>
                  <div>包含任务：{selectedPathwayInfo.taskCount}个</div>
                </div>
              </div>
            )}

            {/* 已选患者列表 */}
            {selectedPatients.length > 0 && (
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  已选患者 ({selectedPatients.length}人)
                </label>
                <div className="max-h-48 overflow-y-auto border rounded-lg">
                  {selectedPatientsInfo.map((patient, index) => (
                    <div
                      key={patient.id}
                      className={`p-3 flex items-center justify-between ${
                        index !== selectedPatientsInfo.length - 1 ? 'border-b' : ''
                      }`}
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm">{patient.name}</div>
                        <div className="text-xs text-gray-500">
                          {patient.patientId} · {patient.diagnosis}
                        </div>
                      </div>
                      {patient.status === 'assigned' && (
                        <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">
                          需重新分配
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="space-y-2">
              <Button
                className="w-full"
                onClick={handleAssignClick}
                disabled={selectedPatients.length === 0 || !selectedPathway}
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                批量分配路径
              </Button>
              
              {selectedPatients.length > 0 && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setSelectedPatients([]);
                    setSelectedPathway(null);
                  }}
                >
                  清空选择
                </Button>
              )}
            </div>

            {/* 提示信息 */}
            <Alert>
              <AlertCircle className="w-4 h-4" />
              <AlertDescription className="text-sm">
                <div className="space-y-1">
                  <div>• 每个患者只能加入一个路径</div>
                  <div>• 重新分配将覆盖原有路径</div>
                  <div>• 路径包含完整的管理计划</div>
                </div>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>

      {/* 确认分配对话框 */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认分配路径</DialogTitle>
            <DialogDescription>
              您即将为以下患者分配管理路径，请确认操作
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Route className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-900">
                  {selectedPathwayInfo?.name}
                </span>
              </div>
              <div className="text-sm text-blue-700">
                预计周期：{selectedPathwayInfo?.duration}天
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">
                待分配患者 ({selectedPatients.length}人)：
              </div>
              <div className="max-h-48 overflow-y-auto border rounded-lg p-3 space-y-2">
                {selectedPatientsInfo.map((patient) => (
                  <div key={patient.id} className="flex items-center justify-between text-sm">
                    <span>{patient.name} ({patient.patientId})</span>
                    <span className="text-gray-500">{patient.diagnosis}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              取消
            </Button>
            <Button onClick={confirmAssign}>
              确认分配
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 重新分配警告对话框 */}
      <Dialog open={showReassignDialog} onOpenChange={setShowReassignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <AlertCircle className="w-5 h-5" />
              路径重新分配确认
            </DialogTitle>
            <DialogDescription>
              以下患者已分配路径，重新分配将覆盖原有路径
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="max-h-48 overflow-y-auto border rounded-lg">
              {reassignPatients.map((patient, index) => (
                <div
                  key={patient.id}
                  className={`p-3 ${
                    index !== reassignPatients.length - 1 ? 'border-b' : ''
                  }`}
                >
                  <div className="font-medium text-sm">{patient.name}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    当前路径：{patient.assignedPathway}
                  </div>
                  <div className="text-xs text-gray-500">
                    分配时间：{patient.assignedDate}
                  </div>
                </div>
              ))}
            </div>

            <Alert className="bg-orange-50 border-orange-200">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                继续操作将覆盖这些患者的原有路径，原有进度数据将被保留但不再使用
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReassignDialog(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmAssign}>
              确认重新分配
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
