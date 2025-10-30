import React, { useEffect, useState } from 'react';
import { EventPost, eventPostsApi } from '../../../services/eventPostsApi';
import { PostItem } from './PostItem';
import { Card } from '@/components/ui/card';

type Props = {
  eventId: string;
  canManage?: boolean;
  reloadKey?: number;
  organizerLogo?: string;
};

export function PostList({ eventId, canManage, reloadKey, organizerLogo }: Props) {
  const [items, setItems] = useState<EventPost[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await eventPostsApi.listPublic(eventId, { limit: 20 });
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, reloadKey]);

  if (loading && items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <Card className="p-8 border border-gray-100 max-w-md w-full">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-6">
              <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Updates</h3>
            <p className="text-sm text-gray-600">Fetching the latest announcements and news...</p>
            <div className="mt-4 space-y-2">
              <div className="h-2 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-2 bg-gray-200 rounded animate-pulse w-3/4"></div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <Card className="p-8 border-dashed border-gray-300 bg-gray-50/50">
        <div className="text-center max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
            <span className="text-3xl">📝</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">No Updates Yet</h3>
          <p className="text-gray-600 mb-4">
            Event organizers will share important announcements, schedule changes, and updates here.
          </p>

          {canManage && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg">
              <span className="text-sm text-gray-700">You can create posts from the section above</span>
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-2 justify-center">
              <span className="text-orange-500">📅</span>
              <span>Schedule Changes</span>
            </div>
            <div className="flex items-center gap-2 justify-center">
              <span className="text-blue-500">ℹ️</span>
              <span>Important Info</span>
            </div>
            <div className="flex items-center gap-2 justify-center">
              <span className="text-green-500">📰</span>
              <span>News & Updates</span>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {items.map((p) => (
        <PostItem key={p._id} eventId={eventId} post={p} canManage={canManage} onChanged={load} organizerLogo={organizerLogo} />
      ))}
    </div>
  );
}
