import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Bed, 
  FileText, 
  BarChart3,
  LogOut
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { id } = useParams();
  
  const navItems = [
    { path: `/organizer/congress/${id}/workshops`, label: 'Workshops', icon: Users },
    { path: `/organizer/congress/${id}/rooming`, label: 'Rooming', icon: Bed },
    { path: `/organizer/congress/${id}/registration`, label: 'Registration', icon: FileText },
    { path: `/organizer/congress/${id}/reports`, label: 'Reports', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen">
      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="absolute bottom-4 left-4 right-4">
        <button className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors w-full">
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};