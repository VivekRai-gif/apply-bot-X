import React, { useState } from 'react';
import './App.css';
import Header from './components/Header';
import ResumeUpload from './components/ResumeUpload';
import JobApplication from './components/JobApplication';
import StatusDisplay from './components/StatusDisplay';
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

  const showStatus = (message, type) => {
    setStatus({ message, type, visible: true });
    setTimeout(() => {
      setStatus(prev => ({ ...prev, visible: false }));
    }, 5000);
  };

  const handleResumeUpload = async (formData) => {
    try {
      setStatus({ message: 'Uploading and processing resume...', type: 'loading', visible: true });
      
      const response = await N8nService.uploadResume({
        ...formData,
        ...userProfile
      });
      
      if (response.success) {
        showStatus('Your resume has been successfully saved and parsed.', 'success');
      } else {
        showStatus('Failed to upload resume. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Resume upload error:', error);
      showStatus('Error uploading resume. Please check your connection and try again.', 'error');
    }
  };

  const handleJobApplication = async (formData) => {
    try {
      setStatus({ message: 'Generating email and sending to recruiter...', type: 'loading', visible: true });
      
      const response = await N8nService.sendJobApplication({
        ...formData,
        ...userProfile
      });
      
      if (response.success) {
        showStatus('Email sent successfully to the recruiter!', 'success');
      } else {
        showStatus('Failed to send email. Please verify job post details and try again.', 'error');
      }
    } catch (error) {
      console.error('Job application error:', error);
      showStatus('Error sending application. Please check your inputs and try again.', 'error');
    }
  };

  return (
    <div className="App">
      <Header />
      
      <div className="user-profile">
        <div className="profile-inputs">
          <input
            type="text"
            placeholder="Your Name"
            value={userProfile.name}
            onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
            className="profile-input"
          />
          <input
            type="email"
            placeholder="Your Email"
            value={userProfile.email}
            onChange={(e) => setUserProfile(prev => ({ ...prev, email: e.target.value }))}
            className="profile-input"
          />
        </div>
      </div>

      <div className="tab-navigation">
        <button 
          className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          📄 Resume Upload
        </button>
        <button 
          className={`tab-button ${activeTab === 'apply' ? 'active' : ''}`}
          onClick={() => setActiveTab('apply')}
        >
          📧 Job Application
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'upload' && (
          <ResumeUpload 
            onSubmit={handleResumeUpload}
            userProfile={userProfile}
          />
        )}
        {activeTab === 'apply' && (
          <JobApplication 
            onSubmit={handleJobApplication}
            userProfile={userProfile}
          />
        )}
      </div>

      <StatusDisplay status={status} />
    </div>
  );
}

export default App;
