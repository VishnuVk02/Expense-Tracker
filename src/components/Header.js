import React, { useState, useEffect } from 'react';
import './Header.css';

const Header = ({ onMenuClick }) => {
  const [isAnimating, setIsAnimating] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(true);

  useEffect(() => {
    // Start with full screen animation
    const fullScreenTimer = setTimeout(() => {
      setIsFullScreen(false);
    }, 1500); // Full screen duration

    // Complete animation after full screen
    const completeTimer = setTimeout(() => {
      setIsAnimating(false);
    }, 3500); // Total animation duration

    return () => {
      clearTimeout(fullScreenTimer);
      clearTimeout(completeTimer);
    };
  }, []);

  return (
    <>
      {/* Full screen overlay */}
      {isFullScreen && (
        <div className="fullscreen-logo">
          <div className="fullscreen-logo-content">
            <div className="fullscreen-logo-icon">💰</div>
            <div className="fullscreen-logo-text">
              <h1 className="fullscreen-app-title">Kanakku</h1>
              <p className="fullscreen-app-subtitle">Expense Tracker</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <header className={`header ${isFullScreen ? 'hidden' : ''}`}>
        <div className="header-content">
          <button 
            className="menu-btn"
            onClick={onMenuClick}
            title="Open Menu"
          >
            ☰
          </button>
          
          <div className={`logo-container ${isAnimating && !isFullScreen ? 'animate' : ''}`}>
            <div className="logo-icon">💰</div>
            <div className="logo-text">
              <h1 className="app-title">Kanakku</h1>
              <p className="app-subtitle">Expense Tracker</p>
            </div>
          </div>
          
          <div className="header-spacer"></div>
        </div>
      </header>
    </>
  );
};

export default Header;
