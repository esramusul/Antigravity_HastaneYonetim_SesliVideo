const { defineConfig } = require("cypress");
const fs = require('fs');
const path = require('path');

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on('task', {
        logAction({ message, element, coords }) {
          const logFile = path.join(__dirname, 'logs/demo_run_log.txt');
          const timestamp = new Date().toISOString();
          const logEntry = `[${timestamp}] ACTION: ${message} | ELEMENT: ${element} | COORDS: ${coords}\n`;

          if (!fs.existsSync(path.dirname(logFile))) {
            fs.mkdirSync(path.dirname(logFile), { recursive: true });
          }

          fs.appendFileSync(logFile, logEntry);
          return null;
        },
        clearLogs() {
          const logFile = path.join(__dirname, 'logs/demo_run_log.txt');
          if (fs.existsSync(logFile)) {
            fs.unlinkSync(logFile);
          }
          return null;
        }
      });
    },
    baseUrl: 'http://127.0.0.1:3000',
    supportFile: false,
    video: true,
    viewportWidth: 1280,
    viewportHeight: 720,
  },
});
