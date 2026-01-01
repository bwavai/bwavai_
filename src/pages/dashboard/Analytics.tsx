import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Phone,
  Clock,
  Globe,
  Users,
  Activity,
  Download,
  Calendar,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const callVolumeData = [
  { date: 'Dec 17', calls: 2400, completed: 2100, dropped: 300 },
  { date: 'Dec 18', calls: 3200, completed: 2900, dropped: 300 },
  { date: 'Dec 19', calls: 2800, completed: 2500, dropped: 300 },
  { date: 'Dec 20', calls: 3600, completed: 3200, dropped: 400 },
  { date: 'Dec 21', calls: 4100, completed: 3800, dropped: 300 },
  { date: 'Dec 22', calls: 3800, completed: 3500, dropped: 300 },
  { date: 'Dec 23', calls: 4500, completed: 4200, dropped: 300 },
];

const languageData = [
  { name: 'English', value: 45, color: 'hsl(var(--primary))' },
  { name: 'Spanish', value: 25, color: 'hsl(var(--chart-2))' },
  { name: 'French', value: 12, color: 'hsl(var(--chart-3))' },
  { name: 'German', value: 10, color: 'hsl(var(--chart-4))' },
  { name: 'Other', value: 8, color: 'hsl(var(--chart-5))' },
];

const hourlyData = [
  { hour: '00:00', calls: 120 },
  { hour: '03:00', calls: 80 },
  { hour: '06:00', calls: 200 },
  { hour: '09:00', calls: 580 },
  { hour: '12:00', calls: 650 },
  { hour: '15:00', calls: 720 },
  { hour: '18:00', calls: 500 },
  { hour: '21:00', calls: 350 },
];

const performanceMetrics = [
  { name: 'Average Handle Time', value: '2:34', change: -12, trend: 'down' },
  { name: 'First Call Resolution', value: '78%', change: 5, trend: 'up' },
  { name: 'Customer Satisfaction', value: '4.6/5', change: 3, trend: 'up' },
  { name: 'Abandon Rate', value: '3.2%', change: -8, trend: 'down' },
];

const topFlows = [
  { name: 'Main Support IVR', calls: 12540, completion: 94 },
  { name: 'Sales Inquiry', calls: 8320, completion: 89 },
  { name: 'Billing Support', calls: 6210, completion: 91 },
  { name: 'Technical Help', calls: 4890, completion: 87 },
  { name: 'Account Services', calls: 3450, completion: 92 },
];

export default function Analytics() {
  const [dateRange, setDateRange] = useState('7d');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Monitor voice performance and call engagement metrics
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 hours</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {performanceMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.name}</p>
                  <p className="text-2xl font-bold mt-1">{metric.value}</p>
                </div>
                <div
                  className={`flex items-center gap-1 text-sm ${metric.trend === 'up' ? 'text-success' : 'text-destructive'
                    }`}
                >
                  {metric.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {Math.abs(metric.change)}%
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="w-full flex justify-start h-auto p-1 bg-muted/50 overflow-x-auto overflow-y-hidden no-scrollbar whitespace-nowrap">
          <TabsTrigger value="overview" className="flex-shrink-0">Overview</TabsTrigger>
          <TabsTrigger value="calls" className="flex-shrink-0">Call Analytics</TabsTrigger>
          <TabsTrigger value="voice" className="flex-shrink-0">Voice Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Call Volume Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Call Volume</CardTitle>
                <CardDescription>Daily calls handled vs dropped</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={callVolumeData}>
                      <defs>
                        <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorDropped" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="completed"
                        stroke="hsl(var(--primary))"
                        fillOpacity={1}
                        fill="url(#colorCompleted)"
                        strokeWidth={2}
                        name="Completed"
                      />
                      <Area
                        type="monotone"
                        dataKey="dropped"
                        stroke="hsl(var(--destructive))"
                        fillOpacity={1}
                        fill="url(#colorDropped)"
                        strokeWidth={2}
                        name="Dropped"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Language Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Language Distribution</CardTitle>
                <CardDescription>Voice audio by language</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={languageData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {languageData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {languageData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-muted-foreground">{item.name}</span>
                      <span className="font-medium ml-auto">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Performing Flows */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Call Flows</CardTitle>
              <CardDescription>Call flows ranked by volume and completion rate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topFlows.map((flow, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{flow.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {flow.calls.toLocaleString()} calls
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${flow.completion}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium text-success">{flow.completion}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calls" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hourly Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Hourly Call Distribution</CardTitle>
                <CardDescription>Peak hours for incoming calls</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="calls" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Call Duration */}
            <Card>
              <CardHeader>
                <CardTitle>Average Call Duration</CardTitle>
                <CardDescription>Trending over the past week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={callVolumeData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="completed"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--chart-2))' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Real-time Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <Phone className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-3xl font-bold">147</p>
                <p className="text-sm text-muted-foreground">Active Calls</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Clock className="h-8 w-8 text-chart-2 mx-auto mb-2" />
                <p className="text-3xl font-bold">0:42</p>
                <p className="text-sm text-muted-foreground">Avg Wait Time</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Users className="h-8 w-8 text-chart-3 mx-auto mb-2" />
                <p className="text-3xl font-bold">23</p>
                <p className="text-sm text-muted-foreground">In Queue</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Activity className="h-8 w-8 text-chart-4 mx-auto mb-2" />
                <p className="text-3xl font-bold">98.7%</p>
                <p className="text-sm text-muted-foreground">System Uptime</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="voice" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Voice Generation Stats</CardTitle>
                <CardDescription>Audio files generated over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={callVolumeData}>
                      <defs>
                        <linearGradient id="colorGenerated" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="calls"
                        stroke="hsl(var(--chart-3))"
                        fillOpacity={1}
                        fill="url(#colorGenerated)"
                        strokeWidth={2}
                        name="Generated"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Voice Style Usage</CardTitle>
                <CardDescription>Distribution of voice styles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { style: 'Professional', value: 45 },
                    { style: 'Friendly', value: 28 },
                    { style: 'Calm', value: 15 },
                    { style: 'Energetic', value: 8 },
                    { style: 'Formal', value: 4 },
                  ].map((item, index) => (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{item.style}</span>
                        <span className="text-muted-foreground">{item.value}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
