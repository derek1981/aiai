import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Clock, CheckCircle2, XCircle, Filter, Search, Eye, ThumbsUp, ThumbsDown } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ApprovalPathway {
  id: number;
  name: string;
  disease: string;
  version: string;
  submitter: string;
  submitterDept: string;
  submitTime: string;
  reviewer: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected';
  rejectReason?: string;
  progress?: number;
}

export default function PathwayApproval() {
  const [searchTerm, setSearchTerm] = useState('');
  const [diseaseFilter, setDiseaseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reviewerFilter, setReviewerFilter] = useState('all');

  const [pathways, setPathways] = useState<ApprovalPathway[]>([
    {
      id: 1,
      name: '高血压门诊管理路径',
      disease: '高血压',
      version: 'v1.0',
      submitter: '王医生',
      submitterDept: '心内科',
      submitTime: '2025-10-28 14:30',
      reviewer: '李主任',
      status: 'pending'
    },
    {
      id: 2,
      name: '慢性肾病透析路径',
      disease: '慢性肾病',
      version: 'v3.0',
      submitter: '赵医生',
      submitterDept: '肾内科',
      submitTime: '2025-10-26 09:15',
      reviewer: '张主任',
      status: 'reviewing',
      progress: 50
    },
    {
      id: 3,
      name: 'COPD慢病管理路径',
      disease: 'COPD',
      version: 'v2.1',
      submitter: '孙医生',
      submitterDept: '呼吸科',
      submitTime: '2025-10-25 16:20',
      reviewer: '刘主任',
      status: 'rejected',
      rejectReason: '触发条件逻辑存在冲突，与最新指南不符'
    },
    {
      id: 4,
      name: '冠心病术后康复路径（修订）',
      disease: '冠心病',
      version: 'v1.4',
      submitter: '李医生',
      submitterDept: '心内科',
      submitTime: '2025-10-24 11:00',
      reviewer: '周主任',
      status: 'approved'
    }
  ]);

  // 统计数据
  const stats = {
    pending: pathways.filter(p => p.status === 'pending').length,
    reviewing: pathways.filter(p => p.status === 'reviewing').length,
    approved: pathways.filter(p => p.status === 'approved').length,
    rejected: pathways.filter(p => p.status === 'rejected').length
  };

  // 筛选
  const filteredPathways = pathways.filter(pathway => {
    const matchSearch = pathway.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       pathway.disease.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       pathway.submitter.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDisease = diseaseFilter === 'all' || pathway.disease === diseaseFilter;
    const matchStatus = statusFilter === 'all' || pathway.status === statusFilter;
    const matchReviewer = reviewerFilter === 'all' || pathway.reviewer === reviewerFilter;
    
    return matchSearch && matchDisease && matchStatus && matchReviewer;
  });

  // 获取状态标签
  const getStatusBadge = (status: ApprovalPathway['status'], progress?: number) => {
    switch (status) {
      case 'pending':
        return (
          <Badge className="bg-gray-100 text-gray-900">
            <Clock className="w-3 h-3 mr-1" />
            待审核
          </Badge>
        );
      case 'reviewing':
        return (
          <div className="flex flex-col gap-2">
            <Badge className="bg-gray-900 text-white">
              <Filter className="w-3 h-3 mr-1" />
              审核中
            </Badge>
            {progress !== undefined && (
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gray-900 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        );
      case 'approved':
        return (
          <Badge className="bg-gray-900 text-white">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            已通过
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-600 text-white">
            <XCircle className="w-3 h-3 mr-1" />
            已驳回
          </Badge>
        );
    }
  };

  // 查看详情
  const handleView = (id: number) => {
    toast.info('打开路径详情');
  };

  // 批准
  const handleApprove = (id: number) => {
    setPathways(pathways.map(p => 
      p.id === id ? { ...p, status: 'approved' as const } : p
    ));
    toast.success('路径已批准通过');
  };

  // 驳回
  const handleReject = (id: number) => {
    setPathways(pathways.map(p => 
      p.id === id ? { 
        ...p, 
        status: 'rejected' as const,
        rejectReason: '需要进一步完善'
      } : p
    ));
    toast.success('路径已驳回');
  };

  return (
    <div className="h-full bg-gray-50 overflow-auto">
      <div className="p-6 space-y-6">
        {/* 标题 */}
        <div className="space-y-2">
          <h2 className="text-gray-900">路径审核管理</h2>
          <p className="text-gray-600">审核待提交的专病路径，确保临床合理性和规范性</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-gray-600 mb-1">待审核</p>
                  <div className="text-orange-600">{stats.pending}</div>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-gray-600 mb-1">审核中</p>
                  <div className="text-blue-600">{stats.reviewing}</div>
                </div>
                <Filter className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-gray-600 mb-1">已通过</p>
                  <div className="text-green-600">{stats.approved}</div>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-gray-600 mb-1">已驳回</p>
                  <div className="text-red-600">{stats.rejected}</div>
                </div>
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 搜索和筛选 */}
        <Card className="border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索路径名称、病种或提交人..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-50"
                />
              </div>
              
              <Select value={diseaseFilter} onValueChange={setDiseaseFilter}>
                <SelectTrigger className="w-44 bg-gray-50">
                  <SelectValue placeholder="全部病种" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部病种</SelectItem>
                  <SelectItem value="高血压">高血压</SelectItem>
                  <SelectItem value="糖尿病">糖尿病</SelectItem>
                  <SelectItem value="冠心病">冠心病</SelectItem>
                  <SelectItem value="慢性肾病">慢性肾病</SelectItem>
                  <SelectItem value="COPD">COPD</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-44 bg-gray-50">
                  <SelectValue placeholder="全部进度" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部进度</SelectItem>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="reviewing">审核中</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已驳回</SelectItem>
                </SelectContent>
              </Select>

              <Select value={reviewerFilter} onValueChange={setReviewerFilter}>
                <SelectTrigger className="w-44 bg-gray-50">
                  <SelectValue placeholder="全部审核人" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部审核人</SelectItem>
                  <SelectItem value="李主任">李主任</SelectItem>
                  <SelectItem value="张主任">张主任</SelectItem>
                  <SelectItem value="刘主任">刘主任</SelectItem>
                  <SelectItem value="周主任">周主任</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 表格 */}
        <Card className="border-gray-200">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left p-3 text-sm text-gray-900">路径名称</th>
                    <th className="text-left p-3 text-sm text-gray-900">病种</th>
                    <th className="text-left p-3 text-sm text-gray-900">版本</th>
                    <th className="text-left p-3 text-sm text-gray-900">提交人</th>
                    <th className="text-left p-3 text-sm text-gray-900">提交时间</th>
                    <th className="text-left p-3 text-sm text-gray-900">审核人</th>
                    <th className="text-left p-3 text-sm text-gray-900">审核进度</th>
                    <th className="text-left p-3 text-sm text-gray-900">驳回原因</th>
                    <th className="text-right p-3 text-sm text-gray-900">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPathways.map((pathway) => (
                    <tr key={pathway.id} className="border-b border-gray-100">
                      <td className="p-3 text-sm text-gray-900">{pathway.name}</td>
                      <td className="p-3 text-sm text-gray-900">{pathway.disease}</td>
                      <td className="p-3">
                        <Badge variant="outline" className="text-xs">
                          {pathway.version}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <div>
                          <div className="text-sm text-gray-900">{pathway.submitter}</div>
                          <div className="text-xs text-gray-500">{pathway.submitterDept}</div>
                        </div>
                      </td>
                      <td className="p-3 text-sm text-gray-500">{pathway.submitTime}</td>
                      <td className="p-3 text-sm text-gray-900">{pathway.reviewer}</td>
                      <td className="p-3">
                        {getStatusBadge(pathway.status, pathway.progress)}
                      </td>
                      <td className="p-3">
                        {pathway.rejectReason ? (
                          <span className="text-sm text-red-600">{pathway.rejectReason}</span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleView(pathway.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {pathway.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleApprove(pathway.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <ThumbsUp className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleReject(pathway.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <ThumbsDown className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
