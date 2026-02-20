# Konkani Vakya 🌍

![Konkani Vakya Hero](https://images.unsplash.com/photo-1610448721566-47369c768e70?q=80&w=1000&auto=format&fit=crop)

**Konkani Vakya** is a modern, AI-powered web application designed to bridge the gap between spoken Konkani and written English. Using advanced linguistic AI patterns, it transcribes Konkani speech and provides accurate English translations, empowering users to learn and preserve the Konkani language.

---

## ✨ Key Features

- 🎙️ **Simultaneous Transcription & Translation**: Speak in Konkani and watch as the app transcribes your words into Devanagari script and translates them into English in real-time.
- 🗂️ **Personal Flashcards**: Save your translations as flashcards to practice and build your vocabulary.
- 🌓 **Modern & Responsive UI**: A premium user interface built with Radix UI and Tailwind CSS, featuring a beautiful dark-mode inspired aesthetic.
- 🤖 **AI-Driven Pipeline**: Powered by Genkit and Google Gemini, the app uses a sophisticated multi-step pipeline for language identification, grammatical correction, and transliteration.

---

## 🚀 Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **AI Framework**: [Genkit](https://firebase.google.com/docs/genkit)
- **Database & Auth**: [Firebase](https://firebase.google.com/) (Firestore & Auth)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)
- **Validation**: [Zod](https://zod.dev/)

---

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- A Google Cloud Project with Gemini API access
- A Firebase project for Authentication and Firestore

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/konkani-vakya.git
    cd konkani-vakya
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up environment variables**:
    Create a `.env.local` file in the root directory and add your Firebase and Genkit credentials:
    ```env
    GOOGLE_GENAI_API_KEY=your_gemini_api_key
    NEXT_PUBLIC_FIREBASE_API_KEY=your_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    # ... other firebase vars
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

---

## 🧠 How It Works

Konkani Vakya uses a custom Genkit flow to ensure high-quality translations:

1.  **Audio Capture**: The app records audio in `.webm` format directly from the browser.
2.  **AI Pipeline**:
    - **Language Identification**: Ensures the input is actually Konkani.
    - **Transcription**: Converts speech to Devanagari.
    - **Correction**: Normalizes grammar and provides contextually accurate text.
    - **Translation**: Bridges Konkani Devanagari to English.
3.  **Data Persistence**: Translations can be saved to Firestore, allowing users to build a personal dictionary.

---

## 📂 Project Structure

- `/src/app`: Next.js pages and routing.
- `/src/ai`: Genkit flows and AI prompts.
- `/src/components`: Reusable UI components (Hero, Transcription, Flashcards).
- `/src/firebase`: Firebase configuration and custom hooks.
- `/src/lib`: Utility functions and shared logic.

---

## 📄 License

This project is licensed under the MIT License.
