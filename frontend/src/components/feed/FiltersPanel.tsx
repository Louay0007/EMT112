import React, { useState } from 'react';
import { Calendar, MapPin, Tag, DollarSign, Users, X, ChevronDown, Filter, Heart } from 'lucide-react';

interface FiltersPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onFiltersChange: (filters: any) => void;
  isMobile?: boolean;
}

export const FiltersPanel: React.FC<FiltersPanelProps> = ({ 
  isOpen, 
  onClose, 
  onFiltersChange,
  isMobile = false 
}) => {
  const [filters, setFilters] = useState({
    dateRange: 'all',
    format: [], // online, in-person
    location: '',
    category: '', // CS, RAS, IAS, WIE, CONGRESS
    type: '', // CONGRESS, CONFERENCE, HACKATHON, NORMAL, ONLINE
    tags: [],
    price: 'all',
    availability: 'all',
    liked: false, // Show only liked/saved events
    status: 'PUBLISHED' // Only show published events by default
  });

  const [expandedSections, setExpandedSections] = useState({
    date: true,
    category: true,
    type: true,
    format: true,
    location: true,
    tags: true,
    price: true,
    availability: true,
    liked: true
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      dateRange: 'all',
      format: [],
      location: '',
      category: '',
      type: '',
      tags: [],
      price: 'all',
      availability: 'all',
      liked: false,
      status: 'PUBLISHED'
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const FilterSection = ({ title, children, section }: { title: string; children: React.ReactNode; section: string }) => (
    <div className="border-b border-gray-700 pb-4">
      <button
        onClick={() => toggleSection(section)}
        className="flex items-center justify-between w-full text-left font-medium text-white hover:text-blue-400 transition-colors"
      >
        {title}
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${expandedSections[section] ? 'rotate-180' : ''}`} />
      </button>
      {expandedSections[section] && (
        <div className="mt-3 space-y-2">
          {children}
        </div>
      )}
    </div>
  );

  const panelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-event font-semibold text-white flex items-center">
          <Filter className="h-5 w-5 mr-2" />
          Filters
        </h3>
        {isMobile && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <FilterSection title="Date Range" section="date">
        <div className="space-y-2">
          {['Today', 'This week', 'This month', 'All'].map((option) => (
            <label key={option} className="flex items-center">
              <input
                type="radio"
                name="dateRange"
                value={option.toLowerCase().replace(' ', '')}
                checked={filters.dateRange === option.toLowerCase().replace(' ', '')}
                onChange={(e) => updateFilter('dateRange', e.target.value)}
                className="mr-2 text-blue-500 focus:ring-blue-500 bg-gray-700 border-gray-600"
              />
              <span className="text-sm text-gray-300">{option}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Category" section="category">
        <div className="space-y-2">
          {[
            { value: '', label: 'All Categories' },
            { value: 'CS', label: 'Computer Science' },
            { value: 'RAS', label: 'Robotics & Automation' },
            { value: 'IAS', label: 'Industry Applications' },
            { value: 'WIE', label: 'Women In Engineering' },
            { value: 'CONGRESS', label: 'Congress' }
          ].map((cat) => (
            <label key={cat.value} className="flex items-center">
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={filters.category === cat.value}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="mr-2 text-blue-500 focus:ring-blue-500 bg-gray-700 border-gray-600"
              />
              <span className="text-sm text-gray-300">{cat.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Event Type" section="type">
        <div className="space-y-2">
          {[
            { value: '', label: 'All Types' },
            { value: 'CONGRESS', label: 'Congress' },
            { value: 'CONFERENCE', label: 'Conference' },
            { value: 'HACKATHON', label: 'Hackathon' },
            { value: 'NORMAL', label: 'Normal Event' },
            { value: 'ONLINE', label: 'Online Event' }
          ].map((type) => (
            <label key={type.value} className="flex items-center">
              <input
                type="radio"
                name="type"
                value={type.value}
                checked={filters.type === type.value}
                onChange={(e) => updateFilter('type', e.target.value)}
                className="mr-2 text-blue-500 focus:ring-blue-500 bg-gray-700 border-gray-600"
              />
              <span className="text-sm text-gray-300">{type.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Format" section="format">
        <div className="space-y-2">
          {[
            { value: 'in-person', label: 'In-person' },
            { value: 'online', label: 'Online' }
          ].map((format) => (
            <label key={format.value} className="flex items-center">
              <input
                type="checkbox"
                value={format.value}
                checked={filters.format.includes(format.value)}
                onChange={(e) => {
                  const newFormats = e.target.checked
                    ? [...filters.format, e.target.value]
                    : filters.format.filter(f => f !== e.target.value);
                  updateFilter('format', newFormats);
                }}
                className="mr-2 text-blue-500 focus:ring-blue-500 bg-gray-700 border-gray-600"
              />
              <span className="text-sm text-gray-300">{format.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Location" section="location">
        <input
          type="text"
          placeholder="City or venue"
          value={filters.location}
          onChange={(e) => updateFilter('location', e.target.value)}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-white placeholder-gray-400"
        />
      </FilterSection>

      <FilterSection title="Topics" section="tags">
        <div className="relative group">
          {/* Scroll shadow indicators */}
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-gray-900 to-transparent pointer-events-none z-10 transition-opacity duration-300 group-scroll-start:opacity-0"></div>
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-gray-900 to-transparent pointer-events-none z-10 transition-opacity duration-300 group-scroll-end:opacity-0"></div>
          
          {/* Navigation buttons */}
          <button
            type="button"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-gray-800/90 hover:bg-blue-500/90 text-white rounded-full p-1.5 shadow-lg transform -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 backdrop-blur-sm hover:scale-110 disabled:opacity-0"
            onClick={() => {
              const el = document.getElementById('tags-carousel');
              if (el) el.scrollBy({ left: -200, behavior: 'smooth' });
            }}
          >
            <ChevronDown className="h-4 w-4 rotate-90" />
          </button>

          <div
            id="tags-carousel"
            className="flex gap-2 overflow-x-auto snap-x snap-mandatory py-2 px-1 no-scrollbar scroll-smooth"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)'
            }}
          >
            {['AI & Machine Learning', 'IoT', 'Robotics', 'Cybersecurity', 'Renewable Energy', 'Data Science', 'Cloud Computing', 'Blockchain'].map((tag) => (
              <label
                key={tag}
                className={`
                  relative flex flex-col items-center justify-center
                  min-w-[100px] h-[80px] px-3 py-2 
                  rounded-xl cursor-pointer snap-center
                  transition-all duration-300 transform
                  ${filters.tags.includes(tag) 
                    ? 'bg-blue-500/20 border-2 border-blue-500 text-white scale-105' 
                    : 'bg-gray-800/50 border-2 border-gray-700 text-gray-300 hover:border-blue-400/50 hover:bg-blue-500/10'
                  }
                  hover:scale-105 hover:shadow-lg hover:shadow-blue-500/10
                  backdrop-blur-sm
                `}
              >
                <input
                  type="checkbox"
                  value={tag}
                  checked={filters.tags.includes(tag)}
                  onChange={(e) => {
                    const newTags = e.target.checked
                      ? [...filters.tags, e.target.value]
                      : filters.tags.filter(t => t !== e.target.value);
                    updateFilter('tags', newTags);
                  }}
                  className="absolute opacity-0"
                />
                <Tag className={`h-5 w-5 mb-2 transition-colors duration-300 ${
                  filters.tags.includes(tag) ? 'text-blue-400' : 'text-gray-400'
                }`} />
                <span className="text-xs font-medium text-center">{tag}</span>

                {/* Selection indicator */}
                {filters.tags.includes(tag) && (
                  <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-blue-400 shadow-glow animate-pulse"></div>
                )}
              </label>
            ))}
          </div>

          <button
            type="button"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-gray-800/90 hover:bg-blue-500/90 text-white rounded-full p-1.5 shadow-lg transform translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 backdrop-blur-sm hover:scale-110 disabled:opacity-0"
            onClick={() => {
              const el = document.getElementById('tags-carousel');
              if (el) el.scrollBy({ left: 200, behavior: 'smooth' });
            }}
          >
            <ChevronDown className="h-4 w-4 -rotate-90" />
          </button>
        </div>
      </FilterSection>

      <FilterSection title="Price" section="price">
        <div className="space-y-2">
          {['All', 'Free', 'Paid'].map((option) => (
            <label key={option} className="flex items-center">
              <input
                type="radio"
                name="price"
                value={option.toLowerCase()}
                checked={filters.price === option.toLowerCase()}
                onChange={(e) => updateFilter('price', e.target.value)}
                className="mr-2 text-blue-500 focus:ring-blue-500 bg-gray-700 border-gray-600"
              />
              <span className="text-sm text-gray-300">{option}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Availability" section="availability">
        <div className="space-y-2">
          {['All', 'Open', 'Limited', 'Full'].map((option) => (
            <label key={option} className="flex items-center">
              <input
                type="radio"
                name="availability"
                value={option.toLowerCase()}
                checked={filters.availability === option.toLowerCase()}
                onChange={(e) => updateFilter('availability', e.target.value)}
                className="mr-2 text-blue-500 focus:ring-blue-500 bg-gray-700 border-gray-600"
              />
              <span className="text-sm text-gray-300">{option}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Liked Events" section="liked">
        <label className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <div className="flex items-center gap-3">
            <Heart className={`h-5 w-5 transition-colors ${
              filters.liked ? 'fill-red-500 text-red-500' : 'text-gray-400'
            }`} />
            <span className="text-sm text-gray-300">Show only liked events</span>
          </div>
          <input
            type="checkbox"
            checked={filters.liked}
            onChange={(e) => updateFilter('liked', e.target.checked)}
            className="text-red-500 focus:ring-red-500 bg-gray-700 border-gray-600 rounded"
          />
        </label>
      </FilterSection>

      <div className="pt-4 border-t border-gray-700">
        <button
          onClick={clearFilters}
          className="w-full py-2 px-4 text-sm font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 rounded-md transition-colors border border-gray-600"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {isOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-70" onClick={onClose} />
            <div className="fixed inset-y-0 right-0 max-w-full w-full bg-gray-900 shadow-xl animate-slide-in-right border-l border-gray-700">
              <div className="h-full overflow-y-auto p-4 custom-scrollbar">
                {panelContent}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="w-80 bg-gray-900 border-r border-gray-800 h-full overflow-y-auto p-6 custom-scrollbar">
      {panelContent}
    </div>
  );
};