import React, { useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose, currentPage, onPageChange }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'home', name: 'Home', icon: '🏠', path: '/' },
    { id: 'analytics', name: 'Analytics', icon: '📊', path: '/analytics' },
    { id: 'family', name: 'Family', icon: '👨‍👩‍👧‍👦', path: '/family' },
    { id: 'settings', name: 'Settings', icon: '⚙️', path: '/settings' },
    { id: 'help', name: 'Help', icon: '❓', path: '/help' }
  ];

  const handleItemClick = (itemId) => {
    onPageChange(itemId);
    if (window.innerWidth <= 768) {
      onClose();
    }
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose}></div>
      )}
      
      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="sidebar-logo-icon">💰</span>
            {!isCollapsed && <span className="sidebar-logo-text">Kanakku</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={toggleCollapse}
            title={isCollapsed ? 'Expand' : 'Collapse'}
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>

        <nav className="sidebar-nav">
          <ul className="nav-list">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => handleItemClick(item.id)}
                  title={isCollapsed ? item.name : ''}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {!isCollapsed && <span className="nav-text">{item.name}</span>}
                  {currentPage === item.id && !isCollapsed && (
                    <span className="nav-indicator"></span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-avatar">👤</span>
            {!isCollapsed && (
              <div className="user-details">
                <span className="user-name">User</span>
                <span className="user-status">Active</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
