class AuraSystem {
    constructor() {
        this.micButton = document.getElementById('micButton');
        this.statusText = document.getElementById('statusText');
        this.responseArea = document.getElementById('responseArea');
        this.responseMessage = document.getElementById('responseMessage');
        this.personaSelect = document.getElementById('persona');
        
        this.isProcessing = false;
        this.init();
    }

    init() {
        this.micButton.addEventListener('click', () => this.handleMicClick());
    }

    async handleMicClick() {
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        this.hideResponse();
        
        // Phase 1: Listening
        this.setStatus('listening', 'Listening…');
        await this.delay(2000); // Simulate voice capture
        
        // Phase 2: Analyzing
        this.setStatus('analyzing', 'Analyzing decision…');
        
        try {
            // Call the actual backend API
            const decision = await this.callBackendAPI();
            
            if (decision.interrupt) {
                this.showResponse(decision.message);
            }
        } catch (error) {
            console.error('Backend API error:', error);
            // Fallback to simulation
            const decision = this.simulateDecision();
            if (decision.interrupt) {
                this.showResponse(decision.message);
            }
        }
        
        // Return to idle
        this.setStatus('idle', 'Idle');
        this.isProcessing = false;
    }

    async callBackendAPI() {
        const backendUrl = 'https://aura-simple-604891240706.us-central1.run.app'; // Your deployed API
        
        const requestBody = {
            decision: "Deploy the new feature to production immediately during peak traffic hours",
            persona: this.personaSelect.value,
            context: {
                domain: "software-deployment",
                urgency: "high",
                riskLevel: "medium"
            }
        };

        const response = await fetch(`${backendUrl}/api/analyze-decision`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        return {
            interrupt: data.data.interrupt,
            message: data.data.message
        };
    }

    setStatus(state, text) {
        this.statusText.textContent = text;
        
        // Update button visual state
        this.micButton.className = 'mic-button';
        if (state === 'listening') {
            this.micButton.classList.add('listening');
        } else if (state === 'analyzing') {
            this.micButton.classList.add('analyzing');
        }
    }

    simulateDecision() {
        const persona = this.personaSelect.value;
        const scenarios = this.getScenarios(persona);
        
        // 70% chance of intervention (for demo purposes)
        const shouldIntervene = Math.random() < 0.7;
        
        if (shouldIntervene) {
            const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
            return {
                interrupt: true,
                message: randomScenario
            };
        }
        
        return { interrupt: false };
    }

    getScenarios(persona) {
        const scenarios = {
            skeptic: [
                "I may be mistaken, but this decision appears to rely on unvalidated assumptions about user behavior.",
                "I may be mistaken, but the proposed timeline seems optimistic given historical project complexity.",
                "I may be mistaken, but this approach bypasses established validation protocols.",
                "I may be mistaken, but the success metrics for this decision remain undefined."
            ],
            auditor: [
                "I may be mistaken, but this action requires additional compliance review before execution.",
                "I may be mistaken, but deploying to production during peak traffic hours introduces unnecessary operational risk.",
                "I may be mistaken, but this financial commitment exceeds approved budget thresholds.",
                "I may be mistaken, but this data access pattern may violate privacy regulations."
            ],
            chaos: [
                "I may be mistaken, but this system has no documented rollback procedure if deployment fails.",
                "I may be mistaken, but a database outage during this operation would cascade to all dependent services.",
                "I may be mistaken, but this single point of failure could impact 10,000+ active users.",
                "I may be mistaken, but the monitoring gaps make it impossible to detect issues until customer impact occurs."
            ]
        };
        
        return scenarios[persona] || scenarios.skeptic;
    }

    showResponse(message) {
        this.responseMessage.textContent = message;
        this.responseArea.classList.remove('hidden');
        
        // Auto-hide after 8 seconds
        setTimeout(() => {
            this.hideResponse();
        }, 8000);
    }

    hideResponse() {
        this.responseArea.classList.add('hidden');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AuraSystem();
});