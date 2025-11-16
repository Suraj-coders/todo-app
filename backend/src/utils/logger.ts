import ErrorLog from '../models/ErrorLog.model';

interface ErrorDetails {
  path?: string;
  method?: string;
  userId?: string;
  statusCode?: number;
}

export const logError = async (
  error: Error,
  errorType: string,
  details?: ErrorDetails
): Promise<void> => {
  try {
    await ErrorLog.create({
      message: error.message,
      stack: error.stack,
      errorType,
      statusCode: details?.statusCode,
      path: details?.path,
      method: details?.method,
      userId: details?.userId,
      timestamp: new Date(),
    });
  } catch (logError) {
    // If logging fails, at least log to console
    console.error('Failed to log error to database:', logError);
    console.error('Original error:', error);
  }
};