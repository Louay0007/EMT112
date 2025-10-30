import React, { useState } from 'react';
import { EventPost, eventPostsApi, EventPostVisibility } from '../../../services/eventPostsApi';
import { Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';

type Props = {
  eventId: string;
  post: EventPost;
  canManage?: boolean;
  onChanged?: () => void;
  organizerLogo?: string;
};

export function PostItem({ eventId, post, canManage, onChanged, organizerLogo }: Props) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(post.content || '');
  const [imageUrl, setImageUrl] = useState(post.imageUrl || '');
  const [visibility, setVisibility] = useState<EventPostVisibility>(post.visibility);
  const [pinned, setPinned] = useState<boolean>(post.pinned);
  const [loading, setLoading] = useState(false);
  const [liking, setLiking] = useState(false);
  const [isLiked, setIsLiked] = useState(post.liked || false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);

  async function save() {
    setLoading(true);
    try {
      await eventPostsApi.update(eventId, post._id, { content, imageUrl, visibility, pinned });
      setEditing(false);
      if (onChanged) onChanged();
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!confirm('Delete this post?')) return;
    setLoading(true);
    try {
      await eventPostsApi.remove(eventId, post._id);
      if (onChanged) onChanged();
    } finally {
      setLoading(false);
    }
  }

  async function togglePin() {
    setLoading(true);
    try {
      await eventPostsApi.pin(eventId, post._id, !pinned);
      setPinned(!pinned);
      if (onChanged) onChanged();
    } finally {
      setLoading(false);
    }
  }

  async function toggleLike() {
    if (liking) return;
    setLiking(true);
    
    // Optimistic update - immediately update UI
    const newLikedState = !isLiked;
    const newLikesCount = newLikedState ? likesCount + 1 : likesCount - 1;
    setIsLiked(newLikedState);
    setLikesCount(newLikesCount);
    
    try {
      if (isLiked) {
        const res = await eventPostsApi.unlike(eventId, post._id);
        // Update with actual server response
        setIsLiked(res.liked);
        setLikesCount(res.likes);
      } else {
        const res = await eventPostsApi.like(eventId, post._id);
        // Update with actual server response
        setIsLiked(res.liked);
        setLikesCount(res.likes);
      }
      if (onChanged) onChanged();
    } catch (error) {
      console.error('Error toggling like:', error);
      // Revert optimistic update on error
      setIsLiked(!newLikedState);
      setLikesCount(newLikedState ? likesCount - 1 : likesCount + 1);
    } finally {
      setLiking(false);
    }
  }

  if (editing && canManage) {
    return (
      <div className="rounded-lg border border-gray-200 p-4">
        <div className="mb-3 flex items-center gap-3">
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL"
            className="w-full rounded-md border border-gray-200 p-2 text-sm"
          />
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as EventPostVisibility)}
            className="rounded-md border border-gray-200 p-2 text-sm"
          >
            <option value="public">Public</option>
            <option value="organizers">Organizers</option>
            <option value="attendees">Attendees</option>
          </select>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Say something..."
          className="mb-3 w-full bg-white text-black rounded-md border border-gray-200 p-2 text-sm"
          rows={3}
        />
        {imageUrl ? (
          <img src={imageUrl} alt="post" className="mb-3 w-full rounded-md object-cover" />
        ) : null}
        <div className="flex items-center gap-2">
          <button onClick={() => setEditing(false)} className="rounded-md px-3 py-2 text-sm">Cancel</button>
          <button onClick={save} disabled={loading} className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50">Save</button>
        </div>
      </div>
    );
  }

  return (
    <Card className="group relative overflow-hidden border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:border-gray-300">
      {/* Pinned indicator */}
      {pinned && (
        <div className="absolute top-3 right-3 z-20">
          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-yellow-50 border border-yellow-200 rounded-full text-[10px] font-semibold text-yellow-800">
            <span>📌</span>
            <span>Pinned</span>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-5">
        {/* Header Section */}
        <div className="flex items-start justify-between gap-3 mb-4">
          {/* Author Info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative flex-shrink-0">
              {(post.author?.photo || organizerLogo) ? (
                <img
                  src={post.author?.photo || organizerLogo}
                  alt={post.author?.name || 'Organizer'}
                  className={`${organizerLogo && !post.author?.photo ? 'h-12 w-12' : 'h-10 w-10'} rounded-full object-cover border-2 border-gray-100`}
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {(post.author?.name || 'Organizer').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
              {/* Online indicator for organizers */}
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <h4 className="text-sm font-bold text-gray-900 truncate">
                  {post.author?.name || 'Event Organizer'}
                </h4>
                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-medium rounded-full border border-blue-200">
                  Organizer
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <span>
                  {new Date(post.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
                <span>•</span>
                <span className="capitalize">{visibility}</span>
                {pinned && (
                  <>
                    <span>•</span>
                    <span className="text-yellow-600">Featured</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Like Button */}
            <button
              onClick={toggleLike}
              disabled={liking}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition-all duration-200 border ${
                isLiked
                  ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                  : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
              } ${liking ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {liking ? (
                <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Heart className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
              )}
              <span>{likesCount}</span>
            </button>

            {/* Management Actions */}
            {canManage && (
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => setEditing(true)}
                  className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Edit post"
                >
                  <span className="text-xs">✏️</span>
                </button>
                <button
                  onClick={togglePin}
                  className={`p-1.5 rounded-lg transition-colors ${
                    pinned
                      ? 'text-yellow-600 hover:bg-yellow-50'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title={pinned ? 'Unpin post' : 'Pin post'}
                >
                  <span className="text-xs">📌</span>
                </button>
                <button
                  onClick={remove}
                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete post"
                >
                  <span className="text-xs">🗑️</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        {post.content && (
          <div className="mb-4">
            <div className="text-gray-800 leading-relaxed text-sm whitespace-pre-wrap bg-gray-50 p-3 rounded-lg border border-gray-100">
              {post.content}
            </div>
          </div>
        )}

        {/* Image Section */}
        {post.imageUrl && (
          <div className="mb-3 overflow-hidden rounded-lg border border-gray-200">
            <img
              src={post.imageUrl}
              alt="Post content"
              className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
          </div>
        )}

        {/* Footer Section */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              <span>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</span>
            </div>

            {visibility !== 'public' && (
              <div className="flex items-center gap-1">
                <span className="text-blue-600">👥</span>
                <span className="capitalize">{visibility} only</span>
              </div>
            )}
          </div>

          {/* Engagement indicator */}
          <div className="flex items-center gap-2 text-[10px] text-gray-400">
            <span>#{post._id.substring(-6)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
