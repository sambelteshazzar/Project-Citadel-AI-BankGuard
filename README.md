# Project Citadel: AI BankGuard 🛡️

**Architecting the Future of Secure Banking.**

Project Citadel is a Next-Gen Security Operations Center (SOC) platform designed to immunize the banking sector against sophisticated cyber threats using Gemini 3 Pro.

## 🌟 Key Features
- **Zero Trust Architecture:** Biometric identity verification and device integrity scans.
- **AI Forensics:** Gemini 3 Pro reasoning to analyze financial fraud and "impossible travel" patterns.
- **Active Defense:** SOAR protocols (Sentinel Protocols) to automate incident response.
- **Global Immunity:** Decentralized threat intelligence sharing between partner banks.
- **Card Sentinel:** Dynamic CVV rotation and instant asset freezing.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- Google Gemini API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/project-citadel.git
   cd project-citadel
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_KEY=your_gemini_api_key_here
   VITE_API_URL=http://localhost:3000/api/v1
   # Optional: Set to true if you want to run without the local server
   VITE_USE_MOCK=false
   ```

4. **Run the System**
   This command starts both the Backend Engine and Frontend Interface:
   ```bash
   npm start
   ```
   
   - **Frontend:** http://localhost:5173
   - **Backend:** http://localhost:3000

## 🎥 Demo Highlights
- **Biometric Login:** Uses webcam for identity verification.
- **Chaos Engineering:** Go to Settings -> Developer to inject live Ransomware attacks.
- **Neural Link Analysis:** Visualize fraud rings in the Transaction Guard.

## 🛠️ Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Recharts
- **Backend:** Node.js, Express
- **AI:** Google Gemini 1.5 Pro / 3 Pro Preview