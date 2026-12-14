import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './ui/button';
import { 
  LayoutDashboard, 
  ListTodo, 
  Activity, 
  BarChart3,
  User,
  Bell,
  Moon,
  Sun,
  LogOut,
  Shield,
  Menu,
  X
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { NotificationDropdown } from './NotificationDropdown';

interface AppLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export function AppLayout({ children, currentPage, onNavigate, onLogout }: AppLayoutProps) {
  const { user } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add-task', label: 'Add Task', icon: ListTodo },
    { id: 'burnout-analysis', label: 'Burnout & Energy Analysis', icon: Activity },
    { id: 'task-dashboard', label: 'Task Dashboard', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const handleLogoutClick = () => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    setShowLogoutDialog(false);
    onLogout();
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#111827]">
      {/* Top Navigation Bar */}
      <header className="bg-white dark:bg-[#1F2937] border-b border-[#E5E7EB] dark:border-[#374151] sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#4F46E5] rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl text-[#111827] dark:text-[#F9FAFB]">Balance Flow</h1>
                <p className="text-xs text-[#6B7280]">Productivity & Burnout Management</p>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleDarkMode}
                className="hover:bg-[#F3F4F6] dark:hover:bg-[#374151]"
              >
                {isDarkMode ? (
                  <Sun className="w-5 h-5 text-[#6B7280]" />
                ) : (
                  <Moon className="w-5 h-5 text-[#6B7280]" />
                )}
              </Button>

              <NotificationDropdown onNavigate={onNavigate} />

              <div className="flex items-center gap-3 pl-4 border-l border-[#E5E7EB] dark:border-[#374151]">
                <div className="text-right">
                  <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">{user?.name}</p>
                  <p className="text-xs text-[#6B7280]">{user?.role}</p>
                </div>
                <div className="w-10 h-10 bg-[#4F46E5] rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogoutClick}
                className="hover:bg-[#FEF2F2] dark:hover:bg-[#7F1D1D] text-[#EF4444]"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto flex">
        {/* Sidebar Navigation */}
        <aside className={`
          fixed lg:sticky top-[73px] left-0 h-[calc(100vh-73px)] 
          w-64 bg-white dark:bg-[#1F2937] border-r border-[#E5E7EB] dark:border-[#374151]
          transition-transform duration-300 z-40
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <nav className="p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-[#4F46E5] text-white' 
                      : 'text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#374151]'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="lg:hidden absolute bottom-0 left-0 right-0 p-4 border-t border-[#E5E7EB] dark:border-[#374151] bg-white dark:bg-[#1F2937]">
            <div className="flex items-center gap-2 mb-3">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleDarkMode}
                className="flex-1"
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogoutClick}
                className="flex-1 text-[#EF4444]"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent className="bg-white dark:bg-[#1F2937]">
          <DialogHeader>
            <DialogTitle className="text-[#111827] dark:text-[#F9FAFB]">Confirm Logout</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-[#6B7280]">Are you sure you want to exit?</p>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowLogoutDialog(false)}
              className="border-[#E5E7EB] dark:border-[#374151]"
            >
              No
            </Button>
            <Button 
              onClick={confirmLogout}
              className="bg-[#EF4444] hover:bg-[#DC2626] text-white"
            >
              Yes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
