const { execSync } = require('child_process');

const path = require('path');
const fs = require('fs');
const ffmpegPath = require('ffmpeg-static');

const VIDEO_INPUT = path.join(__dirname, '../cypress/videos/demo.cy.js.mp4');
const AUDIO_INPUT = path.join(__dirname, '../docs/voiceover_elevenlabs.mp3');
const OUTPUT_FILE = path.join(__dirname, '../demo_final_v4.mp4');
const TRIM_START = 4.0; // Trim first 4.0 seconds (Fix Lag)
const SPEED_FACTOR = 0.95; // Force 5% speed up (Fix Slow feel)

function getDuration(file) {
    let out = "";
    try {
        out = execSync(`"${ffmpegPath}" -i "${file}" 2>&1`, { encoding: 'utf8' });
    } catch (e) {
        out = e.stderr || e.stdout || "";
    }
    const m = out.match(/Duration:\s+(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (m) {
        return parseFloat(m[1]) * 3600 + parseFloat(m[2]) * 60 + parseFloat(m[3]);
    }
    // Don't log error for output file check if it doesn't exist yet
    if (file !== OUTPUT_FILE) {
        console.log(`Could not parse duration for ${path.basename(file)}. Output snippet: ${out.slice(0, 200)}...`);
    }
    return 0;
}

const vDurFull = getDuration(VIDEO_INPUT);
const aDur = getDuration(AUDIO_INPUT);

if (vDurFull === 0 || aDur === 0) {
    console.error("Failed to get duration for one or more inputs. Exiting.");
    process.exit(1);
}

// Effective video duration after trimming
const vDur = vDurFull - TRIM_START;

console.log(`Original Video: ${vDurFull}s, Trimmed Video: ${vDur}s, Audio: ${aDur}s`);

if (fs.existsSync(OUTPUT_FILE)) {
    try {
        fs.unlinkSync(OUTPUT_FILE);
        console.log("Deleted existing output file.");
    } catch (e) {
        console.error("Could not delete output file:", e);
    }
}

// Calculate duration after speed up
const spedUpDuration = vDur * SPEED_FACTOR;
const padDuration = Math.max(0, aDur - spedUpDuration);

console.log(`Sped Up Duration: ${spedUpDuration}s`);
console.log(`Padding required: ${padDuration}s`);

// 1. Trim start (-ss)
// 2. Speed up (setpts)
// 3. Pad end (tpad) if needed to match audio
// Note: tpad requires complex filter chain. 
// Simpler: Use -shortest on the LONGER stream (Audio) if we pad video?
// Actually, if we pad video to be longer than audio, -shortest cuts it.
// If we pad video to be exactly audio length, it works.

// Filter chain:
// [0:v] trim=start=4.0, setpts=PTS*0.95, tpad=stop_mode=clone:stop_duration=PAD [v]
// Note: 'trim' filter resets timestamps, so we might need setpts=PTS-STARTPTS.
// Easier to use input seeking -ss for trimming.

let filter = `[0:v]setpts=PTS*${SPEED_FACTOR}`;
if (padDuration > 0) {
    // tpad requires newer ffmpeg. If not available, we might just let it end black?
    // Let's try tpad. stop_mode=clone holds the last frame.
    filter += `,tpad=stop_mode=clone:stop_duration=${padDuration}`;
}
filter += `[v]`;

const cmd = `"${ffmpegPath}" -ss ${TRIM_START} -i "${VIDEO_INPUT}" -i "${AUDIO_INPUT}" -filter_complex "${filter}" -map "[v]" -map 1:a -c:v libx264 -c:a copy -shortest -y "${OUTPUT_FILE}"`;

try {
    execSync(cmd, { stdio: 'inherit' });
    console.log("Merge Success!");

    const outDur = getDuration(OUTPUT_FILE);
    console.log(`Final Output Duration: ${outDur}s`);

    if (Math.abs(outDur - aDur) > 1.0) {
        console.warn("WARNING: Final duration differs from target by more than 1s!");
    } else {
        console.log("Verification Passed: Duration matches target.");
    }

} catch (e) {
    console.error("Merge Failed", e);
    process.exit(1);
}
