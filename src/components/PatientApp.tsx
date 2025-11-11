import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { 
  Home, Calendar, Activity, MessageSquare, User,
  Heart, TrendingUp, Pill, Apple, Dumbbell,
  FileText, Phone, ChevronRight, CheckCircle,
  Clock, Bell, Camera, Upload
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';

export default function PatientApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [consultMessage, setConsultMessage] = useState('');

  // 完成任务
  const handleCompleteTask = (taskName: string) => {
    toast.success(`${taskName}任务已完成`);
  };

  // 查看全部待办
  const handleViewAllTasks = () => {
    toast.info('查看全部待办事项');
  };

  // 上传指标数据
  const handleUploadData = () => {
    toast.info('打开指标上传页面');
    setActiveTab('indicators');
  };

  // 快捷功能点击
  const handleQuickAction = (label: string) => {
    if (label === '在线咨询') {
      setActiveTab('consult');
    } else if (label === '复诊挂号') {
      toast.info('打开复诊挂号页面');
    } else if (label === '用药指导') {
      toast.info('查看用药指导详情');
    } else if (label === '健康档案') {
      toast.info('查看健康档案');
    }
  };

  // 查看健康宣教文章
  const handleViewArticle = (title: string) => {
    toast.info(`查看文章：${title}`);
  };

  // 查看随访计划详情
  const handleViewPlanDetail = () => {
    toast.info('查看随访计划详情');
  };

  // 拍照上传指标
  const handleCameraUpload = () => {
    toast.success('打开相机拍照');
  };

  // 手动录入指标
  const handleManualInput = () => {
    toast.info('打开手动录入页面');
  };

  // 发送咨询消息
  const handleSendConsult = () => {
    if (!consultMessage.trim()) {
      toast.error('请输入咨询内容');
      return;
    }
    toast.success('消息已发送，AI助手正在回复...');
    setConsultMessage('');
  };

  // 上传图片到咨询
  const handleUploadImage = () => {
    toast.info('选择图片上传');
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen pb-20">
      {/* 顶部导航 */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white">您好，张先生</h1>
            <p className="text-purple-100 text-sm mt-1">今天是您出院后第10天</p>
          </div>
          <Avatar className="w-12 h-12 border-2 border-white cursor-pointer" onClick={() => setActiveTab('profile')}>
            <AvatarFallback className="bg-purple-500 text-white">张</AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* 主内容 */}
      <div className="p-4 space-y-4">
        {activeTab === 'home' && (
          <>
            {/* 今日待办 */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    今日待办
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={handleViewAllTasks}>
                    查看全部
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { 
                    title: '用药提醒', 
                    desc: '早餐后服用硝苯地平缓释片', 
                    time: '08:00',
                    status: 'pending',
                    icon: Pill
                  },
                  { 
                    title: '血压监测', 
                    desc: '请测量并记录您的血压', 
                    time: '09:00',
                    status: 'pending',
                    icon: Heart
                  },
                  { 
                    title: '运动打卡', 
                    desc: '完成30分钟散步运动', 
                    time: '16:00',
                    status: 'todo',
                    icon: Dumbbell
                  },
                ].map((task, index) => {
                  const Icon = task.icon;
                  return (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          task.status === 'completed' ? 'bg-green-100' : 'bg-purple-100'
                        }`}>
                          <Icon className={`w-5 h-5 ${
                            task.status === 'completed' ? 'text-green-600' : 'text-purple-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-900">{task.title}</span>
                            <Badge variant="outline" className="text-xs">{task.time}</Badge>
                          </div>
                          <p className="text-gray-600 text-sm mt-1">{task.desc}</p>
                        </div>
                        {task.status === 'pending' && (
                          <Button size="sm" onClick={() => handleCompleteTask(task.title)}>
                            去完成
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* 健康数据概览 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  今日健康数据
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 bg-red-50 rounded-lg cursor-pointer hover:bg-red-100 transition-colors" onClick={() => toast.info('查看血压详细记录')}>
                    <div className="flex items-center gap-2 mb-2">
                      <Heart className="w-5 h-5 text-red-600" />
                      <span className="text-gray-700">血压</span>
                    </div>
                    <div className="text-red-600">145/92</div>
                    <p className="text-red-500 text-xs mt-1">偏高 · 08:30</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => toast.info('查看血糖详细记录')}>
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-700">血糖</span>
                    </div>
                    <div className="text-blue-600">6.8</div>
                    <p className="text-blue-500 text-xs mt-1">正常 · 07:00</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-3" onClick={handleUploadData}>
                  <Upload className="w-4 h-4 mr-2" />
                  上传指标数据
                </Button>
              </CardContent>
            </Card>

            {/* 快捷功能 */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { icon: Calendar, label: '复诊挂号', color: 'bg-blue-100 text-blue-600' },
                { icon: Pill, label: '用药指导', color: 'bg-green-100 text-green-600' },
                { icon: FileText, label: '健康档案', color: 'bg-orange-100 text-orange-600' },
                { icon: MessageSquare, label: '在线咨询', color: 'bg-purple-100 text-purple-600' },
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={index}
                    className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg hover:shadow-md transition-shadow"
                    onClick={() => handleQuickAction(item.label)}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${item.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-gray-700 text-xs">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 健康宣教 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  健康宣教
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { title: '高血压患者的饮食建议', category: '饮食指导', time: '2天前' },
                  { title: '如何正确测量血压', category: '健康知识', time: '5天前' },
                ].map((article, index) => (
                  <div 
                    key={index} 
                    className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleViewArticle(article.title)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-gray-900">{article.title}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{article.category}</Badge>
                          <span className="text-gray-400 text-xs">{article.time}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'plan' && (
          <Card>
            <CardHeader>
              <CardTitle>我的随访计划</CardTitle>
            </CardHeader>
            <CardContent>
              {/* 进度条 */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm">整体完成度</span>
                  <span className="text-purple-600">40%</span>
                </div>
                <Progress value={40} className="h-2" />
              </div>

              {/* 随访任务列表 */}
              <div className="space-y-3">
                {[
                  { 
                    date: '出院后1天', 
                    task: '健康档案', 
                    status: 'completed',
                    content: '已推送您的健康档案'
                  },
                  { 
                    date: '出院后3天', 
                    task: '复诊提醒', 
                    status: 'completed',
                    content: '请于出院后14天复诊'
                  },
                  { 
                    date: '出院后7天', 
                    task: '用药指导', 
                    status: 'current',
                    content: '查看您的用药方案和注意事项'
                  },
                  { 
                    date: '出院后14天', 
                    task: '随访问卷', 
                    status: 'scheduled',
                    content: '填写健康状况问卷'
                  },
                  { 
                    date: '出院后30天', 
                    task: '复诊提醒', 
                    status: 'scheduled',
                    content: '门诊复查'
                  },
                ].map((item, index) => (
                  <div 
                    key={index} 
                    className={`p-4 rounded-lg border-l-4 cursor-pointer hover:shadow-md transition-shadow ${
                      item.status === 'completed' 
                        ? 'bg-green-50 border-green-500' 
                        : item.status === 'current'
                        ? 'bg-purple-50 border-purple-500'
                        : 'bg-gray-50 border-gray-300'
                    }`}
                    onClick={() => item.status === 'current' && handleViewPlanDetail()}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        item.status === 'completed' 
                          ? 'bg-green-500' 
                          : item.status === 'current'
                          ? 'bg-purple-500'
                          : 'bg-gray-300'
                      }`}>
                        {item.status === 'completed' ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <Clock className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900">{item.task}</span>
                          <Badge variant="outline" className="text-xs">{item.date}</Badge>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">{item.content}</p>
                        {item.status === 'current' && (
                          <Button size="sm" className="mt-2" onClick={(e) => {
                            e.stopPropagation();
                            handleViewPlanDetail();
                          }}>
                            查看详情
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'indicators' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>指标监测</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={handleCameraUpload}
                  >
                    <Camera className="w-6 h-6" />
                    拍照上传
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={handleManualInput}
                  >
                    <Upload className="w-6 h-6" />
                    手动录入
                  </Button>
                </div>

                <div>
                  <h4 className="text-gray-900 mb-3">最近记录</h4>
                  <div className="space-y-2">
                    {[
                      { type: '血压', value: '145/92 mmHg', status: 'high', time: '今天 08:30' },
                      { type: '血糖', value: '6.8 mmol/L', status: 'normal', time: '今天 07:00' },
                      { type: '血压', value: '138/88 mmHg', status: 'normal', time: '昨天 08:30' },
                      { type: '心率', value: '72 次/分', status: 'normal', time: '昨天 08:30' },
                    ].map((record, index) => (
                      <div 
                        key={index} 
                        className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => toast.info(`查看${record.type}详细记录`)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${
                              record.status === 'high' ? 'bg-red-500' : 'bg-green-500'
                            }`}></div>
                            <div>
                              <span className="text-gray-700">{record.type}</span>
                              <span className={`ml-2 ${
                                record.status === 'high' ? 'text-red-600' : 'text-gray-900'
                              }`}>{record.value}</span>
                            </div>
                          </div>
                          <span className="text-gray-400 text-sm">{record.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'consult' && (
          <Card>
            <CardHeader>
              <CardTitle>在线咨询</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* 医生信息 */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-blue-500 text-white">李医</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-gray-900">李医生</div>
                      <p className="text-gray-600 text-sm">心内科 · 主治医师</p>
                    </div>
                  </div>
                </div>

                {/* 聊天记录 */}
                <div className="space-y-3 min-h-[300px]">
                  <div className="flex gap-2">
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className="bg-gray-200 text-gray-600">张</AvatarFallback>
                    </Avatar>
                    <div className="bg-gray-100 rounded-lg p-3 max-w-[80%]">
                      <p className="text-gray-900">医生您好，我最近血压有点高，该怎么办？</p>
                      <p className="text-gray-400 text-xs mt-1">10:30</p>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-row-reverse">
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className="bg-blue-500 text-white">AI</AvatarFallback>
                    </Avatar>
                    <div className="bg-blue-500 text-white rounded-lg p-3 max-w-[80%]">
                      <p>您好，根据您的情况，建议您：</p>
                      <p className="mt-2">1. 按时服药，不要漏服</p>
                      <p>2. 注意饮食清淡，减少盐分摄入</p>
                      <p>3. 避免情绪激动</p>
                      <p>4. 如持续升高请及时就诊</p>
                      <p className="text-blue-100 text-xs mt-2">10:31 · AI助手回复</p>
                    </div>
                  </div>
                </div>

                {/* 输入框 */}
                <div className="space-y-2">
                  <Textarea 
                    placeholder="输入您的问题..." 
                    rows={3}
                    value={consultMessage}
                    onChange={(e) => setConsultMessage(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={handleUploadImage}>
                      <Camera className="w-4 h-4 mr-2" />
                      图片
                    </Button>
                    <Button className="flex-1" onClick={handleSendConsult}>发送</Button>
                  </div>
                  <p className="text-gray-500 text-xs text-center">
                    由AI智能助手优先回复，医生会在稍后查看
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'profile' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>个人信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback className="bg-purple-100 text-purple-600 text-xl">
                      张
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-gray-900">张三</div>
                    <p className="text-gray-600 text-sm">65岁 · 男</p>
                  </div>
                </div>
                
                <div className="space-y-2 pt-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toast.info('查看联系方式')}>
                    <span className="text-gray-700">联系电话</span>
                    <span className="text-gray-900">138****1234</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toast.info('查看主治医生信息')}>
                    <span className="text-gray-700">主治医生</span>
                    <span className="text-gray-900">李医生</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">入院日期</span>
                    <span className="text-gray-900">2024-10-15</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>健康档案</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-gray-700 mb-2">主要诊断</div>
                  <p className="text-gray-900">高血压、糖尿病</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-gray-700 mb-2">既往史</div>
                  <p className="text-gray-900">高血压病史10年，糖尿病病史5年</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-gray-700 mb-2">过敏史</div>
                  <p className="text-gray-900">青霉素过敏</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-gray-700 mb-2">当前用药</div>
                  <div className="space-y-1 mt-2">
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
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* 底部导航 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t">
        <div className="max-w-md mx-auto flex items-center justify-around p-2">
          {[
            { key: 'home', icon: Home, label: '首页' },
            { key: 'plan', icon: Calendar, label: '随访计划' },
            { key: 'indicators', icon: Activity, label: '指标监测' },
            { key: 'consult', icon: MessageSquare, label: '咨询' },
            { key: 'profile', icon: User, label: '我的' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="flex flex-col items-center gap-1 p-2 min-w-[60px]"
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-600' : 'text-gray-400'}`} />
                <span className={`text-xs ${isActive ? 'text-purple-600' : 'text-gray-600'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
