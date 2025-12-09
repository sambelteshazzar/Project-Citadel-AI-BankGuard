
export const config = {
  // Dynamically load from Environment Variables (Vite standard)
  API_BASE_URL: (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000/api/v1',
  
  // Default to FALSE (Live Mode). 
  // The Smart Fallback in api.ts will handle cases where the server is offline.
  // To force Mock Mode (e.g. for static hosting demo), set VITE_USE_MOCK=true in .env
  USE_MOCK_DATA: (import.meta as any).env?.VITE_USE_MOCK === 'true', 
  
  // Security Config
  TIMEOUT_MS: 5000, 
  RETRY_ATTEMPTS: 2,
  VERSION: '2.5.0-production'
};
