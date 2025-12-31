class AuraSystem {
    constructor() {
        this.analyzeButton = document.getElementById('analyzeButton');
        this.statusText = document.getElementById('statusText');
        this.responseArea = document.getElementById('responseArea');
        this.responseMessage = document.getElementById('responseMessage');
        this.speakingIndicator = document.getElementById('speakingIndicator');
        this.personaSelect = document.getElementById('persona');
        this.decisionInput = document.getElementById('decisionInput');
        
        this.isProcessing = false;
        this.audioPlayer = null;
        this.backendUrl = 'https://aura-backend-604891240706.us-central1.run.app';
        
        this.init();
    }

    init() {
        this.analyzeButton.addEventListener('click', () => this.handleSubmit());
        
        // Allow Ctrl+Enter to submit
        this.decisionInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                this.handleSubmit();
            }
        });
    }

    async handleSubmit() {
        const decision = this.decisionInput.value.trim();
        
        if (!decision) {
            this.showError('Action description required.');
            return;
        }
        
        if (decision.length < 10) {
            this.showError('Provide more detail about the action.');
            return;
        }
        
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        this.hideResponse();
        
        // Update UI to analyzing state
        this.setStatus('analyzing');
        this.analyzeButton.disabled = true;
        this.analyzeButton.textContent = 'Analyzing...';
        this.analyzeButton.classList.add('analyzing');
        
        try {
            const result = await this.analyzeDecision(decision);
            
            if (result.interrupt && result.message) {
                // Show intervention
                this.showIntervention(result.message);
                
                // Voice output
                await this.speakIntervention(result.message);
            } else {
                // No intervention - action approved
                this.showApproved();
                this.setStatus('active');
            }
        } catch (error) {
            console.error('Analysis error:', error);
            this.showError('System error. Retry analysis.');
        }
        
        // Reset UI
        this.analyzeButton.disabled = false;
        this.analyzeButton.textContent = 'Analyze Risk';
        this.analyzeButton.classList.remove('analyzing');
        this.setStatus('active');
        this.isProcessing = false;
    }

    async analyzeDecision(decision) {
        const persona = this.personaSelect.value;
        
        const response = await fetch(`${this.backendUrl}/api/analyze-decision`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                decision: decision,
                persona: persona
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();
        
        return {
            interrupt: data.data?.interrupt ?? false,
            message: data.data?.message ?? ''
        };
    }

    async speakIntervention(message) {
        const persona = this.personaSelect.value;
        
        this.showSpeakingIndicator();
        
        try {
            const response = await fetch(`${this.backendUrl}/api/speak`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: message,
                    persona: persona
                })
            });

            if (!response.ok) {
                throw new Error(`TTS error: ${response.status}`);
            }

            const audioBlob = await response.blob();
            await this.playAudio(audioBlob);
            
        } catch (error) {
            console.error('Voice output error:', error);
        } finally {
            this.hideSpeakingIndicator();
        }
    }

    playAudio(blob) {
        return new Promise((resolve) => {
            if (this.audioPlayer) {
                this.audioPlayer.pause();
                this.audioPlayer = null;
            }
            
            const audioUrl = URL.createObjectURL(blob);
            this.audioPlayer = new Audio(audioUrl);
            
            this.audioPlayer.onended = () => {
                URL.revokeObjectURL(audioUrl);
                resolve();
            };
            
            this.audioPlayer.onerror = () => {
                URL.revokeObjectURL(audioUrl);
                resolve();
            };
            
            this.audioPlayer.play().catch(() => resolve());
        });
    }

    setStatus(state) {
        if (state === 'analyzing') {
            this.statusText.textContent = 'Analyzing Risk...';
            this.statusText.classList.add('analyzing');
        } else {
            this.statusText.textContent = 'Guardrail Active';
            this.statusText.classList.remove('analyzing');
        }
    }

    showIntervention(message) {
        this.responseMessage.textContent = message;
        this.responseArea.classList.remove('hidden', 'approved', 'error');
    }

    showApproved() {
        this.responseMessage.textContent = 'No significant risk detected. Proceed with standard caution.';
        this.responseArea.classList.remove('hidden', 'error');
        this.responseArea.classList.add('approved');
        
        // Update intervention title for approved state
        const title = this.responseArea.querySelector('.intervention-title');
        if (title) {
            title.textContent = 'Action Cleared';
        }
    }

    hideResponse() {
        this.responseArea.classList.add('hidden');
        this.responseArea.classList.remove('approved', 'error');
        this.hideSpeakingIndicator();
        
        // Reset intervention title
        const title = this.responseArea.querySelector('.intervention-title');
        if (title) {
            title.textContent = 'AURA Intervention';
        }
    }

    showSpeakingIndicator() {
        this.speakingIndicator.classList.remove('hidden');
    }

    hideSpeakingIndicator() {
        this.speakingIndicator.classList.add('hidden');
    }

    showError(message) {
        this.responseMessage.textContent = message;
        this.responseArea.classList.remove('hidden', 'approved');
        this.responseArea.classList.add('error');
        
        const title = this.responseArea.querySelector('.intervention-title');
        if (title) {
            title.textContent = 'System Error';
        }
        
        setTimeout(() => {
            this.hideResponse();
        }, 4000);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new AuraSystem();
});
