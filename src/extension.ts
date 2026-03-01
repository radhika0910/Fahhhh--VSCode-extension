import * as vscode from 'vscode';
import * as path from 'path';
const sound = require('sound-play');

let lastErrorCount = 0;
let lastPlayedTime = 0;

export function activate(context: vscode.ExtensionContext) {
    console.log('fahh-error-sound is now active!');

    const mp3Path = path.join(context.extensionPath, 'Fahhh - QuickSounds.com.mp3');

    const disposable = vscode.languages.onDidChangeDiagnostics(e => {
        let currentTotalErrors = 0;

        // Calculate total errors across all files with diagnostics
        vscode.languages.getDiagnostics().forEach(([uri, diagnostics]) => {
            currentTotalErrors += diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error).length;
        });

        if (currentTotalErrors > lastErrorCount) {
            const now = Date.now();
            if (now - lastPlayedTime > 1000) { // Throttle: wait 1 second before playing again
                playSound(mp3Path);
                lastPlayedTime = now;
            }
        }

        lastErrorCount = currentTotalErrors;
    });

    context.subscriptions.push(disposable);

    const testCommand = vscode.commands.registerCommand('fahh-error-sound.testSound', () => {
        vscode.window.showInformationMessage('Playing test sound!');
        playSound(mp3Path);
    });

    context.subscriptions.push(testCommand);
}

function playSound(mp3Path: string) {
    sound.play(mp3Path).catch((err: any) => {
        console.error('Failed to play sound:', err);
    });
}

export function deactivate() { }
