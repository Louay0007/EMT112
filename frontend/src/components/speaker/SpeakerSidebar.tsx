import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Calendar, Users, LogOut, UserPlus, Clock } from 'lucide-react';
import { clearAuthToken } from '@/services/api';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: 'Dashboard', href: '/speaker/dashboard', icon: BarChart3 },
    { name: 'My Events', href: '/speaker/events', icon: Calendar },
    { name: 'Speaker Agenda', href: '/speaker/agenda', icon: Clock },
    { name: 'Profile', href: '/speaker/profile', icon: UserPlus },
  ];

  const isActive = (path: string) => location.pathname === path || (path === '/dashboard' && location.pathname === '/');

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-ieee-blue shadow-2xl">
      <div className="flex flex-col items-center px-6 py-8 border-b border-white/20">
        <img
          src={'/ieeelogo.png'}
          alt="IEEE Logo"
          className="w-32 h-32 object-contain mb-2 drop-shadow-xl"
          style={{ filter: 'drop-shadow(0 2px 8px #0a2540)' }}
        />
        <div className="text-center mt-2" style={{  marginTop: '-30px' }}>
            <span className="inline-block text-white px-4 py-1 rounded-full text-lg font-semibold mt-1" style={{ paddingBottom: '0px' , top: '20px' }}>
            Speaker Dashboard
            </span>
        </div>
      </div>

      <nav className="mt-8 px-6">
        <div className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 group ${
                  isActive(item.href)
                    ? 'bg-white bg-opacity-20 text-white shadow-lg backdrop-blur-sm border-r-4 border-white'
                    : 'text-white/80 hover:bg-white hover:bg-opacity-10 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 transition-transform duration-300 ${!isActive(item.href) ? 'group-hover:scale-110' : ''}`} />
                {item.name}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="absolute bottom-0 w-full p-6 border-t border-white/20">
        <button
          className="flex items-center px-4 py-3 text-sm text-white/80 hover:text-red-300 cursor-pointer transition-all duration-300 rounded-xl hover:bg-red-500 hover:bg-opacity-20 group w-full text-left"
          onClick={() => {
            clearAuthToken();
            navigate('/auth/login');
          }}
        >
          <LogOut className="w-5 h-5 mr-3 group-hover:translate-x-1 transition-transform duration-300" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;