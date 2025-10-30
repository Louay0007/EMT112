import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { 
  Menu, 
  X,
  ChevronLeft,
  ChevronRight,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { clearAuthToken } from "@/services/api";
import { useNavigate } from "react-router-dom";

import { NavigationItem } from "@/components/shared/types";

interface UnifiedSidebarProps {
  navigation: NavigationItem[];
  title: string;
  subtitle: string;
  logoText?: string;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function UnifiedSidebar({
  navigation,
  title,
  subtitle,
  logoText = "IE",
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
}: UnifiedSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuthToken();
    navigate('/auth/login');
  };

  return (
    <>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        // Fixed on mobile, relative on desktop
        "z-50 flex flex-col bg-ieee-blue transition-all duration-300",
        "fixed inset-y-0 left-0 lg:relative lg:inset-y-auto lg:left-auto",
        collapsed ? "w-20" : "w-72",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Sidebar header */}
        <div className="flex h-24 items-center justify-between px-4"> {/* Increased height for larger logo */}
          <div className="h-20 w-50 flex items-center justify-center"> {/* Logo size h-20 */}
            <img
              src="/ieeelogo.png"
              alt="IEEE Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed(!collapsed)}
              className="text-white hover:bg-white/10 hidden lg:flex"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(false)}
              className="text-white hover:bg-white/10 lg:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-2 py-4">
          {navigation.map((item, index) => {
            return (
              <NavLink
                key={item.name}
                to={item.href}
                end={true}
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                {({ isActive }) => (
                  <div className={cn(
                    "group flex items-center rounded-lg px-3 py-3 text-sm font-medium transition-all duration-300 hover:scale-105",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-glow transform scale-105"
                      : "text-white/80 hover:bg-white/10 hover:text-white hover:shadow-soft"
                  )}>
                    <item.icon className={cn(
                      "h-5 w-5 flex-shrink-0 transition-transform duration-300",
                      collapsed ? "mx-auto" : "mr-3",
                      isActive ? "scale-110" : "group-hover:scale-110"
                    )} />
                    {!collapsed && (
                      <span className="transition-all duration-300 group-hover:translate-x-1">
                        {item.name}
                      </span>
                    )}
                    {/* Active indicator */}
                    {isActive && !collapsed && (
                      <div className="ml-auto w-1 h-6 bg-white/50 rounded-full animate-pulse" />
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="p-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-white hover:bg-white/10"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {!collapsed && "Sign Out"}
          </Button>
        </div>
      </div>
    </>
  );
}