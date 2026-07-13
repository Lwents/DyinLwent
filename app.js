const express = require('express');
const path = require('path');
const apiRoutes = require('./src/routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for parsing JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static assets from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Mount API routes under /api
app.use('/api', apiRoutes);

// Start server
app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Server is running on ${url}`);
  
  // Open the web application in native-looking App Mode ONLY if not running in Electron
  if (!process.versions.electron) {
    try {
      const { exec } = require('child_process');
      if (process.platform === 'win32') {
        // Microsoft Edge is native to Windows 10/11 and supports PWA App Mode
        exec(`start msedge --app=${url}`, (err) => {
          if (err) {
            // Fallback to Chrome App Mode
            exec(`start chrome --app=${url}`, (err2) => {
              if (err2) exec(`start ${url}`); // Final fallback to standard browser tab
            });
          }
        });
      } else if (process.platform === 'darwin') {
        // macOS Chrome App Mode
        exec(`open -a "Google Chrome" --args --app=${url}`, (err) => {
          if (err) exec(`open ${url}`);
        });
      } else {
        // Linux Chrome App Mode
        exec(`google-chrome --app=${url}`, (err) => {
          if (err) exec(`xdg-open ${url}`);
        });
      }
    } catch (err) {
      console.error('Không thể tự động mở giao diện ứng dụng:', err);
    }
  }
});
