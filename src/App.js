import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import ResumeUpload from './components/ResumeUpload';
import JobApplication from './components/JobApplication';
import StatusDisplay from './components/StatusDisplay';
import Galaxy from './components/Galaxy';
import { N8nService } from './services/n8nService';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: ''
  });
  const [status, setStatus] = useState({
    message: '',
    type: '', // 'success', 'error', 'loading'
    visible: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    resumesUploaded: 0,
    applicationsSubmitted: 0
  });

  // Load saved profile on component mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('applybot_user_profile');
    if (savedProfile) {
      try {
        setUserProfile(JSON.parse(savedProfile));
      } catch (error) {
        console.error('Error loading saved profile:', error);
      }
    }

    // Load stats
    const savedStats = localStorage.getItem('applybot_stats');
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats));
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    }
  }, []);

  // Save profile whenever it changes
  useEffect(() => {
    if (userProfile.name || userProfile.email) {
      localStorage.setItem('applybot_user_profile', JSON.stringify(userProfile));
    }
  }, [userProfile]);

  const showStatus = (message, type) => {
    setStatus({ message, type, visible: true });
    setTimeout(() => {
      setStatus(prev => ({ ...prev, visible: false }));
    }, 5000);
  };

  const updateStats = (type) => {
    setStats(prevStats => {
      const newStats = {
        ...prevStats,
        [type === 'resume' ? 'resumesUploaded' : 'applicationsSubmitted']: 
          prevStats[type === 'resume' ? 'resumesUploaded' : 'applicationsSubmitted'] + 1
      };
      localStorage.setItem('applybot_stats', JSON.stringify(newStats));
      return newStats;
    });
  };

  const handleResumeUpload = async (formData) => {
    if (!userProfile.name || !userProfile.email) {
      showStatus('Please fill in your name and email first.', 'error');
      return;
    }

    try {
      setIsLoading(true);
      setStatus({ message: '🔄 Uploading and processing resume...', type: 'loading', visible: true });
      
      const response = await N8nService.uploadResume({
        ...formData,
        ...userProfile
      });
      
      if (response.success) {
        updateStats('resume');
        showStatus('✅ Your resume has been successfully saved and parsed!', 'success');
      } else {
        showStatus('❌ Failed to upload resume. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Resume upload error:', error);
      showStatus('🚨 Error uploading resume. Please check your connection and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJobApplication = async (formData) => {
    if (!userProfile.name || !userProfile.email) {
      showStatus('Please fill in your name and email first.', 'error');
      return;
    }

    try {
      setIsLoading(true);
      setStatus({ message: '🤖 AI is crafting your perfect application...', type: 'loading', visible: true });
      
      const response = await N8nService.sendJobApplication({
        ...formData,
        ...userProfile
      });
      
      if (response.success) {
        updateStats('application');
        showStatus('🚀 Email sent successfully to the recruiter!', 'success');
      } else {
        showStatus('❌ Failed to send email. Please verify job post details and try again.', 'error');
      }
    } catch (error) {
      console.error('Job application error:', error);
      showStatus('🚨 Error sending application. Please check your inputs and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      {/* Galaxy Background */}
      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        zIndex: -1,
        background: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 50%, #16213e 100%)'
      }}>
        <Galaxy 
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.2}
          glowIntensity={0.4}
          saturation={0.6}
          hueShift={220}
          transparent={false}
          rotationSpeed={0.05}
          twinkleIntensity={0.5}
        />
      </div>
      
      <Header />
      
      {/* Enhanced Stats Dashboard */}
      <div className="stats-dashboard">
        <div className="stats-container">
          <div className="stat-item">
            <div className="stat-icon">📄</div>
            <div className="stat-number">{stats.resumesUploaded}</div>
            <div className="stat-label">Resumes Processed</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">📧</div>
            <div className="stat-number">{stats.applicationsSubmitted}</div>
            <div className="stat-label">Applications Sent</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">⚡</div>
            <div className="stat-number">{((stats.applicationsSubmitted / Math.max(stats.resumesUploaded, 1)) * 100).toFixed(0)}%</div>
            <div className="stat-label">Success Rate</div>
          </div>
        </div>
      </div>

      {/* Enhanced User Profile Section */}
      <div className="user-profile">
        <h3 className="section-title">👤 Your Profile</h3>
        <div className="profile-inputs">
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={userProfile.name}
              onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
              className="profile-input"
              disabled={isLoading}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input
              type="email"
              placeholder="Enter your email address"
              value={userProfile.email}
              onChange={(e) => setUserProfile(prev => ({ ...prev, email: e.target.value }))}
              className="profile-input"
              disabled={isLoading}
            />
          </div>
        </div>
        {(userProfile.name && userProfile.email) && (
          <div className="profile-status">
            <span className="status-icon">✅</span>
            <span>Profile complete and ready!</span>
          </div>
        )}
      </div>

      {/* Enhanced Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
          disabled={isLoading}
        >
          <span className="tab-icon">📄</span>
          <span className="tab-text">
            <div className="tab-title">Resume Upload</div>
            <div className="tab-subtitle">Process & Store Resume</div>
          </span>
        </button>
        <button 
          className={`tab-button ${activeTab === 'apply' ? 'active' : ''}`}
          onClick={() => setActiveTab('apply')}
          disabled={isLoading}
        >
          <span className="tab-icon">📧</span>
          <span className="tab-text">
            <div className="tab-title">Job Application</div>
            <div className="tab-subtitle">AI-Powered Outreach</div>
          </span>
        </button>
      </div>

      {/* Enhanced Tab Content with Animations */}
      <div className={`tab-content ${isLoading ? 'loading' : ''}`}>
        <div className="tab-wrapper">
          {activeTab === 'upload' && (
            <div className="tab-panel fade-in">
              <ResumeUpload 
                onSubmit={handleResumeUpload}
                userProfile={userProfile}
                isLoading={isLoading}
              />
            </div>
          )}
          {activeTab === 'apply' && (
            <div className="tab-panel fade-in">
              <JobApplication 
                onSubmit={handleJobApplication}
                userProfile={userProfile}
                isLoading={isLoading}
              />
            </div>
          )}
        </div>
      </div>

      <StatusDisplay status={status} />
      
      {/* Loading Overlay */}
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner-large"></div>
          <div className="loading-text">Processing your request...</div>
        </div>
      )}
    </div>
  );
}

export default App;
