# 💰🤖 **Budget Wise – AI-Based Expense Forecasting Tool**

> *Smarter money decisions powered by AI.*

**Budget Wise** is a modern, AI-powered financial management application designed to help users **track expenses**, **set savings goals**, and **predict future spending** with the help of **Google Gemini AI**.  
Built using **React**, **Firebase**, and **Tailwind CSS**, it delivers a clean, responsive, and intelligent personal finance experience.

---

## ✨ **Why Budget Wise?**
> _Because spreadsheets don’t predict the future — AI does._

- Understand where your money goes  
- Forecast upcoming expenses  
- Receive actionable savings insights  
- Visualize your financial health in real time  

---

c 🚀 **Key Features**

### 🔐 **Secure Authentication**
- Firebase Authentication with **Email & Password**
- Safe, scalable, and production-ready auth flow

### 📊 **Interactive Dashboard**
- Area, Pie, and Bar charts
- Live visualization of spending patterns

### 🤖 **AI Budget Advisor**
- Powered by **Google Gemini API (1.5 Flash)**
- Predicts future expenses
- Suggests money-saving strategies based on user behavior

### 📂 **Expense Management**
- Track expenses across **12+ categories**
- Clean icons and intuitive inputs

### 🎯 **Savings Goals**
- Define goals
- Track progress visually
- Stay motivated

### ☁️ **Cloud Sync**
- Real-time data storage with **Firestore**
- Access your data anywhere

### 🎨 **Modern UI / UX**
- Fully responsive layout
- Dark / Light mode
- Smooth animations & clean design

### 📥 **Data Export**
- Export expenses to **CSV**
- Easy external analysis

---

## 🛠️ **Tech Stack**

**Frontend**
- React.js (Vite)
- Tailwind CSS

**Backend / Cloud**
- Firebase Authentication
- Firebase Firestore

**AI Engine**
- Google Gemini API (1.5 Flash)

**Visualization & UI**
- Recharts
- Lucide React Icons

---

## ⚙️ **Installation & Setup**

### 📌 Prerequisites
- **Node.js v16+**
- Firebase-enabled Google Cloud Project
- Google Gemini API Key

---

### 1️⃣ **Initialize the Project**

```bash
npm create vite@latest budget-wise -- --template react
cd budget-wise
npm install
npm install recharts lucide-react firebase
```
---

## Update tailwind.config.js:
```
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: { extend: {} },
  plugins: [],
};
```
---
## Update src/index.css:
```
@tailwind base;
@tailwind components;
@tailwind utilities;
```
---
## 3️⃣ Add Project Code

Replace the contents of src/App.jsx with the Budget Wise application code.
---
## 4️⃣ Configuration (Important)
```
// ==================================================================================
// 🔧 DEVELOPER CONFIGURATION
// ==================================================================================

const YOUR_GEMINI_KEY = "AIzaSy..."; // Gemini API Key

const YOUR_FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

# ⚠️ Security Note
Never commit real API keys to public repositories.
Use .env files for production deployments.

---

## ▶️ Run the Application
```
npm run dev
```
---
### Open your browser at:
```
👉 http://localhost:5173
```
---

### 🤝 Contribution

This project is submitted as an End-to-End AI Integration Assignment.

Suggestions, improvements, and feedback are always welcome.

---

## 👤 Author & Contact

Om Kale

📧 Email: ok176471@gmail.com

💼 LinkedIn: https://linkedin.com/in/om-kale-1663a0276

🧑‍💻 GitHub: https://github.com/OmKale
