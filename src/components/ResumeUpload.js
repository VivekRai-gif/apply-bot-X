import React, { useState } from 'react';

const ResumeUpload = ({ onSubmit, userProfile }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a PDF or Word document');
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
            //..
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!selectedFile) {
      alert('Please select a resume file');
      return;
    }
    
    if (!userProfile.name || !userProfile.email) {
      alert('Please fill in your name and email');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSubmit({
        file: selectedFile,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type
      });
      
      // Reset form after successful submission
      setSelectedFile(null);
      document.getElementById('resume-file').value = '';
    } catch (error) {
      console.error('Resume upload error:', error);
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
        📄 Resume Upload & Processing
      </h2>
      
      <div style={{
        background: '#f8f9ff',
        border: '1px solid #e1e5e9',
        borderRadius: '8px',
        padding: '20px',
        marginBottom: '25px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>What happens next?</h3>
        <ul style={{ margin: '0', paddingLeft: '20px', color: '#666' }}>
          <li>Your resume will be securely uploaded and stored</li>
          <li>AI will extract key skills and experience data</li>
          <li>Your profile will be updated for future job applications</li>
          <li>You'll receive confirmation once processing is complete</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Resume File *</label>
          <div className="file-upload">
            <input
              id="resume-file"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="file-upload-input"
              disabled={isSubmitting}
            />
            <label 
              htmlFor="resume-file" 
              className={`file-upload-label ${selectedFile ? 'has-file' : ''}`}
            >
              {selectedFile ? (
                <div>
                  <div>✅ {selectedFile.name}</div>
                  <div style={{ fontSize: '0.9em', opacity: '0.7', marginTop: '5px' }}>
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              ) : (
                <div>
                  <div>📁 Click to select your resume</div>
                  <div style={{ fontSize: '0.9em', opacity: '0.7', marginTop: '5px' }}>
                    Supported: PDF, DOC, DOCX (Max 5MB)
                  </div>
                </div>
              )}
            </label>
          </div>
        </div>

        <button 
          type="submit" 
          className="submit-button"
          disabled={isSubmitting || !selectedFile || !userProfile.name || !userProfile.email}
        >
          {isSubmitting ? (
            <>
              <div className="loading-spinner"></div>
              Processing Resume...
            </>
          ) : (
            '🚀 Upload & Process Resume'
          )}
        </button>
      </form>

      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: '#fff3cd',
        border: '1px solid #ffeaa7',
        borderRadius: '8px',
        fontSize: '0.9rem',
        color: '#856404'
      }}>
        <strong>Privacy Notice:</strong> Your resume will be processed securely and stored encrypted. 
        We only extract relevant professional information for job matching purposes.
      </div>
    </div>
  );
};

export default ResumeUpload;