import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Calendar, 
  MapPin, 
  Clock,
  DollarSign,
  Eye,
  Share2,
  Download,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Minus
} from "lucide-react";
import { OrganizerEvent } from "@/services/organizerApi";
import { toast } from "sonner";

interface EventAnalyticsProps {
  event: OrganizerEvent;
  onClose?: () => void;
}

interface AnalyticsData {
  registrations: {
    total: number;
    today: number;
    thisWeek: number;
    thisMonth: number;
    growth: number;
  };
  engagement: {
    views: number;
    shares: number;
    clicks: number;
    conversionRate: number;
  };
  demographics: {
    ageGroups: { range: string; count: number }[];
    locations: { city: string; count: number }[];
    categories: { category: string; count: number }[];
  };
  timeline: {
    date: string;
    registrations: number;
    views: number;
  }[];
}

const mockAnalyticsData: AnalyticsData = {
  registrations: {
    total: 156,
    today: 12,
    thisWeek: 45,
    thisMonth: 89,
    growth: 23.5
  },
  engagement: {
    views: 1247,
    shares: 89,
    clicks: 456,
    conversionRate: 12.5
  },
  demographics: {
    ageGroups: [
      { range: "18-25", count: 45 },
      { range: "26-35", count: 67 },
      { range: "36-45", count: 34 },
      { range: "46+", count: 10 }
    ],
    locations: [
      { city: "Tunis", count: 89 },
      { city: "Sfax", count: 34 },
      { city: "Sousse", count: 23 },
      { city: "Other", count: 10 }
    ],
    categories: [
      { category: "Students", count: 78 },
      { category: "Professionals", count: 45 },
      { category: "Researchers", count: 23 },
      { category: "Other", count: 10 }
    ]
  },
  timeline: [
    { date: "2024-01-01", registrations: 5, views: 45 },
    { date: "2024-01-02", registrations: 12, views: 89 },
    { date: "2024-01-03", registrations: 8, views: 67 },
    { date: "2024-01-04", registrations: 15, views: 123 },
    { date: "2024-01-05", registrations: 23, views: 156 },
    { date: "2024-01-06", registrations: 18, views: 134 },
    { date: "2024-01-07", registrations: 12, views: 98 }
  ]
};

export const EventAnalytics: React.FC<EventAnalyticsProps> = ({
  event,
  onClose
}) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>(mockAnalyticsData);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState("7d");

  const refreshData = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Analytics data refreshed!");
    } catch (error) {
      toast.error("Failed to refresh data");
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(analyticsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.title}-analytics.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics data exported!");
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) return <ArrowUp className="w-4 h-4 text-green-500" />;
    if (growth < 0) return <ArrowDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return "text-green-600";
    if (growth < 0) return "text-red-600";
    return "text-gray-600";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Event Analytics</h2>
          <p className="text-gray-600">{event.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={refreshData}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={exportData}
            variant="outline"
            size="sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          {onClose && (
            <Button
              onClick={onClose}
              variant="outline"
              size="sm"
            >
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Registrations</p>
                <p className="text-2xl font-bold text-blue-900">{analyticsData.registrations.total}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getGrowthIcon(analyticsData.registrations.growth)}
                  <span className={`text-sm font-medium ${getGrowthColor(analyticsData.registrations.growth)}`}>
                    {Math.abs(analyticsData.registrations.growth)}%
                  </span>
                </div>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Event Views</p>
                <p className="text-2xl font-bold text-green-900">{analyticsData.engagement.views}</p>
                <p className="text-sm text-green-700 mt-1">+12% from last week</p>
              </div>
              <Eye className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Conversion Rate</p>
                <p className="text-2xl font-bold text-purple-900">{analyticsData.engagement.conversionRate}%</p>
                <p className="text-sm text-purple-700 mt-1">+2.3% from last week</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Social Shares</p>
                <p className="text-2xl font-bold text-orange-900">{analyticsData.engagement.shares}</p>
                <p className="text-sm text-orange-700 mt-1">+8% from last week</p>
              </div>
              <Share2 className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="demographics">Demographics</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Registration Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">Today</span>
                    <Badge variant="secondary">{analyticsData.registrations.today} registrations</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">This Week</span>
                    <Badge variant="secondary">{analyticsData.registrations.thisWeek} registrations</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">This Month</span>
                    <Badge variant="secondary">{analyticsData.registrations.thisMonth} registrations</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Capacity Utilization</span>
                    <span className="text-sm font-medium">
                      {Math.round((analyticsData.registrations.total / (event.capacity || 1)) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${Math.min((analyticsData.registrations.total / (event.capacity || 1)) * 100, 100)}%` 
                      }}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Days Until Event</span>
                    <span className="text-sm font-medium">
                      {Math.ceil((new Date(event.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Average Daily Registrations</span>
                    <span className="text-sm font-medium">
                      {Math.round(analyticsData.registrations.total / 7)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="demographics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Age Groups</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analyticsData.demographics.ageGroups.map((group, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{group.range}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${(group.count / analyticsData.registrations.total) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-8">{group.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analyticsData.demographics.locations.map((location, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{location.city}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${(location.count / analyticsData.registrations.total) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-8">{location.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analyticsData.demographics.categories.map((category, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{category.category}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full"
                            style={{ width: `${(category.count / analyticsData.registrations.total) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-8">{category.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registration & View Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.timeline.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium w-20">
                        {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-sm">{day.registrations} registrations</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-green-600" />
                        <span className="text-sm">{day.views} views</span>
                      </div>
                    </div>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(day.registrations / Math.max(...analyticsData.timeline.map(d => d.registrations))) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Engagement Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm font-medium">Total Views</span>
                    <span className="text-lg font-bold text-blue-600">{analyticsData.engagement.views}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="text-sm font-medium">Total Clicks</span>
                    <span className="text-lg font-bold text-green-600">{analyticsData.engagement.clicks}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <span className="text-sm font-medium">Social Shares</span>
                    <span className="text-lg font-bold text-purple-600">{analyticsData.engagement.shares}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <span className="text-sm font-medium">Conversion Rate</span>
                    <span className="text-lg font-bold text-orange-600">{analyticsData.engagement.conversionRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">✅ Strong Performance</h4>
                    <p className="text-sm text-green-700">
                      Your event is performing above average with a {analyticsData.engagement.conversionRate}% conversion rate.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">📈 Growth Opportunity</h4>
                    <p className="text-sm text-blue-700">
                      Consider increasing social media promotion to boost shares and reach.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h4 className="font-medium text-yellow-800 mb-2">🎯 Recommendations</h4>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      <li>• Target more students (highest demographic)</li>
                      <li>• Focus on Tunis area (highest engagement)</li>
                      <li>• Consider early bird pricing</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
