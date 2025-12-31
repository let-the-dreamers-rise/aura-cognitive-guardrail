import * as vscode from 'vscode';
import { GeminiService } from './services/geminiService';
import { VoiceService } from './services/voiceService';

export interface ActionContext {
    action: string;
    environment: string;
    rollback_available: boolean;
    estimated_impact: number;
    safeguards_present: string[];
    time_of_day: string;
}

export interface AuraResponse {
    risk_level: 'low' | 'medium' | 'high';
    require_confirmation: boolean;
    voice_message: string;
    confirmation_instruction: string;
    reasoning_summary: string;
}

export class AuraGuardrail {
    private gemini: GeminiService;
    private voice: VoiceService;
    private outputChannel: vscode.OutputChannel;

    constructor() {
        this.gemini = new GeminiService();
        this.voice = new VoiceService();
        this.outputChannel = vscode.window.createOutputChannel('AURA Guardrail');
    }

    async interceptAction(context: ActionContext, executeAction: () => void): Promise<void> {
        this.outputChannel.show();
        this.outputChannel.appendLine('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        this.outputChannel.appendLine('🛡️ AURA COGNITIVE GUARDRAIL ACTIVATED');
        this.outputChannel.appendLine('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        this.outputChannel.appendLine(`Action: ${context.action}`);
        this.outputChannel.appendLine(`Environment: ${context.environment}`);
        this.outputChannel.appendLine(`Estimated Impact: ${context.estimated_impact.toLocaleString()} users`);
        this.outputChannel.appendLine('');

        // Show progress while analyzing
        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "AURA analyzing action...",
            cancellable: false
        }, async (progress) => {
            progress.report({ increment: 0, message: "Evaluating risk..." });

            try {
                // Call Gemini for risk analysis
                const analysis = await this.gemini.analyzeAction(context);
                
                progress.report({ increment: 50, message: "Risk assessed" });

                this.outputChannel.appendLine(`Risk Level: ${analysis.risk_level.toUpperCase()}`);
                this.outputChannel.appendLine(`Reasoning: ${analysis.reasoning_summary}`);
                this.outputChannel.appendLine('');

                if (!analysis.require_confirmation) {
                    // Low risk - proceed without confirmation
                    this.outputChannel.appendLine('✅ Low risk detected - proceeding without confirmation');
                    executeAction();
                    return;
                }

                // High/Medium risk - activate voice interruption
                this.outputChannel.appendLine('⚠️ INTERVENTION REQUIRED');
                this.outputChannel.appendLine(`AURA says: "${analysis.voice_message}"`);
                this.outputChannel.appendLine('');

                progress.report({ increment: 75, message: "Speaking intervention..." });

                // Play voice message (non-blocking)
                this.voice.speak(analysis.voice_message).catch(err => {
                    console.error('Voice playback error:', err);
                });

                // Show confirmation dialog
                const confirmed = await this.requestConfirmation(analysis);

                if (confirmed) {
                    this.outputChannel.appendLine('✅ User confirmed - executing action');
                    executeAction();
                } else {
                    this.outputChannel.appendLine('❌ Action cancelled by user');
                    vscode.window.showWarningMessage('Action cancelled - AURA intervention accepted');
                }

            } catch (error: any) {
                this.outputChannel.appendLine(`❌ Error: ${error.message}`);
                vscode.window.showErrorMessage(`AURA Error: ${error.message}`);
            }
        });
    }

    private async requestConfirmation(analysis: AuraResponse): Promise<boolean> {
        // Show the voice message in a modal
        const selection = await vscode.window.showWarningMessage(
            `⚠️ AURA INTERVENTION\n\n${analysis.voice_message}`,
            { modal: true },
            'Proceed Anyway',
            'Cancel'
        );

        if (selection !== 'Proceed Anyway') {
            return false;
        }

        // Require explicit CONFIRM typing
        const input = await vscode.window.showInputBox({
            prompt: analysis.confirmation_instruction,
            placeHolder: 'Type CONFIRM to proceed',
            validateInput: (value) => {
                if (value !== 'CONFIRM') {
                    return 'You must type CONFIRM exactly to proceed';
                }
                return null;
            }
        });

        return input === 'CONFIRM';
    }
}
