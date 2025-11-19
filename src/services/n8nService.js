// N8n Service for ApplyBotX
// Handles communication with n8n webhooks for resume upload and job applications

class N8nService {
  // Configuration for n8n webhooks
  static config = {
    // Replace these URLs with your actual n8n webhook URLs
    resumeUploadWebhook: process.env.REACT_APP_N8N_RESUME_WEBHOOK || 'https://your-n8n-instance.com/webhook/resume-upload',
    jobApplicationWebhook: process.env.REACT_APP_N8N_JOB_APPLICATION_WEBHOOK || 'https://your-n8n-instance.com/webhook/job-application',
    timeout: 30000 // 30 seconds timeout
  };

  /**
   * Upload resume to n8n workflow
   * Triggers the resume processing branch in n8n
   */
  static async uploadResume(data) {
    try {
      const formData = new FormData();
      
      // Add user information
      formData.append('userName', data.name);
      formData.append('userEmail', data.email);
      formData.append('action', 'resume_upload');
      
      // Add file information
      formData.append('resumeFile', data.file);
      formData.append('fileName', data.fileName);
      formData.append('fileSize', data.fileSize.toString());
      formData.append('fileType', data.fileType);
      
      // Add timestamp for tracking
      formData.append('timestamp', new Date().toISOString());

      const response = await fetch(this.config.resumeUploadWebhook, {
        method: 'POST',
        body: formData,
        headers: {
          // Don't set Content-Type header - let browser set it with boundary for FormData
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      return {
        success: true,
        data: result,
        message: result.message || 'Resume uploaded and processed successfully'
      };

    } catch (error) {
      console.error('Resume upload error:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to upload resume. Please try again.'
      };
    }
  }

  /**
   * Send job application via n8n workflow
   * Triggers the email automation branch in n8n
   */
  static async sendJobApplication(data) {
    try {
      const payload = {
        // User information
        userName: data.name,
        userEmail: data.email,
        action: 'job_application',
        
        // Job post information
        jobPostText: data.jobPostText,
        jobPostUrl: data.jobPostUrl || '',
        companyName: data.companyName || '',
        positionTitle: data.positionTitle || '',
        customMessage: data.customMessage || '',
        
        // Metadata
        timestamp: new Date().toISOString(),
        source: 'ApplyBotX_Frontend'
      };

      const response = await fetch(this.config.jobApplicationWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      return {
        success: true,
        data: result,
        message: result.message || 'Application sent successfully to recruiter'
      };

    } catch (error) {
      console.error('Job application error:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to send application. Please verify job post details and try again.'
      };
    }
  }

  /**
   * Test n8n webhook connectivity
   */
  static async testConnection() {
    try {
      const testPayload = {
        action: 'test_connection',
        timestamp: new Date().toISOString()
      };

      const response = await fetch(this.config.jobApplicationWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testPayload)
      });

      return {
        success: response.ok,
        status: response.status,
        message: response.ok ? 'N8n connection successful' : 'N8n connection failed'
      };

    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Failed to connect to n8n webhook'
      };
    }
  }

  /**
   * Utility method to validate file before upload
   */
  static validateResumeFile(file) {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Invalid file type. Please upload PDF, DOC, or DOCX files only.'
      };
    }

    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'File size exceeds 5MB limit. Please compress your resume and try again.'
      };
    }

    return { valid: true };
  }

  /**
   * Utility method to extract email from job post text
   * This is a fallback client-side extraction in case n8n extraction fails
   */
  static extractEmailFromJobPost(jobPostText) {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const emails = jobPostText.match(emailRegex);
    
    if (emails && emails.length > 0) {
      // Filter out common non-recruiter emails
      const filteredEmails = emails.filter(email => 
        !email.includes('noreply') && 
        !email.includes('no-reply') &&
        !email.includes('donotreply')
      );
      
      return filteredEmails;
    }
    
    return [];
  }
}

export { N8nService };