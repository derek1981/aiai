import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  User, MessageSquare, Calendar, QrCode, 
  Users, TrendingUp, ChevronRight, Clock,
  Phone, FileText, Heart, Activity
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';

interface DoctorPatient {
  id: number;
  name: string;
  diagnosis: string;
  status: 'in-hospital' | 'discharged';
  unreadMessages: number;
  lastContact: string;
}

interface Schedule {
  id: number;
  date: string;
  time: string;
  slots: number;
  booked: number;
}

const initialPatients: DoctorPatient[] = [
  { 
    id: 1, 
    name: '张三', 
    diagnosis: '高血压、糖尿病', 
    status: 'in-hospital',
    unreadMessages: 2,
    lastContact: '2小时前'
  },
  { 
    id: 2, 
    name: '李四', 
    diagnosis: '冠心病', 
    status: 'discharged',
    unreadMessages: 0,
    lastContact: '昨天'
  },
  { 
    id: 3, 
    name: '王五', 
    diagnosis: '心力衰竭', 
    status: 'discharged',
    unreadMessages: 5,
    lastContact: '30分钟前'
  },
];

const initialSchedules: Schedule[] = [
  { id: 1, date: '2024-11-05', time: '14:00-17:00', slots: 5, booked: 2 },
  { id: 2, date: '2024-11-06', time: '09:00-12:00', slots: 3, booked: 3 },
  { id: 3, date: '2024-11-07', time: '14:00-17:00', slots: 5, booked: 0 },
];

export default function DoctorMobile() {
  const [patients, setPatients] = useState<DoctorPatient[]>(initialPatients);
  const [selectedPatient, setSelectedPatient] = useState<DoctorPatient | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    startTime: '',
    endTime: '',
    slots: 5
  });

  // 打开患者详情
  const handleOpenPatient = (patient: DoctorPatient) => {
    setSelectedPatient(patient);
    if (patient.unreadMessages > 0) {
      // 标记消息已读
      setPatients(patients.map(p => 
        p.id === patient.id ? { ...p, unreadMessages: 0 } : p
      ));
    }
  };

  // 发送消息
  const handleSendMessage = () => {
    toast.success(`已向${selectedPatient?.name}发送消息`);
  };

  // 拨打电话
  const handleCallPhone = () => {
    toast.info(`正在呼叫${selectedPatient?.name}...`);
  };

  // 查看病历
  const handleViewRecord = () => {
    toast.info('查看病历详情');
  };

  // 添加排班
  const handleAddSchedule = () => {
    if (!scheduleForm.date || !scheduleForm.startTime || !scheduleForm.endTime) {
      toast.error('请填写完整的排班信息');
      return;
    }
    const newSchedule: Schedule = {
      id: schedules.length + 1,
      date: scheduleForm.date,
      time: `${scheduleForm.startTime}-${scheduleForm.endTime}`,
      slots: scheduleForm.slots,
      booked: 0
    };
    setSchedules([...schedules, newSchedule]);
    toast.success('排班已添加');
    setIsAddScheduleOpen(false);
    setScheduleForm({ date: '', startTime: '', endTime: '', slots: 5 });
  };

  // 查看预约列表
  const handleViewAppointments = (schedule: Schedule) => {
    toast.info(`查看${schedule.date}的预约列表`);
  };

  // 保存二维码
  const handleSaveQRCode = () => {
    toast.success('二维码已保存到本地');
  };

  // 点击消息卡片
  const handleMessageClick = (patientName: string) => {
    const patient = patients.find(p => p.name === patientName);
    if (patient) {
      setSelectedPatient(patient);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* 医生信息头部 */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16 border-2 border-white">
            <AvatarFallback className="bg-blue-500 text-white">李医</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-white">李医生</h2>
            <p className="text-blue-100 text-sm">心内科 · 主治医师</p>
          </div>
        </div>

        {/* 统计概览 */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <div className="text-blue-100 text-sm">服务中患者</div>
            <div className="text-white mt-1">{patients.length} 人</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <div className="text-blue-100 text-sm">未回复消息</div>
            <div className="text-white mt-1">{patients.reduce((sum, p) => sum + p.unreadMessages, 0)} 条</div>
          </div>
        </div>
      </div>

      {/* 主要功能 */}
      <div className="p-4">
        <Tabs defaultValue="patients">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="patients">患者</TabsTrigger>
            <TabsTrigger value="messages">消息</TabsTrigger>
            <TabsTrigger value="schedule">排班</TabsTrigger>
          </TabsList>

          <TabsContent value="patients" className="space-y-3 mt-4">
            {/* 患者分组 */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Badge className="whitespace-nowrap cursor-pointer">全部 ({patients.length})</Badge>
              <Badge variant="outline" className="whitespace-nowrap cursor-pointer">
                在院 ({patients.filter(p => p.status === 'in-hospital').length})
              </Badge>
              <Badge variant="outline" className="whitespace-nowrap cursor-pointer">
                出院 ({patients.filter(p => p.status === 'discharged').length})
              </Badge>
              <Badge variant="outline" className="whitespace-nowrap bg-red-50 text-red-800 border-red-200 cursor-pointer">
                待回复 ({patients.filter(p => p.unreadMessages > 0).length})
              </Badge>
            </div>

            {/* 患者列表 */}
            <div className="space-y-2">
              {patients.map((patient) => (
                <Card 
                  key={patient.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleOpenPatient(patient)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-gray-200">
                            {patient.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-900">{patient.name}</span>
                            {patient.status === 'in-hospital' && (
                              <Badge className="bg-green-100 text-green-800 text-xs">在院</Badge>
                            )}
                            {patient.unreadMessages > 0 && (
                              <Badge className="bg-red-500 text-white text-xs h-5">
                                {patient.unreadMessages}
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mt-1">{patient.diagnosis}</p>
                          <p className="text-gray-400 text-xs mt-1">
                            最后联系：{patient.lastContact}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="messages" className="space-y-3 mt-4">
            <div className="space-y-2">
              {[
                { patient: '张三', message: '医生您好，我最近血压有点高...', time: '2小时前', unread: true },
                { patient: '王五', message: '我的药快吃完了，需要复诊...', time: '30分钟前', unread: true },
                { patient: '李四', message: '谢谢医生的指导', time: '昨天', unread: false },
              ].map((msg, index) => (
                <Card 
                  key={index} 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${msg.unread ? 'border-blue-300' : ''}`}
                  onClick={() => handleMessageClick(msg.patient)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-gray-200">
                          {msg.patient.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className={msg.unread ? 'text-gray-900' : 'text-gray-600'}>
                            {msg.patient}
                          </span>
                          <span className="text-gray-400 text-xs">{msg.time}</span>
                        </div>
                        <p className={`text-sm mt-1 ${msg.unread ? 'text-gray-900' : 'text-gray-500'}`}>
                          {msg.message}
                        </p>
                      </div>
                      {msg.unread && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-gray-900">加号排班</h3>
              <Dialog open={isAddScheduleOpen} onOpenChange={setIsAddScheduleOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">添加排班</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>添加加号排班</DialogTitle>
                    <DialogDescription>设置加号时间和人数</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>日期</Label>
                      <Input 
                        type="date" 
                        value={scheduleForm.date}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>时间段</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input 
                          type="time" 
                          placeholder="开始时间"
                          value={scheduleForm.startTime}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                        />
                        <Input 
                          type="time" 
                          placeholder="结束时间"
                          value={scheduleForm.endTime}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>加号人数</Label>
                      <Input 
                        type="number" 
                        placeholder="可加号数量"
                        value={scheduleForm.slots}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, slots: parseInt(e.target.value) || 5 })}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsAddScheduleOpen(false)}>取消</Button>
                      <Button onClick={handleAddSchedule}>保存</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-2">
              {schedules.map((schedule) => (
                <Card key={schedule.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <span className="text-gray-900">{schedule.date}</span>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">{schedule.time}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-gray-900">
                          {schedule.booked} / {schedule.slots}
                        </div>
                        <p className="text-gray-500 text-xs mt-1">已预约/总数</p>
                      </div>
                    </div>
                    {schedule.booked > 0 && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full mt-3"
                        onClick={() => handleViewAppointments(schedule)}
                      >
                        查看预约列表
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* 绑定二维码 */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <QrCode className="w-5 h-5" />
              患者绑定二维码
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors" onClick={handleSaveQRCode}>
                <QrCode className="w-32 h-32 text-gray-400" />
              </div>
              <p className="text-gray-600 text-sm mt-3 text-center">
                患者扫码即可绑定您的个人主页
              </p>
              <Button variant="outline" size="sm" className="mt-3" onClick={handleSaveQRCode}>
                保存二维码
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 患者详情弹窗 */}
      <Dialog open={!!selectedPatient} onOpenChange={() => setSelectedPatient(null)}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>患者详情</DialogTitle>
            <DialogDescription>查看患者基本信息和随访情况</DialogDescription>
          </DialogHeader>
          {selectedPatient && (
            <div className="space-y-4">
              {/* 基本信息 */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-blue-100 text-blue-600">
                      {selectedPatient.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-gray-900">{selectedPatient.name}</div>
                    <p className="text-gray-600 text-sm">65岁 · 男</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">138****1234</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{selectedPatient.diagnosis}</span>
                  </div>
                </div>
              </div>

              {/* 快捷操作 */}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="flex items-center gap-2" onClick={handleSendMessage}>
                  <MessageSquare className="w-4 h-4" />
                  发送消息
                </Button>
                <Button variant="outline" className="flex items-center gap-2" onClick={handleCallPhone}>
                  <Phone className="w-4 h-4" />
                  拨打电话
                </Button>
              </div>

              {/* 随访计划 */}
              <div>
                <h4 className="text-gray-900 mb-2">随访计划</h4>
                <div className="space-y-2">
                  {[
                    { task: '用药指导', date: '出院后7天', status: 'pending' },
                    { task: '随访问卷', date: '出院后14天', status: 'scheduled' },
                  ].map((item, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-gray-900 text-sm">{item.task}</div>
                          <p className="text-gray-500 text-xs mt-1">{item.date}</p>
                        </div>
                        {item.status === 'pending' && (
                          <Badge className="bg-orange-100 text-orange-800">进行中</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 最新指标 */}
              <div>
                <h4 className="text-gray-900 mb-2">最新指标</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Heart className="w-4 h-4 text-red-600" />
                      <span className="text-gray-700 text-sm">血压</span>
                    </div>
                    <div className="text-red-600 text-sm">145/92</div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Activity className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-700 text-sm">血糖</span>
                    </div>
                    <div className="text-blue-600 text-sm">6.8</div>
                  </div>
                </div>
              </div>

              {/* 就诊记录 */}
              <div>
                <h4 className="text-gray-900 mb-2">最近就诊</h4>
                <div className="space-y-2">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <div className="flex-1">
                        <div className="text-gray-900 text-sm">出院小结</div>
                        <p className="text-gray-500 text-xs mt-1">2024-10-20</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={handleViewRecord}>查看</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
