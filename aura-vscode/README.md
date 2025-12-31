# AURA - Cognitive Guardrail for VS Code

**AI-driven, voice-based safety guardrails at irreversible execution boundaries.**

AURA is a Decision Interruption System that intercepts high-risk actions before they execute, providing a mandatory cognitive pause with voice feedback.

## What AURA Does

AURA is NOT a chatbot. AURA is NOT a monitoring tool.

AURA is invoked ONLY when a high-risk action has been initiated but NOT yet executed:

1. **Pauses** the action (soft gate)
2. **Analyzes** risk using Gemini 2.0 Flash
3. **Speaks** a short interruption using ElevenLabs
4. **Requires** explicit user confirmation
5. **Executes or cancels** based on confirmation

## Demo Commands

Open Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and try:

- `AURA: Deploy to Production` - Simulates production deployment
- `AURA: Delete Database` - Simulates database deletion
- `AURA: Force Reset Main Branch` - Simulates git force reset

## Configuration

Add to your VS Code settings:

```json
{
  "aura.googleCloudProject": "your-gcp-project-id",
  "aura.vertexRegion": "us-central1",
  "aura.elevenLabsApiKey": "your-elevenlabs-api-key",
  "aura.voiceId": "onwK4e9ZLuTAKqWW03F9"
}
```

Or set environment variables:
- `GOOGLE_CLOUD_PROJECT`
- `ELEVENLABS_API_KEY`

## How It Works

```
User triggers action → AURA intercepts → Gemini analyzes risk
                                              ↓
                              ┌───────────────┴───────────────┐
                              ↓                               ↓
                         Low Risk                      Medium/High Risk
                              ↓                               ↓
                      Execute immediately            Voice interruption
                                                          ↓
                                                   Show warning modal
                                                          ↓
                                                   Require "CONFIRM"
                                                          ↓
                                              ┌───────────┴───────────┐
                                              ↓                       ↓
                                         Confirmed               Cancelled
                                              ↓                       ↓
                                          Execute              Action blocked
```

## The Interaction Pattern

AURA demonstrates a new paradigm: **AI-driven safety guardrails at execution boundaries**.

Instead of:
- Blocking actions by force
- Continuous monitoring
- Chatty conversations

AURA provides:
- A mandatory cognitive pause
- Voice-based interruption
- Explicit confirmation requirement
- Calm, authoritative guidance

## Built With

- **Gemini 2.0 Flash** - Risk analysis and decision evaluation
- **ElevenLabs** - Voice synthesis for interruptions
- **VS Code Extension API** - IDE integration

## For Judges

This extension demonstrates:
1. Novel use of voice AI in developer tooling
2. Practical application of AI safety concepts
3. Non-intrusive but effective intervention pattern
4. Clean integration with existing workflows

---

*AURA: Because some decisions deserve a second thought.*
