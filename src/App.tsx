import { useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import PathwayManagement from './components/PathwayManagement';
import PatientManagement from './components/PatientManagement';
import PatientPathwayMatch from './components/PatientPathwayMatch';
import HIVManagement from './components/HIVManagement';
import PatientApp from './components/PatientApp';
import DoctorMobile from './components/DoctorMobile';
import QuestionnaireManagement from './components/QuestionnaireManagement';
import KnowledgeManagement from './components/KnowledgeManagement';
import IndicatorManagement from './components/IndicatorManagement';
import TaskTypeManagement from './components/TaskTypeManagement';
import PathwayApproval from './components/PathwayApproval';
import { Activity, Users, Route, FileText, Smartphone, Stethoscope, ClipboardList, BookOpen, TrendingUp, FolderTree, CheckSquare, GitMerge } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

type MenuItemType = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const menuItems: MenuItemType[] = [
  { id: 'admin', label: '数据概览', icon: Activity },
  { id: 'patients', label: '患者管理', icon: Users },
  { id: 'pathway', label: '路径管理', icon: Route },
  { id: 'match', label: '路径匹配', icon: GitMerge },
  { id: 'approval', label: '审批管理', icon: CheckSquare },
  { id: 'tasktypes', label: '任务类型', icon: FolderTree },
  { id: 'indicators', label: '指标管理', icon: TrendingUp },
  { id: 'hiv', label: '管理研究分组', icon: FileText },
  { id: 'questionnaire', label: '问卷管理', icon: ClipboardList },
  { id: 'knowledge', label: '知识库', icon: BookOpen },
];

export default function App() {
  const [activeMenu, setActiveMenu] = useState('admin');
  const [userRole, setUserRole] = useState<'admin' | 'doctor' | 'patient'>('admin');

  const renderContent = () => {
    switch(activeMenu) {
      case 'admin': return <AdminDashboard />;
      case 'patients': return <PatientManagement />;
      case 'pathway': return <PathwayManagement />;
      case 'match': return <PatientPathwayMatch />;
      case 'approval': return <PathwayApproval />;
      case 'tasktypes': return <TaskTypeManagement />;
      case 'indicators': return <IndicatorManagement />;
      case 'hiv': return <HIVManagement />;
      case 'questionnaire': return <QuestionnaireManagement />;
      case 'knowledge': return <KnowledgeManagement />;
      default: return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" richColors />
      
      {/* 顶部栏 */}
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-blue-600">智能患者管理系统</h1>
            <div className="flex gap-2">
              <button
                onClick={() => setUserRole('admin')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  userRole === 'admin' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                管理端
              </button>
              <button
                onClick={() => setUserRole('doctor')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  userRole === 'doctor' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                医生端
              </button>
              <button
                onClick={() => setUserRole('patient')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  userRole === 'patient' 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                患者端
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 管理端 - 左侧菜单 + 右侧内容 */}
      {userRole === 'admin' && (
        <div className="flex h-[calc(100vh-61px)]">
          {/* 左侧菜单 */}
          <div className="w-64 bg-white border-r overflow-y-auto">
            <nav className="p-4 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveMenu(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      isActive 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 右侧内容区 */}
          <div className="flex-1 overflow-y-auto">
            {renderContent()}
          </div>
        </div>
      )}

      {/* 医生端 */}
      {userRole === 'doctor' && (
        <DoctorMobile />
      )}

      {/* 患者端 */}
      {userRole === 'patient' && (
        <PatientApp />
      )}
    </div>
  );
}
