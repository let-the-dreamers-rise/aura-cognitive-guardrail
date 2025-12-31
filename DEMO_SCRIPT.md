# AURA Demo Video Script
## AI Accelerate Hackathon – ElevenLabs Challenge Submission

**Total Duration: 2:55**

---

## 1. TIMESTAMPED SPOKEN SCRIPT

### SECTION 1: Problem (0:00–0:20)

**[0:00–0:08]**
"In 2017, a single mistyped command at Amazon S3 took down half the internet for four hours. In 2012, Knight Capital lost 440 million dollars in 45 minutes due to an untested deployment."

**[0:08–0:20]**
"These weren't malicious attacks. They were human errors—experienced engineers operating on autopilot, executing irreversible actions without a moment of pause. The problem isn't incompetence. It's that critical systems don't interrupt us before we make mistakes."

---

### SECTION 2: What AURA Is (0:20–0:45)

**[0:20–0:32]**
"AURA is a cognitive guardrail. It sits at the boundary between decision and execution. When a high-risk action is initiated, AURA intercepts it, analyzes the risk using Google Cloud's Gemini model, and delivers a single voice interruption through ElevenLabs."

**[0:32–0:45]**
"AURA is not a chatbot. It is not a voice assistant. It does not have conversations. It speaks once—a short, authoritative warning—then waits for explicit confirmation. It's a safety system, not an advisor."

---

### SECTION 3: Live Demo (0:45–1:50)

#### Part A: Web Interface (0:45–1:15)

**[0:45–0:52]**
"AURA works across multiple interfaces. First, the web application. Here I describe a high-risk action: deploying to production without load testing."

**[0:52–1:00]**
"I click Analyze Risk. AURA sends this to Gemini on Google Cloud for risk assessment."

**[1:00–1:08]**
"Gemini identifies this as high-risk. AURA displays the intervention and speaks."

*[AURA voice plays: "This bypasses load testing. Production failures under traffic are unrecoverable."]*

**[1:08–1:15]**
"One voice warning. Then silence. The decision remains with me."

#### Part B: VS Code Extension (1:15–1:50)

**[1:15–1:22]**
"Now the same system integrated into VS Code. I trigger the command: AURA Deploy to Production."

**[1:22–1:30]**
"AURA intercepts before execution. Gemini analyzes the context—no rollback available, 42,000 users affected."

**[1:30–1:38]**
"AURA speaks directly in the IDE."

*[AURA voice plays: "Deploying to production affects 42,000 users. No rollback available."]*

**[1:38–1:45]**
"To proceed, I must type CONFIRM explicitly. Anything else cancels the action."

*[Types CONFIRM, action proceeds]*

**[1:45–1:50]**
"The deployment executes only after deliberate confirmation."

---

### SECTION 4: Why Voice (1:50–2:20)

**[1:50–2:02]**
"Why voice instead of just text? Because we've trained ourselves to ignore text warnings. We click through dialogs without reading. A voice interruption breaks that pattern—it forces you to stop and listen."

**[2:02–2:12]**
"ElevenLabs provides the voice synthesis. The tone is calm, firm, and authoritative. Not friendly. Not conversational. It sounds like a safety system."

**[2:12–2:20]**
"One interruption, then silence. AURA doesn't negotiate. It pauses you, then waits."

---

### SECTION 5: Closing (2:20–2:55)

**[2:20–2:35]**
"AURA runs on Google Cloud. Gemini 2.0 Flash analyzes risk context. ElevenLabs generates the voice warning. The system works as a web application and as a VS Code extension—meeting developers where they work."

**[2:35–2:48]**
"This isn't about blocking actions. It's about inserting a moment of deliberate thought before irreversible execution. A cognitive pause that could prevent the next major outage."

**[2:48–2:55]**
"AURA. A guardrail for high-stakes decisions. Built with Google Cloud and ElevenLabs."

---

## 2. ON-SCREEN WALKTHROUGH PLAN

| Timestamp | On-Screen Visual |
|-----------|------------------|
| 0:00–0:08 | Black screen with white text: "Amazon S3 Outage, 2017" then "Knight Capital, 2012 – $440M lost" |
| 0:08–0:20 | Text: "The problem: No pause before irreversible actions" |
| 0:20–0:32 | Architecture diagram: User → AURA → Gemini (Google Cloud) → ElevenLabs → Voice Output |
| 0:32–0:45 | Text overlay: "NOT a chatbot. NOT a voice assistant. NOT conversational." |
| 0:45–0:52 | **Web UI**: AURA web interface, typing action in text field |
| 0:52–1:00 | **Web UI**: Click "Analyze Risk" button, status shows "Analyzing Risk..." |
| 1:00–1:08 | **Web UI**: Intervention panel appears with warning text, audio waveform indicator |
| 1:08–1:15 | **Web UI**: Full intervention displayed, voice finishes |
| 1:15–1:22 | **VS Code**: Command Palette open, typing "AURA: Deploy to Production" |
| 1:22–1:30 | **VS Code**: Notification "AURA analyzing action..." with progress |
| 1:30–1:38 | **VS Code**: AURA output panel showing risk, audio plays |
| 1:38–1:45 | **VS Code**: Modal dialog "Type CONFIRM to proceed" |
| 1:45–1:50 | **VS Code**: User types CONFIRM, notification "Deployment executed" |
| 1:50–2:02 | Split screen: Left = typical "Are you sure?" dialog (crossed out), Right = AURA voice waveform |
| 2:02–2:12 | ElevenLabs logo + text: "Voice synthesis by ElevenLabs" |
| 2:12–2:20 | Text: "One interruption. Then silence." |
| 2:20–2:35 | Architecture diagram: Web App + VS Code Extension → Google Cloud (Gemini) → ElevenLabs |
| 2:35–2:48 | Text: "Cognitive pause before irreversible execution" |
| 2:48–2:55 | Final screen: "AURA – Cognitive Guardrail" with Google Cloud + ElevenLabs logos |

---

## 3. RULE COMPLIANCE CHECKLIST

| Rule | Requirement | Compliance | Evidence |
|------|-------------|------------|----------|
| 1a | Uses Google Cloud AI (Gemini via Vertex AI) | ✅ YES | Gemini 2.0 Flash via Vertex AI for risk analysis (shown in both demos) |
| 1b | Uses ElevenLabs for voice output | ✅ YES | ElevenLabs TTS for voice warning (shown at 1:00–1:08 and 1:30–1:38) |
| 1c | Runs on supported platform | ✅ YES | Web application + VS Code extension, backend on Cloud Run |
| 2a | Does not use non-Google LLMs | ✅ YES | Only Gemini used for AI analysis |
| 2b | Does not claim conversational AI | ✅ YES | Explicitly states "NOT conversational" at 0:32–0:45 |
| 2c | Does not exaggerate capabilities | ✅ YES | Factual descriptions only, no superlatives |
| 2d | Does not present as chatbot | ✅ YES | Explicitly states "NOT a chatbot" at 0:32–0:45 |
| 3a | Video ≤ 3 minutes | ✅ YES | Total duration: 2:55 |
| 3b | Shows project functioning | ✅ YES | Live demo of BOTH web UI and VS Code extension |
| 3c | Calm, technical, factual tone | ✅ YES | No hype language, technical explanations |
| 3d | No marketing buzzwords | ✅ YES | No "revolutionary", "game-changing", etc. |
| 4a | Technological implementation | ✅ SHOWN | Architecture diagram, live demo of Gemini + ElevenLabs integration |
| 4b | Design quality | ✅ SHOWN | Clean web UI, professional VS Code integration, consistent voice |
| 4c | Potential impact | ✅ SHOWN | Real-world disaster examples, clear use case |
| 4d | Originality | ✅ SHOWN | Unique "interruption system" vs typical chatbot, multi-platform approach |

---

## 4. DEMO PREPARATION CHECKLIST

Before recording:

- [ ] Backend server running (`cd backend && npm start`)
- [ ] Web frontend running (`npx serve .` on port 3000)
- [ ] VS Code extension loaded (F5 in aura-vscode folder)
- [ ] ElevenLabs API key configured in both
- [ ] Google Cloud credentials active
- [ ] Audio output working and audible
- [ ] Screen recording software ready
- [ ] Microphone tested for narration

---

## FINAL NOTES

- **No invented URLs** – No URLs mentioned in script
- **No added features** – Only existing functionality shown
- **No conversational AI claims** – Explicitly denied
- **Under 3 minutes** – 2:55 total
- **No marketing language** – Technical and factual throughout
- **Both interfaces shown** – Web UI and VS Code extension demonstrated

This script is submission-ready and judge-safe.
