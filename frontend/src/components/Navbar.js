import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { useLanguage } from '../utils/LanguageContext';

const Navbar = () => {
  const { logout, user } = useAuth();
  const { currentLanguage, changeLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const dark = localStorage.getItem('darkMode') === 'true';
    setIsDark(dark);
    if (dark) document.documentElement.classList.add('dark');
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('darkMode', next);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/disease-detection', label: 'Disease', icon: '🔍' },
    { to: '/fertilizer', label: 'Fertilizer', icon: '💧' },
    { to: '/pest-alerts', label: 'Pests', icon: '🐛' },
    { to: '/price-prediction', label: 'Prices', icon: '📊' },
    { to: '/crop-suggestion', label: 'Crops', icon: '🌱' },
    { to: '/weather', label: 'Weather', icon: '🌤️' },
    { to: '/market-prices', label: 'Market', icon: '💰' },
    { to: '/government-schemes', label: 'Schemes', icon: '🏛️' },
    { to: '/farm-news', label: 'News', icon: '📰' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg' : 'bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center space-x-2 group">
            <span className="text-2xl group-hover:scale-110 transition-transform">🌾</span>
            <span className="text-xl font-bold gradient-text">Farm Assist</span>
          </Link>
          <div className="hidden lg:flex items-center space-x-1 overflow-x-auto">
            {links.map(l => (
              <Link key={l.to} to={l.to}
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  isActive(l.to) ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}>
                <span className="mr-1.5">{l.icon}</span>{l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center space-x-3">
            <select value={currentLanguage} onChange={e => changeLanguage(e.target.value)}
              className="text-sm bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1">
              <option value="en">EN</option>
              <option value="hi">हि</option>
            </select>
            <button onClick={toggleDark} className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
              {isDark ? '☀️' : '🌙'}
            </button>
            <span className="hidden sm:block text-sm text-gray-600 dark:text-gray-400">{user?.name || 'Farmer'}</span>
            <button onClick={handleLogout} className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600">🚪</button>
            <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
              {isOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>
      <div className={`lg:hidden transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-screen' : 'max-h-0'}`}>
        <div className="px-4 pb-4 space-y-1 bg-white dark:bg-gray-900 border-t dark:border-gray-700">
          {links.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setIsOpen(false)}
              className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium ${
                isActive(l.to) ? 'bg-green-50 dark:bg-green-900/30 text-green-700' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}>
              <span className="mr-3">{l.icon}</span>{l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
