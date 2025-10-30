import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, BarChart3, Users, TrendingUp, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FeedbackStats } from './FeedbackStats';
import { FeedbackList } from './FeedbackList';
import organizerApi from '@/services/organizerApi';
import { toast } from 'sonner';

interface FeedbackDashboardProps {
  eventId: number | string;
  eventData?: any; // Event data to check completion status
}

export const FeedbackDashboard: React.FC<FeedbackDashboardProps> = ({ eventId, eventData }) => {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | 'list'>('overview');

  // Check if event is completed
  const isEventCompleted = eventData ? (
    (eventData as any).isCompleted || 
    (eventData as any).hasPassedDate || 
    eventData.status === 'COMPLETED' ||
    (eventData.date && new Date(eventData.date) < new Date())
  ) : false;

  useEffect(() => {
    loadFeedbackData();
  }, [eventId]);

  const loadFeedbackData = async () => {
    try {
      setLoading(true);
      
      // Validate eventId before making API calls
      if (!eventId) {
        throw new Error('No eventId provided');
      }
      
      console.log('Loading feedback for eventId:', eventId);
      
      const [feedbackData, statsData] = await Promise.all([
        organizerApi.getFeedback(String(eventId)),
        organizerApi.getFeedbackStats(String(eventId))
      ]);
      setFeedback(feedbackData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading feedback:', error);
      toast.error('Failed to load feedback data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading feedback data...</p>
        </div>
      </div>
    );
  }

  // Show message if event not completed and no feedback
  if (!isEventCompleted && (!feedback || feedback.length === 0)) {
    return (
      <div className="space-y-6">
        {/* Info Banner */}
        <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <MessageSquare className="w-5 h-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                <strong>Feedback Collection</strong> - Event feedback will be available after the event is completed or when attendees submit feedback.
              </p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        <Card className="shadow-sm">
          <CardContent className="text-center py-12">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Feedback Yet</h3>
            <p className="text-muted-foreground mb-4">
              Feedback will appear here once the event is completed and attendees share their thoughts.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Completion Notice for Completed Events */}
      {isEventCompleted && (
        <div className="p-4 bg-green-50 border-l-4 border-green-400 rounded">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="w-5 h-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">
                <strong>📊 Event Completed</strong> - You can now view and analyze all feedback from attendees.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Feedback */}
        <Card className="shadow-sm border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-blue-700">Total Feedback</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-blue-600">{stats?.totalFeedback || 0}</div>
            <p className="text-xs text-muted-foreground">responses received</p>
          </CardContent>
        </Card>

        {/* Average Rating */}
        <Card className="shadow-sm border-l-4 border-l-yellow-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-yellow-700">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold text-yellow-600">
                {stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
              </div>
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= (stats?.averageRating || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">out of 5 stars</p>
          </CardContent>
        </Card>

        {/* Response Rate */}
        <Card className="shadow-sm border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-green-700">Response Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-green-600">
              {eventData?.registrationsCount 
                ? Math.round(((stats?.totalFeedback || 0) / eventData.registrationsCount) * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.totalFeedback || 0} of {eventData?.registrationsCount || 0} attendees
            </p>
          </CardContent>
        </Card>

        {/* Satisfaction Score */}
        <Card className="shadow-sm border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-purple-700">Satisfaction</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-purple-600">
              {stats?.averageRating >= 4 ? 'High' : stats?.averageRating >= 3 ? 'Medium' : 'Low'}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.ratingDistribution?.filter((r: any) => r.rating >= 4)?.reduce((sum: number, r: any) => sum + r.count, 0) || 0} positive
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeView} onValueChange={(value) => setActiveView(value as 'overview' | 'list')} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Analytics Overview
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            All Feedback
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <FeedbackStats stats={stats} feedback={feedback} />
        </TabsContent>

        <TabsContent value="list" className="space-y-6">
          <FeedbackList feedback={feedback} onRefresh={loadFeedbackData} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
