import React, { useState } from 'react';
import { PostComposer } from './PostComposer';
import { PostList } from './PostList';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Plus } from 'lucide-react';

type Props = {
  eventId: string;
  canManage?: boolean;
  organizerLogo?: string;
  eventData?: any; // Event data to check completion status
};

export function PostsManager({ eventId, canManage, organizerLogo, eventData }: Props) {
  const [reloadKey, setReloadKey] = useState(0);

  // Check if event is completed
  const isEventCompleted = eventData ? (
    (eventData as any).isCompleted || 
    (eventData as any).hasPassedDate || 
    eventData.status === 'COMPLETED' ||
    (eventData.date && new Date(eventData.date) < new Date())
  ) : false;

  return (
    <div className="w-full">
      {/* Event Completion Notice */}
      {isEventCompleted && (
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-400 rounded-r-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-5 h-5 text-amber-400">📢</div>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-amber-800">Event Completed</h3>
              <p className="text-sm text-amber-700 mt-1">
                This event has ended. You can view existing posts but cannot create new ones.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Section - Only for Managers and Active Events */}
      {canManage && !isEventCompleted && (
        <Card className="border border-gray-200 shadow-sm mb-4">
          <CardHeader className="pb-3 px-4 pt-4 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="p-1.5 bg-white rounded-lg border border-gray-200">
                <Plus className="h-4 w-4 text-gray-700" />
              </div>
              <span className="text-gray-900 font-bold">Create New Post</span>
            </CardTitle>
            <p className="text-xs text-gray-600 mt-1">Share important updates with event participants</p>
          </CardHeader>
          <CardContent className="p-4">
            <PostComposer eventId={eventId} onCreated={() => setReloadKey((k) => k + 1)} />
          </CardContent>
        </Card>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        {canManage && (
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">Recent Updates</h2>
            <div className="flex-1"></div>
            <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full border border-gray-200">
              Organizer View
            </span>
          </div>
        )}

        <PostList eventId={eventId} canManage={canManage} reloadKey={reloadKey} organizerLogo={organizerLogo} />
      </div>
    </div>
  );
}
