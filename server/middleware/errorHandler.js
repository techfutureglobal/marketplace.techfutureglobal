// ==============================================================================
// Centralized Error Handling & Public Error Masking Middleware
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT MANDATE: Never expose backend or database error details to visitors.
// Logs full diagnostic data internally, returns polite generic message to visitors.
// ==============================================================================

export const errorHandler = (err, req, res, next) => {
  // Capture diagnostic data internally
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] Internal Error on ${req.method} ${req.originalUrl}:`, {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    ip: req.ip || req.headers['x-forwarded-for'],
    user: req.user ? req.user.id : 'unauthenticated'
  });

  // Client-facing generic error masking (clean, polite, safe)
  const statusCode = err.statusCode || 500;
  const isClientError = statusCode >= 400 && statusCode < 500;

  res.status(statusCode).json({
    success: false,
    message: isClientError 
      ? err.message 
      : 'Unable to process your request at this moment. Please try again shortly or contact support.',
    code: err.code || 'OPERATION_FAILED'
  });
};
