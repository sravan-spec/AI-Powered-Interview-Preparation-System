// app.js
// Main application controller for AuraPrep

// State variables
let appState = {
  apiKey: localStorage.getItem("auraprep_api_key") || "",
  history: JSON.parse(localStorage.getItem("auraprep_history")) || [],
  sessionActive: false,
  currentQuestionIndex: 0,
  questions: [],
  dialogueHistory: [], // array of { question, answer, timeSpent }
  questionStartTime: null,
  interviewTimerInterval: null,
  sessionElapsedSeconds: 0,
  
  // Audio state
  speechRecognition: null,
  isListening: false,
  speechSynthesisVoice: localStorage.getItem("auraprep_tts_voice") || "",
  
  // Webcam state
  webcamStream: null,
  
  // Visual state update intervals
  visualizerInterval: null
};

// UI Elements
const els = {
  logo: document.getElementById("header-logo"),
  // Sections
  setup: document.getElementById("section-setup"),
  interview: document.getElementById("section-interview"),
  feedback: document.getElementById("section-feedback"),
  // Modals / Overlays
  modalSettings: document.getElementById("modal-settings"),
  loadingOverlay: document.getElementById("loading-overlay"),
  loadingTitle: document.getElementById("loading-title"),
  loadingDesc: document.getElementById("loading-description"),
  // Setup elements
  btnStartInterview: document.getElementById("btn-start-interview"),
  historyContainer: document.getElementById("history-container"),
  selectDifficulty: document.getElementById("select-difficulty"),
  selectFocus: document.getElementById("select-focus"),
  toggleVoiceQuestions: document.getElementById("toggle-voice-questions"),
  toggleVoiceAnswers: document.getElementById("toggle-voice-answers"),
  toggleWebcam: document.getElementById("toggle-webcam"),
  // Settings elements
  btnOpenSettings: document.getElementById("btn-open-settings"),
  btnCloseSettings: document.getElementById("btn-close-settings"),
  btnCancelSettings: document.getElementById("btn-cancel-settings"),
  btnSaveSettings: document.getElementById("btn-save-settings"),
  btnTestKey: document.getElementById("btn-test-key"),
  inputApiKey: document.getElementById("input-api-key"),
  selectTtsVoice: document.getElementById("select-tts-voice"),
  apiStatusContainer: document.getElementById("api-status-container"),
  // Active Interview Elements
  videoFeed: document.getElementById("video-feed"),
  webcamPlaceholder: document.getElementById("webcam-placeholder"),
  webcamIndicator: document.getElementById("webcam-indicator"),
  avatarEmoji: document.getElementById("avatar-emoji"),
  avatarState: document.getElementById("avatar-state"),
  waveformVisualizer: document.getElementById("waveform-visualizer"),
  interviewRoleDisplay: document.getElementById("interview-role-display"),
  interviewFocusDisplay: document.getElementById("interview-focus-display"),
  currentQuestionNum: document.getElementById("current-question-num"),
  timerText: document.getElementById("timer-text"),
  displayQuestion: document.getElementById("display-question"),
  responseTextarea: document.getElementById("response-text-input"),
  speechStatusText: document.getElementById("speech-status-text"),
  speechStatusPulse: document.querySelector("#speech-status .dot-pulse"),
  wordCountNum: document.getElementById("word-count-num"),
  btnVoiceToggle: document.getElementById("btn-voice-toggle"),
  btnEndInterview: document.getElementById("btn-end-interview"),
  btnNextQuestion: document.getElementById("btn-next-question"),
  // Feedback elements
  reportSessionDetails: document.getElementById("report-session-details"),
  reportDate: document.getElementById("report-date"),
  btnFeedbackHome: document.getElementById("btn-feedback-home"),
  valScoreOverall: document.getElementById("val-score-overall"),
  valScoreAccuracy: document.getElementById("val-score-accuracy"),
  valScoreClarity: document.getElementById("val-score-clarity"),
  valScoreConfidence: document.getElementById("val-score-confidence"),
  circleScoreOverall: document.getElementById("circle-score-overall"),
  circleScoreAccuracy: document.getElementById("circle-score-accuracy"),
  circleScoreClarity: document.getElementById("circle-score-clarity"),
  circleScoreConfidence: document.getElementById("circle-score-confidence"),
  feedbackStrengthsList: document.getElementById("feedback-strengths-list"),
  feedbackImprovementsList: document.getElementById("feedback-improvements-list"),
  feedbackQaAccordion: document.getElementById("feedback-qa-accordion")
};

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initApp();
  setupEventBindings();
});

function initApp() {
  // Load Settings
  els.inputApiKey.value = appState.apiKey;
  
  // Populate system voices
  populateVoicesList();
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = populateVoicesList;
  }
  
  // Set up Speech Recognition (if available)
  initSpeechRecognition();
  
  // Render past interviews
  renderHistory();
}

function setupEventBindings() {
  // Navigation
  els.logo.addEventListener("click", () => showSection("setup"));
  
  // Settings modal
  els.btnOpenSettings.addEventListener("click", openSettingsModal);
  els.btnCloseSettings.addEventListener("click", closeSettingsModal);
  els.btnCancelSettings.addEventListener("click", closeSettingsModal);
  els.btnSaveSettings.addEventListener("click", saveSettings);
  els.btnTestKey.addEventListener("click", testGeminiKey);
  
  // Interview actions
  els.btnStartInterview.addEventListener("click", startInterviewSession);
  els.btnVoiceToggle.addEventListener("click", toggleSpeechCapture);
  els.btnNextQuestion.addEventListener("click", handleNextQuestion);
  els.btnEndInterview.addEventListener("click", confirmEndInterview);
  
  // Feedback action
  els.btnFeedbackHome.addEventListener("click", () => showSection("setup"));
  
  // Track manual text changes
  els.responseTextarea.addEventListener("input", () => {
    updateWordCount(els.responseTextarea.value);
  });
}

// -------------------------------------------------------------
// VOICE / STT / TTS MODULES
// -------------------------------------------------------------

function populateVoicesList() {
  if (!window.speechSynthesis) return;
  const voices = window.speechSynthesis.getVoices();
  
  els.selectTtsVoice.innerHTML = '<option value="">Default Web Speech Voice</option>';
  
  voices.forEach(voice => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    if (appState.speechSynthesisVoice === voice.name) {
      option.selected = true;
    }
    els.selectTtsVoice.appendChild(option);
  });
}

function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn("Speech recognition is not supported in this browser.");
    els.btnVoiceToggle.style.display = "none";
    els.speechStatusText.textContent = "Voice answers unavailable (Browser not supported)";
    return;
  }

  const rec = new SpeechRecognition();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = "en-US";

  rec.onstart = () => {
    appState.isListening = true;
    els.btnVoiceToggle.classList.add("listening");
    els.speechStatusPulse.style.display = "inline-block";
    els.speechStatusText.textContent = "Listening to microphone...";
    setInterviewerState("listening");
  };

  rec.onresult = (event) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript + " ";
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    if (finalTranscript !== "") {
      // Append text ensuring spacing
      const currentVal = els.responseTextarea.value;
      const separator = currentVal.trim() === "" ? "" : " ";
      els.responseTextarea.value = currentVal + separator + finalTranscript;
      updateWordCount(els.responseTextarea.value);
    }
    
    // Display interim results
    if (interimTranscript !== "") {
      els.speechStatusText.textContent = `Hearing: "${interimTranscript}"`;
    }
  };

  rec.onerror = (event) => {
    console.error("Speech Recognition Error:", event.error);
    if (event.error !== "no-speech") {
      els.speechStatusText.textContent = `Speech error: ${event.error}`;
      stopSpeechCapture();
    }
  };

  rec.onend = () => {
    appState.isListening = false;
    els.btnVoiceToggle.classList.remove("listening");
    els.speechStatusPulse.style.display = "none";
    
    if (appState.sessionActive) {
      els.speechStatusText.textContent = "Microphone paused. Click record to continue speaking.";
      setInterviewerState("thinking");
    }
  };

  appState.speechRecognition = rec;
}

function toggleSpeechCapture() {
  if (!appState.speechRecognition) {
    alert("Speech recognition is not supported on this browser. Please type your response.");
    return;
  }

  if (appState.isListening) {
    stopSpeechCapture();
  } else {
    // If TTS is playing, cancel it
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    try {
      appState.speechRecognition.start();
    } catch (e) {
      console.error("Failed to start speech recognition:", e);
    }
  }
}

function stopSpeechCapture() {
  if (appState.speechRecognition && appState.isListening) {
    appState.speechRecognition.stop();
  }
}

function speakQuestion(text) {
  if (!window.speechSynthesis || !els.toggleVoiceQuestions.checked) {
    // If TTS is off, set interviewer status directly to listening
    setTimeout(() => {
      if (els.toggleVoiceAnswers.checked && appState.speechRecognition && !appState.isListening) {
        toggleSpeechCapture();
      } else {
        setInterviewerState("listening");
      }
    }, 1000);
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set selected voice
  const voices = window.speechSynthesis.getVoices();
  const selectedVoice = voices.find(v => v.name === appState.speechSynthesisVoice);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onstart = () => {
    setInterviewerState("speaking");
  };

  utterance.onend = () => {
    if (appState.sessionActive) {
      // Auto-start recording if enabled
      if (els.toggleVoiceAnswers.checked && appState.speechRecognition && !appState.isListening) {
        toggleSpeechCapture();
      } else {
        setInterviewerState("listening");
      }
    }
  };

  utterance.onerror = (e) => {
    console.error("Speech Synthesis Error:", e);
    setInterviewerState("thinking");
  };

  window.speechSynthesis.speak(utterance);
}

// -------------------------------------------------------------
// CAMERA INTEGRATION
// -------------------------------------------------------------

async function startCamera() {
  if (!els.toggleWebcam.checked) {
    stopCamera();
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false
    });
    appState.webcamStream = stream;
    els.videoFeed.srcObject = stream;
    els.videoFeed.style.display = "block";
    els.webcamPlaceholder.style.display = "none";
    els.webcamIndicator.style.display = "flex";
  } catch (err) {
    console.error("Camera access failed:", err);
    els.webcamPlaceholder.innerHTML = `<i class="fa-solid fa-triangle-exclamation camera-icon" style="color: var(--danger);"></i>
                                       <p style="color: var(--danger);">Camera permission denied</p>`;
    els.videoFeed.style.display = "none";
    els.webcamIndicator.style.display = "none";
    els.webcamPlaceholder.style.display = "flex";
  }
}

function stopCamera() {
  if (appState.webcamStream) {
    appState.webcamStream.getTracks().forEach(track => track.stop());
    appState.webcamStream = null;
  }
  els.videoFeed.style.display = "none";
  els.webcamIndicator.style.display = "none";
  els.webcamPlaceholder.style.display = "flex";
}

// -------------------------------------------------------------
// INTERVIEW FLOW & STATE MANAGEMENT
// -------------------------------------------------------------

function showSection(sectionId) {
  els.setup.classList.remove("active");
  els.interview.classList.remove("active");
  els.feedback.classList.remove("active");
  
  if (sectionId === "setup") {
    els.setup.classList.add("active");
    stopCamera();
    stopSpeechCapture();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    renderHistory();
  } else if (sectionId === "interview") {
    els.interview.classList.add("active");
  } else if (sectionId === "feedback") {
    els.feedback.classList.add("active");
    stopCamera();
    stopSpeechCapture();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }
}

async function startInterviewSession() {
  // Clear any existing session
  resetSession();
  
  const role = document.querySelector('input[name="job-role"]:checked').value;
  const difficulty = els.selectDifficulty.value;
  const focus = els.selectFocus.value;
  
  // Set header descriptions
  els.interviewRoleDisplay.textContent = `${role.replace('_', ' ')} Mock Interview`;
  els.interviewFocusDisplay.innerHTML = `Focus: <span style="color: var(--accent); font-weight: 600;">${focus.replace('_', ' ')}</span> &bull; Experience: <span style="color: var(--primary); font-weight: 600;">${difficulty}</span>`;
  
  appState.sessionActive = true;
  showSection("interview");
  
  // Trigger camera start
  if (els.toggleWebcam.checked) {
    await startCamera();
  }
  
  // Fetch/Generate questions
  showLoading("Preparing Interview Environment...", "The AI agent is formulating your customized questions...");
  
  try {
    if (appState.apiKey) {
      // Dynamic Mode: call Gemini to generate the initial question
      const q = await generateNextQuestion(appState.apiKey, {
        role,
        difficulty,
        focus,
        history: []
      });
      appState.questions = [q];
    } else {
      // Offline/Simulated Mode: fetch questions from questions.js bank
      const roleSet = QUESTION_BANK[role]?.[focus]?.[difficulty] || QUESTION_BANK["software_engineer"]["technical"]["junior"];
      // Randomly shuffle and slice 3 questions
      const shuffled = [...roleSet].sort(() => 0.5 - Math.random());
      appState.questions = shuffled.slice(0, 3).map(qObj => qObj.question);
    }
  } catch (err) {
    console.error("Failed to generate questions:", err);
    alert("Could not connect to Gemini API. Reverting to offline simulator.");
    const roleSet = QUESTION_BANK[role]?.[focus]?.[difficulty] || QUESTION_BANK["software_engineer"]["technical"]["junior"];
    const shuffled = [...roleSet].sort(() => 0.5 - Math.random());
    appState.questions = shuffled.slice(0, 3).map(qObj => qObj.question);
  } finally {
    hideLoading();
  }
  
  // Kick off first question
  appState.currentQuestionIndex = 0;
  displayActiveQuestion();
  startTimer();
}

function displayActiveQuestion() {
  const currentQ = appState.questions[appState.currentQuestionIndex];
  
  els.currentQuestionNum.textContent = appState.currentQuestionIndex + 1;
  els.displayQuestion.textContent = currentQ;
  els.responseTextarea.value = "";
  updateWordCount("");
  
  // Start TTS
  speakQuestion(currentQ);
  
  // Set question duration tracking
  appState.questionStartTime = Date.now();
}

function handleNextQuestion() {
  // Save current response
  const response = els.responseTextarea.value.trim();
  const currentQ = appState.questions[appState.currentQuestionIndex];
  const elapsed = Math.round((Date.now() - appState.questionStartTime) / 1000);
  
  // Store dialog item
  appState.dialogueHistory.push({
    question: currentQ,
    answer: response,
    timeSpent: elapsed
  });
  
  // Stop microphone if listening
  stopSpeechCapture();
  
  appState.currentQuestionIndex++;
  
  // Check if we have more questions (limit to 3 for standard interview length)
  const maxQuestionsCount = appState.apiKey ? 3 : appState.questions.length;
  
  if (appState.currentQuestionIndex < maxQuestionsCount) {
    if (appState.apiKey) {
      // Dynamic Mode: call Gemini to generate the next question based on transcript history
      showLoading("Formulating Next Question...", "The AI is evaluating your response to guide the next phase...");
      
      const role = document.querySelector('input[name="job-role"]:checked').value;
      const difficulty = els.selectDifficulty.value;
      const focus = els.selectFocus.value;
      
      generateNextQuestion(appState.apiKey, {
        role,
        difficulty,
        focus,
        history: appState.dialogueHistory
      }).then(q => {
        appState.questions.push(q);
        displayActiveQuestion();
      }).catch(err => {
        console.error(err);
        // Failover to bank question
        const defaultSet = QUESTION_BANK[role]?.[focus]?.[difficulty] || QUESTION_BANK["software_engineer"]["technical"]["junior"];
        const fallbackQ = defaultSet[Math.floor(Math.random() * defaultSet.length)].question;
        appState.questions.push(fallbackQ);
        displayActiveQuestion();
      }).finally(() => {
        hideLoading();
      });
    } else {
      // Offline Mode: display already selected questions
      displayActiveQuestion();
    }
  } else {
    // End of interview - process feedback
    processFeedbackReport();
  }
}

function confirmEndInterview() {
  if (confirm("Are you sure you want to end this interview session? Your progress will be saved and graded up to this point.")) {
    // Save current partially answered question
    const response = els.responseTextarea.value.trim();
    const currentQ = appState.questions[appState.currentQuestionIndex];
    const elapsed = Math.round((Date.now() - appState.questionStartTime) / 1000);
    
    appState.dialogueHistory.push({
      question: currentQ,
      answer: response,
      timeSpent: elapsed
    });
    
    processFeedbackReport();
  }
}

async function processFeedbackReport() {
  resetVisualizer();
  stopSpeechCapture();
  clearInterval(appState.interviewTimerInterval);
  
  showLoading("Synthesizing Report Card...", "Analyzing accuracy, clarity, speech patterns, and pacing...");
  
  const role = document.querySelector('input[name="job-role"]:checked').value;
  const difficulty = els.selectDifficulty.value;
  const focus = els.selectFocus.value;
  
  // Calculate speech pacing
  let totalWords = 0;
  let totalTime = 0;
  let totalFillers = 0;
  const fillers = ["um", "uh", "ah", "like", "actually", "basically", "you know"];
  
  appState.dialogueHistory.forEach(turn => {
    const wordList = turn.answer ? turn.answer.trim().split(/\s+/) : [];
    totalWords += turn.answer ? wordList.length : 0;
    totalTime += turn.timeSpent;
    
    // Count fillers
    if (turn.answer) {
      fillers.forEach(filler => {
        const matches = turn.answer.toLowerCase().match(new RegExp(`\\b${filler}\\b`, 'gi'));
        totalFillers += matches ? matches.length : 0;
      });
    }
  });
  
  const averageWpm = totalTime > 0 ? Math.round((totalWords / totalTime) * 60) : 0;
  
  let finalFeedbackReport = null;
  
  try {
    if (appState.apiKey) {
      // Live Mode: Request evaluation schema from Gemini
      finalFeedbackReport = await generateFeedback(appState.apiKey, {
        role,
        difficulty,
        focus,
        history: appState.dialogueHistory,
        speechStats: {
          wpm: averageWpm,
          fillerCount: totalFillers
        }
      });
    }
  } catch (err) {
    console.error("Gemini report generation failed, falling back to local analyzer:", err);
  }
  
  // Local fallback parsing
  if (!finalFeedbackReport) {
    let questionFeedbackList = [];
    let accScore = 0;
    let clarScore = 0;
    let confScore = 0;
    let overScore = 0;
    
    appState.dialogueHistory.forEach((turn, idx) => {
      // Match question from database bank if possible to retrieve keywords
      const defaultQObj = getQuestionObjByText(role, focus, difficulty, turn.question) || { question: turn.question, keywords: [], modelAnswer: "Answer detailed logically." };
      
      const localEval = evaluateResponseLocally(defaultQObj, turn.answer, turn.timeSpent);
      
      questionFeedbackList.push({
        question: turn.question,
        response: turn.answer,
        accuracy: localEval.accuracyScore,
        clarity: localEval.clarityScore,
        strengths: localEval.strengths,
        improvements: localEval.improvements,
        modelAnswer: localEval.modelAnswer
      });
      
      accScore += localEval.accuracyScore;
      clarScore += localEval.clarityScore;
      confScore += localEval.confidenceScore;
      overScore += localEval.overallScore;
    });
    
    const count = appState.dialogueHistory.length || 1;
    
    finalFeedbackReport = {
      overallScore: Math.round(overScore / count),
      accuracyScore: Math.round(accScore / count),
      clarityScore: Math.round(clarScore / count),
      confidenceScore: Math.round(confScore / count),
      questionsFeedback: questionFeedbackList,
      generalStrengths: [
        "Structured responses: your structured descriptions helped support readability.",
        "Appropriate technical focus: attempted to integrate context keywords into replies."
      ],
      generalImprovements: [
        "Incorporate more data points/metrics: strengthen responses with structured results.",
        `Control word cadence: aim for standard 120-150 words per minute pacing (currently ${averageWpm} WPM).`,
        `Practice silent pauses: try slowing down to minimize filler words (count: ${totalFillers}).`
      ]
    };
  }
  
  // Render report screen
  renderReportCard(finalFeedbackReport, { role, focus, difficulty });
  
  // Save to history
  const sessionData = {
    id: "session_" + Date.now(),
    role: role,
    focus: focus,
    difficulty: difficulty,
    date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    score: finalFeedbackReport.overallScore,
    report: finalFeedbackReport
  };
  
  appState.history.unshift(sessionData);
  localStorage.setItem("auraprep_history", JSON.stringify(appState.history));
  
  hideLoading();
  showSection("feedback");
  appState.sessionActive = false;
}

function getQuestionObjByText(role, focus, difficulty, questionText) {
  const bank = QUESTION_BANK[role]?.[focus]?.[difficulty];
  if (!bank) return null;
  return bank.find(q => q.question.toLowerCase() === questionText.toLowerCase());
}

function resetSession() {
  appState.sessionActive = false;
  appState.currentQuestionIndex = 0;
  appState.questions = [];
  appState.dialogueHistory = [];
  appState.sessionElapsedSeconds = 0;
  clearInterval(appState.interviewTimerInterval);
  resetVisualizer();
}

// -------------------------------------------------------------
// TIMER MODULES
// -------------------------------------------------------------

function startTimer() {
  clearInterval(appState.interviewTimerInterval);
  appState.sessionElapsedSeconds = 0;
  els.timerText.textContent = "00:00";
  
  appState.interviewTimerInterval = setInterval(() => {
    appState.sessionElapsedSeconds++;
    const mins = Math.floor(appState.sessionElapsedSeconds / 60).toString().padStart(2, '0');
    const secs = (appState.sessionElapsedSeconds % 60).toString().padStart(2, '0');
    els.timerText.textContent = `${mins}:${secs}`;
  }, 1000);
}

// -------------------------------------------------------------
// DYNAMIC REPORT RENDERING
// -------------------------------------------------------------

function renderReportCard(report, meta) {
  // Render metadata
  els.reportSessionDetails.textContent = `${meta.role.replace('_', ' ')} (${meta.focus.replace('_', ' ')}) - ${meta.difficulty}`;
  els.reportDate.textContent = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  
  // Set Score metrics
  els.valScoreOverall.textContent = `${report.overallScore}%`;
  els.valScoreAccuracy.textContent = `${report.accuracyScore}%`;
  els.valScoreClarity.textContent = `${report.clarityScore}%`;
  els.valScoreConfidence.textContent = `${report.confidenceScore}%`;
  
  // Animate SVG rings (perimeter = 2 * PI * r = 2 * 3.14159 * 54 = 339.29)
  animateProgressCircle(els.circleScoreOverall, report.overallScore);
  animateProgressCircle(els.circleScoreAccuracy, report.accuracyScore);
  animateProgressCircle(els.circleScoreClarity, report.clarityScore);
  animateProgressCircle(els.circleScoreConfidence, report.confidenceScore);
  
  // Render high-level strengths and improvements
  els.feedbackStrengthsList.innerHTML = report.generalStrengths.map(s => `<li>${s}</li>`).join("");
  els.feedbackImprovementsList.innerHTML = report.generalImprovements.map(imp => `<li>${imp}</li>`).join("");
  
  // Render question accordion
  els.feedbackQaAccordion.innerHTML = "";
  
  report.questionsFeedback.forEach((qItem, index) => {
    const card = document.createElement("div");
    card.className = "accordion-item";
    
    card.innerHTML = `
      <button class="accordion-trigger" data-index="${index}">
        <div class="accordion-title-container">
          <div class="accordion-number">${index + 1}</div>
          <div class="accordion-question-text" title="${qItem.question}">${qItem.question}</div>
        </div>
        <div class="accordion-score-pill">Score: ${qItem.accuracy}%</div>
        <i class="fa-solid fa-chevron-down accordion-icon"></i>
      </button>
      <div class="accordion-content">
        <div class="review-section">
          <div class="review-title">Your Response Transcript</div>
          <div class="review-text">${qItem.response || '<span style="color: var(--danger); font-style: italic;">No Response Provided</span>'}</div>
        </div>
        <div class="review-section">
          <div class="review-grid-inner">
            <div class="bullets-box pos">
              <h5><i class="fa-solid fa-check-circle"></i> Technical Highlights</h5>
              <ul>
                ${qItem.strengths.map(s => `<li>${s}</li>`).join("")}
              </ul>
            </div>
            <div class="bullets-box neg">
              <h5><i class="fa-solid fa-exclamation-circle"></i> Constructive Critiques</h5>
              <ul>
                ${qItem.improvements.map(imp => `<li>${imp}</li>`).join("")}
              </ul>
            </div>
          </div>
        </div>
        <div class="review-section">
          <div class="review-title">Model Reference Answer</div>
          <div class="review-text" style="border-left: 3px solid var(--accent); background: rgba(6, 182, 212, 0.02);">${qItem.modelAnswer}</div>
        </div>
      </div>
    `;
    
    // Bind click to trigger
    const trigger = card.querySelector(".accordion-trigger");
    trigger.addEventListener("click", () => {
      const content = card.querySelector(".accordion-content");
      const isActive = card.classList.contains("active");
      
      // Close others
      document.querySelectorAll(".accordion-item").forEach(item => {
        item.classList.remove("active");
        item.querySelector(".accordion-content").style.display = "none";
      });
      
      if (!isActive) {
        card.classList.add("active");
        content.style.display = "block";
      }
    });
    
    els.feedbackQaAccordion.appendChild(card);
  });
}

function animateProgressCircle(circleEl, score) {
  const radius = circleEl.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;
  circleEl.style.strokeDasharray = circumference;
  
  // Calculate offset
  const offset = circumference - (circumference * score / 100);
  
  // Set values synchronously to allow transitions
  circleEl.style.strokeDashoffset = circumference;
  setTimeout(() => {
    circleEl.style.strokeDashoffset = offset;
  }, 100);
}

// -------------------------------------------------------------
// HISTORY / TELEMETRY LOGS
// -------------------------------------------------------------

function renderHistory() {
  if (appState.history.length === 0) {
    els.historyContainer.innerHTML = `
      <div class="empty-history">
        <i class="fa-solid fa-folder-open" style="font-size: 2.5rem; opacity: 0.3; margin-bottom: 0.75rem; display: block;"></i>
        No interview sessions recorded yet. Start your first session to track progress!
      </div>
    `;
    return;
  }
  
  els.historyContainer.innerHTML = "";
  appState.history.forEach(item => {
    const card = document.createElement("div");
    card.className = "history-item";
    
    let scoreClass = "med";
    if (item.score >= 80) scoreClass = "high";
    else if (item.score < 60) scoreClass = "low";
    
    card.innerHTML = `
      <div class="history-info">
        <h4>${item.role.replace('_', ' ')}</h4>
        <p>${item.focus.replace('_', ' ')} &bull; ${item.date}</p>
      </div>
      <div class="history-score ${scoreClass}">${item.score}%</div>
    `;
    
    card.addEventListener("click", () => {
      renderReportCard(item.report, { role: item.role, focus: item.focus, difficulty: item.difficulty });
      showSection("feedback");
    });
    
    els.historyContainer.appendChild(card);
  });
}

// -------------------------------------------------------------
// MODALS & HELPERS
// -------------------------------------------------------------

function openSettingsModal() {
  els.inputApiKey.value = appState.apiKey;
  els.modalSettings.classList.add("active");
  els.apiStatusContainer.innerHTML = "";
}

function closeSettingsModal() {
  els.modalSettings.classList.remove("active");
}

function saveSettings() {
  appState.apiKey = els.inputApiKey.value.trim();
  appState.speechSynthesisVoice = els.selectTtsVoice.value;
  
  localStorage.setItem("auraprep_api_key", appState.apiKey);
  localStorage.setItem("auraprep_tts_voice", appState.speechSynthesisVoice);
  
  closeSettingsModal();
}

async function testGeminiKey() {
  const key = els.inputApiKey.value.trim();
  if (!key) {
    els.apiStatusContainer.innerHTML = '<span class="api-status-badge error"><i class="fa-solid fa-circle-xmark"></i> Key cannot be empty</span>';
    return;
  }
  
  els.apiStatusContainer.innerHTML = '<span class="api-status-badge checking"><i class="fa-solid fa-circle-notch fa-spin"></i> Testing Connection...</span>';
  
  const isValid = await validateApiKey(key);
  
  if (isValid) {
    els.apiStatusContainer.innerHTML = '<span class="api-status-badge success"><i class="fa-solid fa-circle-check"></i> Connection Successful!</span>';
  } else {
    els.apiStatusContainer.innerHTML = '<span class="api-status-badge error"><i class="fa-solid fa-circle-xmark"></i> Invalid API Key. Please check.</span>';
  }
}

function showLoading(title, desc) {
  els.loadingTitle.textContent = title;
  els.loadingDesc.textContent = desc;
  els.loadingOverlay.classList.add("active");
}

function hideLoading() {
  els.loadingOverlay.classList.remove("active");
}

function updateWordCount(text) {
  const count = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  els.wordCountNum.textContent = count;
}

// -------------------------------------------------------------
// INTERVIEWER COACH INTERACTIVE EMOJIS & STATE
// -------------------------------------------------------------

function setInterviewerState(state) {
  const stateLabels = {
    "standby": "Standby",
    "speaking": "Speaking...",
    "listening": "Listening...",
    "thinking": "Analyzing..."
  };
  
  const stateEmojis = {
    "standby": "👨‍💼",
    "speaking": "🗣️",
    "listening": "👂",
    "thinking": "🤔"
  };
  
  els.avatarState.textContent = stateLabels[state] || "Standby";
  els.avatarEmoji.textContent = stateEmojis[state] || "👨‍💼";
  
  // Waveform classes
  els.waveformVisualizer.className = "waveform " + state;
  
  // Clear any existing custom visuals visualizer interval
  clearInterval(appState.visualizerInterval);
  
  const bars = els.waveformVisualizer.querySelectorAll(".waveform-bar");
  
  if (state === "standby") {
    bars.forEach(b => b.style.height = "6px");
  } else if (state === "speaking" || state === "listening") {
    // Animate individual heights randomly to look natural
    appState.visualizerInterval = setInterval(() => {
      bars.forEach(bar => {
        const h = Math.floor(Math.random() * (state === "speaking" ? 22 : 14)) + 6;
        bar.style.height = `${h}px`;
      });
    }, 100);
  } else if (state === "thinking") {
    // Pulsing heights
    let angle = 0;
    appState.visualizerInterval = setInterval(() => {
      bars.forEach((bar, idx) => {
        const h = Math.round(Math.sin(angle + idx) * 5) + 12;
        bar.style.height = `${h}px`;
      });
      angle += 0.4;
    }, 80);
  }
}

function resetVisualizer() {
  clearInterval(appState.visualizerInterval);
  setInterviewerState("standby");
}
