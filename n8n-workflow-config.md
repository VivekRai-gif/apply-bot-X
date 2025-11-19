# N8n Workflow Configuration for ApplyBotX

This document provides the complete n8n workflow configuration needed to integrate with the ApplyBotX frontend.

## Workflow 1: Resume Upload Processing

### Webhook Trigger Node
- **Method**: POST
- **Path**: `/webhook/resume-upload`
- **Response Mode**: Respond to webhook
- **Options**: Binary Data

### Switch Node - Action Classification
**Mode**: Rules
**Rules**:
1. `{{ $json.action }}` equals `resume_upload`

### Resume Processing Branch

#### File Storage Node (Google Drive / Flowise Cloud)
```json
{
  "fileName": "{{ $json.fileName }}",
  "fileData": "{{ $binary.resumeFile }}",
  "folder": "ApplyBotX/Resumes/{{ $json.userEmail }}",
  "metadata": {
    "userName": "{{ $json.userName }}",
    "userEmail": "{{ $json.userEmail }}",
    "uploadDate": "{{ $json.timestamp }}"
  }
}
```

#### AI Content Extraction Node (OpenAI / Gemini)
**System Prompt**:
```
You are a professional resume analyzer. Extract key information from the uploaded resume file.

Return a JSON object with:
- skills: Array of technical and soft skills
- experience: Array of work experiences with company, role, duration
- education: Array of educational qualifications
- summary: Brief professional summary (2-3 sentences)
- industries: Array of relevant industries
- jobTitles: Array of previous job titles

Focus on information relevant for job matching and application personalization.
```

**User Input**: 
```
Analyze this resume: {{ $binary.resumeFile }}
User Name: {{ $json.userName }}
User Email: {{ $json.userEmail }}
```

#### Database Storage Node (Optional)
Store extracted data for future job applications:
```json
{
  "userEmail": "{{ $json.userEmail }}",
  "userName": "{{ $json.userName }}",
  "resumeData": "{{ $json.extractedData }}",
  "fileName": "{{ $json.fileName }}",
  "uploadDate": "{{ $json.timestamp }}",
  "status": "processed"
}
```

#### Response Node
```json
{
  "success": true,
  "message": "Your resume has been successfully saved and parsed.",
  "extractedData": {
    "skillsCount": "{{ $json.skills.length }}",
    "experienceYears": "{{ $json.totalExperience }}",
    "industries": "{{ $json.industries }}"
  }
}
```

## Workflow 2: Job Application Automation

### Webhook Trigger Node
- **Method**: POST
- **Path**: `/webhook/job-application`
- **Response Mode**: Respond to webhook

### Switch Node - Action Classification
**Mode**: Rules
**Rules**:
1. `{{ $json.action }}` equals `job_application`

### Job Application Branch

#### Data Retrieval Node (Get User Resume Data)
**Query**: Fetch stored resume data for the user
```sql
SELECT * FROM user_resumes WHERE userEmail = '{{ $json.userEmail }}' ORDER BY uploadDate DESC LIMIT 1
```

#### JavaScript Node - Email Extraction
```javascript
// Extract recruiter email from job post
const jobPostText = $input.first().json.jobPostText;

// Enhanced email extraction regex
const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
const emails = jobPostText.match(emailRegex) || [];

// Filter out common non-recruiter emails
const excludePatterns = [
  'noreply', 'no-reply', 'donotreply', 'do-not-reply',
  'automated', 'system', 'admin', 'support', 'info',
  'careers@company.com' // Generic patterns
];

const recruiterEmails = emails.filter(email => {
  return !excludePatterns.some(pattern => 
    email.toLowerCase().includes(pattern.toLowerCase())
  );
});

// Extract company name from email domain if not provided
let companyName = $input.first().json.companyName;
if (!companyName && recruiterEmails.length > 0) {
  const domain = recruiterEmails[0].split('@')[1];
  companyName = domain.split('.')[0];
}

return {
  recruiterEmail: recruiterEmails[0] || null,
  allEmails: emails,
  companyName: companyName,
  emailsFound: recruiterEmails.length
};
```

#### AI Content Generation Node (OpenAI / Gemini)
**System Prompt**:
```
You are a professional job application assistant. Generate a compelling, personalized email application.

Context:
- User's resume data: Skills, experience, education
- Job post requirements and details
- Company information
- User's custom message (if provided)

Generate:
1. A professional email body (200-300 words)
2. A high-conversion subject line
3. Personalize based on job requirements and user's background

Make it:
- Professional yet engaging
- Specific to the role and company
- Highlighting relevant experience
- Action-oriented with clear next steps

Return JSON format:
{
  "emailBody": "...",
  "subjectLine": "...",
  "keyPoints": ["...", "..."]
}
```

**User Input**:
```
Generate job application email:

USER PROFILE:
Name: {{ $json.userName }}
Email: {{ $json.userEmail }}
Resume Skills: {{ $node["Data Retrieval"].json.skills }}
Experience: {{ $node["Data Retrieval"].json.experience }}

JOB DETAILS:
Company: {{ $node["JavaScript"].json.companyName }}
Position: {{ $json.positionTitle }}
Job Post: {{ $json.jobPostText }}
Job URL: {{ $json.jobPostUrl }}

CUSTOM MESSAGE: {{ $json.customMessage }}

RECRUITER EMAIL: {{ $node["JavaScript"].json.recruiterEmail }}
```

#### IF Node - Validation Check
**Condition**: `{{ $node["JavaScript"].json.recruiterEmail && $node["AI Content Generation"].json.emailBody && $node["AI Content Generation"].json.subjectLine }}`

#### Gmail API Node - Send Email
**To**: `{{ $node["JavaScript"].json.recruiterEmail }}`
**Subject**: `{{ $node["AI Content Generation"].json.subjectLine }}`
**Body**: 
```html
{{ $node["AI Content Generation"].json.emailBody }}

Best regards,
{{ $json.userName }}
{{ $json.userEmail }}

---
Sent via ApplyBotX - AI-Powered Job Application System
```

**CC**: `{{ $json.userEmail }}` (Optional - send copy to user)

#### Response Node - Success
```json
{
  "success": true,
  "message": "Email sent successfully to the recruiter!",
  "details": {
    "recruiterEmail": "{{ $node["JavaScript"].json.recruiterEmail }}",
    "subjectLine": "{{ $node["AI Content Generation"].json.subjectLine }}",
    "sentAt": "{{ new Date().toISOString() }}",
    "company": "{{ $node["JavaScript"].json.companyName }}"
  }
}
```

#### Response Node - Error
```json
{
  "success": false,
  "message": "Failed to send email. Please verify job post details and try again.",
  "error": {
    "recruiterEmailFound": {{ $node["JavaScript"].json.emailsFound > 0 }},
    "contentGenerated": {{ !!$node["AI Content Generation"].json.emailBody }},
    "details": "{{ $node["IF"].json.error || 'Unknown error' }}"
  }
}
```

## Environment Variables for N8n

Set these in your n8n environment:

```env
# OpenAI API (if using OpenAI)
OPENAI_API_KEY=your_openai_api_key

# Google API (for Gmail and Drive)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REFRESH_TOKEN=your_refresh_token

# Database (if storing user data)
DATABASE_URL=your_database_connection_string

# Flowise (if using Flowise for file storage)
FLOWISE_API_KEY=your_flowise_api_key
FLOWISE_BASE_URL=your_flowise_instance_url
```

## Webhook URLs Configuration

In your n8n instance, note down the webhook URLs:

1. **Resume Upload**: `https://your-n8n-instance.com/webhook/resume-upload`
2. **Job Application**: `https://your-n8n-instance.com/webhook/job-application`

These URLs should be configured in the React frontend's `.env` file.

## Testing the Workflows

### Test Resume Upload
```bash
curl -X POST \
  https://your-n8n-instance.com/webhook/resume-upload \
  -F 'userName=John Doe' \
  -F 'userEmail=john@example.com' \
  -F 'action=resume_upload' \
  -F 'resumeFile=@/path/to/resume.pdf' \
  -F 'fileName=resume.pdf' \
  -F 'fileSize=1234567' \
  -F 'fileType=application/pdf' \
  -F 'timestamp=2024-01-01T00:00:00.000Z'
```

### Test Job Application
```bash
curl -X POST \
  https://your-n8n-instance.com/webhook/job-application \
  -H 'Content-Type: application/json' \
  -d '{
    "userName": "John Doe",
    "userEmail": "john@example.com",
    "action": "job_application",
    "jobPostText": "We are looking for a Software Engineer... Contact: recruiter@company.com",
    "companyName": "TechCorp",
    "positionTitle": "Software Engineer",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }'
```

## Security Best Practices

1. **Webhook Authentication**: Add authentication tokens to webhook URLs
2. **Input Validation**: Validate all inputs in n8n nodes
3. **Rate Limiting**: Implement rate limiting on webhooks
4. **File Size Limits**: Enforce file size limits in n8n
5. **Error Handling**: Implement comprehensive error handling
6. **Logging**: Log all operations for debugging and monitoring

This configuration provides a complete backend for the ApplyBotX system, handling both resume processing and automated job applications through n8n workflows.