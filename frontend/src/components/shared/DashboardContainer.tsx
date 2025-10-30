import { ReactNode } from 'react';
import { Menu } from 'lucide-react';
import UnifiedSidebar from './UnifiedSidebar';

interface DashboardContainerProps {
  children: ReactNode;
  navigation: any[];
  title: string;
  subtitle: string;
  logoText?: string;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export function DashboardContainer({
  children,
  navigation,
  title,
  subtitle,
  logoText,
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed
}: DashboardContainerProps) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <UnifiedSidebar
        navigation={navigation}
        title={title}
        subtitle={subtitle}
        logoText={logoText}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />
      
      {/* Main Content Area */}
      <div className="admin-surface flex-1 min-h-screen overflow-x-hidden bg-background text-foreground flex flex-col">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between lg:hidden px-4 py-3 border-b border-border">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md hover:bg-muted"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="text-lg font-semibold">{title}</h1>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
