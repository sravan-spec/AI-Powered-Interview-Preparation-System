# 🌌 AuraPrep: AI-Powered Mock Interview Preparation System

<p align="center">
  <img src="https://img.shields.io/badge/AuraPrep-v1.0.0-blueviolet?style=for-the-badge&logo=brain" alt="AuraPrep Version" />
  <img src="https://img.shields.io/badge/Gemini%20API-Powered-cyan?style=for-the-badge&logo=google-gemini" alt="Gemini Powered" />
  <img src="https://img.shields.io/badge/Frontend-Vanilla%20JS-yellow?style=for-the-badge&logo=javascript" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Styling-Glassmorphism-pink?style=for-the-badge&logo=css3" alt="CSS3" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

AuraPrep is a premium, client-side web application designed to simulate real-world job interviews. It features an interactive AI agent conducting mock interviews, voice and text response capturing, live webcam preview feeds, and robust performance dashboards analyzing communication flow, pacing, confidence, and technical accuracy.

---

## 🎯 Table of Contents
- [🌟 Key Features](#-key-features)
- [🏗️ Architectural Architecture & Data Flow](#️-architectural-architecture--data-flow)
- [📊 Telemetry & Speech Analytics](#-telemetry--speech-analytics)
- [🛠️ Technology Stack](#️-technology-stack)
- [🎨 Design & Aesthetics](#-design--aesthetics)
- [🚀 Setup & Launch](#-setup--launch)
- [⚙️ Configuration & Live AI Mode](#️-configuration--live-ai-mode)
- [📁 File Structure](#-file-structure)
- [📝 License](#-license)

---

## 🌟 Key Features

*   **Dual Operation Modes**:
    *   **Simulated AI Mode (Out-of-the-Box)**: Practice immediately without any external setup. AuraPrep leverages a pre-coded question bank spanning four major roles (`Software Engineer`, `Data Scientist`, `Product Manager`, `UX Designer`) across various experience levels, running local telemetry algorithms to score your vocabulary, pacing, and filler words.
    *   **Live AI Mode (Gemini API Integration)**: Paste your Gemini API key in settings to unlock dynamic, context-aware interviewing. The AI dynamically generates follow-up questions based on your previous responses and compiles comprehensive LLM-powered feedback reports.
*   **Web Speech API Integration**:
    *   **Text-to-Speech (TTS)**: The AI Interviewer speaks questions out loud using customizable system voices.
    *   **Speech-to-Text (STT)**: Real-time, continuous microphone recording transcribes spoken responses directly into the application.
*   **Interactive Interviewer Board**:
    *   An animated avatar that shifts states (*Speaking, Listening, Thinking, Standby*) paired with a frequency-styled sound visualizer matching voice activity.
    *   Live webcam feed module to practice maintaining eye contact and face-to-face focus.
*   **Performance Report Dashboard**:
    *   Animated SVG progress dials grading **Overall Rating**, **Technical Accuracy**, **Clarity & Flow**, and **Confidence**.
    *   Actionable theme summaries highlight core strengths and growth recommendations.
    *   Question-by-Question Accordion lists full transcripts, technical highlights, constructive critiques, and exemplary model reference answers.
*   **Practice History Tracking**:
    *   Session records are cached securely in browser `localStorage`, allowing you to review performance curves and progress logs over time.

---

## 🏗️ Architectural Architecture & Data Flow

The following Mermaid diagram outlines how data propagates between client hardware APIs, local telemetry routines, the browser's sandbox storage, and the Gemini API:

```mermaid
graph TD
    %% Define styles
    classDef client fill:#1e1e2e,stroke:#cba6f7,stroke-width:2px,color:#cdd6f4;
    classDef hardware fill:#181825,stroke:#f38ba8,stroke-width:2px,color:#cdd6f4;
    classDef api fill:#11111b,stroke:#89b4fa,stroke-width:2px,color:#cdd6f4;
    classDef storage fill:#313244,stroke:#a6e3a1,stroke-width:2px,color:#cdd6f4;

    %% Subgraph layout
    subgraph UI ["Client Application (AuraPrep UI)"]
        Setup["Session Configuration Dashboard"]
        Arena["Active Interview Arena"]
        Feedback["Performance Report Dashboard"]
    end

    subgraph HW ["Hardware & Web APIs"]
        Webcam["Webcam Video Feed"]
        Mic["Microphone STT (SpeechRecognition)"]
        Speaker["Speaker TTS (speechSynthesis)"]
    end

    subgraph Backend ["Remote Services & Storage"]
        Gemini["Google Gemini 2.5 Flash API"]
        LocalStore["Local Storage (History & API Keys)"]
    end

    %% Connections
    Setup -->|Starts Session| Arena
    Webcam -.->|Video Stream| Arena
    Mic -.->|Real-time Transcription| Arena
    Arena -->|Dialogue Transcript & Time metrics| Feedback
    
    Arena <-->|User Response / Next Question| Gemini
    Arena <-->|Persist Settings & Key| LocalStore
    Feedback -->|Save Report Records| LocalStore
    
    Speaker -.->|Vocalize Questions| Arena

    %% Apply Classes
    class Setup,Arena,Feedback UI;
    class Webcam,Mic,Speaker HW;
    class Gemini api;
    class LocalStore storage;
```

---

## 📊 Telemetry & Speech Analytics

AuraPrep runs a sophisticated local analytics engine to calculate non-verbal and technical markers during the practice session:

1. **Speech-to-Text (STT) Processing**: Captures continuous microphone audio using Chrome/Edge speech recognition, transcribing spoken responses into text and dynamically updating word count in real time.
2. **Filler Word Detection**: Scans transcripts for standard conversational filler terms:
   * *`um`*, *`uh`*, *`ah`*, *`like`*, *`actually`*, *`basically`*, *`you know`*, *`sort of`*, *`kind of`*
   * Excessive usage triggers a penalty on the **Communication Clarity** and **Confidence** scores.
3. **Words-Per-Minute (WPM) Pacing**: Measures speech cadence by tracking words spoken divided by elapsed question time. 
   * **Optimal Pace**: $120 \text{ to } 165 \text{ WPM}$.
   * **Slow Pace**: Under $90 \text{ WPM}$ (reduces confidence score).
   * **Rapid Pace**: Over $180 \text{ WPM}$ (reduces clarity score).
4. **Keyword Scoring (Simulated Mode)**: Checks for key technical concepts mapped to pre-coded questions inside `questions.js`. For example, in a React question, it scans for `virtual DOM`, `state`, `props`, `render` to calculate accuracy.

---

## 🛠️ Technology Stack

1.  **Frontend Core**: Semantic HTML5, CSS3 Custom Properties, Vanilla ES6 Javascript.
2.  **Web APIs**:
    *   `webkitSpeechRecognition` / `SpeechRecognition` for local audio transcription.
    *   `speechSynthesis` for text narration and interviewer voice selection.
    *   `navigator.mediaDevices.getUserMedia` for live video hardware preview.
    *   `localStorage` for secure client-side telemetry caching.
3.  **AI Engine**: Google Gemini API (`gemini-2.5-flash`).
4.  **Aesthetics & Icons**: FontAwesome Icons & Google Fonts (`Inter`, `Outfit`).

---

## 🎨 Design & Aesthetics

AuraPrep is styled with premium CSS features to give it an elite, state-of-the-art interface:
* **Glassmorphism**: Translucent cards utilizing `backdrop-filter: blur(12px)` and subtle borders, creating a modern depth stack.
* **Harmonic Dark Theme**: Built around sleek, dark-slate backgrounds paired with glowing cyan (`--accent`), primary purple (`--primary`), and soft green (`--success`) telemetry signals.
* **Dynamic Waveform Visualizer**: The interviewer avatar displays an interactive waveform using CSS keyframes that morph and pulse depending on the status of the session (*Speaking, Listening, Thinking, Standby*).
* **SVG Circle Progress Dials**: Scores in the feedback dashboard are represented by animated circular SVG dials that transition dynamically.

---

## 🚀 Setup & Launch

Follow these steps to run AuraPrep on your local machine:

### 1. Requirements
Ensure you have [Node.js](https://nodejs.org/) installed.

### 2. Start the Server
Navigate to the project root directory and execute:
```bash
npm start
```
This launches a local development server using `http-server` on port `8080`.

### 3. Open in Browser
Once the server is running, copy the address printed in the console (typically `http://localhost:8080`) and open it in **Google Chrome** or **Microsoft Edge**. 
> ⚠️ **Important**: Speech recognition APIs are highly browser-dependent. We recommend Chrome or Edge for the best voice experience.

---

## ⚙️ Configuration & Live AI Mode

To transition from the offline simulator to dynamic, context-aware AI interview coaching:
1. Open AuraPrep in the browser.
2. Click the **Settings Gear Icon** in the top-right header.
3. Paste your Gemini API Key from [Google AI Studio](https://aistudio.google.com/).
4. Click **Validate Connection** to verify connection status.
5. Click **Save & Apply**. AuraPrep will now generate dynamic questions and produce detailed LLM feedback report summaries.

---

## 📁 File Structure

```text
├── index.html       # Single Page Application UI Structure
├── style.css        # Premium Layout Styles & Theme Variables
├── app.js           # Core controller, voice handling, and state machine
├── gemini.js        # Gemini API connector & structured prompt configurations
├── questions.js     # Fallback question bank & local evaluation telemetry
└── package.json     # Node script configuration
```

---

## 📝 License

Distributed under the MIT License. Created by [sravan-spec](https://github.com/sravan-spec).
