# ApplyBotX Complete Deployment Guide

This guide provides step-by-step instructions for deploying the complete ApplyBotX system, including both the React frontend and n8n backend integration.

## 📋 Prerequisites

### System Requirements
- Node.js 14+ and npm
- n8n instance (cloud or self-hosted)
- Gmail account with API access
- Optional: Database for user data storage
- Optional: Cloud storage for resume files

### Required Accounts & Services
1. **n8n Account**: [n8n.cloud](https://n8n.cloud) or self-hosted instance
2. **Google Cloud Console**: For Gmail API and Google Drive integration
3. **OpenAI Account**: For AI content generation (or Gemini)
4. **Cloud Storage**: AWS S3, Google Drive, or Flowise Cloud

## 🚀 Part 1: Frontend Deployment

### 1.1 Local Development Setup

```bash
# Clone and setup the React application
cd apply-bot-x
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your actual n8n webhook URLs
```

### 1.2 Environment Configuration

Edit `.env` file:
```env
# N8n Webhook URLs (Replace with actual URLs)
REACT_APP_N8N_RESUME_WEBHOOK=https://your-n8n-instance.com/webhook/resume-upload
REACT_APP_N8N_JOB_APPLICATION_WEBHOOK=https://your-n8n-instance.com/webhook/job-application

# Optional configurations
REACT_APP_ENV=production
REACT_APP_DEBUG=false
REACT_APP_ANALYTICS_ID=your-analytics-id
```

### 1.3 Production Build

```bash
# Create production build
npm run build

# Test production build locally
npm install -g serve
serve -s build
```

### 1.4 Deployment Options

#### Option A: Netlify Deployment
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy to Netlify
netlify deploy --prod --dir=build
```

#### Option B: Vercel Deployment
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy to Vercel
vercel --prod
```

#### Option C: Traditional Web Hosting
1. Upload `build` folder contents to your web server
2. Configure server to serve `index.html` for all routes
3. Ensure HTTPS is enabled

## 🔧 Part 2: n8n Backend Setup

### 2.1 n8n Instance Setup

#### Cloud Setup (Recommended)
1. Sign up at [n8n.cloud](https://n8n.cloud)
2. Create a new workflow
3. Note your instance URL

#### Self-Hosted Setup
```bash
# Using Docker
docker run -it --rm --name n8n -p 5678:5678 n8nio/n8n

# Using npm
npm install -g n8n
n8n start
```

### 2.2 Google API Configuration

#### 2.2.1 Enable APIs
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable APIs:
   - Gmail API
   - Google Drive API (if using Drive storage)

#### 2.2.2 Create Credentials
1. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
2. Configure OAuth consent screen
3. Add authorized redirect URIs:
   ```
   https://your-n8n-instance.com/rest/oauth2-credential/callback
   ```
4. Download credentials JSON

#### 2.2.3 Configure in n8n
1. Go to n8n Credentials
2. Add "Gmail OAuth2 API" credential
3. Enter Client ID and Client Secret
4. Authorize and save

### 2.3 Workflow Creation

#### 2.3.1 Resume Upload Workflow

Create workflow with these nodes:

**1. Webhook Trigger**
- Method: POST
- Path: `/webhook/resume-upload`
- Response Mode: "Respond to webhook"
- Options: Enable "Binary Data"

**2. Switch Node**
- Mode: Rules
- Rule: `{{ $json.action }}` equals `resume_upload`

**3. Google Drive Node** (Resume Storage)
```json
{
  "operation": "upload",
  "folderId": "your-resume-folder-id",
  "fileName": "{{ $json.userName }}_{{ $json.timestamp }}_{{ $json.fileName }}",
  "binaryData": true,
  "options": {
    "parents": ["resume-folder-id"]
  }
}
```

**4. OpenAI Node** (Content Extraction)
```json
{
  "operation": "chat",
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "Extract key professional information from this resume and return as JSON with skills, experience, education, and summary."
    },
    {
      "role": "user", 
      "content": "{{ $binary.resumeFile }}"
    }
  ]
}
```

**5. HTTP Response Node**
```json
{
  "success": true,
  "message": "Your resume has been successfully saved and parsed.",
  "data": {
    "fileId": "{{ $node['Google Drive'].json.id }}",
    "extractedData": "{{ $node['OpenAI'].json.choices[0].message.content }}"
  }
}
```

#### 2.3.2 Job Application Workflow

**1. Webhook Trigger**
- Method: POST
- Path: `/webhook/job-application`
- Response Mode: "Respond to webhook"

**2. Switch Node**
- Rule: `{{ $json.action }}` equals `job_application`

**3. Code Node** (Email Extraction)
```javascript
const jobText = $input.first().json.jobPostText;
const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const emails = jobText.match(emailRegex) || [];

const filtered = emails.filter(email => 
  !email.includes('noreply') && 
  !email.includes('no-reply') &&
  !email.includes('careers@')
);

return {
  recruiterEmail: filtered[0] || null,
  allEmails: emails,
  companyName: $input.first().json.companyName
};
```

**4. OpenAI Node** (Email Generation)
```json
{
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "Generate a professional job application email with subject line. Make it personalized and compelling."
    },
    {
      "role": "user",
      "content": "Job: {{ $json.jobPostText }}\nUser: {{ $json.userName }}\nCompany: {{ $json.companyName }}"
    }
  ]
}
```

**5. IF Node**
- Condition: `{{ $node['Code'].json.recruiterEmail && $node['OpenAI'].json.choices[0].message.content }}`

**6. Gmail Node** (Send Email)
```json
{
  "operation": "send",
  "to": "{{ $node['Code'].json.recruiterEmail }}",
  "subject": "{{ $node['OpenAI'].json.emailSubject }}",
  "message": "{{ $node['OpenAI'].json.emailBody }}",
  "cc": "{{ $json.userEmail }}"
}
```

**7. HTTP Response Node**
```json
{
  "success": true,
  "message": "Email sent successfully to the recruiter!",
  "details": {
    "recruiterEmail": "{{ $node['Code'].json.recruiterEmail }}",
    "sentAt": "{{ new Date().toISOString() }}"
  }
}
```

### 2.4 Webhook URL Configuration

After creating workflows:
1. Activate both workflows
2. Copy webhook URLs from each trigger node
3. Update frontend `.env` file with these URLs
4. Redeploy frontend if already deployed

## 🔐 Part 3: Security & Configuration

### 3.1 Environment Variables (n8n)

Set in your n8n environment:
```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Database (if using)
DATABASE_URL=your_database_url

# Security
N8N_ENCRYPTION_KEY=your_encryption_key
```

### 3.2 Webhook Security

Add authentication to webhooks:
1. Add "HTTP Request" node before processing
2. Validate API key or token
3. Use HTTPS only

### 3.3 Rate Limiting

Implement rate limiting:
1. Add rate limiting in n8n or proxy
2. Set reasonable limits (e.g., 10 requests/minute)
3. Return appropriate error messages

## 📊 Part 4: Monitoring & Analytics

### 4.1 n8n Monitoring
1. Enable execution logging
2. Set up error notifications
3. Monitor webhook performance

### 4.2 Frontend Analytics
```javascript
// Add to React app (optional)
if (process.env.REACT_APP_ANALYTICS_ID) {
  // Initialize analytics
  gtag('config', process.env.REACT_APP_ANALYTICS_ID);
}
```

### 4.3 Error Tracking
Consider adding error tracking:
- Sentry for React frontend
- n8n execution logs for backend
- Custom logging for webhook monitoring

## 🧪 Part 5: Testing

### 5.1 Frontend Testing
```bash
# Run tests
npm test

# Test build
npm run build
serve -s build
```

### 5.2 n8n Workflow Testing

Test each workflow:
```bash
# Test resume upload
curl -X POST \
  https://your-n8n-instance.com/webhook/resume-upload \
  -F 'action=resume_upload' \
  -F 'userName=Test User' \
  -F 'userEmail=test@example.com' \
  -F 'resumeFile=@sample-resume.pdf'

# Test job application
curl -X POST \
  https://your-n8n-instance.com/webhook/job-application \
  -H 'Content-Type: application/json' \
  -d '{
    "action": "job_application",
    "userName": "Test User",
    "userEmail": "test@example.com",
    "jobPostText": "Software Engineer position at TechCorp. Contact: hr@techcorp.com"
  }'
```

## 🚨 Part 6: Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure n8n allows frontend domain in CORS settings
   - Check webhook trigger configuration

2. **Authentication Failures**
   - Verify Google OAuth setup
   - Check API keys and credentials

3. **File Upload Issues**
   - Verify binary data handling in n8n
   - Check file size limits

4. **Email Not Sending**
   - Test Gmail API credentials
   - Check spam folders
   - Verify email extraction logic

### Debug Mode
Enable debug mode in both frontend and n8n:
```env
# Frontend
REACT_APP_DEBUG=true

# n8n
N8N_LOG_LEVEL=debug
```

## 📝 Part 7: Maintenance

### Regular Tasks
1. Monitor error logs
2. Update dependencies
3. Backup n8n workflows
4. Review and rotate API keys
5. Monitor usage and costs

### Scaling Considerations
- Use CDN for frontend
- Consider n8n cloud scaling options
- Implement caching where appropriate
- Monitor API rate limits

## 🎓 Part 8: Project Documentation

For B.Tech submission, ensure you document:
1. System architecture diagram
2. Workflow diagrams
3. API documentation
4. User manual
5. Technical challenges and solutions
6. Performance metrics
7. Security measures implemented

---

## 📞 Support

This deployment guide covers the complete ApplyBotX system setup. For specific issues:
1. Check troubleshooting section
2. Review n8n documentation
3. Consult React deployment guides
4. Check API provider documentation

**ApplyBotX** - Successfully deployed and ready for automated job applications! 🚀