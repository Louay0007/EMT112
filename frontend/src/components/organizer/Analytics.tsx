import { useState } from "react";
import OrganizerLayout from "@/components/organizer/OrganizerLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, TrendingUp, Star, Target, Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import organizerApi, { AnalyticsOverview, AnalyticsFilter } from "@/services/organizerApi";
import { getAuthToken } from "@/services/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316'];

const MetricCard = ({ title, value, icon: Icon, trend, description }: {
  title: string;
  value: string | number;
  icon: any;
  trend?: { value: number; isPositive: boolean };
  description?: string;
}) => (
  <Card className="bg-white rounded-2xl shadow-xl border border-blue-100 hover:shadow-2xl transition-all duration-300">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className="flex items-center mt-2">
              <TrendingUp className={`w-4 h-4 mr-1 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`} />
              <span className={`text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
            </div>
          )}
          {description && (
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          )}
        </div>
        <div className="p-3 bg-blue-600 rounded-full">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function Analytics() {
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  
  // Get current user ID from JWT token
  const getCurrentUserId = () => {
    const token = getAuthToken();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload?.id;
    } catch {
      return null;
    }
  };

  const userId = getCurrentUserId();

  // Build filters for API calls
  const filters: AnalyticsFilter = {
    timeRange: selectedPeriod === "all" ? "all" : selectedPeriod === "month" ? "30d" : selectedPeriod === "quarter" ? "90d" : selectedPeriod === "year" ? "1y" : "all",
    category: selectedCategory === "all" ? undefined : selectedCategory.toUpperCase() as any,
  };

  // Fetch analytics data with real API calls
  const { data: analyticsData, isLoading: analyticsLoading, error: analyticsError } = useQuery<AnalyticsOverview>({
    queryKey: ['analyticsOverview', userId, filters],
    queryFn: () => organizerApi.getAnalyticsOverview(filters),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 3,
  });

  // Fallback to empty data if loading or error
  const kpis = analyticsData?.kpis || {
    totalEvents: 0,
    totalEventsChange: 0,
    totalAttendees: 0,
    totalAttendeesChange: 0,
    averageRating: 0,
    averageRatingChange: 0,
    checkInRate: 0,
    checkInRateChange: 0,
  };

  const eventStatusDistribution = analyticsData?.eventStatusDistribution || [];
  const monthlyTrends = analyticsData?.monthlyRegistrationTrends || [];

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'COMPLETED': return '#10b981';
      case 'UPCOMING': return '#3b82f6';
      case 'ONGOING': return '#f59e0b';
      case 'CANCELLED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getPieChartData = () => {
    if (!eventStatusDistribution || eventStatusDistribution.length === 0) {
      return [{ name: 'No Events', value: 1, color: '#6b7280' }];
    }
    
    return eventStatusDistribution.map(item => ({
      name: item.status,
      value: item.count,
      color: getStatusColor(item.status)
    }));
  };

  const getBarChartData = () => {
    if (!monthlyTrends || monthlyTrends.length === 0) {
      return [];
    }
    
    return monthlyTrends.map(item => ({
      month: item.month,
      registrations: item.registrations,
      attendees: item.attendees
    }));
  };

  if (!userId) {
    return (
      <OrganizerLayout title="Analytics">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-600">Please log in to view analytics</p>
          </div>
        </div>
      </OrganizerLayout>
    );
  }

  if (analyticsError) {
    return (
      <OrganizerLayout title="Analytics">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600">Error loading analytics data</p>
            <p className="text-sm text-gray-500 mt-2">Please try refreshing the page</p>
          </div>
        </div>
      </OrganizerLayout>
    );
  }

  return (
    <OrganizerLayout title="Analytics Dashboard">
      <div className="space-y-6">
        {/* Header with filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-900 to-blue-700 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600">Track your event performance and insights</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="CS">CS</SelectItem>
                <SelectItem value="RAS">RAS</SelectItem>
                <SelectItem value="IAS">IAS</SelectItem>
                <SelectItem value="WIE">WIE</SelectItem>
                <SelectItem value="CONGRESS">Congress</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total Events"
            value={kpis.totalEvents}
            icon={Calendar}
            trend={{ value: kpis.totalEventsChange, isPositive: kpis.totalEventsChange >= 0 }}
            description="Events organized"
          />
          <MetricCard
            title="Total Attendees"
            value={kpis.totalAttendees.toLocaleString()}
            icon={Users}
            trend={{ value: kpis.totalAttendeesChange, isPositive: kpis.totalAttendeesChange >= 0 }}
            description="People registered"
          />
          <MetricCard
            title="Average Rating"
            value={`${kpis.averageRating} ⭐`}
            icon={Star}
            trend={{ value: kpis.averageRatingChange, isPositive: kpis.averageRatingChange >= 0 }}
            description="Event feedback score"
          />
          <MetricCard
            title="Check-in Rate"
            value={`${kpis.checkInRate}%`}
            icon={Target}
            trend={{ value: kpis.checkInRateChange, isPositive: kpis.checkInRateChange >= 0 }}
            description="Attendance rate"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Event Status Distribution */}
          <Card className="bg-white rounded-2xl shadow-xl border border-blue-100">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900">Event Status Distribution</CardTitle>
              <CardDescription className="text-gray-600">Breakdown of events by status</CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={getPieChartData()}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {getPieChartData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="mt-4 space-y-2">
                {eventStatusDistribution.map((item, index) => (
                  <div key={item.status} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: getStatusColor(item.status) }}
                      />
                      <span className="text-sm font-medium text-gray-700">{item.status}</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Registration Trends */}
          <Card className="bg-white rounded-2xl shadow-xl border border-blue-100">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900">Monthly Registration Trends</CardTitle>
              <CardDescription className="text-gray-600">Registration patterns throughout the year</CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getBarChartData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="registrations" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </OrganizerLayout>
  );
}
