## 🎓 Resolve: Campus Voice  
**_The Modern College Grievance System_**  
__Resolve__ is a full-stack MERN application designed to bridge the communication gap between students and college administration. It provides a secure, transparent, and AI-enhanced platform for reporting campus issues, tracking resolutions, and prioritizing community needs through collective voting.

### 🌟 Key Features
**🤖 AI-Powered Triage & Intelligence**
* __Auto-Prioritization:__ Integrated Generative AI analyzes grievance descriptions. If keywords like _"Safety"_ or _"Harassment"_ are detected, the system auto-flags the ticket as **High Priority**.

* __Instant Summarization:__ The AI generates a concise 2-sentence summary for Officers, allowing them to grasp the core issue without reading long paragraphs.

**🔼 Community Voting (Reddit Style)**  
* __Visibility:__ A public community feed allows students to see non-anonymous grievances.

* __Upvoting:__ Students can _"Upvote"_ critical issues to increase their visibility, helping administrators identify which problems affect the most people.

**🔒 Secure & Flexible Reporting**  
* __Anonymous Mode:__ Students can report sensitive issues without revealing their identity to Officers, though the system tracks IDs internally for security.

* __Rich Media Evidence:__ Support for rich text descriptions and image/document evidence uploads stored locally in the backend `uploads/` folder.

* __Role-Based Access Control (RBAC):__ Tailored experiences for __Students, Grievance Officers__.

**📧 Automated Communication**  
* __Email Notifications:__ Powered by __Nodemailer__, students receive automated updates when a ticket is received or when its status (Pending, In Progress, Resolved) changes.

* __Dual-Channel Discussion:__ A public thread for Student-Officer communication and a private _"Internal Notes"_ section for administrative staff.

### 🛠️ Tech Stack
* __Frontend:__ Vite + React (v6), Tailwind CSS (v3)

* __Backend:__ Node.js, Express.js

* __Database:__ MongoDB Atlas + Mongoose ODM

* __State Management:__ Zustand

* __Auth:__ JWT (stored in Secure HTTP-only cookies)

* __Media:__ Local file storage (no external CDN required)

* __Notifications:__ React Hot Toast & Nodemailer

### 🚀 Getting Started
**Prerequisites**  
* Node.js (v18+)

* MongoDB Atlas Account

* Local upload directory (no third‑party account required)

* SMTP Server (for Email notifications)

**Installation**  
**1. Clone the Repo:**
   ```
   git clone https://github.com/yourusername/resolve-campus-voice.git
   cd resolve-campus-voice
   ```
**2. Backend Configuration:** Create a `.env` file in the `backend/` directory:
   ```
   PORT=5000
   MONGO_URI=your_mongodb_uri
   JWT_SECRET=your_secret_key
   # no CLOUDINARY_URL needed; files go to backend/uploads/   CLIENT_URL=http://localhost:5173
   EMAIL_USER=your_email
   EMAIL_PASS=your_app_password
   GEMINI_API_KEY=your_ai_key
   ```
**3. Install & Run:**
   ```
   # In /backend
   npm install
   npm run dev

   # In /frontend
   npm install
   npm run dev
```

### 📊 Administrative Tools

* __Dev Tools:__ Custom scripts included for user management and automated database cleanup.

## 💻 App Screenshots
1. Landing Page - Dark Theme
<img src="appScreenshots\landingPage.png" alt="Landing Page - Dark Theme" width="720"/>
2. Sign Up Page
<img src="appScreenshots\signUp.png" alt="Sign Up Page" width="720"/>
3. Sign In Page
<img src="appScreenshots\signIn.png" alt="Sign In Page" width="720"/>
4. Student Dashboard
<img src="appScreenshots\dashboard.png" alt="Student Dashboard Page" width="720"/>   
5. Community Feed - Light Theme
<img src="appScreenshots\communityFeed.png" alt="Community Feed Page" width="720"/>  
6. User Profile Page
<img src="appScreenshots\profileSetting.png" alt="User Profile Page" width="720"/>
7. Submit New Grievance
<img src="appScreenshots\submitGrvn.png" alt="Submit New Grievance Page" width="720"/>
8. Officer Dashboard
<img src="appScreenshots\officerDashboard.png" alt="Officer Dashboard Page" width="720"/>
9. Grievance Details With AI Summary
<img src="appScreenshots\grvnDetails.png" alt="Grievance Details Page" width="720"/>   
