import React from 'react';
import { Page, UserRole } from '../types';

interface HeaderProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  navigate: (page: Page) => void;
  currentPage: Page;
  userRole: UserRole | null;
}

const NavLink: React.FC<{
  page: Page;
  currentPage: Page;
  navigate: (page: Page) => void;
  children: React.ReactNode;
}> = ({ page, currentPage, navigate, children }) => {
  const isActive = page === currentPage;
  return (
    <button
      onClick={() => navigate(page)}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
        isActive
          ? 'bg-green-600 text-white'
          : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  );
};

const Header: React.FC<HeaderProps> = ({ isLoggedIn, onLogout, navigate, currentPage, userRole }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <button onClick={() => navigate(Page.Home)} className="flex-shrink-0 flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xl font-bold text-gray-800">ClassMatrix</span>
            </button>
          </div>
          <nav className="hidden md:flex items-center space-x-4">
            <NavLink page={Page.Home} currentPage={currentPage} navigate={navigate}>Home</NavLink>
            {isLoggedIn && <NavLink page={Page.Dashboard} currentPage={currentPage} navigate={navigate}>Dashboard</NavLink>}
            <NavLink page={Page.Contact} currentPage={currentPage} navigate={navigate}>Contact</NavLink>
          </nav>
          <div className="flex items-center">
            {isLoggedIn ? (
              <>
                {userRole && <span className="text-sm text-gray-800 mr-4">Role: <span className="font-semibold">{userRole}</span></span>}
                <button
                  onClick={onLogout}
                  className="ml-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate(Page.Login)}
                className="ml-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;