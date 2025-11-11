import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, UserCheck, MessageSquare, Calendar, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const mockTrendData = [
  { month: '7月', patients: 45 },
  { month: '8月', patients: 52 },
  { month: '9月', patients: 61 },
  { month: '10月', patients: 58 },
  { month: '11月', patients: 73 },
  { month: '12月', patients: 89 },
];

const mockCoverageData = [
  { month: '7月', rate: 78 },
  { month: '8月', rate: 82 },
  { month: '9月', rate: 85 },
  { month: '10月', rate: 88 },
  { month: '11月', rate: 91 },
  { month: '12月', rate: 94 },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">服务中患者</CardTitle>
            <Users className="w-5 h-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-blue-600">289</div>
            <p className="text-gray-500 text-xs mt-1">较上月 +12.5%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">累计管理患者</CardTitle>
            <UserCheck className="w-5 h-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-green-600">1,247</div>
            <p className="text-gray-500 text-xs mt-1">历史累计</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">待回复咨询</CardTitle>
            <MessageSquare className="w-5 h-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-orange-600">23</div>
            <p className="text-gray-500 text-xs mt-1">需及时处理</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-gray-600">今日随访任务</CardTitle>
            <Calendar className="w-5 h-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-purple-600">45</div>
            <p className="text-gray-500 text-xs mt-1">已完成 32/45</p>
          </CardContent>
        </Card>
      </div>

      {/* 图表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              近6个月服务患者数趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="patients" stroke="#3b82f6" strokeWidth={2} name="患者数" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              近6个月随访覆盖率
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockCoverageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="rate" fill="#10b981" name="覆盖率 (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 待办事项 */}
      <Card>
        <CardHeader>
          <CardTitle>今日待办事项</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { task: '审核新增随访路径', count: 3, type: 'warning' },
              { task: '确认患者画像变更', count: 8, type: 'info' },
              { task: '处理异常指标告警', count: 5, type: 'danger' },
              { task: '审核问卷评估结果', count: 12, type: 'success' },
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">{item.task}</span>
                <span className={`px-3 py-1 rounded-full text-white text-sm ${
                  item.type === 'warning' ? 'bg-orange-500' :
                  item.type === 'info' ? 'bg-blue-500' :
                  item.type === 'danger' ? 'bg-red-500' :
                  'bg-green-500'
                }`}>
                  {item.count} 项
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
