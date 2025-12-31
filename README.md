# AURA — Decision Interruption System

**AI Partner Catalyst Hackathon — ElevenLabs Challenge**

AURA is a cognitive guardrail that intercepts high-risk decisions before irreversible action is taken. It speaks once, then waits. Because the best safety systems don't negotiate — they interrupt.

## What AURA Does

AURA is **not** an assistant. AURA is **not** a chatbot.

AURA is a **Decision Interruption System** that:
1. Intercepts dangerous actions at execution boundaries
2. Analyzes risk using Gemini 2.0 Flash
3. Delivers a single, authoritative voice interruption via ElevenLabs
4. Requires explicit confirmation before proceeding
5. Goes silent after intervention

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Web Frontend  │────▶│  Backend API    │────▶│  Gemini 2.0     │
│   (index.html)  │     │  (Cloud Run)    │     │  (Vertex AI)    │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
┌─────────────────┐              │
│  VS Code Ext    │──────────────┤
│  (aura-vscode)  │              ▼
└─────────────────┘     ┌─────────────────┐
                        │   ElevenLabs    │
                        │   (TTS Only)    │
                        └─────────────────┘
```

## Tech Stack

| Component | Technology |
|-----------|------------|
| LLM | Gemini 2.0 Flash (Vertex AI) |
| Voice | ElevenLabs TTS (one-shot output) |
| Backend | Node.js + Express (Cloud Run) |
| Frontend | Vanilla HTML/CSS/JS |
| IDE Extension | VS Code Extension (TypeScript) |

## Key Features

- **Three Intervention Personas**: Skeptic, Auditor, Chaos — each with distinct voice and analysis style
- **Voice Output Only**: No speech input, no conversation — just authoritative interruption
- **IDE Integration**: VS Code extension intercepts dangerous commands with voice warnings
- **Soft Gate Pattern**: Pauses action, speaks warning, requires "CONFIRM" to proceed

## Deployment

### Backend (Google Cloud Run)
```bash
cd backend
gcloud run deploy aura-backend --source .
```

### Frontend
Static files served via Firebase Hosting or any static host.

### VS Code Extension
```bash
cd aura-vscode
npm install
npm run compile
npx vsce package
```

## Environment Variables

```env
# Google Cloud
GOOGLE_CLOUD_PROJECT=your-project-id
VERTEX_AI_REGION=us-central1
VERTEX_AI_MODEL=gemini-2.0-flash-exp

# ElevenLabs
ELEVENLABS_API_KEY=your-api-key
```

## Demo Flow

1. User initiates high-risk action (deploy, delete, reset)
2. AURA intercepts and pauses execution
3. Gemini analyzes risk level and generates intervention message
4. ElevenLabs speaks the warning (one sentence, then silence)
5. User must type "CONFIRM" to proceed
6. Action executes or cancels based on confirmation

## Why AURA?

> "The Knight Capital incident cost $440 million in 45 minutes. A single voice saying 'Are you sure?' could have prevented it."

AURA represents a new interaction pattern: **AI-driven safety guardrails at irreversible execution boundaries**.

## License

MIT
