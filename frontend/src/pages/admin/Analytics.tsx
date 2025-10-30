import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  TrendingUp, Users, Calendar, Download, RefreshCw,
  BarChart3, Target, Activity, Zap, TrendingDown,
  Star, UserCheck, Award, ArrowUpRight, ArrowDownRight,
  Building2, Sparkles, Users2
} from 'lucide-react';
import { 
  adminApi, 
  type AnalyticsSummary,
  type UserDemographics,
  type EventCategoryAnalytics,
  type OrganizerPerformance,
  type GeographicAnalytics,
  type EngagementMetrics
} from '@/services/adminApi';

const COLORS = ['#00629B', '#0A4C7A', '#1E5A8E', '#2E6FA8', '#3E85C2', '#4E9BDC'];

const COLOR_MAP = {
  primary: '#00629B',
  secondary: '#0A4C7A',
  accent: '#1E5A8E',
  light: '#3E85C2',
  lighter: '#4E9BDC',
  white: '#FFFFFF'
};

// Clean, Minimal KPI Card - Mobile Optimized
const MetricCard = ({ title, value, change, icon: Icon, trend }: any) => (
  <div className="group relative bg-white rounded-2xl p-4 md:p-6 border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300">
    <div className="flex items-start justify-between mb-3 md:mb-4">
      <div className={`p-2 md:p-3 rounded-xl ${
        trend === 'up' ? 'bg-blue-50' : trend === 'down' ? 'bg-blue-50' : 'bg-blue-50'
      } group-hover:scale-110 transition-transform duration-300`}>
        <Icon className={`w-5 h-5 md:w-6 md:h-6 ${
          trend === 'up' ? 'text-[#00629B]' : trend === 'down' ? 'text-[#00629B]' : 'text-[#00629B]'
        }`} />
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
          change >= 0 ? 'bg-blue-50 text-[#00629B]' : 'bg-blue-50 text-[#00629B]'
        }`}>
          {change >= 0 ? <ArrowUpRight className="w-3 h-3 md:w-4 md:h-4" /> : <ArrowDownRight className="w-3 h-3 md:w-4 md:h-4" />}
          <span className="text-xs md:text-sm font-semibold">{Math.abs(change)}%</span>
        </div>
      )}
    </div>
    <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{value}</h3>
    <p className="text-xs md:text-sm text-gray-500 font-medium">{title}</p>
  </div>
);

const Analytics = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [eventsData, setEventsData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [demographics, setDemographics] = useState<UserDemographics | null>(null);
  const [categories, setCategories] = useState<EventCategoryAnalytics[]>([]);
  const [organizers, setOrganizers] = useState<OrganizerPerformance[]>([]);
  const [geographic, setGeographic] = useState<GeographicAnalytics | null>(null);
  const [engagement, setEngagement] = useState<EngagementMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [
        summaryData,
        eventsTime,
        statusDist,
        demographicsData,
        categoriesData,
        organizersData,
        geographicData,
        engagementData
      ] = await Promise.all([
        adminApi.getAnalyticsSummary(),
        adminApi.getEventsOverTime(),
        adminApi.getEventStatusDistribution(),
        adminApi.getUserDemographics(),
        adminApi.getEventCategoryAnalytics(),
        adminApi.getOrganizerPerformance(),
        adminApi.getGeographicAnalytics(),
        adminApi.getEngagementMetrics()
      ]);

      setSummary(summaryData);
      setEventsData(eventsTime?.map(item => ({
        month: item.month,
        events: item.events,
        registrations: item.registrations
      })) || []);
      setStatusData(statusDist?.map(item => ({
        name: item.status,
        value: item.count
      })) || []);
      setDemographics(demographicsData);
      setCategories(categoriesData || []);
      setOrganizers(organizersData?.slice(0, 5) || []);
      setGeographic(geographicData);
      setEngagement(engagementData);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleExport = async () => {
    try {
      const blob = await adminApi.exportAnalyticsData('csv');
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-[#00629B] mb-1 md:mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-sm md:text-base text-gray-600">IEEE Tunisia Section Event Insights</p>
          </div>
          <div className="flex gap-2 md:gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 md:px-4 py-2 bg-white border border-[#00629B] text-[#00629B] rounded-xl hover:bg-blue-50 transition-colors disabled:opacity-50 text-sm md:text-base"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="font-medium hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 md:px-4 py-2 bg-[#00629B] text-white rounded-xl hover:bg-[#0A4C7A] transition-colors text-sm md:text-base"
            >
              <Download className="w-4 h-4" />
              <span className="font-medium hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <MetricCard
            title="Total Events"
            value={summary?.totalEvents || 0}
            change={summary?.totalEventsChange}
            icon={Calendar}
            trend={summary?.totalEventsChange && summary.totalEventsChange >= 0 ? 'up' : 'down'}
          />
          <MetricCard
            title="Active Users"
            value={summary?.activeUsers || 0}
            change={summary?.activeUsersChange}
            icon={Users}
            trend={summary?.activeUsersChange && summary.activeUsersChange >= 0 ? 'up' : 'down'}
          />
          <MetricCard
            title="Registrations"
            value={summary?.totalRegistrations || 0}
            change={summary?.totalRegistrationsChange}
            icon={UserCheck}
            trend={summary?.totalRegistrationsChange && summary.totalRegistrationsChange >= 0 ? 'up' : 'down'}
          />
          <MetricCard
            title="Engagement Rate"
            value={`${summary?.engagementRate || 0}%`}
            change={summary?.engagementRateChange}
            icon={TrendingUp}
            trend={summary?.engagementRateChange && summary.engagementRateChange >= 0 ? 'up' : 'down'}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          
          {/* Events Trend Chart */}
          <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h3 className="text-base md:text-lg font-bold text-[#00629B]">Events & Registrations Trend</h3>
              <BarChart3 className="w-5 h-5 text-[#00629B]" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={eventsData}>
                <defs>
                  <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E6FA8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2E6FA8" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3E85C2" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3E85C2" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#00629B"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEvents)"
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#3E85C2"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorReg)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Status Distribution */}
          <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h3 className="text-base md:text-lg font-bold text-[#00629B]">Event Status Distribution</h3>
              <Activity className="w-5 h-5 text-[#00629B]" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E5A8E',
                    border: '1px solid #2E6FA8',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {statusData.map((status, index) => (
                <div key={status.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-sm text-gray-600">{status.name}: {status.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Additional Metrics Row */}
        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="bg-gradient-to-br from-[#2E6FA8] to-[#3E85C2] rounded-2xl p-4 md:p-6 text-[#FFFFFF] shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <Star className="w-8 h-8 opacity-80" />
                <span className="text-sm font-medium opacity-90">Avg Rating</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold mb-1">{summary.averageEventRating?.toFixed(1) || '0.0'}</h3>
              <p className="text-xs md:text-sm opacity-80">out of 5.0</p>
            </div>

            <div className="bg-gradient-to-br from-[#3E85C2] to-[#4E9BDC] rounded-2xl p-6 text-[#FFFFFF] shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <Target className="w-8 h-8 opacity-80" />
                <span className="text-sm font-medium opacity-90">Conversion</span>
              </div>
              <h3 className="text-4xl font-bold mb-1">{summary.conversionRate || 0}%</h3>
              <p className="text-sm opacity-80">registration rate</p>
            </div>

            <div className="bg-gradient-to-br from-[#4E9BDC] to-[#2E6FA8] rounded-2xl p-6 text-[#FFFFFF] shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <Award className="w-8 h-8 opacity-80" />
                <span className="text-sm font-medium opacity-90">Retention</span>
              </div>
              <h3 className="text-4xl font-bold mb-1">{summary.retentionRate || 0}%</h3>
              <p className="text-sm opacity-80">returning users</p>
            </div>

            <div className="bg-gradient-to-br from-[#3E85C2] to-[#2E6FA8] rounded-2xl p-6 text-[#FFFFFF] shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <Sparkles className="w-8 h-8 opacity-80" />
                <span className="text-sm font-medium opacity-90">Completion</span>
              </div>
              <h3 className="text-4xl font-bold mb-1">{summary.eventCompletionRate || 0}%</h3>
              <p className="text-sm opacity-80">events completed</p>
            </div>
          </div>
        )}

        {/* Demographics & Geographic */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* User Demographics */}
          {demographics && (
            <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-[#00629B]">User Demographics</h3>
                <Users2 className="w-5 h-5 text-[#00629B]" />
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">By Role</span>
                  </div>
                  <div className="space-y-2">
                    {demographics.byRole.slice(0, 4).map((role, index) => (
                      <div key={role.role} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                          <span className="text-sm text-gray-700">{role.role}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900">{role.count}</span>
                          <span className="text-xs text-gray-500">({role.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">New This Month</p>
                      <p className="text-2xl font-bold text-[#00629B]">{demographics.newUsersThisMonth}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Verified Users</p>
                      <p className="text-2xl font-bold text-[#00629B]">{demographics.verificationRate}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* IEEE Branches Distribution */}
          {geographic && (  
            <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">  
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-[#00629B]">IEEE Branches Distribution</h3>
                <Building2 className="w-5 h-5 text-[#00629B]" />
              </div>
              <div className="space-y-3">
                {geographic.byBranch.slice(0, 8).map((branch, index) => (
                  <div key={branch.branch} className="p-3 md:p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-2 h-2 md:w-3 md:h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-sm md:text-base font-semibold text-gray-900">{branch.branch}</span>
                      </div>
                      <div className="flex items-center gap-3 md:gap-6">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Users</p>
                          <p className="text-base md:text-lg font-bold text-[#00629B]">{branch.users}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Regs</p>
                          <p className="text-base md:text-lg font-bold text-[#00629B]">{branch.registrations}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Category Performance & Top Organizers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Event Categories */}
          {categories.length > 0 && (
            <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-[#00629B]">Event Categories Performance</h3>
                <BarChart3 className="w-5 h-5 text-[#00629B]" />
              </div>
              <div className="space-y-3">
                {categories.slice(0, 5).map((cat, index) => (
                  <div key={cat.category} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                        <span className="font-semibold text-gray-900">{cat.category}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        cat.popularityTrend === 'rising' ? 'bg-blue-100 text-[#00629B]' :
                        cat.popularityTrend === 'declining' ? 'bg-blue-100 text-[#00629B]' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {cat.popularityTrend === 'rising' ? '↗ Rising' : cat.popularityTrend === 'declining' ? '↘ Declining' : '→ Stable'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-gray-500">Events</p>
                        <p className="font-semibold text-gray-900">{cat.totalEvents}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Avg Attendance</p>
                        <p className="font-semibold text-gray-900">{cat.averageAttendance}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Rating</p>
                        <p className="font-semibold text-gray-900">{cat.averageRating.toFixed(1)} ⭐</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Organizers */}
          {organizers.length > 0 && (
            <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-[#00629B]">Top Organizers</h3>
                <Award className="w-5 h-5 text-[#00629B]" />
              </div>
              <div className="space-y-3">
                {organizers.map((org, index) => (
                  <div key={org.organizerId} className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition-shadow">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                      index === 0 ? 'bg-[#00629B]' :
                      index === 1 ? 'bg-[#1E5A8E]' :
                      index === 2 ? 'bg-[#3E85C2]' :
                      'bg-[#4E9BDC]'
                    }`}>
                      #{org.rank}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{org.organizerName}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                        <span>{org.totalEvents} events</span>
                        <span>•</span>
                        <span>{org.totalRegistrations} registrations</span>
                        <span>•</span>
                        <span>{org.averageRating.toFixed(1)} ⭐</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Score</p>
                      <p className="text-lg font-bold text-[#00629B]">{org.engagementScore}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Engagement Metrics */}
        {engagement && (
          <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h3 className="text-base md:text-lg font-bold text-[#00629B]">Engagement Metrics</h3>
              <Activity className="w-5 h-5 text-[#00629B]" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-50 flex items-center justify-center">
                  <Users className="w-8 h-8 text-[#00629B]" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{engagement.averageEventsPerUser.toFixed(1)}</p>
                <p className="text-sm text-gray-500">Avg Events/User</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-50 flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-[#00629B]" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{engagement.repeatAttendanceRate}%</p>
                <p className="text-sm text-gray-500">Repeat Attendance</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-50 flex items-center justify-center">
                  <Star className="w-8 h-8 text-[#00629B]" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{engagement.feedbackSubmissionRate}%</p>
                <p className="text-sm text-gray-500">Feedback Rate</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-50 flex items-center justify-center">
                  <Target className="w-8 h-8 text-[#00629B]" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{engagement.repeatAttendanceRate}%</p>
                <p className="text-sm text-gray-500">User Loyalty</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Analytics;
