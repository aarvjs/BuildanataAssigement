# Buildanta Material Helper

A clean, responsive, single-page web application built with **Next.js (App Router)** and **Vanilla CSS**. This app helps first-time homeowners in Kanpur check key parameters before purchasing construction materials (like cement, TMT bars, tiles, bricks, and sand) using the **Google Gemini API**.

---

## 🚀 Getting Started

### 1. Install Dependencies
Make sure you have Node.js installed, then run:
```bash
npm install
```

### 2. Set Up Environment Variables
Create a `.env.local` file in the root of the project and add your Gemini API Key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
```
> **Note:** You can obtain a free tier API Key from [Google AI Studio](https://aistudio.google.com/).

### 3. Run the Development Server
Start the Next.js dev server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🛠️ Project Structure
```text
├── app/
│   ├── api/
│   │   └── material-helper/
│   │       └── route.js      # Backend API route calling the Gemini API
│   ├── globals.css           # Premium Vanilla CSS styles (No Tailwind)
│   ├── layout.js             # Root layout configuration (JS-only)
│   └── page.js               # Frontend UI (Client Component)
├── .env.example              # Template for environment variables
├── package.json              # Project dependencies and scripts
└── README.md                 # Project documentation
```

---

## 💡 How to Explain This Project in an Interview

Here are the key points to discuss if you are presenting this project in a technical interview:

### 1. **Architechure & Clean Separation of Concerns**
- **Frontend (`app/page.js`)**: It is a client-side component (using `"use client"`). It handles state management (`material`, `loading`, `error`, `result`) using standard React Hooks (`useState`). It validates input before making requests to save bandwidth and prevent empty queries.
- **Backend API (`app/api/material-helper/route.js`)**: A Next.js API route that handles `POST` requests. It abstracts the Gemini API integration so that the API key is never exposed to the client browser, satisfying security best practices.

### 2. **AI Integration with Gemini API**
- The backend utilizes the `@google/generative-ai` SDK.
- It instantiates `GoogleGenerativeAI` with a secure server-side environment variable `GEMINI_API_KEY`.
- It uses the fast and cost-effective `gemini-1.5-flash` model which is perfect for real-time text generations.
- The prompt is engineered specifically for homeowners in Kanpur to ensure the answer remains context-aware, simple, practical, and formatted exactly as 3 numbered points.

### 3. **Error Handling & Resiliency**
- **Validation**: Both frontend and backend validate that the input is not empty or whitespace.
- **Try/Catch blocks**: All API communications are wrapped in try-catch structures. Any server/network failures are caught, logged, and returned to the client using standard HTTP status codes (`400` for client input issues, `500` for server or API key issues) instead of crashing the app.

### 4. **Modern UI/UX (Vanilla CSS)**
- Designed from scratch with custom Vanilla CSS in `globals.css` using modern techniques like:
  - **Glassmorphism**: Elegant translucent container backgrounds with `backdrop-filter`.
  - **Responsive Design**: Mobile-friendly media queries and flexbox layouts.
  - **Interactive Presets**: Clean tags/badges that allow users to quickly select common construction materials with a single click.
  - **Micro-animations**: Smooth hover transitions, scale-ups, and a customized CSS keyframe loading spinner.
