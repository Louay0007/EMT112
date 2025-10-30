import React, { useState } from 'react';
import { Star, MessageSquare, User, Calendar, Filter, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

interface FeedbackListProps {
  feedback: any[];
  onRefresh: () => void;
}

export const FeedbackList: React.FC<FeedbackListProps> = ({ feedback, onRefresh }) => {
  const [filterRating, setFilterRating] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating-high' | 'rating-low'>('newest');

  // Filter and sort feedback
  const filteredFeedback = feedback
    .filter(item => {
      const matchesRating = filterRating === 'all' || item.rating.toString() === filterRating;
      const matchesSearch = !searchTerm || 
        item.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesRating && matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'rating-high':
          return b.rating - a.rating;
        case 'rating-low':
          return a.rating - b.rating;
        default:
          return 0;
      }
    });

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const getRatingBadgeColor = (rating: number) => {
    if (rating >= 4) return 'bg-green-100 text-green-700 border-green-300';
    if (rating === 3) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-red-100 text-red-700 border-red-300';
  };

  const getRatingLabel = (rating: number) => {
    if (rating === 5) return 'Excellent';
    if (rating === 4) return 'Good';
    if (rating === 3) return 'Average';
    if (rating === 2) return 'Poor';
    return 'Very Poor';
  };

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <h3 className="text-lg font-semibold">All Feedback ({filteredFeedback.length})</h3>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRefresh}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
          
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 pt-4 border-t">
            <div className="flex-1">
              <Input
                placeholder="Search feedback or user names..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterRating} onValueChange={setFilterRating}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Filter by rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  <SelectItem value="5">5 Stars</SelectItem>
                  <SelectItem value="4">4 Stars</SelectItem>
                  <SelectItem value="3">3 Stars</SelectItem>
                  <SelectItem value="2">2 Stars</SelectItem>
                  <SelectItem value="1">1 Star</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="rating-high">Highest Rating</SelectItem>
                  <SelectItem value="rating-low">Lowest Rating</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Feedback List */}
      {filteredFeedback.length === 0 ? (
        <Card className="shadow-sm">
          <CardContent className="text-center py-12">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Feedback Found</h3>
            <p className="text-muted-foreground">
              {feedback.length === 0 
                ? 'No feedback has been submitted yet.' 
                : 'No feedback matches your current filters.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredFeedback.map((item, index) => (
            <Card key={item._id || index} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* User Info */}
                  <div className="flex items-start gap-3 md:w-64 flex-shrink-0">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={item.userId?.photo} alt={item.userId?.name} />
                      <AvatarFallback>
                        {item.userId?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm truncate">
                        {item.userId?.name || 'Anonymous User'}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {item.userId?.email || 'No email provided'}
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Feedback Content */}
                  <div className="flex-1 space-y-3">
                    {/* Rating */}
                    <div className="flex items-center gap-3">
                      {renderStars(item.rating)}
                      <Badge 
                        variant="outline" 
                        className={getRatingBadgeColor(item.rating)}
                      >
                        {getRatingLabel(item.rating)}
                      </Badge>
                    </div>

                    {/* Comment */}
                    {item.comment && (
                      <div className="bg-muted/30 rounded-lg p-3">
                        <p className="text-sm leading-relaxed">
                          "{item.comment}"
                        </p>
                      </div>
                    )}

                    {/* No comment indicator */}
                    {!item.comment && (
                      <div className="text-sm text-muted-foreground italic">
                        No additional comments provided
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Summary Footer */}
      {filteredFeedback.length > 0 && (
        <Card className="shadow-sm bg-muted/20">
          <CardContent className="pt-6">
            <div className="text-center text-sm text-muted-foreground">
              Showing {filteredFeedback.length} of {feedback.length} feedback responses
              {filterRating !== 'all' && ` • Filtered by ${filterRating} star${filterRating !== '1' ? 's' : ''}`}
              {searchTerm && ` • Search: "${searchTerm}"`}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
