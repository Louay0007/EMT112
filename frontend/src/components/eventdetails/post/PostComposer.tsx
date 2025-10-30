import React, { useState } from 'react';
import { eventPostsApi, EventPostVisibility } from '../../../services/eventPostsApi';

type Props = {
  eventId: string;
  onCreated?: () => void;
};

export function PostComposer({ eventId, onCreated }: Props) {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [visibility, setVisibility] = useState<EventPostVisibility>('public');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl) return;
    setSubmitting(true);
    try {
      await eventPostsApi.create(eventId, { content, imageUrl, visibility });
      setContent('');
      setImageUrl('');
      if (onCreated) onCreated();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {/* Content Input */}
      <div className="space-y-4">
        <div className="group">
          <label className="text-sm font-semibold text-gray-800 mb-2 block">
            Message <span className="text-red-500">*</span>
            {!content && (
              <span className="text-gray-400 ml-2">(Optional content to explain your update)</span>
            )}
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share an important update, announcement, or message with the event community..."
            className="w-full bg-white text-black border-2 border-gray-200 rounded-xl p-4 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200 resize-none"
            rows={5}
          />
          <div className="mt-1 text-xs text-gray-500 text-right">
            {content.length}/1000 characters
          </div>
        </div>

        {/* Image URL Input */}
        <div className="group">
          <label className="text-sm font-semibold text-gray-800 mb-2 block">
            Featured Image <span className="text-red-500">*</span>
            <span className="text-gray-400 ml-2">(Required - add an engaging image for your post)</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
              <div className="w-5 h-5 text-gray-400">🖼️</div>
            </div>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/your-image.jpg"
              className="w-full bg-white text-black pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200"
              required
            />
          </div>

          {/* Image preview */}
          {imageUrl && (
            <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={() => {/* handle image load error */}}
                  />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">Image Preview</div>
                  <div className="text-xs text-gray-500 truncate">{imageUrl}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Actions Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-100">
        {/* Visibility Settings */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-sm font-semibold text-gray-800 whitespace-nowrap">Visibility:</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as EventPostVisibility)}
            className="flex-1 sm:min-w-[180px] border-2 border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all duration-200"
          >
            <option value="public">🌍 Public - Everyone</option>
            <option value="organizers">👥 Organizers Only</option>
            <option value="attendees">🎫 Attendees Only</option>
          </select>
        </div>

        {/* Submit Button */}
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => { setContent(''); setImageUrl(''); }}
            className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200"
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={submitting || !imageUrl}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Publishing...
              </>
            ) : (
              <>
                <span>📝</span>
                <span>Publish Post</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Help Text */}
      {!imageUrl && (
        <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-blue-600 mt-0.5">💡</div>
          <div className="text-sm text-blue-800">
            <div className="font-medium mb-1">Required Image</div>
            <div>Please add an image URL to make your announcement more engaging. Images help capture attention and convey your message more effectively.</div>
          </div>
        </div>
      )}
    </form>
  );
}
