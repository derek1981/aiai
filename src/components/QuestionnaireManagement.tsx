import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Edit, Trash2, Copy, Eye, Settings } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface Questionnaire {
  id: number;
  title: string;
  type: string;
  disease: string;
  questions: number;
  status: 'published' | 'draft';
  sendLogic: string;
}

interface Question {
  id: number;
  content: string;
  type: string;
  required: boolean;
  options?: string[];
}

const initialQuestionnaires: Questionnaire[] = [
  { 
    id: 1, 
    title: '高血压基线问卷', 
    type: 'baseline',
    disease: '高血压',
    questions: 15,
    status: 'published',
    sendLogic: '入组时必填'
  },
  { 
    id: 2, 
    title: '糖尿病随访问卷', 
    type: 'followup',
    disease: '糖尿病',
    questions: 12,
    status: 'published',
    sendLogic: '每月1次'
  },
  { 
    id: 3, 
    title: 'HIV研究基线问卷', 
    type: 'baseline',
    disease: 'HIV研究',
    questions: 20,
    status: 'draft',
    sendLogic: '入组时必填'
  },
];

export default function QuestionnaireManagement() {
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>(initialQuestionnaires);
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<Questionnaire | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [questionsList, setQuestionsList] = useState<Question[]>([
    { id: 1, content: '', type: 'single', required: false, options: ['', ''] },
  ]);

  // 新建/编辑问卷表单
  const [questionnaireForm, setQuestionnaireForm] = useState({
    title: '',
    type: 'baseline'
  });

  // 添加问题
  const handleAddQuestion = () => {
    const newQuestion: Question = {
      id: questionsList.length + 1,
      content: '',
      type: 'single',
      required: false,
      options: ['', '']
    };
    setQuestionsList([...questionsList, newQuestion]);
    toast.success('已添加新问题');
  };

  // 添加选项
  const handleAddOption = (questionId: number) => {
    const newList = questionsList.map(q => {
      if (q.id === questionId) {
        const newOptions = [...(q.options || []), ''];
        return { ...q, options: newOptions };
      }
      return q;
    });
    setQuestionsList(newList);
  };

  // 删除选项
  const handleDeleteOption = (questionId: number, optionIndex: number) => {
    const newList = questionsList.map(q => {
      if (q.id === questionId) {
        const newOptions = q.options?.filter((_, index) => index !== optionIndex) || [];
        // 至少保留2个选项
        if (newOptions.length < 2) {
          toast.error('至少需要保留2个选项');
          return q;
        }
        return { ...q, options: newOptions };
      }
      return q;
    });
    setQuestionsList(newList);
  };

  // 更新选项内容
  const handleUpdateOption = (questionId: number, optionIndex: number, value: string) => {
    const newList = questionsList.map(q => {
      if (q.id === questionId) {
        const newOptions = [...(q.options || [])];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    });
    setQuestionsList(newList);
  };

  // 删除问题
  const handleDeleteQuestion = (id: number) => {
    setQuestionsList(questionsList.filter(q => q.id !== id));
    toast.success('问题已删除');
  };

  // 保存草稿
  const handleSaveDraft = () => {
    if (!questionnaireForm.title) {
      toast.error('请输入问卷标题');
      return;
    }
    const newQuestionnaire: Questionnaire = {
      id: questionnaires.length + 1,
      title: questionnaireForm.title,
      type: questionnaireForm.type,
      disease: '未指定',
      questions: questionsList.length,
      status: 'draft',
      sendLogic: '未配置'
    };
    setQuestionnaires([...questionnaires, newQuestionnaire]);
    toast.success('问卷已保存为草稿');
    setIsEditorOpen(false);
    resetForm();
  };

  // 发布问卷
  const handlePublish = () => {
    if (!questionnaireForm.title) {
      toast.error('请填写问卷标题');
      return;
    }
    if (questionsList.some(q => !q.content)) {
      toast.error('请完善所有问题内容');
      return;
    }
    const newQuestionnaire: Questionnaire = {
      id: questionnaires.length + 1,
      title: questionnaireForm.title,
      type: questionnaireForm.type,
      disease: '未指定',
      questions: questionsList.length,
      status: 'published',
      sendLogic: '未配置'
    };
    setQuestionnaires([...questionnaires, newQuestionnaire]);
    toast.success('问卷已成功发布');
    setIsEditorOpen(false);
    resetForm();
  };

  // 复制问卷
  const handleCopy = (questionnaire: Questionnaire) => {
    const newQuestionnaire: Questionnaire = {
      ...questionnaire,
      id: questionnaires.length + 1,
      title: `${questionnaire.title}（副本）`,
      status: 'draft'
    };
    setQuestionnaires([...questionnaires, newQuestionnaire]);
    toast.success('问卷已复制');
  };

  // 预览问卷
  const handlePreview = (questionnaire: Questionnaire) => {
    setSelectedQuestionnaire(questionnaire);
    setIsPreviewOpen(true);
  };

  // 编辑问卷
  const handleEdit = (questionnaire: Questionnaire) => {
    setSelectedQuestionnaire(questionnaire);
    setQuestionnaireForm({
      title: questionnaire.title,
      type: questionnaire.type
    });
    setIsEditorOpen(true);
  };

  // 配置问卷
  const handleSettings = (questionnaire: Questionnaire) => {
    toast.info(`配置问卷：${questionnaire.title}`);
  };

  // 重置表单
  const resetForm = () => {
    setQuestionnaireForm({
      title: '',
      type: 'baseline'
    });
    setQuestionsList([{ id: 1, content: '', type: 'single', required: false, options: ['', ''] }]);
    setSelectedQuestionnaire(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>问卷系统管理</CardTitle>
            <Dialog open={isEditorOpen} onOpenChange={(open) => {
              setIsEditorOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2" onClick={() => resetForm()}>
                  <Plus className="w-4 h-4" />
                  创建新问卷
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>问卷编辑器</DialogTitle>
                  <DialogDescription>创建和配置随访问卷</DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                  {/* 基本信息 */}
                  <div className="space-y-4">
                    <h3 className="text-gray-900">基本信息</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>问卷标题</Label>
                        <Input 
                          placeholder="请输入问卷标题" 
                          value={questionnaireForm.title}
                          onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, title: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>问卷类型</Label>
                        <Select value={questionnaireForm.type} onValueChange={(value) => setQuestionnaireForm({ ...questionnaireForm, type: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="选择类型" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="baseline">基线问卷</SelectItem>
                            <SelectItem value="followup">随访问卷</SelectItem>
                            <SelectItem value="satisfaction">满意度调查</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* 问题列表 */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-gray-900">问题配置</h3>
                      <Button size="sm" variant="outline" onClick={handleAddQuestion}>
                        <Plus className="w-4 h-4 mr-2" />
                        添加问题
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {questionsList.map((question, index) => (
                        <div key={question.id} className="p-4 border rounded-lg space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>问题 {index + 1}</Label>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDeleteQuestion(question.id)}
                              disabled={questionsList.length === 1}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                          <Input 
                            placeholder="请输入问题内容" 
                            value={question.content}
                            onChange={(e) => {
                              const newList = questionsList.map(q => 
                                q.id === question.id ? { ...q, content: e.target.value } : q
                              );
                              setQuestionsList(newList);
                            }}
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <Select 
                              value={question.type} 
                              onValueChange={(value) => {
                                const newList = questionsList.map(q => 
                                  q.id === question.id ? { ...q, type: value } : q
                                );
                                setQuestionsList(newList);
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="问题类型" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="single">单选</SelectItem>
                                <SelectItem value="multiple">多选</SelectItem>
                                <SelectItem value="text">文本</SelectItem>
                                <SelectItem value="number">数字</SelectItem>
                              </SelectContent>
                            </Select>
                            <div className="flex items-center gap-2">
                              <input 
                                type="checkbox" 
                                id={`required-${question.id}`} 
                                checked={question.required}
                                onChange={(e) => {
                                  const newList = questionsList.map(q => 
                                    q.id === question.id ? { ...q, required: e.target.checked } : q
                                  );
                                  setQuestionsList(newList);
                                }}
                              />
                              <label htmlFor={`required-${question.id}`} className="text-sm text-gray-700">
                                必填项
                              </label>
                            </div>
                          </div>
                          {(question.type === 'single' || question.type === 'multiple') && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm">选项配置</Label>
                                <Button 
                                  type="button"
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleAddOption(question.id)}
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  添加选项
                                </Button>
                              </div>
                              <div className="space-y-2">
                                {(question.options || []).map((option, optionIndex) => (
                                  <div key={optionIndex} className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600 w-8">
                                      {String.fromCharCode(65 + optionIndex)}.
                                    </span>
                                    <Input 
                                      placeholder={`选项 ${String.fromCharCode(65 + optionIndex)}`}
                                      value={option}
                                      onChange={(e) => handleUpdateOption(question.id, optionIndex, e.target.value)}
                                    />
                                    <Button 
                                      type="button"
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => handleDeleteOption(question.id, optionIndex)}
                                      disabled={(question.options?.length || 0) <= 2}
                                    >
                                      <Trash2 className="w-4 h-4 text-red-600" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsEditorOpen(false)}>
                      取消
                    </Button>
                    <Button variant="outline" onClick={handleSaveDraft}>保存为草稿</Button>
                    <Button onClick={handlePublish}>发布问卷</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {questionnaires.map((questionnaire) => (
              <div
                key={questionnaire.id}
                className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-gray-900">{questionnaire.title}</h3>
                      <Badge variant="outline">{questionnaire.disease}</Badge>
                      {questionnaire.status === 'published' ? (
                        <Badge className="bg-green-100 text-green-800">已发布</Badge>
                      ) : (
                        <Badge variant="outline">草稿</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <span>问题数：{questionnaire.questions}</span>
                      <span>发送逻辑：{questionnaire.sendLogic}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handlePreview(questionnaire)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleCopy(questionnaire)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEdit(questionnaire)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleSettings(questionnaire)}>
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 问卷预览对话框 */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>问卷预览</DialogTitle>
            <DialogDescription>{selectedQuestionnaire?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="text-gray-900 mb-2">基本信息</h4>
              <p className="text-sm text-gray-600">病种：{selectedQuestionnaire?.disease}</p>
              <p className="text-sm text-gray-600">问题数：{selectedQuestionnaire?.questions}</p>
              <p className="text-sm text-gray-600">发送逻辑：{selectedQuestionnaire?.sendLogic}</p>
            </div>
            <div className="space-y-3">
              <h4 className="text-gray-900">示例问题</h4>
              <div className="p-3 border rounded">
                <p className="text-gray-900 mb-2">1. 您最近的血压控制情况如何？</p>
                <div className="space-y-1 pl-4">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="q1" />
                    <span className="text-gray-700">很好</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="q1" />
                    <span className="text-gray-700">一般</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="q1" />
                    <span className="text-gray-700">较差</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setIsPreviewOpen(false)}>关闭</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 问卷统计 */}
      <div className="grid grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>已创建问卷</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-blue-600">{questionnaires.length}</div>
            <p className="text-gray-500 text-sm mt-1">总计</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>已发布问卷</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-green-600">
              {questionnaires.filter(q => q.status === 'published').length}
            </div>
            <p className="text-gray-500 text-sm mt-1">正在使用</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>草稿问卷</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-orange-600">
              {questionnaires.filter(q => q.status === 'draft').length}
            </div>
            <p className="text-gray-500 text-sm mt-1">待完善</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
