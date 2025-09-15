
import React, { useState, useCallback, useMemo } from 'react';
import HomePage from './components/pages/HomePage';
import DashboardPage from './components/pages/DashboardPage';
import ResultsPage from './components/pages/ResultsPage';
import ContactPage from './components/pages/ContactPage';
import LoginPage from './components/pages/LoginPage';
import Header from './components/Header';
import Footer from './components/Footer';
import type { TimetableResponse } from './types';
import { Page, UserRole } from './types';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [timetableResult, setTimetableResult] = useState<TimetableResponse | null>(null);

  const handleLogin = useCallback((role: UserRole) => {
    setIsLoggedIn(true);
    setUserRole(role);
    setCurrentPage(Page.Dashboard);
  }, []);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setUserRole(null);
    setCurrentPage(Page.Home);
    setTimetableResult(null);
  }, []);
  
  const navigate = useCallback((page: Page) => {
      setCurrentPage(page);
  }, []);

  const handleGenerationComplete = useCallback((result: TimetableResponse) => {
    setTimetableResult(result);
    setCurrentPage(Page.Results);
  }, []);

  const renderPage = useMemo(() => {
    switch (currentPage) {
      case Page.Home:
        return <HomePage navigate={navigate} />;
      case Page.Dashboard:
        return isLoggedIn && userRole ? <DashboardPage onGenerationComplete={handleGenerationComplete} userRole={userRole} /> : <LoginPage onLogin={handleLogin} />;
      case Page.Results:
        return isLoggedIn && timetableResult && userRole ? <ResultsPage result={timetableResult} userRole={userRole} /> : <DashboardPage onGenerationComplete={handleGenerationComplete} userRole={userRole || UserRole.Faculty} />;
      case Page.Contact:
        return <ContactPage />;
      case Page.Login:
        return <LoginPage onLogin={handleLogin} />;
      default:
        return <HomePage navigate={navigate} />;
    }
  }, [currentPage, isLoggedIn, userRole, timetableResult, navigate, handleLogin, handleGenerationComplete]);

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800">
      <Header
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        navigate={navigate}
        currentPage={currentPage}
        userRole={userRole}
      />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderPage}
      </main>
      <Footer />
    </div>
  );
};

export default App;
