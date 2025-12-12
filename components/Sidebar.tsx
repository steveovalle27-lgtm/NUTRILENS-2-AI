import React from 'react';
import { LayoutDashboard, PenTool, MessageSquare, Calendar, User, LogOut, Camera } from 'lucide-react';
import { Page, UserProfile } from '../types';

interface SidebarProps {
  currentPage: Page;
  setPage: (page: Page) => void;
  user: UserProfile;
  onLogout: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setPage, user, onLogout, isMobileOpen, setIsMobileOpen }) => {
  
  const navItems = [
    { id: Page.DASHBOARD, label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: Page.LOG_FOOD, label: 'Registrar Comida', icon: <Camera size={20} /> },
    { id: Page.CHAT, label: 'Chat con IA', icon: <MessageSquare size={20} /> },
    { id: Page.PLANNER, label: 'Planificador', icon: <Calendar size={20} /> },
    { id: Page.PROFILE, label: 'Mi Perfil', icon: <User size={20} /> },
  ];

  const sidebarClass = `fixed inset-y-0 left-0 z-50 w-64 bg-navy-900 border-r border-white/10 transform transition-transform duration-300 ease-in-out ${
    isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
  }`;

  return (
    <>
      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <div className={sidebarClass}>
        <div className="flex flex-col h-full p-6">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-mint-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-mint-400/20">
              <Camera className="text-navy-900" size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">NutriLens AI</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.id);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  currentPage === item.id
                    ? 'bg-mint-400 text-navy-900 font-semibold shadow-md shadow-mint-400/10'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User Profile Snippet */}
          <div className="pt-6 border-t border-white/10 mt-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-magenta-500 flex items-center justify-center text-white font-bold">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.goal}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors text-sm pl-1"
            >
              <LogOut size={16} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;