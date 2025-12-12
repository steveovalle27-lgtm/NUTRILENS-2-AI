import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import LogFood from './components/LogFood';
import Chat from './components/Chat';
import MealPlanner from './components/MealPlanner';
import Profile from './components/Profile';
import { Page, UserProfile, MealLog } from './types';
import { db } from './services/db';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LOGIN);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Initialize from DB on mount
  useEffect(() => {
    const storedUser = db.getUser();
    if (storedUser) {
      setUser(storedUser);
      setCurrentPage(Page.DASHBOARD);
      setMealLogs(db.getLogs());
    }
  }, []);

  const handleLogin = (userProfile: UserProfile) => {
    setUser(userProfile);
    db.saveUser(userProfile);
    setCurrentPage(Page.DASHBOARD);
    setMealLogs(db.getLogs()); // Load logs if any (mock logic in Auth might be different, but keeping structure)
  };

  const handleLogout = () => {
    setUser(null);
    db.clearUser(); // Optional: Clear user on logout or keep for 'remember me'
    setCurrentPage(Page.LOGIN);
  };

  const addMealLog = (log: MealLog) => {
    const updatedLogs = [...mealLogs, log];
    setMealLogs(updatedLogs);
    db.saveLog(log);
  };

  const updateUserProfile = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    db.saveUser(updatedUser);
  };

  if (currentPage === Page.LOGIN || !user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-navy-900 text-gray-100 font-sans">
      <Sidebar 
        currentPage={currentPage} 
        setPage={setCurrentPage} 
        user={user} 
        onLogout={handleLogout}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
      />
      
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-navy-900/90 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <span className="text-lg font-bold text-white">NutriLens AI</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-gray-300 hover:text-white"
        >
          <Menu size={24} />
        </button>
      </div>

      <main className="md:ml-64 min-h-screen p-6 pt-20 md:pt-6">
        {currentPage === Page.DASHBOARD && (
          <Dashboard user={user} mealLogs={mealLogs} setPage={setCurrentPage} />
        )}
        {currentPage === Page.LOG_FOOD && (
          <LogFood user={user} addMealLog={addMealLog} />
        )}
        {currentPage === Page.CHAT && (
          <Chat user={user} />
        )}
        {currentPage === Page.PLANNER && (
          <MealPlanner user={user} />
        )}
        {currentPage === Page.PROFILE && (
          <Profile user={user} onUpdateUser={updateUserProfile} />
        )}
      </main>
    </div>
  );
};

export default App;