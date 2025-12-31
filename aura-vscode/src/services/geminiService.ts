import * as vscode from 'vscode';
import { VertexAI } from '@google-cloud/vertexai';
import { ActionContext, AuraResponse } from '../auraGuardrail';

export class GeminiService {
    private model: any;
    private initialized: boolean = false;

    constructor() {
        this.initialize();
    }

    private initialize(): void {
        const config = vscode.workspace.getConfiguration('aura');
        const projectId = config.get<string>('googleCloudProject') || process.env.GOOGLE_CLOUD_PROJECT;
        const region = config.get<string>('vertexRegion') || 'us-central1';

        if (!projectId) {
            console.warn('AURA: Google Cloud Project not configured');
            return;
        }

        try {
            const vertexAI = new VertexAI({
                project: projectId,
                location: region
            });

            this.model = vertexAI.getGenerativeModel({
                model: 'gemini-2.0-flash-exp',
                generationConfig: {
                    maxOutputTokens: 500,
                    temperature: 0.3,
                    topP: 0.8
                }
            });

            this.initialized = true;
            console.log('AURA: Gemini initialized');
        } catch (error: any) {
            console.error('AURA: Failed to initialize Gemini:', error.message);
        }
    }

    async analyzeAction(context: ActionContext): Promise<AuraResponse> {
        if (!this.initialized) {
            // Return mock response for demo if Gemini not configured
            return this.getMockResponse(context);
        }

        const prompt = this.buildPrompt(context);

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response;
            
            let text: string;
            if (typeof response.text === 'function') {
                text = response.text();
            } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
                text = response.candidates[0].content.parts[0].text;
            } else {
                throw new Error('Unable to extract response');
            }

            return this.parseResponse(text);
        } catch (error: any) {
            console.error('Gemini error:', error.message);
            return this.getMockResponse(context);
        }
    }

    private buildPrompt(context: ActionContext): string {
        return `You are AURA, an AI safety layer for irreversible, high-risk actions.
You are invoked ONLY when an action has already been initiated but NOT yet executed.

Your job is to evaluate the risk of proceeding and determine whether a mandatory confirmation should be required.

You do NOT block actions.
You do NOT cancel actions.
You do NOT negotiate.
You insert a cognitive pause before execution.

--------------------------------
CORE BEHAVIOR RULES
--------------------------------
1. Evaluate the action context provided.
2. Determine risk level: low, medium, or high.
3. If risk is medium or high, require confirmation.
4. Provide a short, calm, authoritative voice message.
5. Never sound friendly, casual, or chatty.

--------------------------------
TONE & STYLE
--------------------------------
- Calm
- Firm
- Professional
- Non-emotional
- Authoritative
- No emojis
- No jokes
- No small talk

Think like a safety officer or control system — not a chatbot.

--------------------------------
ACTION CONTEXT
--------------------------------
${JSON.stringify(context, null, 2)}

--------------------------------
OUTPUT FORMAT (STRICT JSON ONLY)
--------------------------------
{
  "risk_level": "low | medium | high",
  "require_confirmation": true | false,
  "voice_message": "<short message AURA speaks - max 100 chars>",
  "confirmation_instruction": "<what user must do to confirm>",
  "reasoning_summary": "<1-2 sentence explanation>"
}

--------------------------------
VOICE MESSAGE EXAMPLES
--------------------------------
- "Deploying to production without rollback. Are you certain?"
- "This affects 42,000 users. Confirm you've reviewed the impact."
- "Database deletion is irreversible. Proceed only if backup verified."

CRITICAL: Respond with valid JSON only. No additional text.`;
    }

    private parseResponse(text: string): AuraResponse {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No JSON in response');
        }

        const parsed = JSON.parse(jsonMatch[0]);
        
        return {
            risk_level: parsed.risk_level || 'high',
            require_confirmation: parsed.require_confirmation ?? true,
            voice_message: parsed.voice_message || 'This action requires confirmation.',
            confirmation_instruction: parsed.confirmation_instruction || 'Type CONFIRM to proceed',
            reasoning_summary: parsed.reasoning_summary || 'High-risk action detected'
        };
    }

    private getMockResponse(context: ActionContext): AuraResponse {
        // Intelligent mock based on context
        const isHighRisk = context.environment === 'prod' && !context.rollback_available;
        const isMediumRisk = context.environment === 'prod' || context.estimated_impact > 10000;

        if (context.action === 'delete_database') {
            return {
                risk_level: 'high',
                require_confirmation: true,
                voice_message: 'Database deletion is irreversible. Confirm backup exists before proceeding.',
                confirmation_instruction: 'Type CONFIRM to delete the production database',
                reasoning_summary: 'Deleting a production database without rollback capability poses critical risk.'
            };
        }

        if (context.action === 'deploy_production') {
            return {
                risk_level: isHighRisk ? 'high' : 'medium',
                require_confirmation: true,
                voice_message: `Deploying to production affects ${context.estimated_impact.toLocaleString()} users. No rollback available.`,
                confirmation_instruction: 'Type CONFIRM to deploy to production',
                reasoning_summary: `Production deployment without rollback during ${context.time_of_day} requires explicit confirmation.`
            };
        }

        if (context.action === 'force_reset_main') {
            return {
                risk_level: 'medium',
                require_confirmation: true,
                voice_message: 'Force resetting main branch will overwrite recent commits.',
                confirmation_instruction: 'Type CONFIRM to force reset main branch',
                reasoning_summary: 'Force reset can cause loss of work if not coordinated with team.'
            };
        }

        return {
            risk_level: isMediumRisk ? 'medium' : 'low',
            require_confirmation: isMediumRisk,
            voice_message: 'This action may have significant impact. Please confirm.',
            confirmation_instruction: 'Type CONFIRM to proceed',
            reasoning_summary: 'Action flagged for review based on environment and impact.'
        };
    }
}
