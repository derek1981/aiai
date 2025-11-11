import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Search, AlertCircle, CheckCircle, Clock, Package, 
  FileSignature, Send, Upload, Eye, TrendingUp, Edit,
  Phone, MessageSquare, Download, FileText, X, Plus,
  Calendar, MapPin, Truck, Mail, Users, FolderPlus,
  ArrowLeft, Trash2, Copy, FilePlus, ClipboardList,
  BookOpen, Folders
} from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { toast } from 'sonner@2.0.3';

// 研究接口
interface Study {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'archived';
  createdAt: string;
  createdBy: string;
  groupCount: number;
}

// 状态标签枚举
type SubjectStatus = 
  | 'enrolled-pending-consent'
  | 'enrolled-pending-questionnaire'
  | 'kit-to-ship'
  | 'kit-shipped'
  | 'result-uploaded'
  | 'needs-contact'
  | 'high-risk-urgent'
  | 'result-reviewed';

// 结果判定类型
type TestResult = 'positive' | 'negative' | 'invalid' | 'retest';

// 问卷接口
interface Questionnaire {
  id: string;
  title: string;
  type: 'baseline' | 'followup';
  description: string;
  questions: Question[];
  createdAt: string;
}

// 问卷发放逻辑接口
interface QuestionnaireDistribution {
  questionnaireId: string;
  questionnaire: Questionnaire;
  // 发放类型：入组必填 | 定时推送
  distributionType: 'onEnroll' | 'scheduled';
  // 入组必填（仅基线问卷）
  requiredOnEnroll?: boolean;
  // 定时推送间隔（仅随访问卷）
  scheduleInterval?: number;
  scheduleUnit?: 'day' | 'month';
  // 首次推送时间（相对入组时间）
  firstPushAfter?: number;
  firstPushUnit?: 'day' | 'month';
}

interface Question {
  id: string;
  type: 'single' | 'multiple' | 'text' | 'scale';
  title: string;
  options?: string[];
  required: boolean;
}

// 分组接口
interface HIVGroup {
  id: number;
  studyId: number; // 关联的研究ID
  studyName?: string; // 研究名称（便于显示）
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  targetCount: number;
  currentCount: number;
  status: 'active' | 'completed' | 'archived';
  
  // 知情同意书
  consentForm: {
    title: string;
    content: string;
    version: string;
    uploadedFile?: {
      name: string;
      url: string;
      uploadDate: string;
    };
  };
  
  // 问卷配置（旧版，保留用于兼容）
  questionnaires: Questionnaire[];
  
  // 问卷发放逻辑（新版）
  questionnaireDistributions?: QuestionnaireDistribution[];
  
  // 统计信息
  stats: {
    totalSubjects: number;
    consentSigned: number;
    questionnaireCompleted: number;
    kitShipped: number;
    resultUploaded: number;
  };
}

// 研究对象接口
interface HIVSubject {
  id: number;
  groupId: number;
  subjectNumber: string;
  name: string;
  phone: string;
  status: SubjectStatus;
  enrollmentDate: string;
  
  consentSigned: boolean;
  consentSignedTime?: string;
  consentIP?: string;
  consentHash?: string;
  
  baselineQuestionnaire: boolean;
  baselineQuestionnaireTime?: string;
  followupQuestionnaires?: {
    id: string;
    type: string;
    sentDate: string;
    completedDate?: string;
    status: 'pending' | 'completed';
  }[];
  
  kitRequested: boolean;
  kitRequestedDate?: string;
  shippingAddress?: string;
  kitShipped: boolean;
  kitShippedDate?: string;
  trackingNumber?: string;
  
  resultUploaded: boolean;
  resultUploadedDate?: string;
  testResult?: TestResult;
  resultNote?: string;
  resultReviewedBy?: string;
  resultReviewedDate?: string;
  
  contactHistory?: {
    id: string;
    date: string;
    type: 'phone' | 'message' | 'system';
    content: string;
    operator: string;
  }[];
  
  urgent?: boolean;
  daysSinceShip?: number;
}

// 初始研究数据
const initialStudies: Study[] = [
  {
    id: 1,
    name: 'HIV预防研究',
    description: '针对高风险人群的HIV预防干预研究',
    status: 'active',
    createdAt: '2024-01-15',
    createdBy: '系统管理员',
    groupCount: 2,
  },
  {
    id: 2,
    name: '慢性病管理研究',
    description: '糖尿病和高血压患者的综合管理研究',
    status: 'active',
    createdAt: '2024-02-01',
    createdBy: '系统管理员',
    groupCount: 0,
  },
];

// 初始分组数据
const initialGroups: HIVGroup[] = [
  {
    id: 1,
    studyId: 1,
    studyName: 'HIV预防研究',
    name: 'HIV预防研究第一期',
    description: '针对高危人群的HIV预防干预研究',
    startDate: '2024-09-01',
    targetCount: 100,
    currentCount: 45,
    status: 'active',
    consentForm: {
      title: 'HIV阴性人群随访研究知情同意书',
      content: `尊敬的研究参与者：

感谢您参与本研究。在决定是否参加之前，请仔细阅读以下内容：

一、研究目的
本研究旨在了解HIV阴性人群的健康状况变化，为相关��防措施提供科学依据。

二、研究流程
1. 签署电子知情同意书
2. 填写基线问卷
3. 接收并使用自检试剂
4. 上传自检结果
5. 定期填写随访问卷

三、权利与义务
您有权在任何时候退出本研究，这不会影响您的正常医疗服务。我们将严格保护您的个人隐私。

四、隐私保护
您的所有数据将被匿名化处理，仅用于科学研究目的。`,
      version: 'v1.0',
      uploadedFile: {
        name: 'HIV研究知情同意书v1.0.pdf',
        url: '#',
        uploadDate: '2024-09-01'
      }
    },
    questionnaires: [
      {
        id: 'q1',
        title: 'HIV研究基线问卷',
        type: 'baseline',
        description: '入组时必填的基线问卷',
        questions: [
          {
            id: 'q1-1',
            type: 'single',
            title: '您的性别',
            options: ['男', '女', '其他'],
            required: true
          },
          {
            id: 'q1-2',
            type: 'text',
            title: '您的年龄',
            required: true
          }
        ],
        createdAt: '2024-09-01'
      },
      {
        id: 'q2',
        title: '30天随访问卷',
        type: 'followup',
        description: '入组后30天的随访问卷',
        questions: [
          {
            id: 'q2-1',
            type: 'single',
            title: '最近是否有不适症状',
            options: ['是', '否'],
            required: true
          }
        ],
        createdAt: '2024-09-01'
      }
    ],
    questionnaireDistributions: [
      {
        questionnaireId: 'q1',
        questionnaire: {
          id: 'q1',
          title: 'HIV研究基线问卷',
          type: 'baseline',
          description: '入组时必填的基线问卷',
          questions: [],
          createdAt: '2024-09-01'
        },
        distributionType: 'onEnroll',
        requiredOnEnroll: true
      },
      {
        questionnaireId: 'q2',
        questionnaire: {
          id: 'q2',
          title: '30天随访问卷',
          type: 'followup',
          description: '入组后30天的随访问卷',
          questions: [],
          createdAt: '2024-09-01'
        },
        distributionType: 'scheduled',
        firstPushAfter: 30,
        firstPushUnit: 'day',
        scheduleInterval: 30,
        scheduleUnit: 'day'
      }
    ],
    stats: {
      totalSubjects: 45,
      consentSigned: 42,
      questionnaireCompleted: 38,
      kitShipped: 35,
      resultUploaded: 30
    }
  },
  {
    id: 2,
    studyId: 1,
    studyName: 'HIV预防研究',
    name: 'HIV预防研究第二期',
    description: '扩大样本量的二期研究',
    startDate: '2024-10-15',
    targetCount: 200,
    currentCount: 15,
    status: 'active',
    consentForm: {
      title: 'HIV阴性人群随访研究知情同意书（第二期）',
      content: '（知情同意书内容）',
      version: 'v2.0'
    },
    questionnaires: [
      {
        id: 'q3',
        title: 'HIV研究基线问卷v2',
        type: 'baseline',
        description: '第二期基线问卷',
        questions: [],
        createdAt: '2024-10-15'
      }
    ],
    questionnaireDistributions: [
      {
        questionnaireId: 'q3',
        questionnaire: {
          id: 'q3',
          title: 'HIV研究基线问卷v2',
          type: 'baseline',
          description: '第二期基线问卷',
          questions: [],
          createdAt: '2024-10-15'
        },
        distributionType: 'onEnroll',
        requiredOnEnroll: true
      }
    ],
    stats: {
      totalSubjects: 15,
      consentSigned: 15,
      questionnaireCompleted: 12,
      kitShipped: 10,
      resultUploaded: 5
    }
  }
];

// 初始研究对象数据
const initialSubjects: HIVSubject[] = [
  { 
    id: 1,
    groupId: 1,
    subjectNumber: 'HIV2024001',
    name: '张某某', 
    phone: '138****1234',
    status: 'enrolled-pending-consent',
    enrollmentDate: '2024-11-01',
    consentSigned: false,
    baselineQuestionnaire: false,
    kitRequested: false,
    kitShipped: false,
    resultUploaded: false,
    contactHistory: [
      {
        id: '1',
        date: '2024-11-01 10:30',
        type: 'system',
        content: '研究对象成功入组',
        operator: '系统'
      }
    ]
  },
  { 
    id: 2,
    groupId: 1,
    subjectNumber: 'HIV2024002',
    name: '李某某', 
    phone: '139****5678',
    status: 'enrolled-pending-questionnaire',
    enrollmentDate: '2024-10-28',
    consentSigned: true,
    consentSignedTime: '2024-10-28 14:20:15',
    consentIP: '192.168.1.100',
    consentHash: 'SHA256:a3b5c9d2e1f4g5h6i7j8k9l0m1n2o3p4',
    baselineQuestionnaire: false,
    kitRequested: false,
    kitShipped: false,
    resultUploaded: false,
    contactHistory: []
  },
  { 
    id: 3,
    groupId: 2,
    subjectNumber: 'HIV2024003',
    name: '王某某', 
    phone: '136****9012',
    status: 'kit-to-ship',
    enrollmentDate: '2024-10-25',
    consentSigned: true,
    consentSignedTime: '2024-10-25 09:15:30',
    consentIP: '192.168.1.101',
    consentHash: 'SHA256:b4c6d0e2f5g7h8i9j0k1l2m3n4o5p6q7',
    baselineQuestionnaire: true,
    baselineQuestionnaireTime: '2024-10-25 10:30:00',
    kitRequested: true,
    kitRequestedDate: '2024-10-26',
    shippingAddress: '北京市朝阳区建国路88号SOHO现代城A座1201室',
    kitShipped: false,
    resultUploaded: false,
    followupQuestionnaires: [],
    contactHistory: []
  }
];

// 状态配置
const statusConfig: Record<SubjectStatus, { label: string; color: string; icon: any }> = {
  'enrolled-pending-consent': { 
    label: '待签同意书', 
    color: 'bg-yellow-100 text-yellow-800', 
    icon: FileSignature 
  },
  'enrolled-pending-questionnaire': { 
    label: '已入组未填问卷', 
    color: 'bg-orange-100 text-orange-800', 
    icon: Clock 
  },
  'kit-to-ship': { 
    label: '待寄送试剂', 
    color: 'bg-blue-100 text-blue-800', 
    icon: Package 
  },
  'kit-shipped': { 
    label: '已寄送试剂', 
    color: 'bg-cyan-100 text-cyan-800', 
    icon: Truck 
  },
  'result-uploaded': { 
    label: '已上传自检结果', 
    color: 'bg-green-100 text-green-800', 
    icon: Upload 
  },
  'needs-contact': { 
    label: '需主动联系', 
    color: 'bg-purple-100 text-purple-800', 
    icon: Phone 
  },
  'high-risk-urgent': { 
    label: '高危-需紧急联系', 
    color: 'bg-red-100 text-red-800', 
    icon: AlertCircle 
  },
  'result-reviewed': { 
    label: '结果已审核', 
    color: 'bg-gray-100 text-gray-800', 
    icon: CheckCircle 
  }
};

// 结果判定配置
const resultConfig: Record<TestResult, { label: string; color: string }> = {
  'positive': { label: '阳性', color: 'bg-red-600 text-white' },
  'negative': { label: '阴性', color: 'bg-green-600 text-white' },
  'invalid': { label: '无效', color: 'bg-gray-600 text-white' },
  'retest': { label: '需重测', color: 'bg-orange-600 text-white' }
};

export default function HIVManagement() {
  const [viewMode, setViewMode] = useState<'studies' | 'groups' | 'subjects'>('studies');
  const [selectedStudyId, setSelectedStudyId] = useState<number | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  
  const [studies, setStudies] = useState<Study[]>(initialStudies);
  const [groups, setGroups] = useState<HIVGroup[]>(initialGroups);
  const [subjects, setSubjects] = useState<HIVSubject[]>(initialSubjects);
  const [selectedSubject, setSelectedSubject] = useState<HIVSubject | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // 对话框状态
  const [isCreateStudyOpen, setIsCreateStudyOpen] = useState(false);
  const [isEditStudyOpen, setIsEditStudyOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false);
  const [isConsentViewOpen, setIsConsentViewOpen] = useState(false);
  const [isCreateQuestionnaireOpen, setIsCreateQuestionnaireOpen] = useState(false);
  const [isShippingDialogOpen, setIsShippingDialogOpen] = useState(false);
  const [isResultReviewOpen, setIsResultReviewOpen] = useState(false);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isSubjectDetailOpen, setIsSubjectDetailOpen] = useState(false);
  
  // 可用问卷列表（从问卷管理获取）
  const [availableQuestionnaires, setAvailableQuestionnaires] = useState<Questionnaire[]>([
    {
      id: 'q1',
      title: 'HIV研究基线问卷',
      type: 'baseline',
      description: '入组时必填的基线问卷',
      questions: [],
      createdAt: '2024-09-01'
    },
    {
      id: 'q2',
      title: '30天随访问卷',
      type: 'followup',
      description: '入组后30天的随访问卷',
      questions: [],
      createdAt: '2024-09-01'
    },
    {
      id: 'q3',
      title: '90天随访问卷',
      type: 'followup',
      description: '入组后90天的随访问卷',
      questions: [],
      createdAt: '2024-09-05'
    },
    {
      id: 'q4',
      title: '健康状况评估问卷',
      type: 'baseline',
      description: '评估参与者的整体健康状况',
      questions: [],
      createdAt: '2024-10-01'
    }
  ]);
  
  // 已选择的问卷ID
  const [selectedQuestionnaireIds, setSelectedQuestionnaireIds] = useState<string[]>([]);
  
  // 问卷发放逻辑配置
  const [distributionConfigs, setDistributionConfigs] = useState<Map<string, QuestionnaireDistribution>>(new Map());
  
  // 是否显示发放逻辑配置对话框
  const [isDistributionConfigOpen, setIsDistributionConfigOpen] = useState(false);
  
  // 表单数据
  const [studyForm, setStudyForm] = useState({
    name: '',
    description: ''
  });
  
  const [groupForm, setGroupForm] = useState({
    studyId: 0,
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    targetCount: 100,
    consentTitle: '',
    consentContent: '',
    consentVersion: 'v1.0',
    uploadedFileName: '',
    uploadedFileUrl: ''
  });
  
  const [questionnaireForm, setQuestionnaireForm] = useState({
    title: '',
    type: 'baseline' as 'baseline' | 'followup',
    description: '',
    questions: [] as Question[]
  });
  
  const [newQuestion, setNewQuestion] = useState({
    type: 'single' as 'single' | 'multiple' | 'text' | 'scale',
    title: '',
    options: [''],
    required: true
  });
  
  const [enrollForm, setEnrollForm] = useState({ 
    subjectNumber: '', 
    name: '', 
    phone: '' 
  });
  
  const [shippingForm, setShippingForm] = useState({
    trackingNumber: '',
    shippingDate: '',
    courier: 'SF'
  });
  
  const [reviewForm, setReviewForm] = useState({
    result: '' as TestResult | '',
    note: ''
  });
  
  const [contactForm, setContactForm] = useState({
    type: 'phone' as 'phone' | 'message',
    content: ''
  });

  // 获取当前研究和分组
  const currentStudy = studies.find(s => s.id === selectedStudyId);
  const currentGroup = groups.find(g => g.id === selectedGroupId);
  
  // 筛选研究对象
  const filteredSubjects = subjects.filter(s => {
    if (s.groupId !== selectedGroupId) return false;
    
    const matchesSearch = 
      s.subjectNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.name.includes(searchTerm) || 
      s.phone.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // 紧急待办列表
  const urgentSubjects = subjects.filter(s => 
    s.groupId === selectedGroupId && s.status === 'high-risk-urgent'
  );

  // 需要联系的对象
  const needsContactSubjects = subjects.filter(s => 
    s.groupId === selectedGroupId &&
    s.kitShipped && 
    !s.resultUploaded && 
    s.daysSinceShip && 
    s.daysSinceShip > 30
  );

  // 创建研究
  const handleCreateStudy = () => {
    if (!studyForm.name) {
      toast.error('请填写研究名称');
      return;
    }
    
    const newStudy: Study = {
      id: studies.length + 1,
      name: studyForm.name,
      description: studyForm.description,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
      createdBy: '当前用户',
      groupCount: 0,
    };
    
    setStudies([...studies, newStudy]);
    toast.success('研究创建成功');
    setIsCreateStudyOpen(false);
    setStudyForm({ name: '', description: '' });
  };

  // 编辑研究
  const handleEditStudy = () => {
    if (!currentStudy) return;
    
    if (!studyForm.name) {
      toast.error('请填写研究名称');
      return;
    }
    
    const updatedStudies = studies.map(s =>
      s.id === selectedStudyId
        ? { ...s, name: studyForm.name, description: studyForm.description }
        : s
    );
    
    setStudies(updatedStudies);
    toast.success('研究信息已更新');
    setIsEditStudyOpen(false);
  };

  // 删除研究
  const handleDeleteStudy = (studyId: number) => {
    const study = studies.find(s => s.id === studyId);
    if (study && study.groupCount > 0) {
      toast.error('该研究下还有分组，无法删除');
      return;
    }
    
    setStudies(studies.filter(s => s.id !== studyId));
    toast.success('研究已删除');
  };

  // 打开编辑研究对话框
  const openEditStudyDialog = (studyId: number) => {
    const study = studies.find(s => s.id === studyId);
    if (!study) return;
    
    setSelectedStudyId(studyId);
    setStudyForm({
      name: study.name,
      description: study.description
    });
    setIsEditStudyOpen(true);
  };

  // 查看研究的分组列表
  const handleViewStudyGroups = (studyId: number) => {
    setSelectedStudyId(studyId);
    setViewMode('groups');
  };

  // 返回研究列表
  const handleBackToStudies = () => {
    setViewMode('studies');
    setSelectedStudyId(null);
    setSelectedGroupId(null);
  };

  // 创建分组
  const handleCreateGroup = () => {
    if (!groupForm.name || !groupForm.startDate) {
      toast.error('请填写分组名称和开始时间');
      return;
    }
    
    if (!groupForm.consentTitle) {
      toast.error('请填写知情同意书标题');
      return;
    }
    
    if (!groupForm.uploadedFileName) {
      toast.error('请上传知情同意书文件');
      return;
    }
    
    const studyId = selectedStudyId || groupForm.studyId;
    if (!studyId) {
      toast.error('请选择研究');
      return;
    }
    
    const study = studies.find(s => s.id === studyId);
    
    const newGroup: HIVGroup = {
      id: groups.length + 1,
      studyId: studyId,
      studyName: study?.name,
      name: groupForm.name,
      description: groupForm.description,
      startDate: groupForm.startDate,
      endDate: groupForm.endDate,
      targetCount: groupForm.targetCount,
      currentCount: 0,
      status: 'active',
      consentForm: {
        title: groupForm.consentTitle,
        content: '（知情同意书内容请查看上传的PDF��件）', // 保留字段兼容性，实际内容在PDF中
        version: groupForm.consentVersion,
        uploadedFile: {
          name: groupForm.uploadedFileName,
          url: groupForm.uploadedFileUrl,
          uploadDate: new Date().toISOString().split('T')[0]
        }
      },
      questionnaires: [],
      questionnaireDistributions: [],
      stats: {
        totalSubjects: 0,
        consentSigned: 0,
        questionnaireCompleted: 0,
        kitShipped: 0,
        resultUploaded: 0
      }
    };
    
    setGroups([...groups, newGroup]);
    
    // 更新研究的分组计数
    const updatedStudies = studies.map(s =>
      s.id === studyId ? { ...s, groupCount: s.groupCount + 1 } : s
    );
    setStudies(updatedStudies);
    
    toast.success('研究分组创建成功');
    setIsCreateGroupOpen(false);
    setGroupForm({
      studyId: 0,
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      targetCount: 100,
      consentTitle: '',
      consentContent: '',
      consentVersion: 'v1.0',
      uploadedFileName: '',
      uploadedFileUrl: ''
    });
  };

  // 编辑分组
  const handleEditGroup = () => {
    if (!currentGroup) return;
    
    if (!groupForm.consentTitle) {
      toast.error('请填写知情同意书标题');
      return;
    }
    
    if (!groupForm.uploadedFileName) {
      toast.error('请上传知情同意书文件');
      return;
    }
    
    const updatedGroups = groups.map(g => 
      g.id === selectedGroupId 
        ? {
            ...g,
            name: groupForm.name,
            description: groupForm.description,
            startDate: groupForm.startDate,
            endDate: groupForm.endDate,
            targetCount: groupForm.targetCount,
            consentForm: {
              title: groupForm.consentTitle,
              content: '（知情同意书内容请查看上传的PDF文件）', // 保留字段兼容性
              version: groupForm.consentVersion,
              uploadedFile: {
                name: groupForm.uploadedFileName,
                url: groupForm.uploadedFileUrl,
                uploadDate: g.consentForm.uploadedFile?.uploadDate || new Date().toISOString().split('T')[0]
              }
            }
          }
        : g
    );
    
    setGroups(updatedGroups);
    toast.success('分组信息已更新');
    setIsEditGroupOpen(false);
  };

  // 打开编辑分组对话框
  const openEditGroupDialog = () => {
    if (!currentGroup) return;
    
    setGroupForm({
      name: currentGroup.name,
      description: currentGroup.description,
      startDate: currentGroup.startDate,
      endDate: currentGroup.endDate || '',
      targetCount: currentGroup.targetCount,
      consentTitle: currentGroup.consentForm.title,
      consentContent: currentGroup.consentForm.content,
      consentVersion: currentGroup.consentForm.version,
      uploadedFileName: currentGroup.consentForm.uploadedFile?.name || '',
      uploadedFileUrl: currentGroup.consentForm.uploadedFile?.url || ''
    });
    
    setIsEditGroupOpen(true);
  };

  // 创建问卷
  const handleCreateQuestionnaire = () => {
    if (!currentGroup) return;
    
    if (!questionnaireForm.title) {
      toast.error('请填写问卷标题');
      return;
    }
    
    const newQuestionnaire: Questionnaire = {
      id: `q${Date.now()}`,
      title: questionnaireForm.title,
      type: questionnaireForm.type,
      description: questionnaireForm.description,
      questions: questionnaireForm.questions,
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    const updatedGroups = groups.map(g =>
      g.id === selectedGroupId
        ? { ...g, questionnaires: [...g.questionnaires, newQuestionnaire] }
        : g
    );
    
    setGroups(updatedGroups);
    toast.success('问卷创建成功');
    setIsCreateQuestionnaireOpen(false);
    setQuestionnaireForm({
      title: '',
      type: 'baseline',
      description: '',
      questions: []
    });
  };

  // 添加问题到问卷
  const handleAddQuestion = () => {
    if (!newQuestion.title) {
      toast.error('请填写问题标题');
      return;
    }
    
    const question: Question = {
      id: `q${Date.now()}`,
      type: newQuestion.type,
      title: newQuestion.title,
      options: ['single', 'multiple'].includes(newQuestion.type) ? newQuestion.options.filter(o => o.trim()) : undefined,
      required: newQuestion.required
    };
    
    setQuestionnaireForm({
      ...questionnaireForm,
      questions: [...questionnaireForm.questions, question]
    });
    
    setNewQuestion({
      type: 'single',
      title: '',
      options: [''],
      required: true
    });
    
    toast.success('问题已添加');
  };

  // 删除问题
  const handleDeleteQuestion = (questionId: string) => {
    setQuestionnaireForm({
      ...questionnaireForm,
      questions: questionnaireForm.questions.filter(q => q.id !== questionId)
    });
    toast.success('问题已删除');
  };

  // 查看分组详情
  const handleViewGroup = (groupId: number) => {
    setSelectedGroupId(groupId);
    setViewMode('subjects');
  };

  // 返回分组列表
  const handleBackToGroups = () => {
    setViewMode('groups');
    setSelectedGroupId(null);
    setSelectedSubject(null);
  };

  // 新增入组
  const handleEnrollSubject = () => {
    if (!selectedGroupId) return;
    
    if (!enrollForm.subjectNumber || !enrollForm.name || !enrollForm.phone) {
      toast.error('请填写完整信息');
      return;
    }
    
    const newSubject: HIVSubject = {
      id: subjects.length + 1,
      groupId: selectedGroupId,
      subjectNumber: enrollForm.subjectNumber,
      name: enrollForm.name,
      phone: enrollForm.phone,
      status: 'enrolled-pending-consent',
      enrollmentDate: new Date().toISOString().split('T')[0],
      consentSigned: false,
      baselineQuestionnaire: false,
      kitRequested: false,
      kitShipped: false,
      resultUploaded: false,
      contactHistory: [
        {
          id: '1',
          date: new Date().toLocaleString('zh-CN'),
          type: 'system',
          content: '研究对象成功入组',
          operator: '系统'
        }
      ]
    };
    
    setSubjects([...subjects, newSubject]);
    
    // 更新分组统计
    const updatedGroups = groups.map(g =>
      g.id === selectedGroupId
        ? {
            ...g,
            currentCount: g.currentCount + 1,
            stats: { ...g.stats, totalSubjects: g.stats.totalSubjects + 1 }
          }
        : g
    );
    setGroups(updatedGroups);
    
    toast.success(`研究对象 ${enrollForm.subjectNumber} 已成功入组`);
    setIsEnrollDialogOpen(false);
    setEnrollForm({ subjectNumber: '', name: '', phone: '' });
  };

  // 模拟文件上传
  const handleFileUpload = () => {
    const fileName = `知情同意书_${Date.now()}.pdf`;
    setGroupForm({
      ...groupForm,
      uploadedFileName: fileName,
      uploadedFileUrl: `#upload/${fileName}`
    });
    toast.success('文件上传成功');
  };

  // 研究列表视图
  if (viewMode === 'studies') {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-gray-900">研究管理</h2>
            <p className="text-gray-600 text-sm mt-1">
              管理研究项目及其分组配置
            </p>
          </div>
          <Button onClick={() => setIsCreateStudyOpen(true)}>
            <BookOpen className="w-4 h-4 mr-2" />
            创建新研究
          </Button>
        </div>

        {/* 研究列表 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {studies.map((study) => (
            <Card key={study.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5" />
                        {study.name}
                      </CardTitle>
                      <Badge className={
                        study.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : study.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }>
                        {study.status === 'active' ? '进行中' : study.status === 'completed' ? '已完成' : '已归档'}
                      </Badge>
                    </div>
                    <CardDescription>{study.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* 基本信息 */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">创建时间：</span>
                      <span className="text-gray-900">{study.createdAt}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">创建人：</span>
                      <span className="text-gray-900">{study.createdBy}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-600">分组数量：</span>
                      <span className="text-gray-900 font-medium">{study.groupCount} 个</span>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2 pt-3 border-t">
                    <Button 
                      className="flex-1"
                      onClick={() => handleViewStudyGroups(study.id)}
                    >
                      <Folders className="w-4 h-4 mr-2" />
                      查看分组
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => openEditStudyDialog(study.id)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleDeleteStudy(study.id)}
                      disabled={study.groupCount > 0}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 创建研究对话框 */}
        <Dialog open={isCreateStudyOpen} onOpenChange={setIsCreateStudyOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>创建新研究</DialogTitle>
              <DialogDescription>创建一个新的研究项目，然后可以在研究下创建分组</DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>研究名称 *</Label>
                <Input
                  value={studyForm.name}
                  onChange={(e) => setStudyForm({ ...studyForm, name: e.target.value })}
                  placeholder="如：HIV预防研究"
                />
              </div>
              <div>
                <Label>研究描述</Label>
                <Textarea
                  value={studyForm.description}
                  onChange={(e) => setStudyForm({ ...studyForm, description: e.target.value })}
                  placeholder="描述研究的目的和内容"
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateStudyOpen(false)}>
                取消
              </Button>
              <Button onClick={handleCreateStudy}>
                创建研究
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑研究对话框 */}
        <Dialog open={isEditStudyOpen} onOpenChange={setIsEditStudyOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>编辑研究</DialogTitle>
              <DialogDescription>修改研究信息</DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>研究名称 *</Label>
                <Input
                  value={studyForm.name}
                  onChange={(e) => setStudyForm({ ...studyForm, name: e.target.value })}
                />
              </div>
              <div>
                <Label>研究描述</Label>
                <Textarea
                  value={studyForm.description}
                  onChange={(e) => setStudyForm({ ...studyForm, description: e.target.value })}
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditStudyOpen(false)}>
                取消
              </Button>
              <Button onClick={handleEditStudy}>
                保存修改
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // 分组列表视图
  if (viewMode === 'groups') {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={handleBackToStudies}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回研究列表
            </Button>
            <div>
              <h2 className="text-gray-900">{currentStudy?.name} - 分组管理</h2>
              <p className="text-gray-600 text-sm mt-1">
                {currentStudy?.description}
              </p>
            </div>
          </div>
          <Button onClick={() => setIsCreateGroupOpen(true)}>
            <FolderPlus className="w-4 h-4 mr-2" />
            创建新分组
          </Button>
        </div>

        {/* 分组列表 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {groups.filter(g => g.studyId === selectedStudyId).map((group) => (
            <Card key={group.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle>{group.name}</CardTitle>
                      <Badge className={
                        group.status === 'active' 
                          ? 'bg-green-100 text-green-800'
                          : group.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }>
                        {group.status === 'active' ? '进行中' : group.status === 'completed' ? '已完成' : '已归档'}
                      </Badge>
                    </div>
                    <CardDescription>{group.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* 基本信息 */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">开始时间：</span>
                      <span className="text-gray-900">{group.startDate}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">目标人数：</span>
                      <span className="text-gray-900">{group.targetCount}人</span>
                    </div>
                    <div>
                      <span className="text-gray-600">当前人数：</span>
                      <span className="text-gray-900">{group.currentCount}人</span>
                    </div>
                    <div>
                      <span className="text-gray-600">完成率：</span>
                      <span className="text-gray-900">
                        {Math.round((group.currentCount / group.targetCount) * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* 进度条 */}
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">入组进度</span>
                      <span className="text-gray-900">{group.currentCount} / {group.targetCount}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min((group.currentCount / group.targetCount) * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* 统计信息 */}
                  <div className="grid grid-cols-5 gap-2">
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="text-xs text-gray-600">总数</div>
                      <div className="text-lg text-gray-900">{group.stats.totalSubjects}</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded">
                      <div className="text-xs text-gray-600">已签署</div>
                      <div className="text-lg text-green-900">{group.stats.consentSigned}</div>
                    </div>
                    <div className="text-center p-2 bg-blue-50 rounded">
                      <div className="text-xs text-gray-600">已填卷</div>
                      <div className="text-lg text-blue-900">{group.stats.questionnaireCompleted}</div>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded">
                      <div className="text-xs text-gray-600">已寄送</div>
                      <div className="text-lg text-purple-900">{group.stats.kitShipped}</div>
                    </div>
                    <div className="text-center p-2 bg-orange-50 rounded">
                      <div className="text-xs text-gray-600">已上传</div>
                      <div className="text-lg text-orange-900">{group.stats.resultUploaded}</div>
                    </div>
                  </div>

                  {/* 配置信息 */}
                  <div className="pt-3 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <FileSignature className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-600">知情同意书：</span>
                      <span className="text-gray-900">{group.consentForm.title}</span>
                      <Badge variant="outline" className="text-xs">{group.consentForm.version}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="w-4 h-4 text-green-600" />
                      <span className="text-gray-600">问卷配置：</span>
                      <span className="text-gray-900">{group.questionnaires.length} 个</span>
                      {group.questionnaireDistributions && group.questionnaireDistributions.length > 0 && (
                        <>
                          <span className="text-gray-400">|</span>
                          <span className="text-blue-600">
                            {group.questionnaireDistributions.filter(d => d.requiredOnEnroll).length} 个入组必填
                          </span>
                          <span className="text-gray-400">|</span>
                          <span className="text-purple-600">
                            {group.questionnaireDistributions.filter(d => d.distributionType === 'scheduled').length} 个定时推送
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2 pt-3 border-t">
                    <Button 
                      className="flex-1"
                      onClick={() => handleViewGroup(group.id)}
                    >
                      <Users className="w-4 h-4 mr-2" />
                      查看研究对象
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        openEditGroupDialog();
                      }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 创建分组对话框 */}
        <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>创建新的研究分组</DialogTitle>
              <DialogDescription>配置分组基本信息、知情同意书和问卷</DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="basic">基本信息</TabsTrigger>
                <TabsTrigger value="consent">知情同意书</TabsTrigger>
                <TabsTrigger value="questionnaire">问卷配置</TabsTrigger>
              </TabsList>

              <ScrollArea className="h-[500px] pr-4">
                {/* 基本信息 */}
                <TabsContent value="basic" className="space-y-4">
                  <div>
                    <Label>分组名称 *</Label>
                    <Input
                      value={groupForm.name}
                      onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                      placeholder="如：HIV预防研究第一期"
                    />
                  </div>
                  <div>
                    <Label>分组描述</Label>
                    <Textarea
                      value={groupForm.description}
                      onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                      placeholder="描述本研究分组的目的和特点"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>开始时间 *</Label>
                      <Input
                        type="date"
                        value={groupForm.startDate}
                        onChange={(e) => setGroupForm({ ...groupForm, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>结束时间</Label>
                      <Input
                        type="date"
                        value={groupForm.endDate}
                        onChange={(e) => setGroupForm({ ...groupForm, endDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>目标入组人数</Label>
                    <Input
                      type="number"
                      value={groupForm.targetCount}
                      onChange={(e) => setGroupForm({ ...groupForm, targetCount: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </TabsContent>

                {/* 知情同意书 */}
                <TabsContent value="consent" className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-900">
                      <strong>说明：</strong>请上传知情同意书PDF文件，研究对象入组时需要在线查看并签署。
                    </p>
                  </div>
                  
                  <div>
                    <Label>知情同意书标题 *</Label>
                    <Input
                      value={groupForm.consentTitle}
                      onChange={(e) => setGroupForm({ ...groupForm, consentTitle: e.target.value })}
                      placeholder="如：HIV阴性人群随访研究知情同意书"
                    />
                  </div>
                  <div>
                    <Label>版本号</Label>
                    <Input
                      value={groupForm.consentVersion}
                      onChange={(e) => setGroupForm({ ...groupForm, consentVersion: e.target.value })}
                      placeholder="v1.0"
                    />
                  </div>
                  <div>
                    <Label>上传知情同意书文件 *</Label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          value={groupForm.uploadedFileName}
                          placeholder="未选择文件"
                          disabled
                          className={!groupForm.uploadedFileName ? 'border-gray-300' : 'border-green-500'}
                        />
                        <Button variant="outline" onClick={handleFileUpload}>
                          <Upload className="w-4 h-4 mr-2" />
                          {groupForm.uploadedFileName ? '重新上传' : '选择文件'}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        支持 PDF 格式，最大 10MB
                      </p>
                      {groupForm.uploadedFileName && (
                        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-green-900">
                            文件已上传：{groupForm.uploadedFileName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                {/* 问卷配置 */}
                <TabsContent value="questionnaire" className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-900">
                      <strong>提示：</strong>从问卷管理中选择已创建的问卷添加到本分组。问卷可以在问卷管理模块中统一创建和管理。
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setIsCreateQuestionnaireOpen(true)}
                  >
                    <ClipboardList className="w-4 h-4 mr-2" />
                    从问卷管理选择
                  </Button>
                  
                  {/* 显示已配置的问卷发放逻辑 */}
                  {currentGroup && currentGroup.questionnaireDistributions && currentGroup.questionnaireDistributions.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <Label>已配置的问卷发放逻辑</Label>
                      {currentGroup.questionnaireDistributions.map((dist) => (
                        <div key={dist.questionnaireId} className="p-3 bg-gray-50 rounded-lg border">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{dist.questionnaire.title}</span>
                                <Badge variant={dist.questionnaire.type === 'baseline' ? 'default' : 'outline'} className="text-xs">
                                  {dist.questionnaire.type === 'baseline' ? '基线' : '随访'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-gray-600 space-y-1">
                            {dist.requiredOnEnroll && (
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-green-600" />
                                <span>入组必填</span>
                              </div>
                            )}
                            {dist.distributionType === 'scheduled' && (
                              <>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3 h-3 text-blue-600" />
                                  <span>
                                    入组后 {dist.firstPushAfter} {dist.firstPushUnit === 'day' ? '天' : '个月'}首次推送
                                  </span>
                                </div>
                                {dist.scheduleInterval && (
                                  <div className="flex items-center gap-2">
                                    <TrendingUp className="w-3 h-3 text-purple-600" />
                                    <span>
                                      每隔 {dist.scheduleInterval} {dist.scheduleUnit === 'day' ? '天' : '个月'}重复推送
                                    </span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </ScrollArea>
            </Tabs>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateGroupOpen(false)}>
                取消
              </Button>
              <Button onClick={handleCreateGroup}>
                <FolderPlus className="w-4 h-4 mr-2" />
                创建分组
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑分组对话框 */}
        <Dialog open={isEditGroupOpen} onOpenChange={setIsEditGroupOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>编辑研究分组</DialogTitle>
              <DialogDescription>修改分组信息和配置</DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="basic">基本信息</TabsTrigger>
                <TabsTrigger value="consent">知情同意书</TabsTrigger>
              </TabsList>

              <ScrollArea className="h-[500px] pr-4">
                <TabsContent value="basic" className="space-y-4">
                  <div>
                    <Label>分组名称 *</Label>
                    <Input
                      value={groupForm.name}
                      onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>分组描述</Label>
                    <Textarea
                      value={groupForm.description}
                      onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>开始时间 *</Label>
                      <Input
                        type="date"
                        value={groupForm.startDate}
                        onChange={(e) => setGroupForm({ ...groupForm, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>结束时间</Label>
                      <Input
                        type="date"
                        value={groupForm.endDate}
                        onChange={(e) => setGroupForm({ ...groupForm, endDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>目标入组人数</Label>
                    <Input
                      type="number"
                      value={groupForm.targetCount}
                      onChange={(e) => setGroupForm({ ...groupForm, targetCount: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="consent" className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-900">
                      <strong>说明：</strong>请上传知情同意书PDF文件，研究对象入组时需要在线查看并签署。
                    </p>
                  </div>
                  
                  <div>
                    <Label>知情同意书标题 *</Label>
                    <Input
                      value={groupForm.consentTitle}
                      onChange={(e) => setGroupForm({ ...groupForm, consentTitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>版本号</Label>
                    <Input
                      value={groupForm.consentVersion}
                      onChange={(e) => setGroupForm({ ...groupForm, consentVersion: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>上传知情同意书文件 *</Label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          value={groupForm.uploadedFileName}
                          placeholder="未选择文件"
                          disabled
                          className={!groupForm.uploadedFileName ? 'border-gray-300' : 'border-green-500'}
                        />
                        <Button variant="outline" onClick={handleFileUpload}>
                          <Upload className="w-4 h-4 mr-2" />
                          {groupForm.uploadedFileName ? '重新上传' : '选择文件'}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        支持 PDF 格式，最大 10MB
                      </p>
                      {groupForm.uploadedFileName && (
                        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-green-900">
                            文件已上传：{groupForm.uploadedFileName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </ScrollArea>
            </Tabs>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditGroupOpen(false)}>
                取消
              </Button>
              <Button onClick={handleEditGroup}>
                保存修改
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 选择问卷对话框 */}
        <Dialog open={isCreateQuestionnaireOpen} onOpenChange={setIsCreateQuestionnaireOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>从问卷管理选择问卷</DialogTitle>
              <DialogDescription>选择已创建的问卷添加到当前研究分组</DialogDescription>
            </DialogHeader>

            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    <strong>提示：</strong>问卷在"问卷管理"模块中统一创建和维护。这里只需选择需要的问卷添加到本分组即可。
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label>可用问卷列表</Label>
                    <Badge variant="outline">
                      {availableQuestionnaires.length} 个可用问卷
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    {availableQuestionnaires.map((questionnaire) => {
                      const isSelected = selectedQuestionnaireIds.includes(questionnaire.id);
                      const alreadyAdded = currentGroup?.questionnaires.some(q => q.id === questionnaire.id) || 
                                          currentGroup?.questionnaireDistributions?.some(d => d.questionnaireId === questionnaire.id);
                      
                      return (
                        <div
                          key={questionnaire.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${
                            alreadyAdded
                              ? 'bg-gray-50 border-gray-300 cursor-not-allowed opacity-60'
                              : isSelected
                              ? 'bg-blue-50 border-blue-500'
                              : 'hover:bg-gray-50 border-gray-200'
                          }`}
                          onClick={() => {
                            if (alreadyAdded) return;
                            
                            if (isSelected) {
                              setSelectedQuestionnaireIds(selectedQuestionnaireIds.filter(id => id !== questionnaire.id));
                            } else {
                              setSelectedQuestionnaireIds([...selectedQuestionnaireIds, questionnaire.id]);
                            }
                          }}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  disabled={alreadyAdded}
                                  onChange={() => {}}
                                  className="w-4 h-4"
                                />
                                <h4 className="text-gray-900">{questionnaire.title}</h4>
                                <Badge variant={questionnaire.type === 'baseline' ? 'default' : 'outline'}>
                                  {questionnaire.type === 'baseline' ? '基线问卷' : '随访问卷'}
                                </Badge>
                                {alreadyAdded && (
                                  <Badge className="bg-green-100 text-green-800">已添加</Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 ml-6">{questionnaire.description}</p>
                              <div className="text-xs text-gray-500 ml-6 mt-1">
                                创建时间：{questionnaire.createdAt}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {selectedQuestionnaireIds.length > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-green-900">
                      已选择 {selectedQuestionnaireIds.length} 个问卷
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsCreateQuestionnaireOpen(false);
                setSelectedQuestionnaireIds([]);
              }}>
                取消
              </Button>
              <Button 
                onClick={() => {
                  if (selectedQuestionnaireIds.length === 0) {
                    toast.error('请至少选择一个问卷');
                    return;
                  }
                  
                  // 初始化发放配置
                  const newConfigs = new Map<string, QuestionnaireDistribution>();
                  selectedQuestionnaireIds.forEach(id => {
                    const questionnaire = availableQuestionnaires.find(q => q.id === id);
                    if (questionnaire) {
                      newConfigs.set(id, {
                        questionnaireId: id,
                        questionnaire,
                        distributionType: questionnaire.type === 'baseline' ? 'onEnroll' : 'scheduled',
                        requiredOnEnroll: questionnaire.type === 'baseline',
                        scheduleInterval: questionnaire.type === 'followup' ? 30 : undefined,
                        scheduleUnit: questionnaire.type === 'followup' ? 'day' : undefined,
                        firstPushAfter: questionnaire.type === 'followup' ? 30 : undefined,
                        firstPushUnit: questionnaire.type === 'followup' ? 'day' : undefined,
                      });
                    }
                  });
                  setDistributionConfigs(newConfigs);
                  
                  // 关闭选择对话框，打开配置对话框
                  setIsCreateQuestionnaireOpen(false);
                  setIsDistributionConfigOpen(true);
                }}
                disabled={selectedQuestionnaireIds.length === 0}
              >
                <ClipboardList className="w-4 h-4 mr-2" />
                下一步：配置发放逻辑
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 配置问卷发放逻辑对话框 */}
        <Dialog open={isDistributionConfigOpen} onOpenChange={setIsDistributionConfigOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>配置问卷发放逻辑</DialogTitle>
              <DialogDescription>
                为选中的问卷配置发放时间和规则
              </DialogDescription>
            </DialogHeader>

            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    <strong>配置说明：</strong>
                  </p>
                  <ul className="text-sm text-blue-900 mt-2 ml-4 space-y-1">
                    <li>• 基线问卷：可设置为入组必填，研究对象入组后立即需要填写</li>
                    <li>• 随访问卷：可设置定时推送，系统将在指定时间自动推送给研究对象</li>
                  </ul>
                </div>

                {Array.from(distributionConfigs.values()).map((config, index) => (
                  <Card key={config.questionnaireId} className="border-2">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-lg px-3 py-1">
                            {index + 1}
                          </Badge>
                          <div>
                            <CardTitle className="text-lg">{config.questionnaire.title}</CardTitle>
                            <CardDescription className="mt-1">
                              {config.questionnaire.description}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant={config.questionnaire.type === 'baseline' ? 'default' : 'outline'}>
                          {config.questionnaire.type === 'baseline' ? '基线问卷' : '随访问卷'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {config.questionnaire.type === 'baseline' ? (
                        // 基线问卷配置
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                            <input
                              type="checkbox"
                              checked={config.requiredOnEnroll}
                              onChange={(e) => {
                                const newConfigs = new Map(distributionConfigs);
                                newConfigs.set(config.questionnaireId, {
                                  ...config,
                                  requiredOnEnroll: e.target.checked
                                });
                                setDistributionConfigs(newConfigs);
                              }}
                              className="w-5 h-5"
                            />
                            <div className="flex-1">
                              <Label className="text-base font-medium text-green-900">
                                入组必填
                              </Label>
                              <p className="text-sm text-green-800 mt-1">
                                勾选后，研究对象入组时必须完成此问卷才能继续
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        // 随访问卷配置
                        <div className="space-y-4">
                          <div>
                            <Label className="text-base">首次推送时间（相对入组时间）</Label>
                            <div className="flex gap-3 mt-2">
                              <Input
                                type="number"
                                min="1"
                                value={config.firstPushAfter || ''}
                                onChange={(e) => {
                                  const newConfigs = new Map(distributionConfigs);
                                  newConfigs.set(config.questionnaireId, {
                                    ...config,
                                    firstPushAfter: parseInt(e.target.value) || 1
                                  });
                                  setDistributionConfigs(newConfigs);
                                }}
                                placeholder="输入数字"
                                className="w-32"
                              />
                              <Select
                                value={config.firstPushUnit}
                                onValueChange={(value: 'day' | 'month') => {
                                  const newConfigs = new Map(distributionConfigs);
                                  newConfigs.set(config.questionnaireId, {
                                    ...config,
                                    firstPushUnit: value
                                  });
                                  setDistributionConfigs(newConfigs);
                                }}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="day">天后</SelectItem>
                                  <SelectItem value="month">月后</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              例如：入组后 {config.firstPushAfter || 30} {config.firstPushUnit === 'day' ? '天' : '个月'}推送
                            </p>
                          </div>

                          <div className="border-t pt-4">
                            <Label className="text-base">重复推送间隔（可选）</Label>
                            <p className="text-sm text-gray-600 mb-3">
                              设置后将定期重复推送此问卷
                            </p>
                            <div className="flex gap-3">
                              <Input
                                type="number"
                                min="1"
                                value={config.scheduleInterval || ''}
                                onChange={(e) => {
                                  const newConfigs = new Map(distributionConfigs);
                                  newConfigs.set(config.questionnaireId, {
                                    ...config,
                                    scheduleInterval: parseInt(e.target.value) || undefined
                                  });
                                  setDistributionConfigs(newConfigs);
                                }}
                                placeholder="留空表示不重复"
                                className="w-32"
                              />
                              <Select
                                value={config.scheduleUnit}
                                onValueChange={(value: 'day' | 'month') => {
                                  const newConfigs = new Map(distributionConfigs);
                                  newConfigs.set(config.questionnaireId, {
                                    ...config,
                                    scheduleUnit: value
                                  });
                                  setDistributionConfigs(newConfigs);
                                }}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="day">天</SelectItem>
                                  <SelectItem value="month">月</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            {config.scheduleInterval && (
                              <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                                <p className="text-sm text-blue-900">
                                  <strong>推送规则：</strong>
                                  首次在入组后 {config.firstPushAfter} {config.firstPushUnit === 'day' ? '天' : '个月'}推送，
                                  之后每隔 {config.scheduleInterval} {config.scheduleUnit === 'day' ? '天' : '个月'}推送一次
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsDistributionConfigOpen(false);
                setDistributionConfigs(new Map());
                setSelectedQuestionnaireIds([]);
              }}>
                取消
              </Button>
              <Button onClick={() => {
                if (!currentGroup) return;
                
                // 添加问卷和发放配置到分组
                const newDistributions = Array.from(distributionConfigs.values());
                const selectedQuestionnaires = newDistributions.map(d => d.questionnaire);
                
                const updatedGroups = groups.map(g =>
                  g.id === selectedGroupId
                    ? {
                        ...g,
                        questionnaires: [...g.questionnaires, ...selectedQuestionnaires],
                        questionnaireDistributions: [
                          ...(g.questionnaireDistributions || []),
                          ...newDistributions
                        ]
                      }
                    : g
                );
                
                setGroups(updatedGroups);
                toast.success(`成功添加 ${newDistributions.length} 个问卷并配置发放逻辑`);
                
                // 重置状态
                setIsDistributionConfigOpen(false);
                setDistributionConfigs(new Map());
                setSelectedQuestionnaireIds([]);
              }}>
                <CheckCircle className="w-4 h-4 mr-2" />
                确认添加
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // 研究对象管理视图（保持原有功能，添加分组信息显示）
  return (
    <div className="space-y-6 p-6">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBackToGroups}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回分���列表
          </Button>
          <div>
            <h2 className="text-gray-900">{currentGroup?.name}</h2>
            <p className="text-gray-600 text-sm mt-1">
              {currentGroup?.description}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setIsCreateQuestionnaireOpen(true);
            }}
          >
            <ClipboardList className="w-4 h-4 mr-2" />
            选择问卷
          </Button>
          <Button onClick={() => setIsEnrollDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            新增入组
          </Button>
        </div>
      </div>

      {/* 分组统计 */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">总入组数</div>
            <div className="text-2xl text-gray-900 mt-1">{currentGroup?.stats.totalSubjects || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">已签署</div>
            <div className="text-2xl text-green-900 mt-1">{currentGroup?.stats.consentSigned || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">已填卷</div>
            <div className="text-2xl text-blue-900 mt-1">{currentGroup?.stats.questionnaireCompleted || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">已寄送</div>
            <div className="text-2xl text-purple-900 mt-1">{currentGroup?.stats.kitShipped || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">已上传</div>
            <div className="text-2xl text-orange-900 mt-1">{currentGroup?.stats.resultUploaded || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* 配置信息 */}
      <Card>
        <CardHeader>
          <CardTitle>分组配置</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-blue-600" />
                <span className="text-gray-900">知情同意书</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => setIsConsentViewOpen(true)}>
                <Eye className="w-4 h-4 mr-2" />
                查看
              </Button>
            </div>
            <p className="text-sm text-gray-600">
              {currentGroup?.consentForm.title} ({currentGroup?.consentForm.version})
            </p>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                <span className="text-gray-900">问卷发放配置</span>
              </div>
              <Badge variant="outline">
                {currentGroup?.questionnaireDistributions?.length || currentGroup?.questionnaires?.length || 0} 个问卷
              </Badge>
            </div>
            
            {/* 显示已配置的问卷发放逻辑 */}
            {currentGroup && currentGroup.questionnaireDistributions && currentGroup.questionnaireDistributions.length > 0 ? (
              <div className="space-y-3">
                {currentGroup.questionnaireDistributions.map((dist) => (
                  <div key={dist.questionnaireId} className="p-3 bg-gray-50 rounded-lg border">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{dist.questionnaire.title}</span>
                          <Badge variant={dist.questionnaire.type === 'baseline' ? 'default' : 'outline'} className="text-xs">
                            {dist.questionnaire.type === 'baseline' ? '基线' : '随访'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 space-y-1">
                      {dist.requiredOnEnroll && (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          <span>入组必填</span>
                        </div>
                      )}
                      {dist.distributionType === 'scheduled' && (
                        <>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-blue-600" />
                            <span>
                              入组后 {dist.firstPushAfter} {dist.firstPushUnit === 'day' ? '天' : '个月'}首次推送
                            </span>
                          </div>
                          {dist.scheduleInterval && (
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-3 h-3 text-purple-600" />
                              <span>
                                每隔 {dist.scheduleInterval} {dist.scheduleUnit === 'day' ? '天' : '个月'}重复推送
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : currentGroup?.questionnaires && currentGroup.questionnaires.length > 0 ? (
              // 兼容旧数据：显示questionnaires列表
              <div className="space-y-2">
                {currentGroup.questionnaires.map((q) => (
                  <div key={q.id} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-900">{q.title}</p>
                      <p className="text-xs text-gray-600">
                        {q.type === 'baseline' ? '基线问卷' : '随访问卷'} · {q.questions.length} 个问题
                      </p>
                    </div>
                    <Badge variant="outline">{q.type === 'baseline' ? '基线' : '随访'}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">
                暂无问卷，点击右上角"选择问卷"添加
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 研究对象列表（使用原有的列表组件，简化显示） */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>研究对象列表</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="搜索编号、姓名或电话"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredSubjects.length > 0 ? (
              filteredSubjects.map((subject) => {
                const config = statusConfig[subject.status];
                const Icon = config.icon;
                return (
                  <div
                    key={subject.id}
                    className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-gray-900">{subject.subjectNumber}</span>
                          <span className="text-gray-600">({subject.name})</span>
                          <Badge className={config.color}>
                            <Icon className="w-3 h-3 mr-1" />
                            {config.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{subject.phone}</span>
                          <span>入组时间：{subject.enrollmentDate}</span>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedSubject(subject);
                          setIsSubjectDetailOpen(true);
                        }}
                      >
                        查看详情
                      </Button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Users className="w-16 h-16 mx-auto mb-4" />
                <p>暂无研究对象</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 新增入组对话框 */}
      <Dialog open={isEnrollDialogOpen} onOpenChange={setIsEnrollDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增研究对象入组</DialogTitle>
            <DialogDescription>
              添加到：{currentGroup?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>研究对象编号 *</Label>
              <Input 
                placeholder="如：HIV2024007" 
                value={enrollForm.subjectNumber}
                onChange={(e) => setEnrollForm({ ...enrollForm, subjectNumber: e.target.value })}
              />
            </div>
            <div>
              <Label>姓名 *</Label>
              <Input 
                placeholder="请输入姓名" 
                value={enrollForm.name}
                onChange={(e) => setEnrollForm({ ...enrollForm, name: e.target.value })}
              />
            </div>
            <div>
              <Label>联系电话 *</Label>
              <Input 
                placeholder="手机号码" 
                value={enrollForm.phone}
                onChange={(e) => setEnrollForm({ ...enrollForm, phone: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEnrollDialogOpen(false)}>取消</Button>
            <Button onClick={handleEnrollSubject}>确认入组</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看知情同意书对话框 */}
      <Dialog open={isConsentViewOpen} onOpenChange={setIsConsentViewOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>{currentGroup?.consentForm.title}</DialogTitle>
            <DialogDescription>
              版本：{currentGroup?.consentForm.version}
              {currentGroup?.consentForm.uploadedFile && (
                <span className="ml-4">
                  上传时间：{currentGroup.consentForm.uploadedFile.uploadDate}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          {currentGroup?.consentForm.uploadedFile ? (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <FileSignature className="w-8 h-8 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm text-blue-900 font-medium">
                      {currentGroup.consentForm.uploadedFile.name}
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      PDF 文件 · 上传于 {currentGroup.consentForm.uploadedFile.uploadDate}
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      // 这里应该打开PDF文件或下载
                      toast.success('正在打开PDF文件...');
                    }}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    查看PDF
                  </Button>
                </div>
              </div>
              
              <div className="p-6 bg-gray-50 rounded-lg border border-gray-200 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-4">
                  知情同意书PDF文件预览
                </p>
                <p className="text-xs text-gray-500">
                  研究对象将在入组时查看并签署此文件
                </p>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center">
              <FileSignature className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">未上传知情同意书文件</p>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setIsConsentViewOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 创建问卷对话框（复用） */}
      <Dialog open={isCreateQuestionnaireOpen} onOpenChange={setIsCreateQuestionnaireOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>创建问卷</DialogTitle>
            <DialogDescription>添加问卷到：{currentGroup?.name}</DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              <div>
                <Label>问卷标题 *</Label>
                <Input
                  value={questionnaireForm.title}
                  onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, title: e.target.value })}
                  placeholder="如：HIV研究基线问卷"
                />
              </div>
              <div>
                <Label>问卷类型</Label>
                <Select 
                  value={questionnaireForm.type}
                  onValueChange={(value: 'baseline' | 'followup') => 
                    setQuestionnaireForm({ ...questionnaireForm, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baseline">基线问卷</SelectItem>
                    <SelectItem value="followup">随访问卷</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>问卷描述</Label>
                <Textarea
                  value={questionnaireForm.description}
                  onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, description: e.target.value })}
                  placeholder="描述问卷用途"
                  rows={2}
                />
              </div>

              {/* 问题列表 */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <Label>问题列表</Label>
                  <Badge variant="outline">
                    {questionnaireForm.questions.length} 个问题
                  </Badge>
                </div>

                {questionnaireForm.questions.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {questionnaireForm.questions.map((q, index) => (
                      <div key={q.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                {index + 1}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {q.type === 'single' ? '单选' : q.type === 'multiple' ? '多选' : q.type === 'text' ? '填空' : '量表'}
                              </Badge>
                              {q.required && (
                                <Badge className="bg-red-100 text-red-800 text-xs">必填</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-900">{q.title}</p>
                            {q.options && q.options.length > 0 && (
                              <div className="mt-1 text-xs text-gray-600">
                                选项：{q.options.join('、')}
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteQuestion(q.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 添加问题表单 */}
                <Card className="border-2 border-dashed">
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <Label className="text-xs">问题类型</Label>
                      <Select 
                        value={newQuestion.type}
                        onValueChange={(value: any) => setNewQuestion({ ...newQuestion, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">单选题</SelectItem>
                          <SelectItem value="multiple">多选题</SelectItem>
                          <SelectItem value="text">填空题</SelectItem>
                          <SelectItem value="scale">量表题</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">问题标题</Label>
                      <Input
                        value={newQuestion.title}
                        onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                        placeholder="输入问题内容"
                      />
                    </div>
                    {['single', 'multiple'].includes(newQuestion.type) && (
                      <div>
                        <Label className="text-xs">选项（每行一个）</Label>
                        {newQuestion.options.map((option, index) => (
                          <div key={index} className="flex gap-2 mb-2">
                            <Input
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...newQuestion.options];
                                newOptions[index] = e.target.value;
                                setNewQuestion({ ...newQuestion, options: newOptions });
                              }}
                              placeholder={`选项 ${index + 1}`}
                            />
                            {index === newQuestion.options.length - 1 ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setNewQuestion({ ...newQuestion, options: [...newQuestion.options, ''] })}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newOptions = newQuestion.options.filter((_, i) => i !== index);
                                  setNewQuestion({ ...newQuestion, options: newOptions });
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newQuestion.required}
                        onChange={(e) => setNewQuestion({ ...newQuestion, required: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <Label className="text-xs">必填项</Label>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={handleAddQuestion}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      添加问题
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateQuestionnaireOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreateQuestionnaire}>
              <FilePlus className="w-4 h-4 mr-2" />
              创建问卷
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 研究对象详情对话框 */}
      <Dialog open={isSubjectDetailOpen} onOpenChange={setIsSubjectDetailOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>
              研究对象详情 - {selectedSubject?.subjectNumber}
            </DialogTitle>
            <DialogDescription>
              {selectedSubject?.name} · {selectedSubject?.phone}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid grid-cols-5 w-full">
              <TabsTrigger value="basic">基本信息</TabsTrigger>
              <TabsTrigger value="consent">知情同意</TabsTrigger>
              <TabsTrigger value="questionnaire">问卷管理</TabsTrigger>
              <TabsTrigger value="kit">试剂管理</TabsTrigger>
              <TabsTrigger value="contact">联系记录</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[550px] mt-4 pr-4">
              {/* 基本信息 Tab */}
              <TabsContent value="basic" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">研究对象档案</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-600">研究对象编号</Label>
                        <p className="text-gray-900 mt-1">{selectedSubject?.subjectNumber}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600">姓��</Label>
                        <p className="text-gray-900 mt-1">{selectedSubject?.name}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600">联系电话</Label>
                        <p className="text-gray-900 mt-1">{selectedSubject?.phone}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600">入组时间</Label>
                        <p className="text-gray-900 mt-1">{selectedSubject?.enrollmentDate}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <Label className="text-gray-600">当前状态</Label>
                      <div className="mt-2">
                        {selectedSubject && (
                          <Badge className={statusConfig[selectedSubject.status].color}>
                            {statusConfig[selectedSubject.status].label}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <Label className="text-gray-600">研究进度</Label>
                      <div className="mt-3 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            selectedSubject?.consentSigned ? 'bg-green-600' : 'bg-gray-300'
                          }`}>
                            {selectedSubject?.consentSigned && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="text-sm">签署知情同意书</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            selectedSubject?.baselineQuestionnaire ? 'bg-green-600' : 'bg-gray-300'
                          }`}>
                            {selectedSubject?.baselineQuestionnaire && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="text-sm">完成基线问卷</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            selectedSubject?.kitShipped ? 'bg-green-600' : 'bg-gray-300'
                          }`}>
                            {selectedSubject?.kitShipped && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="text-sm">寄送自检试剂</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            selectedSubject?.resultUploaded ? 'bg-green-600' : 'bg-gray-300'
                          }`}>
                            {selectedSubject?.resultUploaded && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="text-sm">上传自检结果</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 知情同意 Tab */}
              <TabsContent value="consent" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">知情同意书签署信息</CardTitle>
                      {!selectedSubject?.consentSigned && (
                        <Button size="sm">
                          <Send className="w-4 h-4 mr-2" />
                          发送知情同意书
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedSubject?.consentSigned ? (
                      <>
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="text-green-900">已签署知情同意书</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-gray-600">签署时间</Label>
                            <p className="text-gray-900 mt-1">{selectedSubject?.consentSignedTime}</p>
                          </div>
                          <div>
                            <Label className="text-gray-600">签署IP地址</Label>
                            <p className="text-gray-900 mt-1">{selectedSubject?.consentIP}</p>
                          </div>
                        </div>

                        <div>
                          <Label className="text-gray-600">电子凭证</Label>
                          <div className="mt-2 p-3 bg-gray-50 rounded font-mono text-sm text-gray-700 break-all">
                            {selectedSubject?.consentHash}
                          </div>
                        </div>

                        <div className="pt-4 border-t">
                          <Button variant="outline" onClick={() => setIsConsentViewOpen(true)}>
                            <Eye className="w-4 h-4 mr-2" />
                            查看知情同意书内容
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="p-8 text-center text-gray-400">
                        <FileSignature className="w-16 h-16 mx-auto mb-4" />
                        <p>研究对象尚未签署知情同意书</p>
                        <p className="text-sm mt-2">点击右上角"发送知情同意书"按钮推送给研究对象</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 问卷管理 Tab */}
              <TabsContent value="questionnaire" className="space-y-4">
                {/* 基线问卷 */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">基线问卷</CardTitle>
                      {!selectedSubject?.baselineQuestionnaire && selectedSubject?.consentSigned && (
                        <Button size="sm">
                          <Send className="w-4 h-4 mr-2" />
                          发送基线问卷
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {selectedSubject?.baselineQuestionnaire ? (
                      <div className="space-y-3">
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                                <span className="text-green-900">已完成基线问卷</span>
                              </div>
                              <p className="text-sm text-gray-600">
                                完成时间：{selectedSubject?.baselineQuestionnaireTime}
                              </p>
                            </div>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-2" />
                              查看结果
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-400">
                        <ClipboardList className="w-16 h-16 mx-auto mb-4" />
                        <p>
                          {selectedSubject?.consentSigned 
                            ? '研究对象尚未完成基线问卷' 
                            : '请先完成知情同意书签署'}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 随访问卷 */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">随访问卷</CardTitle>
                      {selectedSubject?.baselineQuestionnaire && (
                        <Button size="sm">
                          <Send className="w-4 h-4 mr-2" />
                          发送随访问卷
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {selectedSubject?.followupQuestionnaires && selectedSubject.followupQuestionnaires.length > 0 ? (
                      <div className="space-y-2">
                        {selectedSubject.followupQuestionnaires.map((q) => (
                          <div key={q.id} className="p-3 border rounded-lg">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm text-gray-900">{q.type}</p>
                                <p className="text-xs text-gray-600">
                                  发送时间：{q.sentDate}
                                  {q.completedDate && ` · 完成时间：${q.completedDate}`}
                                </p>
                              </div>
                              <Badge className={
                                q.status === 'completed' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-orange-100 text-orange-800'
                              }>
                                {q.status === 'completed' ? '已完成' : '待完成'}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-400">
                        <FileText className="w-16 h-16 mx-auto mb-4" />
                        <p>暂无随访问卷</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 试剂管理 Tab */}
              <TabsContent value="kit" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">试剂邮寄信息</CardTitle>
                      {selectedSubject?.kitRequested && !selectedSubject?.kitShipped && (
                        <Button 
                          size="sm"
                          onClick={() => {
                            setShippingForm({
                              trackingNumber: '',
                              shippingDate: new Date().toISOString().split('T')[0],
                              courier: 'SF'
                            });
                            setIsShippingDialogOpen(true);
                          }}
                        >
                          <Truck className="w-4 h-4 mr-2" />
                          录入快递信息
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedSubject?.kitRequested ? (
                      <>
                        {/* 邮寄地址 */}
                        <div>
                          <Label className="text-gray-600">邮寄地址</Label>
                          <div className="mt-2 p-3 bg-gray-50 rounded-lg flex items-start gap-2">
                            <MapPin className="w-5 h-5 text-gray-600 mt-0.5" />
                            <p className="text-gray-900">{selectedSubject?.shippingAddress}</p>
                          </div>
                        </div>

                        {/* 申请时间 */}
                        <div>
                          <Label className="text-gray-600">申请时间</Label>
                          <p className="text-gray-900 mt-1">{selectedSubject?.kitRequestedDate}</p>
                        </div>

                        {selectedSubject?.kitShipped ? (
                          <>
                            {/* 寄送信息 */}
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <Truck className="w-5 h-5 text-blue-600" />
                                <span className="text-blue-900">试剂已寄出</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-gray-600">寄送时间</Label>
                                <p className="text-gray-900 mt-1">{selectedSubject?.kitShippedDate}</p>
                              </div>
                              <div>
                                <Label className="text-gray-600">快递单号</Label>
                                <div className="mt-1 flex items-center gap-2">
                                  <p className="text-gray-900">{selectedSubject?.trackingNumber}</p>
                                  <Button variant="ghost" size="sm">
                                    <Copy className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>

                            {selectedSubject?.daysSinceShip && (
                              <div>
                                <Label className="text-gray-600">已寄送天数</Label>
                                <p className="text-gray-900 mt-1">
                                  {selectedSubject.daysSinceShip} 天
                                  {selectedSubject.daysSinceShip > 30 && (
                                    <Badge className="ml-2 bg-purple-100 text-purple-800">
                                      超过30天未反馈
                                    </Badge>
                                  )}
                                </p>
                              </div>
                            )}

                            {/* 自检结果 */}
                            {selectedSubject?.resultUploaded ? (
                              <div className="pt-4 border-t">
                                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                  <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                      <Upload className="w-5 h-5 text-green-600" />
                                      <span className="text-green-900">已上传自检结果</span>
                                    </div>
                                    {selectedSubject?.testResult && (
                                      <Badge className={resultConfig[selectedSubject.testResult].color}>
                                        {resultConfig[selectedSubject.testResult].label}
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                      <span className="text-gray-600">上传时间：</span>
                                      <span className="text-gray-900">{selectedSubject?.resultUploadedDate}</span>
                                    </div>
                                    {selectedSubject?.resultReviewedBy && (
                                      <>
                                        <div className="flex items-center gap-2">
                                          <span className="text-gray-600">审核人：</span>
                                          <span className="text-gray-900">{selectedSubject?.resultReviewedBy}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="text-gray-600">审核时间：</span>
                                          <span className="text-gray-900">{selectedSubject?.resultReviewedDate}</span>
                                        </div>
                                      </>
                                    )}
                                    {selectedSubject?.resultNote && (
                                      <div className="pt-2 border-t">
                                        <span className="text-gray-600">审核备注：</span>
                                        <p className="text-gray-900 mt-1">{selectedSubject?.resultNote}</p>
                                      </div>
                                    )}
                                  </div>
                                  {!selectedSubject?.resultReviewedBy && (
                                    <Button 
                                      className="mt-3 w-full"
                                      onClick={() => {
                                        setReviewForm({ result: '', note: '' });
                                        setIsResultReviewOpen(true);
                                      }}
                                    >
                                      审核结果
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="pt-4 border-t">
                                <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-600">
                                  <Clock className="w-12 h-12 mx-auto mb-2" />
                                  <p>等待研究��象上传自检结果</p>
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Package className="w-5 h-5 text-yellow-600" />
                              <span className="text-yellow-900">待寄送试剂</span>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">
                              请尽快录入快递信息
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-8 text-center text-gray-400">
                        <Package className="w-16 h-16 mx-auto mb-4" />
                        <p>研究对象尚未申请试剂</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 批量导出按钮 */}
                {selectedSubject?.kitRequested && !selectedSubject?.kitShipped && (
                  <Button variant="outline" className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    导出邮寄地址清单
                  </Button>
                )}
              </TabsContent>

              {/* 联系记录 Tab */}
              <TabsContent value="contact" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">联系历史</CardTitle>
                      <Button 
                        size="sm"
                        onClick={() => {
                          setContactForm({ type: 'phone', content: '' });
                          setIsContactDialogOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        添加联系记录
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {selectedSubject?.contactHistory && selectedSubject.contactHistory.length > 0 ? (
                      <div className="space-y-3">
                        {selectedSubject.contactHistory.map((record) => (
                          <div key={record.id} className="p-4 border rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                {record.type === 'phone' && <Phone className="w-4 h-4 text-blue-600" />}
                                {record.type === 'message' && <MessageSquare className="w-4 h-4 text-green-600" />}
                                {record.type === 'system' && <AlertCircle className="w-4 h-4 text-gray-600" />}
                                <Badge variant="outline" className="text-xs">
                                  {record.type === 'phone' ? '电话' : record.type === 'message' ? '消息' : '系统'}
                                </Badge>
                              </div>
                              <span className="text-xs text-gray-500">{record.date}</span>
                            </div>
                            <p className="text-sm text-gray-900 mb-2">{record.content}</p>
                            <p className="text-xs text-gray-500">操作人：{record.operator}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-400">
                        <MessageSquare className="w-16 h-16 mx-auto mb-4" />
                        <p>暂无联系记录</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSubjectDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 录入快递信息对话框 */}
      <Dialog open={isShippingDialogOpen} onOpenChange={setIsShippingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>录入快递信息</DialogTitle>
            <DialogDescription>
              研究对象：{selectedSubject?.subjectNumber} ({selectedSubject?.name})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>快递公司</Label>
              <Select 
                value={shippingForm.courier}
                onValueChange={(value) => setShippingForm({ ...shippingForm, courier: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SF">顺丰速运</SelectItem>
                  <SelectItem value="YTO">圆通速递</SelectItem>
                  <SelectItem value="ZTO">中通快递</SelectItem>
                  <SelectItem value="STO">申通快递</SelectItem>
                  <SelectItem value="EMS">中国邮政EMS</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>快递单号</Label>
              <Input
                value={shippingForm.trackingNumber}
                onChange={(e) => setShippingForm({ ...shippingForm, trackingNumber: e.target.value })}
                placeholder="请输入快递单号"
              />
            </div>
            <div>
              <Label>寄送日期</Label>
              <Input
                type="date"
                value={shippingForm.shippingDate}
                onChange={(e) => setShippingForm({ ...shippingForm, shippingDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShippingDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              if (!selectedSubject) return;
              
              const updatedSubjects = subjects.map(s =>
                s.id === selectedSubject.id
                  ? {
                      ...s,
                      kitShipped: true,
                      kitShippedDate: shippingForm.shippingDate,
                      trackingNumber: shippingForm.trackingNumber,
                      status: 'kit-shipped' as SubjectStatus,
                      daysSinceShip: 0
                    }
                  : s
              );
              
              setSubjects(updatedSubjects);
              setSelectedSubject(updatedSubjects.find(s => s.id === selectedSubject.id) || null);
              
              // 更新分组统计
              const updatedGroups = groups.map(g =>
                g.id === selectedGroupId
                  ? {
                      ...g,
                      stats: { ...g.stats, kitShipped: g.stats.kitShipped + 1 }
                    }
                  : g
              );
              setGroups(updatedGroups);
              
              toast.success('快递信息已录入');
              setIsShippingDialogOpen(false);
            }}>
              确认录入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 审核结果对话框 */}
      <Dialog open={isResultReviewOpen} onOpenChange={setIsResultReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>审核自检结果</DialogTitle>
            <DialogDescription>
              研究对象：{selectedSubject?.subjectNumber} ({selectedSubject?.name})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>结果判定 *</Label>
              <Select 
                value={reviewForm.result}
                onValueChange={(value: TestResult) => setReviewForm({ ...reviewForm, result: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择判定结果" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="negative">阴性</SelectItem>
                  <SelectItem value="positive">阳性（高危）</SelectItem>
                  <SelectItem value="invalid">无效</SelectItem>
                  <SelectItem value="retest">需重测</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>审核备注</Label>
              <Textarea
                value={reviewForm.note}
                onChange={(e) => setReviewForm({ ...reviewForm, note: e.target.value })}
                placeholder="填写审核意见或备注"
                rows={4}
              />
            </div>
            {reviewForm.result === 'positive' && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle className="w-5 h-5" />
                  <span>注意：阳性结果将自动标记为"高危-需紧急联系"</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResultReviewOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              if (!selectedSubject || !reviewForm.result) {
                toast.error('请选择结果判定');
                return;
              }
              
              const newStatus: SubjectStatus = reviewForm.result === 'positive' 
                ? 'high-risk-urgent' 
                : 'result-reviewed';
              
              const updatedSubjects = subjects.map(s =>
                s.id === selectedSubject.id
                  ? {
                      ...s,
                      testResult: reviewForm.result as TestResult,
                      resultNote: reviewForm.note,
                      resultReviewedBy: '张医生',
                      resultReviewedDate: new Date().toLocaleString('zh-CN'),
                      status: newStatus,
                      urgent: reviewForm.result === 'positive'
                    }
                  : s
              );
              
              setSubjects(updatedSubjects);
              setSelectedSubject(updatedSubjects.find(s => s.id === selectedSubject.id) || null);
              
              if (reviewForm.result === 'positive') {
                toast.error('检测结果为阳性，已自动标记为高危需紧急联系');
              } else {
                toast.success('审核完成');
              }
              
              setIsResultReviewOpen(false);
            }}>
              确认审核
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 添加联系记录对话框 */}
      <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加联系记录</DialogTitle>
            <DialogDescription>
              研究对象：{selectedSubject?.subjectNumber} ({selectedSubject?.name})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>联系方式</Label>
              <Select 
                value={contactForm.type}
                onValueChange={(value: 'phone' | 'message') => setContactForm({ ...contactForm, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">电话联系</SelectItem>
                  <SelectItem value="message">短信/微信</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>联系内容</Label>
              <Textarea
                value={contactForm.content}
                onChange={(e) => setContactForm({ ...contactForm, content: e.target.value })}
                placeholder="记录沟通内容"
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsContactDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              if (!selectedSubject || !contactForm.content.trim()) {
                toast.error('请填写联系内容');
                return;
              }
              
              const newRecord = {
                id: Date.now().toString(),
                date: new Date().toLocaleString('zh-CN'),
                type: contactForm.type,
                content: contactForm.content,
                operator: '当前用户'
              };
              
              const updatedSubjects = subjects.map(s =>
                s.id === selectedSubject.id
                  ? {
                      ...s,
                      contactHistory: [...(s.contactHistory || []), newRecord]
                    }
                  : s
              );
              
              setSubjects(updatedSubjects);
              setSelectedSubject(updatedSubjects.find(s => s.id === selectedSubject.id) || null);
              
              toast.success('联系记录已添加');
              setIsContactDialogOpen(false);
              setContactForm({ type: 'phone', content: '' });
            }}>
              保存记录
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 选择问卷对话框 */}
      <Dialog open={isCreateQuestionnaireOpen} onOpenChange={setIsCreateQuestionnaireOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>从问卷管理选择问卷</DialogTitle>
            <DialogDescription>选择已创建的问卷添加到当前研究分组</DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  <strong>提示：</strong>问卷在"问卷管理"模块中统一创建和维护。这里只需选择需要的问卷添加到本分组即可。
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label>可用问卷列表</Label>
                  <Badge variant="outline">
                    {availableQuestionnaires.length} 个可用问卷
                  </Badge>
                </div>

                <div className="space-y-2">
                  {availableQuestionnaires.map((questionnaire) => {
                    const isSelected = selectedQuestionnaireIds.includes(questionnaire.id);
                    const alreadyAdded = currentGroup?.questionnaires.some(q => q.id === questionnaire.id) || 
                                        currentGroup?.questionnaireDistributions?.some(d => d.questionnaireId === questionnaire.id);
                    
                    return (
                      <div
                        key={questionnaire.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          alreadyAdded
                            ? 'bg-gray-50 border-gray-300 cursor-not-allowed opacity-60'
                            : isSelected
                            ? 'bg-blue-50 border-blue-500'
                            : 'hover:bg-gray-50 border-gray-200'
                        }`}
                        onClick={() => {
                          if (alreadyAdded) return;
                          
                          if (isSelected) {
                            setSelectedQuestionnaireIds(selectedQuestionnaireIds.filter(id => id !== questionnaire.id));
                          } else {
                            setSelectedQuestionnaireIds([...selectedQuestionnaireIds, questionnaire.id]);
                          }
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={alreadyAdded}
                                onChange={() => {}}
                                className="w-4 h-4"
                              />
                              <h4 className="text-gray-900">{questionnaire.title}</h4>
                              <Badge variant={questionnaire.type === 'baseline' ? 'default' : 'outline'}>
                                {questionnaire.type === 'baseline' ? '基线问卷' : '随访问卷'}
                              </Badge>
                              {alreadyAdded && (
                                <Badge className="bg-green-100 text-green-800">已添加</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 ml-6">{questionnaire.description}</p>
                            <div className="text-xs text-gray-500 ml-6 mt-1">
                              创建时间：{questionnaire.createdAt}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedQuestionnaireIds.length > 0 && (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-900">
                    已选择 {selectedQuestionnaireIds.length} 个问卷
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateQuestionnaireOpen(false);
              setSelectedQuestionnaireIds([]);
            }}>
              取消
            </Button>
            <Button 
              onClick={() => {
                if (selectedQuestionnaireIds.length === 0) {
                  toast.error('请至少选择一个问卷');
                  return;
                }
                
                // 初始化发��配置
                const newConfigs = new Map<string, QuestionnaireDistribution>();
                selectedQuestionnaireIds.forEach(id => {
                  const questionnaire = availableQuestionnaires.find(q => q.id === id);
                  if (questionnaire) {
                    newConfigs.set(id, {
                      questionnaireId: id,
                      questionnaire,
                      distributionType: questionnaire.type === 'baseline' ? 'onEnroll' : 'scheduled',
                      requiredOnEnroll: questionnaire.type === 'baseline',
                      scheduleInterval: questionnaire.type === 'followup' ? 30 : undefined,
                      scheduleUnit: questionnaire.type === 'followup' ? 'day' : undefined,
                      firstPushAfter: questionnaire.type === 'followup' ? 30 : undefined,
                      firstPushUnit: questionnaire.type === 'followup' ? 'day' : undefined,
                    });
                  }
                });
                setDistributionConfigs(newConfigs);
                
                // 关闭选择对话框，打开配置对话框
                setIsCreateQuestionnaireOpen(false);
                setIsDistributionConfigOpen(true);
              }}
              disabled={selectedQuestionnaireIds.length === 0}
            >
              <ClipboardList className="w-4 h-4 mr-2" />
              下一步：配置发放逻辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 配置问卷发放逻辑对话框 */}
      <Dialog open={isDistributionConfigOpen} onOpenChange={setIsDistributionConfigOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>配置问卷发放逻辑</DialogTitle>
            <DialogDescription>
              为选中的问卷配置发放时间和规则
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  <strong>配置说明：</strong>
                </p>
                <ul className="text-sm text-blue-900 mt-2 ml-4 space-y-1">
                  <li>• 基线问卷：可设置为入组必填，研究对象入组后立即需要填写</li>
                  <li>• 随访问卷：可设置定时推送，系统将在指定时间自动推送给研究对象</li>
                </ul>
              </div>

              {Array.from(distributionConfigs.values()).map((config, index) => (
                <Card key={config.questionnaireId} className="border-2">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-lg px-3 py-1">
                          {index + 1}
                        </Badge>
                        <div>
                          <CardTitle className="text-lg">{config.questionnaire.title}</CardTitle>
                          <CardDescription className="mt-1">
                            {config.questionnaire.description}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant={config.questionnaire.type === 'baseline' ? 'default' : 'outline'}>
                        {config.questionnaire.type === 'baseline' ? '基线问卷' : '随访问卷'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {config.questionnaire.type === 'baseline' ? (
                      // 基线问卷配置
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                          <input
                            type="checkbox"
                            checked={config.requiredOnEnroll}
                            onChange={(e) => {
                              const newConfigs = new Map(distributionConfigs);
                              newConfigs.set(config.questionnaireId, {
                                ...config,
                                requiredOnEnroll: e.target.checked
                              });
                              setDistributionConfigs(newConfigs);
                            }}
                            className="w-5 h-5"
                          />
                          <div className="flex-1">
                            <Label className="text-base font-medium text-green-900">
                              入组必填
                            </Label>
                            <p className="text-sm text-green-800 mt-1">
                              勾选后，研究对象入组时必须完成此问卷才能继续
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // 随访问卷配置
                      <div className="space-y-4">
                        <div>
                          <Label className="text-base">首次推送时间（相对入组时间）</Label>
                          <div className="flex gap-3 mt-2">
                            <Input
                              type="number"
                              min="1"
                              value={config.firstPushAfter || ''}
                              onChange={(e) => {
                                const newConfigs = new Map(distributionConfigs);
                                newConfigs.set(config.questionnaireId, {
                                  ...config,
                                  firstPushAfter: parseInt(e.target.value) || 1
                                });
                                setDistributionConfigs(newConfigs);
                              }}
                              placeholder="输入数字"
                              className="w-32"
                            />
                            <Select
                              value={config.firstPushUnit}
                              onValueChange={(value: 'day' | 'month') => {
                                const newConfigs = new Map(distributionConfigs);
                                newConfigs.set(config.questionnaireId, {
                                  ...config,
                                  firstPushUnit: value
                                });
                                setDistributionConfigs(newConfigs);
                              }}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="day">天后</SelectItem>
                                <SelectItem value="month">月后</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <p className="text-xs text-gray-500 mt-2">
                            例如：入组后 {config.firstPushAfter || 30} {config.firstPushUnit === 'day' ? '天' : '个月'}推送
                          </p>
                        </div>

                        <div className="border-t pt-4">
                          <Label className="text-base">重复推送间隔（可选）</Label>
                          <p className="text-sm text-gray-600 mb-3">
                            设置后将定期重复推送此问卷
                          </p>
                          <div className="flex gap-3">
                            <Input
                              type="number"
                              min="1"
                              value={config.scheduleInterval || ''}
                              onChange={(e) => {
                                const newConfigs = new Map(distributionConfigs);
                                newConfigs.set(config.questionnaireId, {
                                  ...config,
                                  scheduleInterval: parseInt(e.target.value) || undefined
                                });
                                setDistributionConfigs(newConfigs);
                              }}
                              placeholder="留空表示不重复"
                              className="w-32"
                            />
                            <Select
                              value={config.scheduleUnit}
                              onValueChange={(value: 'day' | 'month') => {
                                const newConfigs = new Map(distributionConfigs);
                                newConfigs.set(config.questionnaireId, {
                                  ...config,
                                  scheduleUnit: value
                                });
                                setDistributionConfigs(newConfigs);
                              }}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="day">天</SelectItem>
                                <SelectItem value="month">月</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          {config.scheduleInterval && (
                            <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                              <p className="text-sm text-blue-900">
                                <strong>推送规则：</strong>
                                首次在入组后 {config.firstPushAfter} {config.firstPushUnit === 'day' ? '天' : '个月'}推送，
                                之后每隔 {config.scheduleInterval} {config.scheduleUnit === 'day' ? '天' : '个月'}推送一次
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsDistributionConfigOpen(false);
              setDistributionConfigs(new Map());
              setSelectedQuestionnaireIds([]);
            }}>
              取消
            </Button>
            <Button onClick={() => {
              if (!currentGroup) return;
              
              // 添加问卷和发放配置到分组
              const newDistributions = Array.from(distributionConfigs.values());
              const selectedQuestionnaires = newDistributions.map(d => d.questionnaire);
              
              const updatedGroups = groups.map(g =>
                g.id === selectedGroupId
                  ? {
                      ...g,
                      questionnaires: [...g.questionnaires, ...selectedQuestionnaires],
                      questionnaireDistributions: [
                        ...(g.questionnaireDistributions || []),
                        ...newDistributions
                      ]
                    }
                  : g
              );
              
              setGroups(updatedGroups);
              toast.success(`成功添加 ${newDistributions.length} 个问卷并配置发放逻辑`);
              
              // 重置状态
              setIsDistributionConfigOpen(false);
              setDistributionConfigs(new Map());
              setSelectedQuestionnaireIds([]);
            }}>
              <CheckCircle className="w-4 h-4 mr-2" />
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
