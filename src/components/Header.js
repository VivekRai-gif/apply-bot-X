import React from 'react';

const Header = () => {
  return (
    <header style={{
      background: 'rgba(255,255,255,0.1)',
      backdropFilter: 'blur(10px)',
      padding: '20px 0',
      textAlign: 'center',
      color: 'white'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          margin: '0 0 10px 0',
          background: 'linear-gradient(45deg, #ffffff, #f0f0f0)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          🤖 ApplyBotX
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          margin: '0',
          opacity: '0.9'
        }}>
          AI-Powered Job Application Automation System
        </p>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          marginTop: '15px',
          fontSize: '0.9rem',
          opacity: '0.8'
        }}>
          <span>📄 Resume Processing</span>
          <span>🎯 AI Content Generation</span>
          <span>📧 Automated Email Delivery</span>
        </div>
      </div>
    </header>
  );
};

export default Header;