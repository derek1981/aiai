import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Alert, AlertDescription } from './ui/alert';
import { ScrollArea } from './ui/scroll-area';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  CheckCircle, 
  XCircle,
  Clock,
  FileText,
  Tag,
  TrendingUp,
  Users,
  Download,
  Upload,
  Filter,
  MoreVertical,
  Star,
  Archive,
  Copy
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';

// Mock数据类型定义
interface KnowledgeDoc {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  likes: number;
  reviewer?: string;
  reviewComment?: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
  count: number;
  color: string;
}

// Mock数据
const mockCategories: Category[] = [
  { id: '1', name: '疾病知识', description: '各类疾病的基础知识和治疗方案', count: 45, color: 'blue' },
  { id: '2', name: '用药指导', description: '药物使用方法和注意事项', count: 32, color: 'green' },
  { id: '3', name: '检查项目', description: '各类检查项目的说明和准备事项', count: 28, color: 'purple' },
  { id: '4', name: '健康管理', description: '日常健康管理和生活方式建议', count: 51, color: 'orange' },
  { id: '5', name: 'HIV专题', description: 'HIV相关专业知识库', count: 38, color: 'red' },
  { id: '6', name: '随访指南', description: '随访流程和常见问题解答', count: 24, color: 'indigo' },
];

const mockDocs: KnowledgeDoc[] = [
  {
    id: '1',
    title: '高血压患者日常管理指南',
    content: '高血压是一种常见的慢性疾病...',
    category: '疾病知识',
    tags: ['高血压', '慢病管理', '血压监测'],
    status: 'approved',
    author: '张医生',
    createdAt: '2024-10-15',
    updatedAt: '2024-10-20',
    views: 1247,
    likes: 89,
    reviewer: '李主任',
  },
  {
    id: '2',
    title: '降压药物使用注意事项',
    content: '本文详细介绍各类降压药物的使用方法...',
    category: '用药指导',
    tags: ['降压药', '用药安全', '副作用'],
    status: 'approved',
    author: '王医生',
    createdAt: '2024-10-18',
    updatedAt: '2024-10-25',
    views: 892,
    likes: 67,
    reviewer: '李主任',
  },
  {
    id: '3',
    title: 'HIV抗病毒治疗方案选择',
    content: '抗病毒治疗是HIV感染者管理的核心...',
    category: 'HIV专题',
    tags: ['HIV', 'ART', '抗病毒治疗'],
    status: 'pending',
    author: '刘医生',
    createdAt: '2024-10-28',
    updatedAt: '2024-10-28',
    views: 234,
    likes: 12,
  },
  {
    id: '4',
    title: '糖化血红蛋白检查说明',
    content: '糖化血红蛋白是反映长期血糖控制水平的重要指标...',
    category: '检查项目',
    tags: ['糖化血红蛋白', 'HbA1c', '糖尿病'],
    status: 'draft',
    author: '陈医生',
    createdAt: '2024-10-30',
    updatedAt: '2024-10-30',
    views: 45,
    likes: 3,
  },
  {
    id: '5',
    title: '患者随访电话沟通技巧',
    content: '有效的随访沟通能够提高患者依从性...',
    category: '随访指南',
    tags: ['随访', '沟通技巧', '患者管理'],
    status: 'approved',
    author: '赵医生',
    createdAt: '2024-10-12',
    updatedAt: '2024-10-15',
    views: 678,
    likes: 45,
    reviewer: '李主任',
  },
];

export default function KnowledgeManagement() {
  const [docs, setDocs] = useState<KnowledgeDoc[]>(mockDocs);
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDoc | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);

  // 表单状态
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    tags: '',
  });

  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    description: '',
    color: 'blue',
  });

  const [reviewComment, setReviewComment] = useState('');

  // 过滤文档
  const filteredDocs = docs.filter(doc => {
    const matchSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       doc.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCategory = filterCategory === 'all' || doc.category === filterCategory;
    const matchStatus = filterStatus === 'all' || doc.status === filterStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  // 创建文档
  const handleCreateDoc = () => {
    if (!formData.title || !formData.content || !formData.category) {
      toast.error('请填写所有必填字段');
      return;
    }

    const newDoc: KnowledgeDoc = {
      id: String(docs.length + 1),
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
      status: 'draft',
      author: '当前用户',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      views: 0,
      likes: 0,
    };

    setDocs([newDoc, ...docs]);
    setIsCreateDialogOpen(false);
    setFormData({ title: '', content: '', category: '', tags: '' });
    toast.success('知识文档创建成功');
  };

  // 编辑文档
  const handleEditDoc = () => {
    if (!selectedDoc) return;

    setDocs(docs.map(doc => 
      doc.id === selectedDoc.id 
        ? {
            ...doc,
            title: formData.title,
            content: formData.content,
            category: formData.category,
            tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
            updatedAt: new Date().toISOString().split('T')[0],
          }
        : doc
    ));

    setIsEditDialogOpen(false);
    setSelectedDoc(null);
    setFormData({ title: '', content: '', category: '', tags: '' });
    toast.success('文档更新成功');
  };

  // 删除文档
  const handleDeleteDoc = (docId: string) => {
    setDocs(docs.filter(doc => doc.id !== docId));
    toast.success('文档已删除');
  };

  // 提交审核
  const handleSubmitForReview = (docId: string) => {
    setDocs(docs.map(doc =>
      doc.id === docId ? { ...doc, status: 'pending' as const } : doc
    ));
    toast.success('已提交审核');
  };

  // 审核文档
  const handleReviewDoc = (approved: boolean) => {
    if (!selectedDoc) return;

    setDocs(docs.map(doc =>
      doc.id === selectedDoc.id
        ? {
            ...doc,
            status: approved ? 'approved' as const : 'rejected' as const,
            reviewer: '当前审核员',
            reviewComment: reviewComment,
          }
        : doc
    ));

    setIsReviewDialogOpen(false);
    setSelectedDoc(null);
    setReviewComment('');
    toast.success(approved ? '文档已通过审核' : '文档已被驳回');
  };

  // 复制文档
  const handleDuplicateDoc = (doc: KnowledgeDoc) => {
    const newDoc: KnowledgeDoc = {
      ...doc,
      id: String(docs.length + 1),
      title: `${doc.title} (副本)`,
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      views: 0,
      likes: 0,
    };
    setDocs([newDoc, ...docs]);
    toast.success('文档已复制');
  };

  // 创建分类
  const handleCreateCategory = () => {
    if (!categoryFormData.name) {
      toast.error('请输入分类名称');
      return;
    }

    const newCategory: Category = {
      id: String(categories.length + 1),
      name: categoryFormData.name,
      description: categoryFormData.description,
      count: 0,
      color: categoryFormData.color,
    };

    setCategories([...categories, newCategory]);
    setIsCategoryDialogOpen(false);
    setCategoryFormData({ name: '', description: '', color: 'blue' });
    toast.success('分类创建成功');
  };

  // 打开编辑对话框
  const openEditDialog = (doc: KnowledgeDoc) => {
    setSelectedDoc(doc);
    setFormData({
      title: doc.title,
      content: doc.content,
      category: doc.category,
      tags: doc.tags.join(', '),
    });
    setIsEditDialogOpen(true);
  };

  // 打开查看对话框
  const openViewDialog = (doc: KnowledgeDoc) => {
    setSelectedDoc(doc);
    setIsViewDialogOpen(true);
  };

  // 打开审核对话框
  const openReviewDialog = (doc: KnowledgeDoc) => {
    setSelectedDoc(doc);
    setReviewComment('');
    setIsReviewDialogOpen(true);
  };

  // 获取状态标签
  const getStatusBadge = (status: KnowledgeDoc['status']) => {
    const statusConfig = {
      draft: { label: '草稿', variant: 'outline' as const, className: 'border-gray-300 text-gray-600' },
      pending: { label: '待审核', variant: 'outline' as const, className: 'border-yellow-300 text-yellow-600 bg-yellow-50' },
      approved: { label: '已发布', variant: 'outline' as const, className: 'border-green-300 text-green-600 bg-green-50' },
      rejected: { label: '已驳回', variant: 'outline' as const, className: 'border-red-300 text-red-600 bg-red-50' },
    };
    const config = statusConfig[status];
    return <Badge variant={config.variant} className={config.className}>{config.label}</Badge>;
  };

  // 统计数据
  const stats = {
    total: docs.length,
    approved: docs.filter(d => d.status === 'approved').length,
    pending: docs.filter(d => d.status === 'pending').length,
    draft: docs.filter(d => d.status === 'draft').length,
    totalViews: docs.reduce((sum, d) => sum + d.views, 0),
  };

  return (
    <div className="space-y-6">
      {/* 概览统计 */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">知识总数</CardTitle>
            <BookOpen className="w-5 h-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-blue-600">{stats.total}</div>
            <p className="text-gray-500 text-xs mt-1">累计创建</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">已发布</CardTitle>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-600">{stats.approved}</div>
            <p className="text-gray-500 text-xs mt-1">审核通过</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">待审核</CardTitle>
            <Clock className="w-5 h-5 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-yellow-600">{stats.pending}</div>
            <p className="text-gray-500 text-xs mt-1">等待审核</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">草稿</CardTitle>
            <FileText className="w-5 h-5 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-gray-600">{stats.draft}</div>
            <p className="text-gray-500 text-xs mt-1">未提交</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">总浏览</CardTitle>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-purple-600">{stats.totalViews.toLocaleString()}</div>
            <p className="text-gray-500 text-xs mt-1">累计浏览</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="documents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="documents">知识文档</TabsTrigger>
          <TabsTrigger value="categories">分类管理</TabsTrigger>
          <TabsTrigger value="review">审核中心</TabsTrigger>
        </TabsList>

        {/* 知识文档列表 */}
        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>知识文档库</CardTitle>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      创建文档
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>创建知识文档</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>文档标题 *</Label>
                        <Input
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          placeholder="输入文档标题"
                        />
                      </div>
                      <div>
                        <Label>分类 *</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="选择分类" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>标签</Label>
                        <Input
                          value={formData.tags}
                          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                          placeholder="多个标签用逗号分隔"
                        />
                      </div>
                      <div>
                        <Label>内容 *</Label>
                        <Textarea
                          value={formData.content}
                          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                          placeholder="输入文档内容"
                          rows={10}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>取消</Button>
                      <Button onClick={handleCreateDoc}>创建</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {/* 搜索和筛选 */}
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="搜索文档标题、内容或标签..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="选择分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部分类</SelectItem>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="pending">待审核</SelectItem>
                    <SelectItem value="approved">已发布</SelectItem>
                    <SelectItem value="rejected">已驳回</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 文档列表 */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>标题</TableHead>
                      <TableHead>分类</TableHead>
                      <TableHead>标签</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>作者</TableHead>
                      <TableHead>浏览/点赞</TableHead>
                      <TableHead>更新时间</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDocs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-gray-500">
                          暂无文档
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDocs.map(doc => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <button
                              onClick={() => openViewDialog(doc)}
                              className="hover:text-blue-600 hover:underline text-left"
                            >
                              {doc.title}
                            </button>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{doc.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {doc.tags.slice(0, 2).map((tag, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {doc.tags.length > 2 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{doc.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(doc.status)}</TableCell>
                          <TableCell className="text-gray-600">{doc.author}</TableCell>
                          <TableCell className="text-gray-600">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" /> {doc.views}
                              </span>
                              <span className="flex items-center gap-1">
                                <Star className="w-3 h-3" /> {doc.likes}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-600 text-xs">{doc.updatedAt}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openViewDialog(doc)}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  查看
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openEditDialog(doc)}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  编辑
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDuplicateDoc(doc)}>
                                  <Copy className="w-4 h-4 mr-2" />
                                  复制
                                </DropdownMenuItem>
                                {doc.status === 'draft' && (
                                  <DropdownMenuItem onClick={() => handleSubmitForReview(doc.id)}>
                                    <Upload className="w-4 h-4 mr-2" />
                                    提交审核
                                  </DropdownMenuItem>
                                )}
                                {doc.status === 'pending' && (
                                  <DropdownMenuItem onClick={() => openReviewDialog(doc)}>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    审核
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteDoc(doc.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  删除
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 分类管理 */}
        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>知识分类</CardTitle>
                <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      新建分类
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>创建知识分类</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>分类名称 *</Label>
                        <Input
                          value={categoryFormData.name}
                          onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                          placeholder="输入分类名称"
                        />
                      </div>
                      <div>
                        <Label>分类描述</Label>
                        <Textarea
                          value={categoryFormData.description}
                          onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                          placeholder="输入分类描述"
                          rows={3}
                        />
                      </div>
                      <div>
                        <Label>颜色标识</Label>
                        <Select 
                          value={categoryFormData.color} 
                          onValueChange={(value) => setCategoryFormData({ ...categoryFormData, color: value })}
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
                            <SelectItem value="indigo">靛蓝</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>取消</Button>
                      <Button onClick={handleCreateCategory}>创建</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(category => (
                  <Card key={category.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full bg-${category.color}-500`}></div>
                          <CardTitle className="text-gray-900">{category.name}</CardTitle>
                        </div>
                        <Badge variant="secondary">{category.count}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm">{category.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 审核中心 */}
        <TabsContent value="review" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>待审核文档</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {docs.filter(d => d.status === 'pending').length === 0 ? (
                  <Alert>
                    <AlertDescription>暂无待审核文档</AlertDescription>
                  </Alert>
                ) : (
                  docs.filter(d => d.status === 'pending').map(doc => (
                    <Card key={doc.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-gray-900">{doc.title}</CardTitle>
                            <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                              <Badge variant="outline">{doc.category}</Badge>
                              <span>作者: {doc.author}</span>
                              <span>提交时间: {doc.updatedAt}</span>
                            </div>
                          </div>
                          <Button onClick={() => openReviewDialog(doc)}>
                            审核
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 line-clamp-2">{doc.content}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {doc.tags.map((tag, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 编辑文档对话框 */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>编辑文档</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>文档标题 *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="输入文档标题"
              />
            </div>
            <div>
              <Label>分类 *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="选择分类" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>标签</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="多个标签用逗号分隔"
              />
            </div>
            <div>
              <Label>内容 *</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="输入文档内容"
                rows={10}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>取消</Button>
            <Button onClick={handleEditDoc}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看文档对话框 */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedDoc?.title}</DialogTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline">{selectedDoc?.category}</Badge>
              {selectedDoc && getStatusBadge(selectedDoc.status)}
              <span className="text-sm text-gray-600">作者: {selectedDoc?.author}</span>
            </div>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4">
              <div>
                <h3 className="text-gray-900 mb-2">标签</h3>
                <div className="flex flex-wrap gap-1">
                  {selectedDoc?.tags.map((tag, idx) => (
                    <Badge key={idx} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-gray-900 mb-2">内容</h3>
                <p className="text-gray-600 whitespace-pre-wrap">{selectedDoc?.content}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-500">创建时间</p>
                  <p className="text-gray-900">{selectedDoc?.createdAt}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">更新时间</p>
                  <p className="text-gray-900">{selectedDoc?.updatedAt}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">浏览量</p>
                  <p className="text-gray-900">{selectedDoc?.views}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">点赞数</p>
                  <p className="text-gray-900">{selectedDoc?.likes}</p>
                </div>
              </div>
              {selectedDoc?.reviewer && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">审核人员</p>
                  <p className="text-gray-900">{selectedDoc.reviewer}</p>
                  {selectedDoc.reviewComment && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">审核意见</p>
                      <p className="text-gray-900">{selectedDoc.reviewComment}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 审核对话框 */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>审核文档</DialogTitle>
            <DialogDescription>{selectedDoc?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>审核意见</Label>
              <Textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="输入审核意见（可选）"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>取消</Button>
            <Button variant="destructive" onClick={() => handleReviewDoc(false)}>
              <XCircle className="w-4 h-4 mr-2" />
              驳回
            </Button>
            <Button onClick={() => handleReviewDoc(true)}>
              <CheckCircle className="w-4 h-4 mr-2" />
              通过
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
