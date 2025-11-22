// Pipeline script for Hospital Appointment Management System
// Starts the frontend server, waits for it to be reachable, runs Cypress tests,
// generates voiceover, merges video and audio, and cleans up.

const { spawn, execSync } = require('child_process');
const path = require('path');

const FRONTEND_DIR = path.join(__dirname, '../frontend');
const ROOT_DIR = path.join(__dirname, '..');

// Wait until the given URL responds to a HEAD request (using curl)
async function waitForServer(url, timeout = 30000, interval = 1000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        try {
            execSync(`curl -I ${url}`, { stdio: 'ignore' });
            return true;
        } catch (_) {
            await new Promise(r => setTimeout(r, interval));
        }
    }
    return false;
}

async function run() {
    let frontend;
    try {
        console.log('[PIPELINE] Starting Frontend...');
        // Launch http-server in a detached background cmd (Windows)
        frontend = spawn('cmd.exe', ['/c', 'start', '/B', 'npx.cmd', 'http-server', '-a', '127.0.0.1', '-p', '3000', '.'], {
            cwd: FRONTEND_DIR,
            detached: true,
            stdio: 'ignore',
        });

        console.log('[PIPELINE] Waiting for server to become reachable...');
        const ready = await waitForServer('http://127.0.0.1:3000', 30000);
        if (!ready) {
            throw new Error('Frontend server did not become reachable in time');
        }

        console.log('[PIPELINE] Running Cypress...');
        execSync('npx cypress run --spec cypress/e2e/demo.cy.js', { cwd: ROOT_DIR, stdio: 'inherit' });

        console.log('[PIPELINE] Generating Voiceover...');
        execSync('node scripts/generate_voiceover.js', { cwd: ROOT_DIR, stdio: 'inherit' });

        console.log('[PIPELINE] Merging video and audio...');
        execSync('node scripts/merge_video_audio.js', { cwd: ROOT_DIR, stdio: 'inherit' });

        console.log('DEMO READY: demo_final.mp4');
    } catch (e) {
        console.error('Pipeline Failed', e);
        process.exit(1);
    } finally {
        if (frontend && frontend.pid) {
            try { process.kill(frontend.pid); } catch (_) { }
        }
        // Clean up any stray node processes started by http-server
        try { execSync('taskkill /F /IM node.exe', { stdio: 'ignore' }); } catch (_) { }
    }
}

run();
