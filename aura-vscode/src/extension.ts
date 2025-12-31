import * as vscode from 'vscode';
import { AuraGuardrail } from './auraGuardrail';

let aura: AuraGuardrail;

export function activate(context: vscode.ExtensionContext) {
    console.log('AURA Cognitive Guardrail activated');
    
    aura = new AuraGuardrail();

    // Register high-risk action commands
    const deployCommand = vscode.commands.registerCommand('aura.deployProduction', async () => {
        await aura.interceptAction({
            action: 'deploy_production',
            environment: 'prod',
            rollback_available: false,
            estimated_impact: 42000,
            safeguards_present: ['tests_passed', 'code_review_approved'],
            time_of_day: getTimeOfDay()
        }, () => {
            vscode.window.showInformationMessage('🚀 Deployment executed successfully');
            console.log('🚀 DEPLOYMENT EXECUTED - Production deployment completed');
        });
    });

    const deleteDbCommand = vscode.commands.registerCommand('aura.deleteDatabase', async () => {
        await aura.interceptAction({
            action: 'delete_database',
            environment: 'prod',
            rollback_available: false,
            estimated_impact: 150000,
            safeguards_present: [],
            time_of_day: getTimeOfDay()
        }, () => {
            vscode.window.showInformationMessage('🗑️ Database deletion executed');
            console.log('🗑️ DATABASE DELETED - Production database dropped');
        });
    });

    const forceResetCommand = vscode.commands.registerCommand('aura.forceReset', async () => {
        await aura.interceptAction({
            action: 'force_reset_main',
            environment: 'prod',
            rollback_available: true,
            estimated_impact: 25000,
            safeguards_present: ['backup_exists'],
            time_of_day: getTimeOfDay()
        }, () => {
            vscode.window.showInformationMessage('⚠️ Force reset executed on main branch');
            console.log('⚠️ FORCE RESET - Main branch reset to previous state');
        });
    });

    context.subscriptions.push(deployCommand, deleteDbCommand, forceResetCommand);
}

function getTimeOfDay(): string {
    const hour = new Date().getHours();
    if (hour >= 9 && hour < 17) return 'business_hours';
    if (hour >= 17 && hour < 22) return 'evening';
    return 'off_hours';
}

export function deactivate() {
    console.log('AURA Cognitive Guardrail deactivated');
}
