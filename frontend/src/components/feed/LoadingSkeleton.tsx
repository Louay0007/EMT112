import React from 'react';

interface LoadingSkeletonProps {
  viewMode: 'grid' | 'list';
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ viewMode, count = 6 }) => {
  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="bg-gray-800 border border-gray-700 rounded-xl p-6">
            <div className="flex items-start space-x-4">
              <div className="w-32 h-20 bg-gray-700 rounded-xl skeleton" />
              <div className="flex-1 space-y-3">
                <div className="h-5 bg-gray-700 rounded skeleton w-3/4" />
                <div className="h-4 bg-gray-700 rounded skeleton w-1/2" />
                <div className="flex space-x-4">
                  <div className="h-4 bg-gray-700 rounded skeleton w-20" />
                  <div className="h-4 bg-gray-700 rounded skeleton w-16" />
                  <div className="h-4 bg-gray-700 rounded skeleton w-12" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
          <div className="aspect-video bg-gray-700 skeleton" />
          <div className="p-6 space-y-4">
            <div className="h-5 bg-gray-700 rounded skeleton w-3/4" />
            <div className="h-4 bg-gray-700 rounded skeleton w-1/2" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-700 rounded skeleton w-full" />
              <div className="h-4 bg-gray-700 rounded skeleton w-2/3" />
            </div>
            <div className="flex space-x-2">
              <div className="h-7 bg-gray-700 rounded-full skeleton w-16" />
              <div className="h-7 bg-gray-700 rounded-full skeleton w-12" />
            </div>
            <div className="h-10 bg-gray-700 rounded skeleton w-full" />
          </div>
        </div>
      ))}
    </div>
  );
};