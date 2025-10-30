import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, Settings, LogOut, Calendar } from 'lucide-react';
import { NotificationBell } from '@/components/notifications';

interface HeaderProps {
  onSearchChange: (query: string) => void;
  searchQuery: string;
}

export const Header: React.FC<HeaderProps> = ({ onSearchChange, searchQuery }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-gray-950/80 border-b border-gray-800/50 shadow-2xl">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo - Top Left */}
          <div className="flex items-center flex-shrink-0">
            <button onClick={() => navigate('/feed')} className="group focus:outline-none">
              <img 
                src="/ieeelogo.png" 
                alt="IEEE Event Toolbox" 
                className="h-14 sm:h-16 md:h-18 lg:h-20 w-auto object-contain transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-2xl"
              />
            </button>
          </div>

          {/* Search Bar - Center */}
          <div className="hidden md:block flex-1 max-w-2xl mx-12">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-blue-400 h-5 w-5 transition-colors duration-300" />
              <input
                type="text"
                placeholder="Search events, speakers, topics..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-12 pr-6 py-3.5 bg-gray-900/50 border border-gray-700/50 rounded-2xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 focus:bg-gray-900/80 outline-none transition-all duration-300 text-white placeholder-gray-500 text-sm hover:border-gray-600/50 shadow-lg"
              />
            </div>
          </div>

          {/* Right side - Desktop */}
          <div className="hidden md:flex items-center space-x-6 flex-shrink-0">
            <NotificationBell />
            
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="group flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 focus:ring-offset-gray-950 transition-all duration-300"
              >
                <div className="relative">
                  <img
                    className="h-10 w-10 rounded-full border-2 border-gray-700 group-hover:border-blue-500 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-blue-500/20"
                    src="https://images.pexels.com/photos/3184454/pexels-photo-3184454.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop"
                    alt="Profile"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-gray-950"></div>
                </div>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl py-2 ring-1 ring-gray-700/50 animate-scale-in border border-gray-700/50">
                  <button
                    onClick={() => navigate('/profile')}
                    className="flex items-center px-4 py-3 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200 w-full text-left rounded-xl mx-1"
                  >
                    <User className="h-4 w-4 mr-3 text-gray-400" />
                    <span className="font-medium">Profile</span>
                  </button>
                  <button
                    onClick={() => navigate('/user/dashboard')}
                    className="flex items-center px-4 py-3 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200 w-full text-left rounded-xl mx-1"
                  >
                    <Calendar className="h-4 w-4 mr-3 text-gray-400" />
                    <span className="font-medium">My Events</span>
                  </button>
                  <button
                    onClick={() => navigate('/settings')}
                    className="flex items-center px-4 py-3 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all duration-200 w-full text-left rounded-xl mx-1"
                  >
                    <Settings className="h-4 w-4 mr-3 text-gray-400" />
                    <span className="font-medium">Settings</span>
                  </button>
                  <hr className="my-2 border-gray-700/50" />
                  <button
                    onClick={() => {
                      localStorage.removeItem('authToken');
                      navigate('/');
                    }}
                    className="flex items-center px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 w-full text-left rounded-xl mx-1"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    <span className="font-medium">Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile - Notification Bell & Profile */}
          <div className="md:hidden flex items-center space-x-2">
            <NotificationBell />
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="p-2 rounded-full hover:bg-gray-800/50 transition-all duration-300"
            >
              <User className="h-6 w-6 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm bg-gray-900/50 border border-gray-700/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all text-white placeholder-gray-500 shadow-lg"
            />
          </div>
        </div>

      </div>
    </header>
  );
};