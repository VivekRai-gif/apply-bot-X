// Utility functions for ApplyBotX

export const FileUtils = {
  /**
   * Format file size in human readable format
   */
  formatFileSize: (bytes) => {
    if (!bytes) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * Validate file type for resume uploads
   */
  isValidResumeFile: (file) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    return allowedTypes.includes(file.type);
  },

  /**
   * Get file extension from filename
   */
  getFileExtension: (filename) => {
    return filename.split('.').pop().toLowerCase();
  }
};

export const ValidationUtils = {
  /**
   * Validate email format
   */
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate required form fields
   */
  validateRequiredFields: (fields) => {
    const errors = {};
    
    Object.keys(fields).forEach(key => {
      if (!fields[key] || fields[key].toString().trim() === '') {
        errors[key] = `${key} is required`;
      }
    });
    
    return errors;
  },

  /**
   * Extract emails from text
   */
  extractEmails: (text) => {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    return text.match(emailRegex) || [];
  },

  /**
   * Validate job post text has minimum content
   */
  isValidJobPost: (jobPostText) => {
    if (!jobPostText || jobPostText.trim().length < 100) {
      return {
        valid: false,
        message: 'Job post should be at least 100 characters long'
      };
    }
    
    // Check if it contains common job posting keywords
    const keywords = ['position', 'role', 'responsibilities', 'requirements', 'experience', 'skills'];
    const hasKeywords = keywords.some(keyword => 
      jobPostText.toLowerCase().includes(keyword)
    );
    
    if (!hasKeywords) {
      return {
        valid: false,
        message: 'Job post should contain typical job posting content'
      };
    }
    
    return { valid: true };
  }
};

export const UIUtils = {
  /**
   * Generate unique ID for elements
   */
  generateId: () => {
    return 'id_' + Math.random().toString(36).substr(2, 9);
  },

  /**
   * Debounce function for input handling
   */
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Copy text to clipboard
   */
  copyToClipboard: async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Format timestamp for display
   */
  formatTimestamp: (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  }
};

export const StorageUtils = {
  /**
   * Save data to localStorage with expiration
   */
  setWithExpiry: (key, value, ttl) => {
    const now = new Date();
    const item = {
      value: value,
      expiry: now.getTime() + ttl,
    };
    localStorage.setItem(key, JSON.stringify(item));
  },

  /**
   * Get data from localStorage with expiration check
   */
  getWithExpiry: (key) => {
    const itemStr = localStorage.getItem(key);
    
    if (!itemStr) {
      return null;
    }
    
    const item = JSON.parse(itemStr);
    const now = new Date();
    
    if (now.getTime() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    
    return item.value;
  },

  /**
   * Save user profile data
   */
  saveUserProfile: (profile) => {
    const ttl = 7 * 24 * 60 * 60 * 1000; // 7 days
    StorageUtils.setWithExpiry('applybot_user_profile', profile, ttl);
  },

  /**
   * Get saved user profile
   */
  getUserProfile: () => {
    return StorageUtils.getWithExpiry('applybot_user_profile') || { name: '', email: '' };
  }
};

export const APIUtils = {
  /**
   * Create form data for file uploads
   */
  createFormData: (data) => {
    const formData = new FormData();
    
    Object.keys(data).forEach(key => {
      if (data[key] instanceof File) {
        formData.append(key, data[key]);
      } else if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key].toString());
      }
    });
    
    return formData;
  },

  /**
   * Handle API errors consistently
   */
  handleAPIError: (error) => {
    if (error.name === 'NetworkError' || !navigator.onLine) {
      return {
        message: 'Network error. Please check your internet connection.',
        type: 'network'
      };
    }
    
    if (error.name === 'TimeoutError') {
      return {
        message: 'Request timed out. Please try again.',
        type: 'timeout'
      };
    }
    
    return {
      message: error.message || 'An unexpected error occurred.',
      type: 'general'
    };
  },

  /**
   * Add timeout to fetch requests
   */
  fetchWithTimeout: (url, options = {}, timeout = 30000) => {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), timeout)
      )
    ]);
  }
};

// Export all utilities as a single object
export default {
  FileUtils,
  ValidationUtils,
  UIUtils,
  StorageUtils,
  APIUtils
};