# ApplyBotX Frontend

A modern React frontend for the ApplyBotX AI-powered job application automation system. This application integrates seamlessly with n8n workflows to provide automated resume processing and intelligent job application generation.

## 🚀 Features

### Core Functionality
- **Secure Resume Upload**: Upload and process PDF/DOC/DOCX resume files
- **AI-Powered Job Applications**: Automated email generation and sending
- **Real-time Status Updates**: Live feedback on all operations
- **Responsive Design**: Works perfectly on desktop and mobile devices

### Technical Integration
- **N8n Webhook Integration**: Direct connection to n8n automation workflows
- **File Validation**: Client-side validation for resume files
- **Error Handling**: Comprehensive error management and user feedback
- **Modern UI/UX**: Professional gradient design with smooth animations

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager
- Active n8n instance with configured webhooks

### Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure your n8n webhook URLs:
   ```env
   REACT_APP_N8N_RESUME_WEBHOOK=https://your-n8n-instance.com/webhook/resume-upload
   REACT_APP_N8N_JOB_APPLICATION_WEBHOOK=https://your-n8n-instance.com/webhook/job-application
   ```

3. **Start Development Server**
   ```bash
   npm start
   ```
   
   The application will be available at `http://localhost:3000`

## 🔧 N8n Backend Configuration

### Required N8n Workflows

#### 1. Resume Upload Workflow
**Webhook Trigger**: `/webhook/resume-upload`
**Expected Input**:
```json
{
  "userName": "string",
  "userEmail": "string", 
  "action": "resume_upload",
  "resumeFile": "file",
  "fileName": "string",
  "fileSize": "number",
  "fileType": "string",
  "timestamp": "ISO string"
}
```

#### 2. Job Application Workflow  
**Webhook Trigger**: `/webhook/job-application`
**Expected Input**:
```json
{
  "userName": "string",
  "userEmail": "string",
  "action": "job_application", 
  "jobPostText": "string",
  "jobPostUrl": "string",
  "companyName": "string",
  "positionTitle": "string",
  "customMessage": "string",
  "timestamp": "ISO string"
}
```

## 🏗️ Project Structure

```
src/
├── components/           # React components
│   ├── Header.js        # Application header
│   ├── ResumeUpload.js  # Resume upload form
│   ├── JobApplication.js # Job application form
│   └── StatusDisplay.js # Status notifications
├── services/            # API services
│   └── n8nService.js   # N8n webhook integration
├── App.js              # Main application component
├── App.css             # Application styles
└── index.js            # Application entry point
```

## 🚦 Workflow Process

### Resume Upload Flow
1. User selects resume file
2. Client-side validation (type, size)
3. Form data sent to n8n webhook
4. N8n processes and stores file
5. AI extracts skills and experience
6. Success confirmation displayed

### Job Application Flow
1. User inputs job post details
2. Data sent to n8n webhook
3. AI generates personalized email content
4. JavaScript extracts recruiter email
5. Gmail API sends application
6. Success confirmation displayed

## 🔒 Security Features

- File type validation
- File size limits
- HTTPS communication
- Environment variable configuration
- Input sanitization
- Error message sanitization

## 🌐 Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm run build`
Builds the app for production to the `build` folder

### `npm test`
Launches the test runner in interactive watch mode

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

**ApplyBotX** - Automating the future of job applications with AI-powered workflows.

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
