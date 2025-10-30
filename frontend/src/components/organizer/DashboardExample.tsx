import React, { useState, useEffect } from 'react';
import organizerApi, { OrganizerDashboard, DashboardStats, RecentEvent } from '../../services/organizerApi';

const DashboardExample: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<OrganizerDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch complete dashboard data
        const data = await organizerApi.getDashboard();
        setDashboardData(data);
        
        console.log('Dashboard Data:', data);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">Error: {error}</p>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
        <p className="text-gray-600">No dashboard data available</p>
      </div>
    );
  }

  const { stats, recentEvents } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Events"
          value={stats.totalEvents}
          change={stats.totalEventsChange}
          trend={stats.totalEventsChange >= 0 ? 'up' : 'down'}
        />
        <StatCard
          title="Speaker Requests"
          value={stats.speakerRequests}
          change={stats.speakerRequestsChange}
          trend={stats.speakerRequestsChange >= 0 ? 'up' : 'down'}
        />
        <StatCard
          title="This Month"
          value={stats.thisMonthEvents}
          change={stats.thisMonthEventsChange}
          trend={stats.thisMonthEventsChange >= 0 ? 'up' : 'down'}
        />
        <StatCard
          title="Total Registrations"
          value={stats.totalRegistrations}
          change={stats.totalRegistrationsChange}
          trend={stats.totalRegistrationsChange >= 0 ? 'up' : 'down'}
        />
      </div>

      {/* Recent Events */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Events</h3>
        {recentEvents.length === 0 ? (
          <p className="text-gray-500">No recent events found</p>
        ) : (
          <div className="space-y-3">
            {recentEvents.map((event) => (
              <div key={event._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <h4 className="font-medium text-gray-900">{event.title}</h4>
                  <p className="text-sm text-gray-500">
                    {new Date(event.date).toLocaleDateString()} • {event.location}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    event.status === 'PUBLISHED' 
                      ? 'bg-green-100 text-green-800'
                      : event.status === 'DRAFT'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {event.status}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">
                    {event.registrationsCount} registrations
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, trend }) => {
  const changeColor = trend === 'up' ? 'text-green-600' : 'text-red-600';
  const changeIcon = trend === 'up' ? '↗' : '↘';

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <div className="mt-2 flex items-baseline">
        <p className="text-2xl font-semibold text-gray-900">{value.toLocaleString()}</p>
        <p className={`ml-2 text-sm font-medium ${changeColor}`}>
          {changeIcon} {Math.abs(change)}% from last month
        </p>
      </div>
    </div>
  );
};

export default DashboardExample;
