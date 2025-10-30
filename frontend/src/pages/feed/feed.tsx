import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { Header } from '@/components/feed/Header';
import { FiltersPanel } from '@/components/feed/FiltersPanel';

import { ViewControls } from '@/components/feed/ViewControls';
import { EventCard } from '@/components/feed/EventCard';
import { EventDetailModal } from '@/components/feed/EventDetailModal';
import { LoadingSkeleton } from '@/components/feed/LoadingSkeleton';
import { EmptyState } from '@/components/feed/EmptyState';
import { useEvents } from '@/hooks/useEvents';
import { FeedEvent as Event } from '@/types/feed';
import { ChatRequestPopup } from '@/components/feed/ChatRequestPopup';

function App() {
  const {
    events,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    filters,
    setFilters,
    toggleSave,
    shareEvent
  } = useEvents();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isDesktopFiltersOpen, setIsDesktopFiltersOpen] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleEventClick = (event: Event) => {
    const slug = event.slug || event.id || '';
    navigate(`/event/${slug}`);
  };

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setFilters({
      dateRange: 'all',
      format: [],
      location: '',
      tags: [],
      price: 'all',
      availability: 'all'
    });
  };

  return (
    <div className="min-h-screen bg-gray-950 overflow-x-hidden">
      <Header 
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
      />

      <div className="flex flex-col md:flex-row w-full relative">
        {/* Filters Panel (Desktop) */}
        {!isMobile && (
          <div className={`transition-all duration-300 ease-in-out ${
            isDesktopFiltersOpen ? 'w-80 opacity-100' : 'w-0 opacity-0 overflow-hidden'
          }`}>
            <FiltersPanel
              isOpen={isDesktopFiltersOpen}
              onClose={() => setIsDesktopFiltersOpen(false)}
              onFiltersChange={handleFiltersChange}
            />
          </div>
        )}

        {/* Desktop Filter Toggle Button */}
        {!isMobile && (
          <button
            onClick={() => setIsDesktopFiltersOpen(!isDesktopFiltersOpen)}
            className={`hidden md:block fixed top-24 z-40 bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-r-lg shadow-lg transition-all duration-300 ${
              isDesktopFiltersOpen ? 'left-80' : 'left-0'
            }`}
            aria-label="Toggle filters"
          >
            {isDesktopFiltersOpen ? (
              <ChevronLeft className="h-5 w-5" />
            ) : (
              <div className="flex items-center gap-1">
                <ChevronRight className="h-5 w-5" />
                <Filter className="h-4 w-4" />
              </div>
            )}
          </button>
        )}

        {/* Main Content */}
        <div className="flex-1 p-3 sm:p-4 md:p-6 w-full transition-all duration-300">
          <div className="w-full max-w-full md:max-w-7xl mx-auto">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="flex flex-col xs:flex-row items-start xs:items-center gap-2 xs:gap-3 w-full sm:w-auto">
                {/* Mobile Filter Button */}
                {isMobile && (
                  <button
                    onClick={() => setIsFiltersOpen(true)}
                    className="flex items-center justify-center px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 transition-colors text-white text-sm w-full xs:w-auto"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                  </button>
                )}
               
              </div>

              <ViewControls
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
            </div>

            {/* Events Grid/List */}
            {loading ? (
              <LoadingSkeleton viewMode={viewMode} />
            ) : error ? (
              <EmptyState type="error" />
            ) : events.length === 0 ? (
              <EmptyState 
                type="no-results" 
                searchQuery={searchQuery}
                onClearFilters={clearFilters}
              />
            ) : (
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-6 md:gap-8'
                  : 'space-y-3 sm:space-y-4'
              }>
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    viewMode={viewMode}
                    onClick={() => handleEventClick(event)}
                    onSave={toggleSave}
                    onShare={shareEvent}
                  />
                ))}
              </div>
            )}

            {/* Load More Button - for pagination */}
            {!loading && events.length > 0 && events.length % 12 === 0 && (
              <div className="flex justify-center mt-8 sm:mt-12">
                <button className="btn-secondary px-6 py-2.5 sm:px-8 sm:py-3 text-sm sm:text-base font-semibold w-full sm:w-auto max-w-xs">
                  Load More Events
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

     

      {/* Event Detail Modal */}
      {/* Removed popup; navigate to event page instead */}

      {/* Filters Panel (Mobile) */}
      {isMobile && (
        <FiltersPanel
          isOpen={isFiltersOpen}
          onClose={() => setIsFiltersOpen(false)}
          onFiltersChange={handleFiltersChange}
          isMobile={true}
        />
      )}

      {/* Floating Chat Request Button */}
      <ChatRequestPopup recipientId="admin" recipientName="Admin" />
    </div>
  );
}

export default App;