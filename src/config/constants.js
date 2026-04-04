// Configuration constants for ApplyBotX

export const APP_CONFIG = {
  name: 'ApplyBotX',
  version: '1.0.0',
  description: 'AI-Powered Job Application Automation System',
  
  // File upload constraints
  fileUpload: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: [
      'application/pdf',
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    allowedExtensions: ['pdf', 'doc', 'docx']
  },
  
  // API configuration
  api: {
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000 // 1 second
  },
  
  // UI configuration
  ui: {
    debounceDelay: 300,
    toastDuration: 5000,
    animationDuration: 300
  },
  
  // Storage keys
  storageKeys: {
    userProfile: 'applybot_user_profile',
    recentApplications: 'applybot_recent_applications',
    settings: 'applybot_settings'
  },
  
  // Feature flags
  features: {
    offlineMode: false,
    analytics: process.env.REACT_APP_ANALYTICS_ID ? true : false,
    debugMode: process.env.REACT_APP_DEBUG === 'true'
  }
};

export const MESSAGES = {
  success: {
    resumeUploaded: 'Your resume has been successfully saved and parsed.',
    emailSent: 'Email sent successfully to the recruiter!',
    profileSaved: 'Profile information saved successfully.'
  },
  
  error: {
    fileUpload: 'Failed to upload resume. Please try again.',
    emailSend: 'Failed to send email. Please verify job post details and try again.',
    networkError: 'Network error. Please check your internet connection.',
    invalidFile: 'Please select a valid PDF, DOC, or DOCX file.',
    fileTooLarge: 'File size must be less than 5MB.',
    requiredFields: 'Please fill in all required fields.',
    invalidEmail: 'Please enter a valid email address.',
    jobPostTooShort: 'Job post should be at least 100 characters long.'
  },  
  loading: {
    uploadingResume: 'Uploading and processing resume...',
    sendingEmail: 'Generating email and sending to recruiter...',
    processing: 'Processing your request...'
  },
  
  info: {
    resumeProcess: 'Your resume will be securely uploaded, processed by AI, and key information will be extracted for future job applications.',
    emailProcess: 'AI will analyze the job post and your resume to generate a personalized email with optimized subject line and send it to the recruiter.',
    privacy: 'Your resume will be processed securely and stored encrypted. We only extract relevant professional information for job matching purposes.',
    aiEnhancement: 'Our system will automatically craft a personalized, professional email that highlights your relevant skills and matches the job requirements.'
  }
};

export const VALIDATION_RULES = {
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address'
  },
  
  name: {
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    message: 'Name should contain only letters and spaces (2-50 characters)'
  },
  
  jobPost: {
    minLength: 100,
    maxLength: 10000,
    message: 'Job post should be between 100-10000 characters'
  },
  
  companyName: {
    maxLength: 100,
    pattern: /^[a-zA-Z0-9\s&.-]+$/,
    message: 'Company name contains invalid characters'
  },
  
  positionTitle: {
    maxLength: 100,
    message: 'Position title should be less than 100 characters'
  }
};

export const N8N_CONFIG = {
  webhooks: {
    resumeUpload: process.env.REACT_APP_N8N_RESUME_WEBHOOK || 'https://your-n8n-instance.com/webhook/resume-upload',
    jobApplication: process.env.REACT_APP_N8N_JOB_APPLICATION_WEBHOOK || 'https://your-n8n-instance.com/webhook/job-application'
  },
  resolve bububvuv
  // Webhook payload structure
  payloadStructure: {
    resumeUpload: {
      required: ['userName', 'userEmail', 'action', 'resumeFile', 'fileName', 'fileSize', 'fileType', 'timestamp'],
      optional: []
    },
    jobApplication: {
      required: ['userName', 'userEmail', 'action', 'jobPostText', 'timestamp'],
      optional: ['jobPostUrl', 'companyName', 'positionTitle', 'customMessage']
    }
  }
};

export const WORKFLOW_STEPS = {
  resumeUpload: [
    {
      id: 1,
      title: 'File Upload',
      description: 'Secure upload of resume file'
    },
    {
      id: 2,
      title: 'AI Processing',
      description: 'Extract skills and experience data'
    },
    {
      id: 3,
      title: 'Storage',
      description: 'Secure storage in encrypted format'
    },
    {
      id: 4,
      title: 'Confirmation',
      description: 'Processing complete notification'
    }
  ],
  
  jobApplication: [
    {
      id: 1,
      title: 'Content Analysis',
      description: 'AI analyzes job post and resume'
    },
    {
      id: 2,
      title: 'Email Generation',
      description: 'Create personalized email content'
    },
    {
      id: 3,
      title: 'Recruiter Detection',
      description: 'Extract recruiter email from job post'
    },
    {
      id: 4,
      title: 'Email Delivery',
      description: 'Send via Gmail API'
    }
  ]
};

export default {
  APP_CONFIG,
  MESSAGES,
  VALIDATION_RULES,
  N8N_CONFIG,
  WORKFLOW_STEPS
};