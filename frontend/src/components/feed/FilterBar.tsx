import React from 'react';
import { ChevronLeft, ChevronRight, Tag, Calendar, Users, DollarSign, MapPin } from 'lucide-react';

interface FilterBarProps {
  filters: {
    dateRange: string;
    format: string[];
    location: string;
    tags: string[];
    price: string;
    availability: string;
  };
  onFilterChange: (key: string, value: any) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onFilterChange }) => {
  const filterCategories = [
    {
      type: 'dateRange',
      icon: Calendar,
      options: ['Today', 'This week', 'This month', 'All'],
      current: filters.dateRange
    },
    {
      type: 'format',
      icon: Tag,
      options: ['In-person', 'Online', 'Hybrid'],
      current: filters.format
    },
    {
      type: 'availability',
      icon: Users,
      options: ['Open', 'Limited', 'Full'],
      current: filters.availability
    },
    {
      type: 'price',
      icon: DollarSign,
      options: ['Free', 'Paid', 'All'],
      current: filters.price
    }
  ];

  const scrollContainer = (direction: 'left' | 'right') => {
    const container = document.getElementById('filter-bar-container');
    if (container) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative group py-3 sm:py-4 mb-4 sm:mb-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl">
      {/* Scroll shadow indicators */}
      <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-r from-gray-950 to-transparent pointer-events-none z-10 transition-opacity duration-300 rounded-l-2xl" />
      <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-l from-gray-950 to-transparent pointer-events-none z-10 transition-opacity duration-300 rounded-r-2xl" />
      
      {/* Navigation buttons */}
      <button
        onClick={() => scrollContainer('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-gray-800/90 hover:bg-blue-500/90 text-white rounded-full p-1.5 shadow-lg transform -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 backdrop-blur-sm hover:scale-110"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div
        id="filter-bar-container"
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 sm:px-10 no-scrollbar scroll-smooth"
        style={{
          maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)'
        }}
      >
        {filterCategories.map((category) => (
          <div key={category.type} className="flex-none snap-center">
            <div className="flex gap-2">
              {category.options.map((option) => {
                const isSelected = Array.isArray(category.current) 
                  ? category.current.includes(option.toLowerCase())
                  : category.current === option.toLowerCase();

                return (
                  <button
                    key={option}
                    onClick={() => {
                      if (Array.isArray(category.current)) {
                        const newValue = isSelected
                          ? category.current.filter(v => v !== option.toLowerCase())
                          : [...category.current, option.toLowerCase()];
                        onFilterChange(category.type, newValue);
                      } else {
                        onFilterChange(category.type, option.toLowerCase());
                      }
                    }}
                    className={`
                      relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                      transition-all duration-300 transform
                      ${isSelected 
                        ? 'bg-blue-500/20 text-white scale-105 border-2 border-blue-500 shadow-lg shadow-blue-500/20' 
                        : 'bg-gray-800/50 text-gray-300 border-2 border-gray-700 hover:border-blue-400/50 hover:bg-blue-500/10'
                      }
                      hover:scale-105 backdrop-blur-sm whitespace-nowrap text-xs font-medium
                    `}
                  >
                    <category.icon className={`h-3 w-3 ${isSelected ? 'text-blue-400' : 'text-gray-400'}`} />
                    {option}
                    
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-blue-400 shadow-glow animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => scrollContainer('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-gray-800/90 hover:bg-blue-500/90 text-white rounded-full p-1.5 shadow-lg transform translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 backdrop-blur-sm hover:scale-110"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};
