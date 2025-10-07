import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { ThemeProvider } from './contexts/ThemeContext.tsx';
import { Login } from './components/Login.tsx';
import { Signup } from './components/Signup.tsx';
import { Dashboard } from './components/Dashboard';
import { AddExpense } from './components/AddExpense.tsx';
import { Groups } from './components/Groups.tsx';
import { GroupDetail } from './components/GroupDetail.tsx';
import { Summary } from './components/Summary.tsx';
import { Profile } from './components/Profile.tsx';

function AppContent() {
  const { currentUser, loading } = useAuth();
  const [showSignup, setShowSignup] = useState(false);
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400 text-xl">Loading...</div>
      </div>
    );
  }

  if (!currentUser) {
    return showSignup ? (
      <Signup onToggleForm={() => setShowSignup(false)} />
    ) : (
      <Login onToggleForm={() => setShowSignup(true)} />
    );
  }

  const handleViewGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
    setCurrentView('group-detail');
  };

  const renderView = () => {
    switch (currentView) {
      case 'add-expense':
        return <AddExpense onBack={() => setCurrentView('dashboard')} />;
      case 'groups':
        return <Groups onBack={() => setCurrentView('dashboard')} onViewGroup={handleViewGroup} />;
      case 'group-detail':
        return <GroupDetail groupId={selectedGroupId} onBack={() => setCurrentView('groups')} />;
      case 'summary':
        return <Summary onBack={() => setCurrentView('dashboard')} />;
      case 'profile':
        return <Profile onBack={() => setCurrentView('dashboard')} />;
      default:
        return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  return renderView();
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
