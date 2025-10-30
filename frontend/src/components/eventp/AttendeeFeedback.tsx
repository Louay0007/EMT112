import React, { useState, useEffect } from 'react';
import { 
  Star, 
  MessageSquare, 
  Send, 
  CheckCircle, 
  Award,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import publicApi from '@/services/publicApi';
import { toast } from 'sonner';

interface AttendeeFeedbackProps {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  userRegistrationStatus: string | null;
  isAuthenticated: boolean;
}

export const AttendeeFeedback: React.FC<AttendeeFeedbackProps> = ({ 
  eventId, 
  eventTitle, 
  eventDate,
  userRegistrationStatus,
  isAuthenticated
}) => {
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hasSubmittedBefore, setHasSubmittedBefore] = useState(false);
  const [existingFeedback, setExistingFeedback] = useState<any>(null);

  const isEventCompleted = new Date(eventDate) < new Date();
  const canShowFeedback = isAuthenticated && 
    (userRegistrationStatus === 'CONFIRMED' || userRegistrationStatus === 'PENDING') &&
    isEventCompleted;

  useEffect(() => {
    if (canShowFeedback) {
      checkExistingFeedback();
    }
  }, [canShowFeedback]);

  const checkExistingFeedback = async () => {
    try {
      // Check if user has already submitted feedback
      const response = await publicApi.getMyEventFeedback(eventId);
      if (response) {
        setHasSubmittedBefore(true);
        setExistingFeedback(response);
        setRating(response.rating);
        setComment(response.comment || '');
      }
    } catch (error) {
      // User hasn't submitted feedback yet, or endpoint doesn't exist
      setHasSubmittedBefore(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    try {
      setIsSubmitting(true);
      // Submit feedback using the public endpoint
      await publicApi.submitEventFeedback(eventId, {
        rating,
        comment: comment.trim() || undefined
      });
      
      setIsSubmitted(true);
      setHasSubmittedBefore(true);
      toast.success('Thank you for your feedback!');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingLabel = (rating: number) => {
    switch (rating) {
      case 1: return 'Needs Improvement';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Great';
      case 5: return 'Outstanding';
      default: return '';
    }
  };

  const getRatingEmoji = (rating: number) => {
    switch (rating) {
      case 1: return '★';
      case 2: return '★★';
      case 3: return '★★★';
      case 4: return '★★★★';
      case 5: return '★★★★★';
      default: return '⭐';
    }
  };

  // Don't show anything if user can't give feedback
  if (!canShowFeedback) {
    return null;
  }

  // Show thank you message if already submitted
  if (isSubmitted || hasSubmittedBefore) {
    return (
      <Card className="shadow-lg border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-white">
        <CardContent className="text-center py-12 px-8">
          <div className="relative">
            {/* Decorative elements */}
            <div className="absolute -top-4 -left-4 text-blue-200">
              <Star className="w-8 h-8" />
            </div>
            <div className="absolute -top-2 -right-6 text-blue-300">
              <Award className="w-6 h-6" />
            </div>
            
            <CheckCircle className="w-20 h-20 mx-auto mb-6 text-blue-900" />
            <h3 className="text-2xl font-bold mb-3 text-blue-900">
              Thank You for Your Feedback
            </h3>
            <p className="text-blue-800 mb-6 text-lg">
              Your thoughts help us make future events even better.
            </p>
            
            {/* Show their rating */}
            <div className="bg-white rounded-xl p-6 border border-blue-200">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-7 h-7 ${
                        star <= rating
                          ? 'text-yellow-500 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="font-semibold text-blue-900 text-lg">
                {rating}/5 - {getRatingLabel(rating)}
              </p>
              {comment && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800 italic">"{comment}"</p>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-blue-700">
              <Award className="w-4 h-4" />
              <span>Feedback submitted for {eventTitle}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xl border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-white overflow-hidden">
      {/* Decorative header */}
      <div className="bg-blue-900 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Share Your Experience</h3>
              <p className="text-blue-100 text-sm">Help us improve future events</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Badge variant="secondary" className="bg-blue-800 text-white border-blue-700">
              <Users className="w-3 h-3 mr-1" />
              Exclusive for Attendees
            </Badge>
          </div>
        </div>
      </div>

      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Event Info Banner */}
          <div className="bg-white rounded-xl p-4 border border-blue-200">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12 border-2 border-blue-300">
                <AvatarFallback className="bg-blue-100 text-blue-900 font-semibold">
                  {eventTitle.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold text-blue-900">{eventTitle}</h4>
                <p className="text-sm text-blue-700">
                  Event completed • Your feedback matters
                </p>
              </div>
            </div>
          </div>

          {/* Rating Section */}
          <div className="space-y-4">
            <div className="text-center">
              <h4 className="text-lg font-semibold text-blue-900 mb-2">
                How would you rate this event?
              </h4>
              <p className="text-sm text-blue-700 mb-6">
                Click on the stars to rate your overall experience
              </p>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="p-2 rounded-full hover:bg-yellow-100 transition-all duration-200 transform hover:scale-110"
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      className={`w-10 h-10 transition-all duration-200 ${
                        star <= (hoveredRating || rating)
                          ? 'text-yellow-400 fill-current drop-shadow-sm'
                          : 'text-gray-300 hover:text-yellow-200'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {(hoveredRating || rating) > 0 && (
                <div className="bg-white rounded-xl px-8 py-4 border-2 border-blue-300 shadow-sm">
                  <div className="text-center">
                    <div className="font-bold text-blue-900 text-xl mb-1">
                      {getRatingLabel(hoveredRating || rating)}
                    </div>
                    <div className="text-sm text-blue-700 font-medium">
                      {hoveredRating || rating} out of 5 stars
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Comment Section */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-blue-900 mb-2">
                Tell us more about your experience (Optional)
              </label>
              <Textarea
                placeholder="What did you enjoy most? Any suggestions for improvement? Share your thoughts..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="resize-none border-2 border-blue-200 focus:border-blue-400 rounded-xl"
              />
              <p className="text-xs text-blue-600 mt-2">
                Your detailed feedback helps us organize better events in the future.
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={rating === 0 || isSubmitting}
              className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-8 py-3 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 disabled:hover:scale-100 disabled:opacity-50 min-w-[180px]"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  <span>Submit Feedback</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
