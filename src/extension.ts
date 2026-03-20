import * as vscode from 'vscode';
import * as path from 'path';
import { execFile } from 'child_process';

let lastErrorCount = 0;
let lastPlayedTime = 0;

export function activate(context: vscode.ExtensionContext) {
    console.log('Fahhhhify is now active!');

    const mp3Path = path.join(context.extensionPath, 'Fahhh - QuickSounds.com.mp3');

    const disposable = vscode.languages.onDidChangeDiagnostics(() => {
        let currentTotalErrors = 0;

        vscode.languages.getDiagnostics().forEach(([, diagnostics]) => {
            currentTotalErrors += diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error).length;
        });

        if (currentTotalErrors > lastErrorCount) {
            const now = Date.now();
            if (now - lastPlayedTime > 1000) {
                playSound(mp3Path);
                lastPlayedTime = now;
            }
        }

        lastErrorCount = currentTotalErrors;
    });

    context.subscriptions.push(disposable);

    const testCommand = vscode.commands.registerCommand('fahhhhify.testSound', () => {
        vscode.window.showInformationMessage('Playing test sound!');
        playSound(mp3Path);
    });

    context.subscriptions.push(testCommand);
}

function playSound(filePath: string) {
    const platform = process.platform;
    let command: string;
    let args: string[];

    if (platform === 'linux') {
        // paplay works on PulseAudio/PipeWire (Fedora, Ubuntu, etc.)
        command = 'paplay';
        args = [filePath];
    } else if (platform === 'darwin') {
        command = 'afplay';
        args = [filePath];
    } else {
        // Windows: use powershell to play audio
        command = 'powershell';
        args = ['-c', `(New-Object Media.SoundPlayer '${filePath}').PlaySync()`];
    }

    execFile(command, args, (err) => {
        if (err) {
            // Fallback for Linux: try mpv, then ffplay
            if (platform === 'linux') {
                execFile('mpv', ['--no-video', '--really-quiet', filePath], (err2) => {
                    if (err2) {
                        execFile('ffplay', ['-nodisp', '-autoexit', '-loglevel', 'quiet', filePath], (err3) => {
                            if (err3) {
                                console.error('Failed to play sound. Install paplay, mpv, or ffplay.', err3);
                            }
                        });
                    }
                });
            } else {
                console.error('Failed to play sound:', err);
            }
        }
    });
}

export function deactivate() { }
