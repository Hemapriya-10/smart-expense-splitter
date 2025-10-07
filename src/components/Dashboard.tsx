import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useTheme } from '../contexts/ThemeContext.tsx';
import { signOut } from '../services/authService.ts';
import { getUserProfile } from '../services/firestoreService.ts';
import {
  Plus,
  Users,
  PieChart,
  User,
  Moon,
  Sun,
  LogOut,
  Sparkles,
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (view: string) => void;
}

export const Dashboard = ({ onNavigate }: DashboardProps) => {
  const { currentUser } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    if (currentUser) {
      getUserProfile(currentUser.uid).then(setUserProfile);
    }
  }, [currentUser]);

  const handleLogout = async () => {
    await signOut();
    setShowLogoutConfirm(false);
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Smart Expense Splitter
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Split smarter, not harder
            </p>
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-4">
            {/* Theme Switcher */}
            <label className="relative w-14 h-7 bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer flex items-center transition">
              <input
                type="checkbox"
                checked={isDarkMode}
                onChange={toggleDarkMode}
                className="hidden"
              />
              <span
                className={`absolute w-6 h-6 rounded-full flex items-center justify-center transform transition-all duration-300 ${
                  isDarkMode
                    ? 'translate-x-7 bg-gray-900 text-yellow-400'
                    : 'translate-x-1 bg-white text-gray-700'
                }`}
              >
                {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </span>
            </label>

            {/* Profile */}
            <div className="flex items-center space-x-3 bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-lg">
              {userProfile?.photoURL ? (
                <img
                  src={userProfile.photoURL}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {userProfile?.name || 'User'}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {userProfile?.karmaPoints || 0} karma
                </p>
              </div>
            </div>

            {/* Logout Button */}
<div className="relative">
  <button
    onClick={() => setShowLogoutConfirm(true)}
    className="group flex items-center justify-start w-11 h-11 bg-red-600 rounded-full cursor-pointer relative overflow-hidden transition-all duration-200 shadow-lg hover:w-32 hover:rounded-lg active:translate-x-1 active:translate-y-1"
  >
    <div className="flex items-center justify-center w-full transition-all duration-300 group-hover:justify-start group-hover:px-3">
      <LogOut className="w-4 h-4 text-white" />
    </div>
    <div className="absolute right-5 transform translate-x-full opacity-0 text-white text-lg font-semibold transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
      Logout
    </div>
  </button>
</div>
</div>
</div>
</header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Cards Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Card 1 */}
          <div
            onClick={() => onNavigate('add-expense')}
            className="relative overflow-hidden w-full h-64 rounded-3xl cursor-pointer bg-blue-500 text-white flex items-center justify-center text-xl font-bold group"
          >
            <div className="absolute w-full h-full peer"></div>
            <div className="absolute -top-32 -left-16 w-36 h-44 rounded-full bg-blue-400 peer-hover:w-[140%] peer-hover:h-[140%] peer-hover:-top-20 peer-hover:-left-16 transition-all duration-500"></div>
            <div className="z-10 flex flex-col items-center">
              <Plus className="w-8 h-8 mb-2" />
              Add Expense
            </div>
          </div>

          {/* Card 2 */}
          <div
            onClick={() => onNavigate('groups')}
            className="relative overflow-hidden w-full h-64 rounded-3xl cursor-pointer bg-green-500 text-white flex items-center justify-center text-xl font-bold group"
          >
            <div className="absolute w-full h-full peer"></div>
            <div className="absolute -bottom-32 -right-16 w-36 h-44 rounded-full bg-green-400 peer-hover:w-[140%] peer-hover:h-[140%] peer-hover:bottom-0 peer-hover:right-0 transition-all duration-500"></div>
            <div className="z-10 flex flex-col items-center">
              <Users className="w-8 h-8 mb-2" />
              Groups
            </div>
          </div>

          {/* Card 3 */}
          <div
            onClick={() => onNavigate('summary')}
            className="relative overflow-hidden w-full h-64 rounded-3xl cursor-pointer bg-orange-500 text-white flex items-center justify-center text-xl font-bold group"
          >
            <div className="absolute w-full h-full peer"></div>
            <div className="absolute -top-32 -left-16 w-36 h-44 rounded-full bg-orange-400 peer-hover:w-[140%] peer-hover:h-[140%] peer-hover:-top-20 peer-hover:-left-16 transition-all duration-500"></div>
            <div className="z-10 flex flex-col items-center">
              <PieChart className="w-8 h-8 mb-2" />
              Summary
            </div>
          </div>

          {/* Card 4 */}
          <div
            onClick={() => onNavigate('profile')}
            className="relative overflow-hidden w-full h-64 rounded-3xl cursor-pointer bg-purple-500 text-white flex items-center justify-center text-xl font-bold group"
          >
            <div className="absolute w-full h-full peer"></div>
            <div className="absolute -bottom-32 -right-16 w-36 h-44 rounded-full bg-purple-400 peer-hover:w-[140%] peer-hover:h-[140%] peer-hover:bottom-0 peer-hover:right-0 transition-all duration-500"></div>
            <div className="z-10 flex flex-col items-center">
              <User className="w-8 h-8 mb-2" />
              Profile
            </div>
          </div>
        </div>

        {/* Welcome Section */}
        <div className="mt-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome back, {userProfile?.name}!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Smart Expense Splitter helps you track shared expenses and settle debts
            easily. Get started by adding an expense or creating a group.
          </p>
        </div>
      </main>

      {/* Logout Confirmation */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Confirm Logout
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to log out?
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
