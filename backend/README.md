# AURA Backend - Cognitive Guardrail API

Enterprise-grade Node.js backend for the AURA decision-interruption system.

## Architecture

```
src/
├── config/          # Configuration management
├── controllers/     # Request handlers
├── middleware/      # Express middleware
├── routes/          # API route definitions
├── services/        # Business logic layer
├── utils/           # Utility functions
└── server.js        # Application entry point
```

## API Endpoints

### POST /api/analyze-decision

Analyzes a decision for potential risks and determines if intervention is needed.

**Request Body:**
```json
{
  "decision": "Deploy the new feature to production immediately",
  "persona": "skeptic",
  "context": {
    "domain": "software-deployment",
    "urgency": "high",
    "riskLevel": "medium"
  }
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "interrupt": true,
    "message": "I may be mistaken, but deploying to production during peak hours introduces unnecessary operational risk.",
    "confidence": 0.85,
    "persona": "skeptic",
    "reasoning": "Identified 2 risk factor(s); Decision affects production systems",
    "riskFactors": ["production_risk", "timing_risk"]
  },
  "meta": {
    "processingTimeMs": 1250,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Required
NODE_ENV=development
PORT=8080

# Optional
AI_API_KEY=your_ai_api_key
INTERVENTION_THRESHOLD=0.7
```

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Lint code
npm run lint
```

## Google Cloud Deployment

### Cloud Run (Recommended)

```bash
# Build and deploy
gcloud builds submit --config cloudbuild.yaml

# Or manual deployment
docker build -t gcr.io/PROJECT_ID/aura-backend .
docker push gcr.io/PROJECT_ID/aura-backend
gcloud run deploy aura-backend --image gcr.io/PROJECT_ID/aura-backend
```

### App Engine

```bash
gcloud app deploy app.yaml
```

### Cloud Functions

```bash
gcloud functions deploy aura-backend \
  --runtime nodejs18 \
  --trigger-http \
  --allow-unauthenticated \
  --source .
```

## Features

- **Enterprise Security**: Helmet, CORS, rate limiting
- **Request Validation**: Joi schema validation
- **Error Handling**: Structured error responses
- **Logging**: Winston with structured logging
- **Health Checks**: Built-in health endpoint
- **AI Integration**: Placeholder for AI service integration
- **Google Cloud Ready**: Dockerfile and deployment configs included

## Service Integration

The AI service layer (`src/services/aiService.js`) is designed for easy integration with:

- OpenAI GPT API
- Anthropic Claude
- Google Vertex AI
- Azure OpenAI
- Custom AI endpoints

## Monitoring

- Health check: `GET /health`
- Structured logging with Winston
- Request/response logging
- Error tracking and alerting ready

## Security

- Helmet.js security headers
- CORS configuration
- Rate limiting
- Input validation
- Non-root Docker user
- Environment variable validation