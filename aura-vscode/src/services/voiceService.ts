import * as vscode from 'vscode';
import axios from 'axios';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import * as https from 'https';

export class VoiceService {
    private apiKey: string | undefined;
    private voiceId: string;

    constructor() {
        const config = vscode.workspace.getConfiguration('aura');
        this.apiKey = config.get<string>('elevenLabsApiKey') || process.env.ELEVENLABS_API_KEY;
        this.voiceId = config.get<string>('voiceId') || 'onwK4e9ZLuTAKqWW03F9';
    }

    async speak(text: string): Promise<void> {
        if (!this.apiKey) {
            console.log('AURA Voice (no API key):', text);
            vscode.window.showInformationMessage(`🔊 AURA: "${text}"`);
            return;
        }

        // Try streaming first for immediate playback
        try {
            await this.streamTTS(text);
        } catch (error: any) {
            console.error('Streaming TTS failed, falling back:', error.message);
            // Fallback to non-streaming
            try {
                const audioBuffer = await this.textToSpeech(text);
                await this.playAudio(audioBuffer);
            } catch (fallbackError: any) {
                console.error('Fallback TTS also failed:', fallbackError.message);
                vscode.window.showInformationMessage(`🔊 AURA: "${text}"`);
            }
        }
    }

    private async streamTTS(text: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const tempFile = path.join(os.tmpdir(), `aura_stream_${Date.now()}.mp3`);
            const chunks: Buffer[] = [];
            
            const postData = JSON.stringify({
                text: text,
                model_id: 'eleven_multilingual_v2',
                voice_settings: {
                    stability: 0.6,
                    similarity_boost: 0.8,
                    style: 0.2,
                    use_speaker_boost: true
                }
            });

            const options = {
                hostname: 'api.elevenlabs.io',
                port: 443,
                path: `/v1/text-to-speech/${this.voiceId}/stream`,
                method: 'POST',
                headers: {
                    'Accept': 'audio/mpeg',
                    'Content-Type': 'application/json',
                    'xi-api-key': this.apiKey!,
                    'Content-Length': Buffer.byteLength(postData)
                }
            };

            const startTime = Date.now();

            const req = https.request(options, (res) => {
                if (res.statusCode !== 200) {
                    reject(new Error(`Stream failed: ${res.statusCode}`));
                    return;
                }

                res.on('data', (chunk: Buffer) => {
                    chunks.push(chunk);
                });

                res.on('end', () => {
                    const totalBytes = chunks.reduce((acc, c) => acc + c.length, 0);
                    console.log(`AURA: Stream complete, ${totalBytes} bytes in ${Date.now() - startTime}ms`);
                    
                    // Write complete file then play
                    const audioBuffer = Buffer.concat(chunks);
                    fs.writeFileSync(tempFile, audioBuffer);
                    
                    this.playAudioFile(tempFile)
                        .then(resolve)
                        .catch(reject);
                });

                res.on('error', reject);
            });

            req.on('error', reject);
            req.setTimeout(15000, () => {
                req.destroy();
                reject(new Error('Stream timeout'));
            });

            req.write(postData);
            req.end();
        });
    }

    private async startStreamPlayback(filePath: string): Promise<void> {
        // Not used anymore - keeping for compatibility
        return this.playAudioFile(filePath);
    }

    private async textToSpeech(text: string): Promise<Buffer> {
        const response = await axios({
            method: 'POST',
            url: `https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}`,
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': this.apiKey!
            },
            data: {
                text: text,
                model_id: 'eleven_multilingual_v2',
                voice_settings: {
                    stability: 0.6,
                    similarity_boost: 0.8,
                    style: 0.2,
                    use_speaker_boost: true
                }
            },
            responseType: 'arraybuffer',
            timeout: 15000
        });

        return Buffer.from(response.data);
    }

    private async playAudio(audioBuffer: Buffer): Promise<void> {
        const tempFile = path.join(os.tmpdir(), `aura_voice_${Date.now()}.mp3`);
        fs.writeFileSync(tempFile, audioBuffer);
        await this.playAudioFile(tempFile);
    }

    private async playAudioFile(filePath: string): Promise<void> {
        const platform = process.platform;
        const { spawn } = require('child_process');

        return new Promise((resolve) => {
            if (platform === 'win32') {
                // Use PowerShell with .NET MediaPlayer - hidden window, plays MP3
                const psScript = `
Add-Type -AssemblyName PresentationCore
$player = New-Object System.Windows.Media.MediaPlayer
$player.Open([Uri]"file:///${filePath.replace(/\\/g, '/')}")
Start-Sleep -Milliseconds 500
$player.Play()
$timeout = 0
while ($player.NaturalDuration.HasTimeSpan -eq $false -and $timeout -lt 50) { Start-Sleep -Milliseconds 100; $timeout++ }
if ($player.NaturalDuration.HasTimeSpan) { Start-Sleep -Seconds ([math]::Ceiling($player.NaturalDuration.TimeSpan.TotalSeconds) + 1) }
else { Start-Sleep -Seconds 8 }
$player.Close()
`;
                const child = spawn('powershell', ['-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', psScript], {
                    windowsHide: true,
                    stdio: 'ignore'
                });

                child.on('close', () => {
                    setTimeout(() => { try { fs.unlinkSync(filePath); } catch {} }, 1000);
                    resolve();
                });

                child.on('error', (error: any) => {
                    console.error('Audio spawn error:', error.message);
                    setTimeout(() => { try { fs.unlinkSync(filePath); } catch {} }, 1000);
                    resolve();
                });

                // Timeout fallback
                setTimeout(() => {
                    try { child.kill(); } catch {}
                    resolve();
                }, 30000);
            } else if (platform === 'darwin') {
                const { exec } = require('child_process');
                exec(`afplay "${filePath}"`, { timeout: 15000 }, () => {
                    setTimeout(() => { try { fs.unlinkSync(filePath); } catch {} }, 1000);
                    resolve();
                });
            } else {
                const { exec } = require('child_process');
                exec(`mpg123 "${filePath}" 2>/dev/null || ffplay -nodisp -autoexit "${filePath}" 2>/dev/null`, { timeout: 15000 }, () => {
                    setTimeout(() => { try { fs.unlinkSync(filePath); } catch {} }, 1000);
                    resolve();
                });
            }
        });
    }
}
