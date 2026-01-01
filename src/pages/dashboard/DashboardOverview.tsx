import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import {
  Mic,
  GitBranch,
  Phone,
  TrendingUp,
  Plus,
  Play,
  Globe,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { WaveformAnimation } from '@/components/WaveformAnimation';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockChartData = [
  { name: 'Mon', calls: 4000, generated: 2400 },
  { name: 'Tue', calls: 3000, generated: 1398 },
  { name: 'Wed', calls: 2000, generated: 9800 },
  { name: 'Thu', calls: 2780, generated: 3908 },
  { name: 'Fri', calls: 1890, generated: 4800 },
  { name: 'Sat', calls: 2390, generated: 3800 },
  { name: 'Sun', calls: 3490, generated: 4300 },
];

const recentActivity = [
  { id: 1, type: 'voice', title: 'Welcome Message Generated', time: '2 min ago', status: 'completed' },
  { id: 2, type: 'flow', title: 'Support IVR Updated', time: '15 min ago', status: 'completed' },
  { id: 3, type: 'voice', title: 'Spanish Translation', time: '1 hour ago', status: 'processing' },
  { id: 4, type: 'flow', title: 'Sales Call Flow Created', time: '2 hours ago', status: 'completed' },
];

export default function DashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    voiceProjects: 5,
    callFlows: 3,
    audioGenerated: 124,
    callsHandled: 45231,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // In a real app, you would fetch Firestore data here
    setLoading(false);
  }, [user]);

  const statCards = [
    {
      title: 'Voice Projects',
      value: stats.voiceProjects,
      icon: Mic,
      change: '+12%',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Call Flows',
      value: stats.callFlows,
      icon: GitBranch,
      change: '+8%',
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
    },
    {
      title: 'Audio Generated',
      value: stats.audioGenerated,
      icon: Phone,
      change: '+23%',
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
    },
    {
      title: 'Calls Handled',
      value: stats.callsHandled.toLocaleString(),
      icon: TrendingUp,
      change: '+45%',
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">
            Welcome back, {user?.displayName?.split(' ')[0] || 'there'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your voice automation today.
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link to="/dashboard/voice">
              <Plus className="mr-2 h-4 w-4" />
              Generate Voice
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/dashboard/call-flows">
              <GitBranch className="mr-2 h-4 w-4" />
              New Call Flow
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="stat-card" style={{ animationDelay: `${index * 100}ms` }}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className={`h-12 w-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <span className="text-sm font-medium text-success">{stat.change}</span>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Usage Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Activity</CardTitle>
            <CardDescription>Calls handled and audio generated this week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorGenerated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs" stroke="hsl(var(--muted-foreground))" />
                  <YAxis className="text-xs" stroke="hsl(var(--muted-foreground))" />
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
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorCalls)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="generated"
                    stroke="hsl(var(--chart-2))"
                    fillOpacity={1}
                    fill="url(#colorGenerated)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest voice automation actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center ${activity.type === 'voice' ? 'bg-primary/10' : 'bg-chart-2/10'
                      }`}
                  >
                    {activity.type === 'voice' ? (
                      <Mic className="h-4 w-4 text-primary" />
                    ) : (
                      <GitBranch className="h-4 w-4 text-chart-2" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{activity.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{activity.time}</span>
                      {activity.status === 'processing' && (
                        <span className="text-xs text-warning">Processing...</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card hover:shadow-soft transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-xl bg-gradient-primary flex items-center justify-center">
                <WaveformAnimation size="sm" barCount={5} />
              </div>
              <div>
                <h3 className="font-semibold">Quick Generate</h3>
                <p className="text-sm text-muted-foreground">Create voice audio instantly</p>
              </div>
            </div>
            <Button className="w-full mt-4" asChild>
              <Link to="/dashboard/voice">
                <Play className="mr-2 h-4 w-4" />
                Start Now
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card hover:shadow-soft transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-xl bg-chart-2/20 flex items-center justify-center">
                <Globe className="h-7 w-7 text-chart-2" />
              </div>
              <div>
                <h3 className="font-semibold">50+ Languages</h3>
                <p className="text-sm text-muted-foreground">Multilingual voice support</p>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link to="/dashboard/voice">Explore Languages</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card hover:shadow-soft transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-xl bg-chart-3/20 flex items-center justify-center">
                <Zap className="h-7 w-7 text-chart-3" />
              </div>
              <div>
                <h3 className="font-semibold">API Access</h3>
                <p className="text-sm text-muted-foreground">Integrate with your systems</p>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link to="/dashboard/settings">View API Keys</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
