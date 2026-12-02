// ==============================================================================
// Unified Development Runner (Starts Backend API + Vite Frontend Together)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import { spawn } from 'child_process';
import net from 'net';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

// Check if backend port 5000 is already in use
const checkPort = (port) =>
  new Promise((resolve) => {
    const tester = net
      .createServer()
      .once('error', () => resolve(true))
      .once('listening', () => {
        tester.once('close', () => resolve(false)).close();
      })
      .listen(port);
  });

const startDev = async () => {
  const backendRunning = await checkPort(5000);
  let serverProc = null;

  if (!backendRunning) {
    serverProc = spawn('node', ['server/index.js'], {
      stdio: 'inherit',
      shell: isWin
    });
  } else {
    console.log('[Dev Runner] Backend API is already running on port 5000.');
  }

  const viteProc = spawn(npmCmd, ['run', 'dev:client'], {
    stdio: 'inherit',
    shell: isWin
  });

  const shutdown = () => {
    if (serverProc) serverProc.kill();
    viteProc.kill();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startDev();
