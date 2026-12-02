// ==============================================================================
// In-Process Server Bootstrapper & Test Harness
// ==============================================================================

import './index.js';
import { runTests } from './test_e2e.js';

// Wait 1.5 seconds for express port to bind
setTimeout(async () => {
  try {
    await runTests();
    console.log('[Test Harness] Test suite execution complete. Exiting gracefully.');
    process.exit(0);
  } catch (err) {
    console.error('[Test Harness Error]', err);
    process.exit(1);
  }
}, 1500);
