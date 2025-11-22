const fs = require('fs');
const path = require('path');
const https = require('https');

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = '21m00Tcm4TlvDq8ikWAM'; // Rachel
const LOG_FILE = path.join(__dirname, '../logs/demo_run_log.txt');
const OUTPUT_FILE = path.join(__dirname, '../docs/voiceover_elevenlabs.mp3');

if (!API_KEY) {
    console.error("ELEVENLABS_API_KEY missing");
    process.exit(1);
}

if (!fs.existsSync(LOG_FILE)) {
    console.error("Log file missing");
    process.exit(1);
}

const rawLog = fs.readFileSync(LOG_FILE, 'utf8');
const lines = rawLog.split('\n').filter(l => l.trim());

// Extract Turkish messages
const messages = lines.map(line => {
    const match = line.match(/ACTION: (.*?) \|/);
    return match ? match[1].trim() : null;
}).filter(Boolean);

const fullText = messages.join('. ');

console.log("VOICEOVER TEXT START");
console.log(fullText);
console.log("VOICEOVER TEXT END");

const requestData = JSON.stringify({
    text: fullText,
    model_id: "eleven_multilingual_v2",
    voice_settings: { stability: 0.5, similarity_boost: 0.5 }
});

const req = https.request({
    hostname: 'api.elevenlabs.io',
    path: `/v1/text-to-speech/${VOICE_ID}`,
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY,
        'Content-Length': Buffer.byteLength(requestData)
    }
}, (res) => {
    if (res.statusCode !== 200) {
        console.error(`API Error: ${res.statusCode}`);
        res.pipe(process.stderr);
        process.exit(1);
    }
    res.pipe(fs.createWriteStream(OUTPUT_FILE)).on('finish', () => console.log("Voiceover saved."));
});

req.on('error', e => { console.error(e); process.exit(1); });
req.write(requestData);
req.end();
