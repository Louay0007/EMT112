import React from 'react';
import { Star, BarChart3, MessageSquare, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface FeedbackStatsProps {
  stats: any;
  feedback: any[];
}

export const FeedbackStats: React.FC<FeedbackStatsProps> = ({ stats, feedback }) => {
  // Calculate additional metrics
  const ratingDistribution = stats?.ratingDistribution || [];
  const totalResponses = stats?.totalFeedback || 0;
  
  // Calculate percentage for each rating
  const ratingPercentages = ratingDistribution.map((rating: any) => ({
    ...rating,
    percentage: totalResponses > 0 ? (rating.count / totalResponses) * 100 : 0
  }));

  // Calculate sentiment metrics
  const positiveCount = ratingDistribution
    .filter((r: any) => r.rating >= 4)
    .reduce((sum: number, r: any) => sum + r.count, 0);
  
  const neutralCount = ratingDistribution
    .filter((r: any) => r.rating === 3)
    .reduce((sum: number, r: any) => sum + r.count, 0);
  
  const negativeCount = ratingDistribution
    .filter((r: any) => r.rating <= 2)
    .reduce((sum: number, r: any) => sum + r.count, 0);

  // Calculate feedback with comments
  const feedbackWithComments = feedback.filter(f => f.comment && f.comment.trim()).length;

  return (
    <div className="space-y-6">
      {/* Rating Distribution Chart */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Rating Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[5, 4, 3, 2, 1].map((rating) => {
            const ratingData = ratingPercentages.find((r: any) => r.rating === rating) || { count: 0, percentage: 0 };
            return (
              <div key={rating} className="flex items-center gap-4">
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                </div>
                <div className="flex-1">
                  <Progress 
                    value={ratingData.percentage} 
                    className="h-3"
                  />
                </div>
                <div className="flex items-center gap-2 w-20">
                  <span className="text-sm font-medium">{ratingData.count}</span>
                  <span className="text-xs text-muted-foreground">
                    ({ratingData.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Sentiment Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-sm border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-green-700">Positive</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-green-600">{positiveCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalResponses > 0 ? ((positiveCount / totalResponses) * 100).toFixed(1) : 0}% (4-5 stars)
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-yellow-700">Neutral</CardTitle>
            <BarChart3 className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-yellow-600">{neutralCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalResponses > 0 ? ((neutralCount / totalResponses) * 100).toFixed(1) : 0}% (3 stars)
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-red-700">Negative</CardTitle>
            <MessageSquare className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-red-600">{negativeCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalResponses > 0 ? ((negativeCount / totalResponses) * 100).toFixed(1) : 0}% (1-2 stars)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Comments Overview */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Comments Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total Responses</span>
              <Badge variant="secondary">{totalResponses}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">With Comments</span>
              <Badge variant="outline">{feedbackWithComments}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Comment Rate</span>
              <Badge variant="outline">
                {totalResponses > 0 ? ((feedbackWithComments / totalResponses) * 100).toFixed(1) : 0}%
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Key Insights */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Key Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Overall Satisfaction</span>
              <Badge className={
                stats?.averageRating >= 4 
                  ? 'bg-green-100 text-green-700' 
                  : stats?.averageRating >= 3 
                  ? 'bg-yellow-100 text-yellow-700' 
                  : 'bg-red-100 text-red-700'
              }>
                {stats?.averageRating >= 4 ? 'Excellent' : stats?.averageRating >= 3 ? 'Good' : 'Needs Improvement'}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Response Quality</span>
              <Badge variant="outline">
                {feedbackWithComments > totalResponses * 0.7 ? 'High Detail' : 'Standard'}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Rating Spread</span>
              <Badge variant="outline">
                {ratingDistribution.length >= 4 ? 'Diverse' : 'Concentrated'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Summary */}
      <Card className="shadow-sm bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-l-blue-500">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {stats?.averageRating?.toFixed(1) || '0.0'}
              </div>
              <p className="text-xs text-muted-foreground">Avg Rating</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{positiveCount}</div>
              <p className="text-xs text-muted-foreground">Happy Attendees</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{feedbackWithComments}</div>
              <p className="text-xs text-muted-foreground">Detailed Reviews</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {totalResponses > 0 ? ((positiveCount / totalResponses) * 100).toFixed(0) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Satisfaction</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
