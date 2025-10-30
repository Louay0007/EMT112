import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  TrendingUp,
  Activity,
  Plus,
  Eye,
  Settings,
  Bell,
  CheckCircle,
  AlertCircle,
  Clock,
  UserPlus,
  FileText,
  BarChart3,
  ArrowRight,
  RefreshCw,
  Star,
  Target,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { adminApi, AdminUser, AdminEvent } from '@/services/adminApi';

interface DashboardStats {
  totalUsers: number;
  totalEvents: number;
  activeEvents: number;
  pendingRegistrations: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
  recentActivities: ActivityItem[];
}

interface ActivityItem {
  id: string;
  type: 'user_created' | 'event_created' | 'registration_approved' | 'system_update';
  title: string;
  description: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info';
}

const StatCard = ({
  title,
  value,
  change,
  icon: Icon,
  trend,
  color = 'blue',
  href
}: {
  title: string;
  value: number | string;
  change?: string;
  icon: any;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
  href?: string;
}) => {
  const cardContent = (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className={`p-3 rounded-xl bg-${color}-50 border border-${color}-100`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-card-foreground">{value}</p>
        </div>
      </div>
      {change && (
        <div className={`flex items-center space-x-1 text-sm ${
          trend === 'up' ? 'text-green-600' :
          trend === 'down' ? 'text-red-600' :
          'text-muted-foreground'
        }`}>
          <TrendingUp className={`w-4 h-4 ${trend === 'down' ? 'rotate-180' : ''}`} />
          <span>{change}</span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link to={href}>
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer group">
          <CardContent className="p-6">
            {cardContent}
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        {cardContent}
      </CardContent>
    </Card>
  );
};

const QuickActionCard = ({
  title,
  description,
  icon: Icon,
  href,
  color = 'blue',
  variant = 'default'
}: {
  title: string;
  description: string;
  icon: any;
  href: string;
  color?: string;
  variant?: 'default' | 'outline';
}) => (
  <Link to={href}>
    <Card className={`hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer group ${
      variant === 'outline' ? 'border-2 border-dashed' : ''
    }`}>
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-xl bg-${color}-50 border border-${color}-100 group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-6 h-6 text-${color}-600`} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-card-foreground group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {description}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-300" />
        </div>
      </CardContent>
    </Card>
  </Link>
);

const ActivityItemComponent = ({ activity }: { activity: ActivityItem }) => {
  const getStatusIcon = () => {
    switch (activity.status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Bell className="w-4 h-4 text-blue-500" />;
    }
  };

  const getActivityIcon = () => {
    switch (activity.type) {
      case 'user_created':
        return <UserPlus className="w-4 h-4" />;
      case 'event_created':
        return <Calendar className="w-4 h-4" />;
      case 'registration_approved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex-shrink-0">
        {getActivityIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium text-card-foreground truncate">
            {activity.title}
          </p>
          {getStatusIcon()}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {activity.description}
        </p>
      </div>
      <div className="flex-shrink-0 text-xs text-muted-foreground">
        {new Date(activity.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
};

const SystemStatusCard = ({
  health
}: {
  health: 'healthy' | 'warning' | 'critical'
}) => {
  const getStatusColor = () => {
    switch (health) {
      case 'healthy':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical':
        return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const getStatusText = () => {
    switch (health) {
      case 'healthy':
        return 'All Systems Operational';
      case 'warning':
        return 'Minor Issues Detected';
      case 'critical':
        return 'Critical Issues Present';
    }
  };

  return (
    <Card className={`border ${getStatusColor()}`}>
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-full ${health === 'healthy' ? 'bg-green-100' : health === 'warning' ? 'bg-yellow-100' : 'bg-red-100'}`}>
            {health === 'healthy' ? (
              <CheckCircle className={`w-5 h-5 text-green-600`} />
            ) : (
              <AlertCircle className={`w-5 h-5 ${health === 'warning' ? 'text-yellow-600' : 'text-red-600'}`} />
            )}
          </div>
          <div>
            <p className="font-medium text-card-foreground">System Status</p>
            <p className={`text-sm ${health === 'healthy' ? 'text-green-600' : health === 'warning' ? 'text-yellow-600' : 'text-red-600'}`}>
              {getStatusText()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalEvents: 0,
    activeEvents: 0,
    pendingRegistrations: 0,
    systemHealth: 'healthy',
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  // Mobile detection
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch users and events data
        const [usersData, eventsData] = await Promise.all([
          adminApi.getUsers(),
          adminApi.getEvents()
        ]);

        setUsers(usersData);
        setEvents(eventsData);

        // Calculate stats
        const totalUsers = usersData.length;
        const totalEvents = eventsData.length;
        const activeEvents = eventsData.filter(event => event.status === 'PUBLISHED').length;
        const pendingRegistrations = usersData.filter(user =>
          user.role === 'ORGANIZER' || user.role === 'SPEAKER'
        ).length;

        // Mock recent activities - in a real app, this would come from an API
        const recentActivities: ActivityItem[] = [
          {
            id: '1',
            type: 'user_created',
            title: 'New User Registration',
            description: 'John Doe joined as an organizer',
            timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
            status: 'success'
          },
          {
            id: '2',
            type: 'event_created',
            title: 'Event Created',
            description: 'IEEE Conference 2024 was published',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
            status: 'success'
          },
          {
            id: '3',
            type: 'registration_approved',
            title: 'Registration Approved',
            description: 'Speaker registration for Jane Smith approved',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
            status: 'info'
          }
        ];

        setStats({
          totalUsers,
          totalEvents,
          activeEvents,
          pendingRegistrations,
          systemHealth: 'healthy',
          recentActivities
        });

      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Mobile Layout
  const MobileDashboard = () => (
    <div className="w-full min-h-screen bg-background p-4">
      <div className="max-w-full mx-0">
        {/* Mobile Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-blue-700 bg-clip-text text-transparent mb-1">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            Welcome back! Here's your IEEE admin overview
          </p>
        </div>

        {/* Mobile Stats Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-green-600">+12%</span>
            </div>
            <p className="text-xl font-bold text-card-foreground">{stats.totalUsers}</p>
            <p className="text-xs text-muted-foreground">Total Users</p>
          </div>

          <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-4 h-4 text-green-500" />
              <span className="text-xs text-green-600">+8%</span>
            </div>
            <p className="text-xl font-bold text-card-foreground">{stats.totalEvents}</p>
            <p className="text-xs text-muted-foreground">Total Events</p>
          </div>

          <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-4 h-4 text-purple-500" />
              <span className="text-xs text-green-600">+5%</span>
            </div>
            <p className="text-xl font-bold text-card-foreground">{stats.activeEvents}</p>
            <p className="text-xs text-muted-foreground">Active Events</p>
          </div>

          <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-2">
              <UserPlus className="w-4 h-4 text-orange-500" />
              <span className="text-xs text-yellow-600">{stats.pendingRegistrations}</span>
            </div>
            <p className="text-xl font-bold text-card-foreground">{stats.pendingRegistrations}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* System Status - Mobile */}
        <div className="mb-6">
          <SystemStatusCard health={stats.systemHealth} />
        </div>

        {/* Quick Actions - Mobile */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-card-foreground mb-3">Quick Actions</h2>
          <div className="space-y-3">
            <QuickActionCard
              title="Manage Users"
              description="Add, edit, or remove user accounts"
              icon={Users}
              href="/admin/users"
              color="blue"
            />
            <QuickActionCard
              title="Manage Events"
              description="Create and manage IEEE events"
              icon={Calendar}
              href="/admin/events"
              color="green"
            />
            <QuickActionCard
              title="View Analytics"
              description="Detailed insights and reports"
              icon={BarChart3}
              href="/admin/analytics"
              color="purple"
            />
            <QuickActionCard
              title="Custom Registrations"
              description="Approve organizer and speaker requests"
              icon={UserPlus}
              href="/admin/custom-reg"
              color="orange"
            />
          </div>
        </div>

        {/* Recent Activities - Mobile */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-card-foreground mb-3">Recent Activities</h2>
          <Card className="shadow-sm border border-border">
            <CardContent className="p-0">
              <div className="max-h-64 overflow-y-auto">
                {stats.recentActivities.map((activity) => (
                  <ActivityItemComponent key={activity.id} activity={activity} />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  // Desktop Layout
  if (isMobile) {
    return <MobileDashboard />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-800 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Welcome back! Here's your IEEE Tunisia Section admin overview
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <SystemStatusCard health={stats.systemHealth} />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          change="+12%"
          icon={Users}
          trend="up"
          color="blue"
          href="/admin/users"
        />
        <StatCard
          title="Total Events"
          value={stats.totalEvents}
          change="+8%"
          icon={Calendar}
          trend="up"
          color="green"
          href="/admin/events"
        />
        <StatCard
          title="Active Events"
          value={stats.activeEvents}
          change="+5%"
          icon={Activity}
          trend="up"
          color="purple"
          href="/admin/events"
        />
        <StatCard
          title="Pending Approvals"
          value={stats.pendingRegistrations}
          icon={UserPlus}
          color="orange"
          href="/admin/custom-reg"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="shadow-xl border border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-blue-600" />
              <span>Quick Actions</span>
            </CardTitle>
            <CardDescription>
              Common administrative tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <QuickActionCard
              title="Manage Users"
              description="Add, edit, or remove user accounts and permissions"
              icon={Users}
              href="/admin/users"
              color="blue"
            />
            <QuickActionCard
              title="Manage Events"
              description="Create and manage IEEE events and activities"
              icon={Calendar}
              href="/admin/events"
              color="green"
            />
            <QuickActionCard
              title="View Analytics"
              description="Comprehensive insights and performance metrics"
              icon={BarChart3}
              href="/admin/analytics"
              color="purple"
            />
            <QuickActionCard
              title="Custom Registrations"
              description="Review and approve organizer and speaker requests"
              icon={UserPlus}
              href="/admin/custom-reg"
              color="orange"
            />
          </CardContent>
        </Card>

        <Card className="shadow-xl border border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-green-600" />
              <span>Recent Activities</span>
            </CardTitle>
            <CardDescription>
              Latest system activities and updates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {stats.recentActivities.map((activity) => (
                <ActivityItemComponent key={activity.id} activity={activity} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Dashboard Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* System Overview */}
        <Card className="shadow-xl border border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-indigo-600" />
              <span>System Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Database</span>
              </div>
              <Badge variant="secondary" className="text-green-700 bg-green-100">
                Connected
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium">API Services</span>
              </div>
              <Badge variant="secondary" className="text-blue-700 bg-blue-100">
                Running
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm font-medium">File Storage</span>
              </div>
              <Badge variant="secondary" className="text-purple-700 bg-purple-100">
                Active
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card className="shadow-xl border border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span>Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Response Time</span>
              <span className="font-semibold text-green-600">245ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Uptime</span>
              <span className="font-semibold text-green-600">99.9%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active Sessions</span>
              <span className="font-semibold text-blue-600">23</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Server Load</span>
              <span className="font-semibold text-yellow-600">45%</span>
            </div>
          </CardContent>
        </Card>

        {/* Getting Started Tips */}
        <Card className="shadow-xl border border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-600" />
              <span>Getting Started</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-medium text-blue-900">Quick Tip</p>
              <p className="text-xs text-blue-700 mt-1">
                Use the Analytics section to monitor event performance and user engagement trends.
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm font-medium text-green-900">Reminder</p>
              <p className="text-xs text-green-700 mt-1">
                Don't forget to approve pending organizer and speaker registrations regularly.
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm font-medium text-purple-900">Update</p>
              <p className="text-xs text-purple-700 mt-1">
                New features available: Advanced filtering and bulk operations.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
