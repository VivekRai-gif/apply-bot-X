import React, { useState } from 'react';

const JobApplication = ({ onSubmit, userProfile }) => {
  const [formData, setFormData] = useState({
    jobPostText: '',
    jobPostUrl: '',
    companyName: '',
    positionTitle: '',
    customMessage: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!formData.jobPostText && !formData.jobPostUrl) {
      alert('Please provide either job post text or job post URL');
      return;
    }
    
    if (!userProfile.name || !userProfile.email) {
      alert('Please fill in your name and email');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSubmit(formData);
      
      // Reset form after successful submission
      setFormData({
        jobPostText: '',
        jobPostUrl: '',
        companyName: '',
        positionTitle: '',
        customMessage: ''
      });
    } catch (error) {
      console.error('Job application error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h2 style={{ 
        textAlign: 'center', 
        marginBottom: '30px',
        color: '#333',
        fontSize: '1.8rem'
      }}>
        📧 AI-Powered Job Application
      </h2>
      
      <div style={{
        background: '#f8f9ff',
        border: '1px solid #e1e5e9',
        borderRadius: '8px',
        padding: '20px',
        marginBottom: '25px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Automation Process:</h3>
        <ul style={{ margin: '0', paddingLeft: '20px', color: '#666' }}>
          <li>🤖 AI analyzes the job post and your resume</li>
          <li>✍️ Generates personalized email content and subject line</li>
          <li>🔍 Extracts recruiter email from job post</li>
          <li>📧 Sends professional application via Gmail API</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Job Post Text *</label>
          <textarea
            className="form-textarea"
            placeholder="Paste the complete job posting here... Include company details, requirements, responsibilities, and contact information."
            value={formData.jobPostText}
            onChange={(e) => handleInputChange('jobPostText', e.target.value)}
            rows="8"
            disabled={isSubmitting}
          />
          <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '5px' }}>
            💡 Tip: Include the full job description for better AI analysis and recruiter email extraction
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Job Post URL (Optional)</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://company.com/careers/job-id"
              value={formData.jobPostUrl}
              onChange={(e) => handleInputChange('jobPostUrl', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Company Name (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Google, Microsoft, StartupXYZ"
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Position Title (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Software Engineer, Data Scientist"
              value={formData.positionTitle}
              onChange={(e) => handleInputChange('positionTitle', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Custom Message (Optional)</label>
          <textarea
            className="form-textarea"
            placeholder="Add any specific points you'd like to highlight or mention in your application..."
            value={formData.customMessage}
            onChange={(e) => handleInputChange('customMessage', e.target.value)}
            rows="3"
            disabled={isSubmitting}
          />
        </div>

        <button 
          type="submit" 
          className="submit-button"
          disabled={isSubmitting || (!formData.jobPostText && !formData.jobPostUrl) || !userProfile.name || !userProfile.email}
        >
          {isSubmitting ? (
            <>
              <div className="loading-spinner"></div>
              Generating & Sending Application...
            </>
          ) : (
            '🚀 Generate & Send Application'
          )}
        </button>
      </form>

      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: '#d1ecf1',
        border: '1px solid #bee5eb',
        borderRadius: '8px',
        fontSize: '0.9rem',
        color: '#0c5460'
      }}>
        <strong>AI Enhancement:</strong> Our system will automatically craft a personalized, 
        professional email that highlights your relevant skills and matches the job requirements. 
        The subject line is optimized for high open rates.
      </div>
    </div>
  );
};

export default JobApplication;