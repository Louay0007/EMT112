import React from 'react';
import { Bell, Settings, User } from 'lucide-react';
import { Congress } from '../../../types/index';

interface HeaderProps {
  congress: Congress;
}

export const Header: React.FC<HeaderProps> = ({ congress }) => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {congress.logo && (
            <img 
              src={congress.logo} 
              alt="Congress Logo" 
              className="w-10 h-10 rounded-lg object-cover"
            />
          )}
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{congress.title}</h1>
            <p className="text-sm text-gray-500">{congress.date}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          <button className="flex items-center space-x-2 p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <User className="w-5 h-5" />
            <span className="text-sm font-medium">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};